import { client } from "../session/client.svelte";
import { checkGamepads } from "./gamepad";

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
export function containerMouseEventCB(evt: MouseEvent) {}
export function containerKeyEventCB(evt: KeyboardEvent) {}

export function checkAndSendGamepads() {
    for (let inputs of checkGamepads()) {
        client.session.send(inputs);
        // console.log(inputs);
    }
}
setInterval(() => {
    checkAndSendGamepads();
}, 25);
