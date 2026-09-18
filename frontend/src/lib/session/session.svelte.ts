import { SvelteMap } from "svelte/reactivity";
import type {
    RTCClientMessage,
    RTCServerResponse,
    StatusStartedResponse,
} from "../controls/remoteTypes";
import type { Instance } from "./client.svelte";

export type State =
    | { status: "preconnect" }
    | { status: "rtc-load" }
    | { status: "ice" } // May add a count here instead of just having "Ice is loading trust me bro"
    | { status: "websocket-connect" }
    | { status: "websocket-response" }
    | { status: "rtc" }
    | { status: "control" }
    | { status: "status" }
    | { status: "start" }
    | { status: "ready" }
    | { status: "failed"; message: string };

export class Session {
    channel = $state<RTCDataChannel>();
    mediaStream = $state<MediaStream>();
    state = $state<State>({ status: "preconnect" });
    remoteStatus = $state<StatusStartedResponse | undefined>(undefined);

    previews = new SvelteMap<number, string>();

    instances = $derived.by<Instance[]>(() => {
        if (!this.remoteStatus) return [];
        return this.remoteStatus.instances.map((inst) => ({
            ...inst,
            preview: this.previews.get(inst.id),
        }));
    });

    // TODO remove, testing code
    // mediaStream = $state<MediaStream>(new MediaStream());
    // state = $state<State>({ status: "ready" });
    // remoteStatus = $state<StatusStartedResponse | undefined>({
    //     type: "status_started",
    //     instances: [{
    //         "id": 0,
    //         "name": "Instance 1",
    //         "color": "ASD",
    //         "alive": true,
    //     }],
    //     has_controller_support: true,
    // });

    iceCanidateCount = $state<number>(0);
    finishIceGathering = () => {};
    closeRTC = () => {};

    private getWsUrl({ code, offer }: { code: string; offer: string }): URL {
        const url = new URL(window.location.toString());
        url.pathname = "/websocket";
        url.searchParams.set("code", code);
        url.searchParams.set("offer", offer);

        return url;
    }

    private async addErrorMessage<T>(p: Promise<T>, m: string): Promise<T> {
        return p.catch((e) => {
            if (this.state.status != "failed")
                this.state = { status: "failed", message: m };
            throw e;
        });
    }

    // https://excalidraw.com/#room=9089cdc3935c3faa745b,hbk3KanDTHnLT0_QXW9iGA

    async init(code: string) {
        this.state = { status: "rtc-load" };

        const { rtc, iceGathering, channel, channelStart } = this.setupRtc();

        // rtc.createDataChannel(""); // Required to open a connection. if no other channels exist.

        const offer = await this.addErrorMessage(
            rtc.createOffer({
                offerToReceiveVideo: true, // Add this
            }),
            "Failed to create offer",
        );
        await this.addErrorMessage(
            rtc.setLocalDescription(offer),
            "Failed to set local description",
        );

        this.state = { status: "ice" };
        await this.addErrorMessage(iceGathering, "Failed to connect to RTC");

        const wsUrl = this.getWsUrl({
            code,
            offer: JSON.stringify({ type: offer.type, sdp: offer.sdp }),
        });

        const answer = await this.wsConnect(wsUrl); // Handles error on its own.

        // Connect to the answer by setting remote RTC and waiting for it to finish connecting.

        this.state = { status: "rtc" };

        await this.addErrorMessage(
            rtc.setRemoteDescription(JSON.parse(answer)),
            "Failed to set remote RTC desc",
        );

        this.state = { status: "control" };

        await this.addErrorMessage(
            channelStart,
            "WEBRTC channel failed to start",
        );

        this.state = { status: "status" };
    }

    async channelOnMessage(message: RTCServerResponse) {
        switch (message.type) {
            case "status_started":
                this.state = { status: "ready" };
                this.remoteStatus = message;
                break;

            case "status_not_started":
                this.state = { status: "start" };
                this.remoteStatus = undefined;
                this.previews.clear();
                break;

            case "preview_instance":
                this.previews.set(message.id, message.data);

                break;

            default:
                break;
        }
        // console.log(message);
    }

    setupRtc(): {
        rtc: RTCPeerConnection;
        iceGathering: Promise<RTCSessionDescription>;
        channel: RTCDataChannel;
        channelStart: Promise<void>;
    } {
        const rtc = new RTCPeerConnection({
            // bundlePolicy: "max-bundle",
            iceServers: [
                {
                    urls: [
                        "stun:stun.l.google.com:19302",
                        "stun:stun1.l.google.com:19302",
                        // "stun:stun2.l.google.com:19302",
                        // "stun:stun3.l.google.com:19302",
                        // "stun:stun4.l.google.com:19302",
                    ],
                },
                // { urls: ["stun:stun.moonlight-stream.org:3478"] },
                // { urls: ["stun:stun.voip.blackberry.com:3478"] },
                { urls: ["stun:stun.nextcloud.com:443"] },
                // { urls: ["stun:global.stun.twilio.com:3478"] },
            ],
        });
        this.closeRTC = () => {
            rtc.close();
        };

        this.iceCanidateCount = 0;
        rtc.onicecandidate = () => {
            console.log(
                rtc.iceGatheringState,
                rtc.iceConnectionState,
                this.iceCanidateCount,
            );
            this.iceCanidateCount += 1;
        };

        let iceCallback = () => {};
        let iceGathering = new Promise<RTCSessionDescription>((res, rej) => {
            iceCallback = () => {
                switch (rtc.connectionState) {
                    case "disconnected":
                    case "closed":
                    case "failed":
                        rej("RTC disconnected");
                    default:
                        break;
                }
                if (rtc.iceGatheringState === "complete") {
                    this.finishIceGathering?.();
                }
            };
            rtc.addEventListener("icegatheringstatechange", iceCallback);
            rtc.addEventListener("connectionstatechange", iceCallback);
            this.finishIceGathering = () => {
                this.finishIceGathering = () => {};
                const answer = rtc.localDescription;
                if (answer == null) return rej("Ice failed to connect");
                res(answer);
            };
        })
            .finally(() => {
                rtc.removeEventListener("icegatheringstatechange", iceCallback);
                rtc.removeEventListener("connectionstatechange", iceCallback);
            })
            .catch((e) => {
                rtc.close();
                throw e;
            });

        rtc.addEventListener("track", (e) => {
            console.log("new track!");
            console.log(e);

            setInterval(() => {
                e.receiver.jitterBufferTarget = 0;
            }, 100);
            this.mediaStream = e.streams[0];
        });

        const channel = rtc.createDataChannel("control_channel", {
            negotiated: true,
            id: 42,
        }); // TODO fix.
        channel.addEventListener("message", (ev) => {
            this.channelOnMessage(JSON.parse(ev.data));
        });

        let channelStart = new Promise<void>((res, rej) => {
            let statusInterval: number;
            const channelFailure = () => {
                let rtcDisconnected = [
                    "disconnected",
                    "closed",
                    "failed",
                ].includes(rtc.connectionState);
                let channelFailure = ["closed", "closing"].includes(
                    channel.readyState,
                );

                if (!(rtcDisconnected || channelFailure)) return;

                this.channel = undefined;

                if (statusInterval != undefined) {
                    clearInterval(statusInterval);
                }

                rej();
            };

            channel.addEventListener("close", channelFailure);
            rtc.addEventListener("connectionstatechange", channelFailure);

            let onopen = () => {
                this.channel = channel;

                statusInterval = setInterval(() => {
                    channel.send(JSON.stringify({ type: "status" }));
                }, 500);
                console.log(channel);

                channel.removeEventListener("message", onopen);
                channel.removeEventListener("open", onopen);

                res();
            };

            channel.addEventListener("message", onopen);
            channel.addEventListener("open", onopen);
        }).finally(() => {
            // Dont remove the hanlder, we want to allow the onclose and on rtc to get called to remove the interval.
        });

        rtc.addEventListener("connectionstatechange", () => {
            let rtcDisconnected = ["disconnected", "closed", "failed"].includes(
                rtc.connectionState,
            );
            if (rtcDisconnected) {
                rtc.close();
                this.state = { status: "failed", message: "Disconnected" };
            }
        });

        return { rtc, iceGathering, channel, channelStart };
    }

    async wsConnect(wsUrl: URL): Promise<string> {
        this.state = { status: "websocket-connect" };
        const ws = new WebSocket(wsUrl);

        return await new Promise<string>((res, rej) => {
            ws.onmessage = (event) => {
                const data:
                    | { type: "answer"; answer: string }
                    | { type: "error"; error: string } = JSON.parse(event.data);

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
                this.state = { status: "websocket-response" };
            };
            ws.onclose = () => {
                rej("Websocket connection failed");
            };
            setTimeout(() => rej("Timeout connecting"), 10000);
        })
            .finally(() => {
                ws.onclose = null;
                ws.close();
            })
            .catch((e) => {
                this.state = {
                    status: "failed",
                    message: `Websocket connection: ${e}`,
                };
                throw e;
            });
    }

    send(message: RTCClientMessage) {
        this.channel?.send(JSON.stringify(message));
    }

    async closeSession() {
        this.closeRTC();
        // TODO close the webrtc connection / stop waiting for connection.
        this.state = { status: "preconnect" };
    }

    instance(id: number): Instance | undefined {
        return this.remoteStatus?.instances.find((i) => i.id == id);
    }
}

// needed on one of my devices, not on another both in the same dev container on the same software, idk
declare global {
    interface RTCRtpReceiver {
        jitterBufferTarget: number | null;
    }
}
