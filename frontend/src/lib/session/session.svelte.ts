type State = 
    | {status: "preconnect"}
    | {status: "RTCLoad"}
    | {status: "ICE"} // May add a count here instead of just having "Ice is loading trust me bro"
    | {status: "websocketConnect"}
    | {status: "websocketResponse"}
    | {status: "RTC"}
    | {status: "control"}
    | {status: "status"}
    | {status: "start"}
    | {status: "ready", "remote": StatusStartedResponse}
    | {status: "failed", "message": string}
    ;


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
    private addErrorMessage<T>(p: Promise<T>, m: string): Promise<T> {
        return p.catch((e) => {
            if (this.state.status != "failed") this.state = {status: "failed", message: m};
            throw e;
        })
    }

    // https://excalidraw.com/#room=9089cdc3935c3faa745b,hbk3KanDTHnLT0_QXW9iGA

    async init(code: string) {
        this.state = {status: "RTCLoad"};
        
        const [rtc, ice_gathering_finished, channel, channelStart] = this.setup_webrtc();

        // rtc.createDataChannel(""); // Required to open a connection. if no other channels exist.

        const offer = await this.addErrorMessage(rtc.createOffer(), "Failed to create offer");
        await this.addErrorMessage(rtc.setLocalDescription(offer), "Failed to set local description");

        this.state = {status: "ICE"};
        await this.addErrorMessage(ice_gathering_finished, "Failed to connect to RTC");

        const wsUrl = this.getWsUrl({
            code,
            offer: JSON.stringify({ type: offer.type, sdp: offer.sdp }),
        });

        const answer = await this.ws_connect(wsUrl); // Handles error on its own.

        // Connect to the answer by setting remote RTC and waiting for it to finish connecting.

        this.state = {status: "RTC"};

        await this.addErrorMessage(rtc.setRemoteDescription(JSON.parse(answer)), "Failed to set remote RTC desc");

        this.state = {status: "control"};

        await this.addErrorMessage(channelStart, "WEBRTC channel failed to start");

        this.state = {status: "status"};
    }

    async channelOnMessage(message: RTCServerResponse) {
        switch (message.type) {
            case "status_started":
                this.state = {status: "ready", remote: message};
                this.remoteStatus = message;
                // console.log("started", message.has_controller_support);
                break;

            case "status_not_started":
                this.state = {status: "start"};
                this.remoteStatus = undefined;
                // console.log("Not started")
                break;
        
            default:
                break;
        }
        // console.log(message);
    }

    setup_webrtc(): [RTCPeerConnection, Promise<RTCSessionDescription>, RTCDataChannel, Promise<void>] {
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

        let created_callback_ice = () => {};
        let ice_gathering_finished = new Promise<RTCSessionDescription>((res, rej) => {
            created_callback_ice = () => {
                switch (rtc.connectionState) {
                    case "disconnected":
                    case "closed":
                    case "failed":
                        rej("RTC disconnected");
                    default:
                        break;
                }
                if (rtc.iceGatheringState === "complete") {
                    const answer = rtc.localDescription;
                    if (answer == null) return rej("Ice failed to connect");
                    res(answer);
                }
            }
            rtc.addEventListener("icegatheringstatechange", created_callback_ice);
            rtc.addEventListener("connectionstatechange", created_callback_ice);
        }).finally(() => {
            rtc.removeEventListener("icegatheringstatechange", created_callback_ice);
            rtc.removeEventListener("connectionstatechange", created_callback_ice);
        }).catch((e) => {
            rtc.close();
            throw e;
        });

        const channel = rtc.createDataChannel("control_channel", {negotiated: true, id: 42}); // TODO fix.
        channel.onmessage = (ev) => { this.channelOnMessage(JSON.parse(ev.data)) };

        let channel_connect_failure = () => {}
        let channelStart = new Promise<void>((res, rej) => {
            let statusInterval: number;
            channel_connect_failure = () => {
                let rtc_disconnected = ["disconnected", "closed", "failed"].includes(rtc.connectionState);
                let channel_failure = ["closed", "closing"].includes(channel.readyState)

                if (!(rtc_disconnected || channel_failure)) return;

                this.channel = undefined;

                if (statusInterval != undefined) {
                    clearInterval(statusInterval);
                }

                rej();
            }

            channel.addEventListener("close", channel_connect_failure);
            rtc.addEventListener("connectionstatechange", channel_connect_failure);

            channel.onopen = () => {
                this.channel = channel;

                statusInterval = setInterval(() => {
                    channel.send(JSON.stringify({ type: "status" }));
                }, 500);

                res();
            };
        }).finally(() => {
            // Dont remove the hanlder, we want to allow the onclose and on rtc to get called to remove the interval.
        });

        return [rtc, ice_gathering_finished, channel, channelStart]
    }


    async ws_connect(wsUrl: URL): Promise<string> {
        this.state = {status: "websocketConnect"};
        const ws = new WebSocket(wsUrl);

        return await new Promise<string>((res, rej) => {
            ws.onmessage = (event) => {
                const data: { type: "answer"; answer: string } | { type: "error"; error: string } = JSON.parse(
                    event.data,
                );

                switch (data.type) {
                    case "answer": {
                        res(data.answer);
                        break;
                    }
                    case "error": {
                        rej(`CF error: ${data.error}`);
                        break;
                    }
                    default: {
                        rej(`Unknown CF response ${data}`);
                    }
                }
            };
            ws.onopen = () => {
                this.state = {status: "websocketResponse"};
            }
            ws.onclose = () => {rej("Websocket connection failed")}
            setTimeout(() => rej("Timeout connecting"), 10000);
        }).finally(() => {
            ws.onclose = null;
            ws.close();
        }).catch((e) => {
            this.state = {"status": "failed", "message": `Websocket connection: ${e}`}
            throw e
        });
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
