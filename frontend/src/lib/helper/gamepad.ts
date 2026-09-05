
// Modeled base on: https://www.w3.org/TR/gamepad/#fingerprinting-mitigation
// for now we are just going to assume all controllers map onto this type.
import type {RemoteInput} from "./remoteTypes"
import {linuxParsedHeader} from "./linuxEventCodes";

type gamepadState = {
    buttons: {pressed: boolean}[],
    axes: number[],
    timestamp: DOMHighResTimeStamp | undefined,
};

type standardGamepadState = {
    buttons: {pressed: boolean}[] & {length: 15},
    axes: number[] & {length: 4},
    timestamp: DOMHighResTimeStamp | undefined,
};

const lastGamepadState: gamepadState = {
    buttons: [],
    axes: [],
    timestamp: undefined,
};

const screenControllerVirtual: standardGamepadState = {
    buttons: [
        {pressed: false}, {pressed: false}, {pressed: false},
        {pressed: false}, {pressed: false}, {pressed: false},
        {pressed: false}, {pressed: false}, {pressed: false},
        {pressed: false}, {pressed: false}, {pressed: false},
        {pressed: false}, {pressed: false}, {pressed: false}
    ],
    axes: [0, 0, 0, 0],
    timestamp: undefined,
};

// Again see https://www.w3.org/TR/gamepad/#fingerprinting-mitigation
const gamepadButtonToLinuxName: string[] & {length: 17} = [
    "BTN_SOUTH",  // A
    "BTN_EAST",   // B
    "BTN_NORTH",  // X
    "BTN_WEST",   // Y

    "BTN_TL",   //L1
    "BTN_TR",   //R1
    "BTN_TL2",  //L2
    "BTN_TR2",  //R2

    "BTN_SELECT",
    "BTN_START",

    "BTN_THUMBL",
    "BTN_THUMBR",

    "BTN_DPAD_UP",
    "BTN_DPAD_DOWN",
    "BTN_DPAD_LEFT",
    "BTN_DPAD_RIGHT",

    "BTN_MODE", // xbox button
]
for (let linuxButtonName of gamepadButtonToLinuxName) {
    if (!linuxParsedHeader[linuxButtonName]) throw Error(`Gampepad map creation failed, '${linuxButtonName}' was included in gamepad bindings yet not in linux header!`);
}
const gamepadAxesToLinuxName: string[] & {length: 4} = [
    "ABS_X",
    "ABS_Y",
    "ABS_RX",
    "ABS_RY",
]
for (let linuxAxisName of gamepadAxesToLinuxName) {
    if (!linuxParsedHeader[linuxAxisName]) throw Error(`Gampepad map creation failed, '${linuxAxisName}' was included in gamepad bindings yet not in linux header!`);
}

function checkGamepads(): RemoteInput[] {
    let generatedInputs: RemoteInput[] = [];

    let gamepads: gamepadState[] = [
        screenControllerVirtual, 
        ...navigator.getGamepads().filter(a => a!=null).map((a) => // Todo just copy this better, but we are doing this way so we avoid readonly type.
            ({
                buttons: a.buttons.map((b) => ({pressed: b.pressed})),
                axes: a.axes.map((b) => b),
                timestamp: a.timestamp,
            })
        )].toSorted((a, b) => (a.timestamp??0)-(b.timestamp??0))

    for (let gamepad of gamepads) {
        if ((gamepad.timestamp??0)>=(lastGamepadState.timestamp??0)) continue;
        lastGamepadState.timestamp = gamepad.timestamp;
        
        for (let button_idx in gamepad.buttons) {
            let button_new = gamepad.buttons[button_idx] ?? {pressed: false};
            let button_old = lastGamepadState.buttons[button_idx] ?? {pressed: false};
            if (button_new.pressed == button_old.pressed) continue;

            lastGamepadState.buttons[button_idx] = button_new; // Should be safe as a copy rather than refrence because of expantion above. I love javascript.
            
            let linux_name_button = gamepadButtonToLinuxName[button_idx];
            if (!linux_name_button) continue;

            generatedInputs.push({
                type: "remote_input",
                input_type: linuxParsedHeader["EV_KEY"],
                input_code: linuxParsedHeader[linux_name_button],
                input_value: button_new.pressed ? 1 : 0
            })
        }

        for (let axis_idx in gamepad.axes) {
            let axis_new = gamepad.axes[axis_idx] ?? 0;
            let axis_old = lastGamepadState.axes[axis_idx] ?? 0;
            if (axis_new == axis_old) continue;

            lastGamepadState.axes[axis_idx] = axis_new; // Should be safe as a copy rather than refrence because of expantion above. I love javascript.
            
            let linux_name_button = gamepadAxesToLinuxName[axis_idx];
            if (!linux_name_button) continue;

            generatedInputs.push({
                type: "remote_input",
                input_type: linuxParsedHeader["EV_ABS"],
                input_code: linuxParsedHeader[linux_name_button],
                input_value: axis_new
            })
        }
    }

    return generatedInputs;
}


export {screenControllerVirtual, checkGamepads};