
import * from "./key_mappings.json" with { type: "json" };
import * from "./remoteTypes";

export function keyEventToLinuxKey(evt: KeyboardEvent): Number {
    let code = evt.code;
    if (!code || code.length == 0) {
        code = keyToAssumedCode[evt.key];
    }

    if (!code) throw Error("Failed to find keyboard code");

    let linux_name = codeToLinuxNames[code];
    if (!linux_name) throw Error("Failed to find keyboard code");

    let linux_id = linuxKeys[linux_name];
    if (!linux_id) throw Error("Failed to get id from linux name");

    return linux_id;
}

export function keyEventToRemoteInput(evt: KeyboardEvent): RemoteInput | undefined {
    if (!(evt.type == "keyup" || evt.type == "keydown") || evt.repeat)
        return undefined;
    let key_pressed = evt.type == "keydown";
    let linux_key = keyEventToLinuxKey(evt);

    return {
        type: "remote_input",
        input_type: linuxParsedHeader["EV_KEY"],
        input_code: linux_key,
        input_value: key_pressed ? 1 : 0,
    };
}
