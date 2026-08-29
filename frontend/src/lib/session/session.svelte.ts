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

        rtc.createDataChannel("DUMMY"); // I have no idea. I cant create the offer without some stream, but making the control stream early doesnt work.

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

        let channel = rtc.createDataChannel("control_channel");
        // channel.onmessage = () =>
        await new Promise<void>((res, rej) => {
            let statusInterval: number;

            channel.onerror = channel.onclose = () => {
                this.channel = undefined;

                if (statusInterval != undefined) {
                    clearInterval(statusInterval);
                }

                rej();
            };
            channel.onopen = () => {
                this.channel = channel;

                statusInterval = setInterval(() => {
                    channel.send(JSON.stringify({ type: "status" }));
                });

                res();
            };
        });
        // await kys;

        console.log("Connected :D!");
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

/*
type AnswerMessage =
  | { type: "answer"; answer: string }
  | { type: "code"; code: string }
  | { type: "error"; error: string }
  | { type: string; [k: string]: unknown };

function waitForIceGatheringComplete(
  pc: RTCPeerConnection,
  timeoutMs = 20_000
): Promise<void> {
  if (pc.iceGatheringState === "complete") return Promise.resolve();

  return new Promise((resolve) => {
    let done = false;

    const cleanup = () => {
      pc.removeEventListener("icegatheringstatechange", onChange);
      clearTimeout(timer);
    };

    const onChange = () => {
      if (done) return;
      if (pc.iceGatheringState === "complete") {
        done = true;
        cleanup();
        resolve();
      }
    };

    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      cleanup();
      resolve(); // fail open to avoid hanging forever
    }, timeoutMs);

    pc.addEventListener("icegatheringstatechange", onChange);
    onChange();
  });
}

/ * *
 * Creates the offer and waits for the relay's single answer message.
 *
 * @param signalingWsBase Example: "wss://your-domain.example/websocket"
 *                        (Your Worker route path is /websocket)
 * @param code           The 6-char relay code of the server side (not null)
 * /
export async function makeOfferAndWaitForAnswer(
  signalingWsBase: string,
  code: string
): Promise<void> {
  // Your relay expects a code for the "client side" (offer -> server).
  // (It normalizes/validates server-side, but we can still enforce basic shape.)
  const normalizedCode = code.toUpperCase();

  const pc = new RTCPeerConnection({
    bundlePolicy: "max-bundle",
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" },
    ],
  });

  // Data channel must be created by the offerer if you want it in the offer SDP.
  // (Your answerer file can still use ondatachannel; but the channel must exist.)
  const dc = pc.createDataChannel("rtc", { ordered: true });

  dc.onopen = () => {
    // Your other file can also wire this up; leaving minimal here.
    // console.log("data channel open");
  };
  dc.onmessage = (ev) => {
    // console.log("offerer got:", ev.data);
  };

  pc.onconnectionstatechange = () => {
    // console.log("pc connectionState:", pc.connectionState);
  };

  // --- Non-trickle: create offer, setLocalDescription, then wait for ICE complete ---
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  await waitForIceGatheringComplete(pc);

  const local = pc.localDescription;
  if (!local) throw new Error("Local description missing after setLocalDescription");

  // Relay expects offer as a string in the query parameter: ?offer=<offer_sdp_string>
  // We only send type+SDP? No: your Worker treats forwarded_data.offer as a string and
  // forwards it as "offer": forwarded_data.offer.
  // That implies the other side expects to receive an SDP string (not a JSON object).
  // So we send local.sdp.
  if (!local.sdp) throw new Error("Offer SDP missing");

  const offerSdp = local.sdp;

  // IMPORTANT: must encode SDP because it contains newlines and special characters.
  const url = new URL(signalingWsBase);
  // If signalingWsBase already ends with /websocket, this is fine.
  // If it doesn't, set pathname accordingly.
  url.searchParams.set("code", normalizedCode);
  url.searchParams.set("offer", offerSdp);

  const ws = new WebSocket(url.toString());

  await new Promise<void>((resolve, reject) => {
    let finished = false;

    ws.onopen = () => {
      // Nothing to send: your relay forwards the offer based on query params at upgrade time.
      // console.log("offerer ws open");
    };

    ws.onerror = () => {
      if (finished) return;
      finished = true;
      reject(new Error("WebSocket error"));
    };

    ws.onmessage = async (evt) => {
      try {
        const msg: AnswerMessage = JSON.parse(String(evt.data));

        if (msg.type === "answer") {
          const ansSdp = msg.answer;
          if (!ansSdp) throw new Error("Empty answer SDP from relay");

          // Accept the answer. Type must be "answer".
          await pc.setRemoteDescription({
            type: "answer",
            sdp: ansSdp,
          });

          finished = true;
          resolve();
          ws.close();
          return;
        }

        if (msg.type === "error") {
          throw new Error(msg.error);
        }

        // Ignore anything else (should be just "answer" in your design)
      } catch (e) {
        if (finished) return;
        finished = true;
        reject(e);
        try {
          ws.close();
        } catch {}
      }
    };

    ws.onclose = () => {
      // If it closes before we got an answer, reject.
      // (If resolve() already happened, finished=true will avoid double reject.)
      setTimeout(() => {
        if (finished) return;
        finished = true;
        reject(new Error("WebSocket closed before receiving answer"));
      }, 0);
    };
  });
}
*/
