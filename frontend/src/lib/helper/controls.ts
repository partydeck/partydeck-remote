import { client } from "../session/client.svelte";
import { Session } from "../session/session.svelte";
import { checkGamepads } from "./gamepad";
import { keyEventToRemoteInput } from "./keyTranslation";
import { mouseEventToRemoteInput } from "./mouse";

let session = client.session;

declare global {
  interface Navigator {
    keyboard?: Keyboard;
  }

  interface Keyboard {
    lock(keyCodes?: string[]): Promise<void>;
    unlock(): void;
  }
}

// Todo not send this always
export function containerMouseEventCB(evt: MouseEvent) {
    for (let inputs of mouseEventToRemoteInput(evt)) {
        session.send(inputs);
    }
}
export function containerKeyEventCB(evt: KeyboardEvent) {
    let input = keyEventToRemoteInput(evt);
    console.log(input)
    if (input) session.send(input);
}
setInterval(() => {
    for (let inputs of checkGamepads()) {
        session.send(inputs);
    }
}, 25);