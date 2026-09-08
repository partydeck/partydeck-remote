import {
    linuxParsedHeader,
} from "./key_mappings.json" with { type: "json" };
import type { RemoteInput } from "./remoteTypes";

export function mouseEventToRemoteInput(evt: MouseEvent): RemoteInput[] {    
    let is_button_update = evt.type == "mouseup" || evt.type == "mousedown";
    if (is_button_update) {
        let button_update_down = evt.type == "mousedown";

        let button_linux = 0;
        switch (evt.button) {
            case 0:
                button_linux = linuxParsedHeader["BTN_LEFT"];
                break;
            case 1:
                button_linux = linuxParsedHeader["BTN_MIDDLE"];
                break;
            case 2:
                button_linux = linuxParsedHeader["BTN_RIGHT"];
                break;
        }

        return [{
            type: "remote_input",
            input_type: linuxParsedHeader["EV_KEY"],
            input_code: button_linux,
            input_value: button_update_down ? 1 : 0,
        }]
    } else {
        
        let input_evts: RemoteInput[] = []
        if (evt.movementX) 
            input_evts.push({
                type: "remote_input",
                input_type: linuxParsedHeader["EV_REL"],
                input_code: linuxParsedHeader["REL_X"],
                input_value: evt.movementX,
            })
        if (evt.movementY) 
            input_evts.push({
                type: "remote_input",
                input_type: linuxParsedHeader["EV_REL"],
                input_code: linuxParsedHeader["REL_Y"],
                input_value: evt.movementY,
            })
            
        return input_evts;
    }
}