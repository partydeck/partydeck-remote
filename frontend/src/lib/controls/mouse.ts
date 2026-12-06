import { linuxParsedHeader } from "./key_mappings.json" with { type: "json" };
import type { RemoteInput } from "./remoteTypes";

export function translateMouseEvent(evt: MouseEvent): RemoteInput[] {
    let isButtonEvent = evt.type == "mouseup" || evt.type == "mousedown" || evt.type == "pointerup" || evt.type == "pointerdown";
    if (isButtonEvent) {
        let buttonUpdateDown = evt.type == "mousedown" || evt.type == "pointerdown";

        let buttonLinux = 0;
        switch (evt.button) {
            case 0:
                buttonLinux = linuxParsedHeader["BTN_LEFT"];
                break;
            case 1:
                buttonLinux = linuxParsedHeader["BTN_MIDDLE"];
                break;
            case 2:
                buttonLinux = linuxParsedHeader["BTN_RIGHT"];
                break;
        }

        return [
            {
                type: "remote_input",
                input_type: linuxParsedHeader["EV_KEY"],
                input_code: buttonLinux,
                input_value: buttonUpdateDown ? 1 : 0,
            },
        ];
    } else {
        let inputEvts: RemoteInput[] = [];
        if (evt.movementX)
            inputEvts.push({
                type: "remote_input",
                input_type: linuxParsedHeader["EV_REL"],
                input_code: linuxParsedHeader["REL_X"],
                input_value: evt.movementX,
            });
        if (evt.movementY)
            inputEvts.push({
                type: "remote_input",
                input_type: linuxParsedHeader["EV_REL"],
                input_code: linuxParsedHeader["REL_Y"],
                input_value: evt.movementY,
            });

        return inputEvts;
    }
}
