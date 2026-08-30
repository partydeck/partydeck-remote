type State = 
    {status: "preconnect"} |
    {status: "ICE"} |
    {status: "websocket-connect"} |
    {status: "websocket-response"} |
    {status: "RTC"} |
    {status: "control"} |
    {status: "status"} |
    {status: "start"} |
    {status: "ready", "remote": StatusStartedResponse} |
    {status: "failed", "message": string} ;

export class Session {
    channel = $state<RTCDataChannel>();
    state = $state<State>({status: "preconnect"});
    remoteStatus = $state<StatusStartedResponse | undefined>(undefined);

    private getWsUrl({ code, offer }: { code: string; offer: string }): URL {
        const url = new URL(window.location.toString());
        url.pathname = "/websocket";
        url.searchParams.set("code", code);
        url.searchParams.set("offer", offer);

        return url;
    }

    // https://excalidraw.com/#room=9089cdc3935c3faa745b,hbk3KanDTHnLT0_QXW9iGA

    async init(code: string) {
        this.remoteStatus = undefined;
        const rtc = new RTCPeerConnection({
            // bundlePolicy: "max-bundle",
            iceServers: [
                {
                    urls: [
                        "stun:stun.l.google.com:19302",
                        "stun:stun1.l.google.com:19302",
                        "stun:stun2.l.google.com:19302",
                        "stun:stun3.l.google.com:19302",
                        "stun:stun4.l.google.com:19302",
                    ],
                },
                { urls: ["stun:stun.moonlight-stream.org:3478"] },
                { urls: ["stun:stun.voip.blackberry.com:3478"] },
                { urls: ["stun:stun.nextcloud.com:443"] },
                { urls: ["stun:global.stun.twilio.com:3478"] }
            ],
        });
        rtc.ondatachannel = console.warn;

        let ice_gathering_finished = new Promise<RTCSessionDescription>((res, rej) => {
            rtc.onicegatheringstatechange = (ev) => {
                console.log(rtc.iceGatheringState);
                if (rtc.iceGatheringState === "complete") {
                    const answer = rtc.localDescription;
                    if (answer == null) return rej("idfk what happened");
                    res(answer);
                }
            };
            rtc.onconnectionstatechange = (evt) => {
                // console.log("Connection updated");
                switch (rtc.connectionState) {
                    case "disconnected":
                    case "closed":
                    case "failed":
                        rej();
                    default:
                        break;
                }
            };
        });

        rtc.onicecandidate = (event) => {
            if (event.candidate) {
                console.log("ICE candidate:", event.candidate.candidate);
            } else {
                console.log("All ICE candidates gathered");
            }
        };

        let channel = rtc.createDataChannel("control_channel", {negotiated: true, id: 42}); // TODO fix.
        let channelStart = new Promise<void>((res, rej) => {
            let statusInterval: number;


            let fail_cb = () => {
                this.channel = undefined;

                if (statusInterval != undefined) {
                    clearInterval(statusInterval);
                }
                console.log("Disconnected!");

                rej();
            };
            channel.onerror = channel.onclose = fail_cb;
            rtc.addEventListener("connectionstatechange", () => {
                switch (rtc.connectionState) {
                    case "disconnected":
                    case "closed":
                    case "failed":
                        this.remoteStatus = undefined;
                        fail_cb();
                    default:
                        break;
                } 
            });

            channel.onopen = () => {
                console.log("Local channel open!");
                this.channel = channel;

                statusInterval = setInterval(() => {
                    channel.send(JSON.stringify({ type: "status" }));
                }, 500);

                res();
            };
        });

        channel.onmessage = (ev) => {
            this.channelOnMessage(JSON.parse(ev.data))
        }

        // rtc.createDataChannel(""); // Required to open a connection. if no other channels exist.

        const offer = await rtc.createOffer();
        await rtc.setLocalDescription(offer);

        console.log("Webrtc starting... waiting on ICE.");

        await ice_gathering_finished;

        console.log("ICE completed!");

        const wsUrl = this.getWsUrl({
            code,
            offer: JSON.stringify({ type: offer.type, sdp: offer.sdp }),
        });

        console.log("Connecting websocket! - Waiting ws connection answer");
        const ws = new WebSocket(wsUrl);

        const answer = await new Promise<string>((res, rej) => {
            ws.onmessage = async (event) => {
                console.log(event);
                const data: { type: "answer"; answer: string } = JSON.parse(
                    event.data,
                );

                if (data.type != "answer") {
                    rej("Bad response :(");
                }
                switch (data.type) {
                    case "answer": {
                        res(data.answer);
                        break;
                    }
                }
            };
            setTimeout(() => rej("Timeout connecting"), 50000);
        }).finally(() => {
            ws.close();
        });

        console.log("Connecting RTC.");

        // Connect to the answer by setting remote RTC and waiting for it to finish connecting.

        await rtc.setRemoteDescription(JSON.parse(answer));

        console.log("Connected to remote!");
        console.log("Waiting for control channel");
;
        await channelStart;

        console.log("Connected, waiting for status update");
    }

    async channelOnMessage(message: RTCServerResponse) {
        switch (message.type) {
            case "status_started":
                this.remoteStatus = message;
                // console.log("started", message.has_controller_support);
                break;

            case "status_not_started":
                this.remoteStatus = undefined;
                // console.log("Not started")
                break;
        
            default:
                break;
        }
        // console.log(message);
    }
}

type StatusMessage = { type: "status" };
type SelectMessage = { type: "select"; id?: number };
type KeyboardInputMessage = {
    type: "keyboard_input";
    key: number;
    pressed: boolean;
};
type MouseInputMessage = {
    type: "mouse_input";
    primary: boolean;
    secondary: boolean;
    tertiary: boolean;
    dx: number;
    dy: number;
    scroll: number;
};
type ControllerInputMessage = {
    type: "controller_input";
    buttons: number;
    axis: [number, number, number, number, number, number];
};
type RTCClientMessage =
    | StatusMessage
    | SelectMessage
    | KeyboardInputMessage
    | MouseInputMessage
    | ControllerInputMessage;


type StatusNotStartedResponse = {
    "type": "status_not_started"
}
type StatusStartedResponse = {
    type: "status_started",
    instances: Array<{
        id: number,
        name: string,
        color: [number, number, number, number],
        alive: boolean
    }>,
    has_controller_support: boolean
}
type RTCServerResponse = StatusNotStartedResponse | StatusStartedResponse

export let session = new Session();
