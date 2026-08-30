type State = "waiting" | "rtc" | "connecting" | "ready";

export class Session {
    channel = $state<RTCDataChannel>();
    state = $state<State>("waiting");

    private getWsUrl({ code, offer }: { code: string; offer: string }): URL {
        const url = new URL(window.location.toString());
        url.pathname = "/websocket";
        url.searchParams.set("code", code);
        url.searchParams.set("offer", offer);

        return url;
    }

    // https://excalidraw.com/#room=9089cdc3935c3faa745b,hbk3KanDTHnLT0_QXW9iGA

    async init(code: string) {
        const rtc = new RTCPeerConnection({
            // bundlePolicy: "max-bundle",
            iceServers: [
                {
                    urls: [
                        "stun:stun.l.google.com:19302",
                        "stun:stun1.l.google.com:19302",
                    ],
                },
                { urls: ["stun:stun.services.mozilla.com:3478"] },
            ],
        });
        rtc.ondatachannel = console.warn;

        let a = rtc.createDataChannel("AAA"); // TODO fix.
        a.onopen = () => {
            console.log("A");
            a.send("{'type': 'status'}");
        };
        a.onmessage = console.warn;

        const offer = await rtc.createOffer();
        await rtc.setLocalDescription(offer);

        console.log("Webrtc starting... waiting on ICE.");

        await new Promise<RTCSessionDescription>((res, rej) => {
            rtc.onicegatheringstatechange = (ev) => {
                if (rtc.iceGatheringState === "complete") {
                    const answer = rtc.localDescription;
                    if (answer == null) return rej("idfk what happened");
                    res(answer);
                }
            };
            rtc.onconnectionstatechange = (evt) => {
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

        let b = rtc.createDataChannel("control_channel"); // TODO fix.
        b.onopen = () => {
            console.log("B");
            b.send("{'type': 'status'}");
        };
        b.onmessage = console.log;

        let c = rtc.createDataChannel("BBBB"); // TODO fix.
        c.onopen = () => {
            console.log("C");
            c.send("{'type': 'status'}");
        };
        c.onmessage = console.warn;

        // let channel = rtc.createDataChannel("control_channel");
        // channel.onmessage = console.log;

        // await new Promise<void>((res, rej) => {
        //     let statusInterval: number;

        //     channel.onerror = channel.onclose = () => {
        //         this.channel = undefined;

        //         if (statusInterval != undefined) {
        //             clearInterval(statusInterval);
        //         }

        //         rej();
        //     };
        //     channel.onopen = () => {
        //         console.log("Local channel open!");
        //         this.channel = channel;

        //         statusInterval = setInterval(() => {
        //             console.log(
        //                 "Hello Console. I am sending this message to let you know that i am sending another message. You're basically being CC'd right now. Im gonna ",
        //             );
        //             channel.send(JSON.stringify({ type: "status" }));
        //         }, 1000);

        //         res();
        //     };
        // });

        console.log("Connected :D!");
    }

    async channelOnMessage(this: RTCDataChannel, ev: MessageEvent<any>) {
        console.log(ev);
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

export let session = new Session();
