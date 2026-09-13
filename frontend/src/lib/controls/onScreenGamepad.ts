import {screenControllerVirtual} from "./gamepad";

// All xy are 0-1.
type GamepadLayout = {
    // X, Y
    buttons: ({x: number, y: number, id?: number} | undefined)[] & {length: 10},
    // 
    sticks: {x: number, y: number, id?: number}[] & {length: 2}
}

const DefaultGamepadLayout: GamepadLayout = {
    buttons: [
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
    ],
    sticks: [
        {x: 0, y: 0, id: undefined},
        {x: 0, y: 0, id: undefined},
    ]
}

export class OnScreenGamepad {
    layout: GamepadLayout = DefaultGamepadLayout;
    pointerDownPos: {[key: number]: {startX: number, startY: number, type: "sticks" | "buttons"}} = {};

    get stickSize(): number {
        let wWidth = window.innerWidth
        let wHeight = window.innerHeight
        let maxRad = Math.min(wWidth, wHeight)/5;
        return maxRad;
    }
    
    paintCanvas(canvas: HTMLCanvasElement) {
        let wWidth = window.innerWidth
        let wHeight = window.innerHeight

        canvas.width = wWidth;
        canvas.height = wHeight;

        let ctx = canvas.getContext("2d", {"alpha": true});
        if (!ctx) return;


        for (let [sticks_idx, stick] of this.layout.sticks.entries()) {
            if (!stick.id) continue;
            let stickMotion: [number, number] = [
                screenControllerVirtual.axes[sticks_idx*2+0] / 32768,
                screenControllerVirtual.axes[sticks_idx*2+1] / 32768,
            ]

            let start_stick_pos = [
                stick.x * wWidth, 
                stick.y * wHeight
            ]
            let final_stick_pos = [
                start_stick_pos[0] + stickMotion[0] * this.stickSize,
                start_stick_pos[1] + stickMotion[1] * this.stickSize,
            ]

            // Background
            ctx.fillStyle = "#00000022";
            ctx.beginPath();
            ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            ctx.arc(start_stick_pos[0], start_stick_pos[1], this.stickSize, 0, Math.PI*2);
            ctx.fill();

            // // Center dot
            // ctx.fillStyle = "black";
            // ctx.beginPath();
            // ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            // ctx.arc(start_stick_pos[0], start_stick_pos[1], 10, 0, Math.PI*2);
            // ctx.fill();


            // Line to outside.
            ctx.beginPath();
            ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            ctx.lineTo(final_stick_pos[0], final_stick_pos[1]);
            ctx.setLineDash([this.stickSize/21, 3*this.stickSize/21]);
            ctx.lineWidth = this.stickSize/20;
            ctx.lineCap = "round";
            ctx.strokeStyle = "#44449955";
            ctx.stroke();

            // Background
            ctx.fillStyle = "#44444422";
            ctx.beginPath();
            ctx.moveTo(final_stick_pos[0], final_stick_pos[1]);
            ctx.arc(final_stick_pos[0], final_stick_pos[1], this.stickSize/5, 0, Math.PI*2);
            ctx.fill();


            // ctx.beginPath();

        }

        
    }

    input(evt: PointerEvent) {

        let wWidth = window.innerWidth
        let wHeight = window.innerHeight

        let scaledX = evt.pageX / wWidth;
        let scaledY = evt.pageY / wHeight;

        // console.log(evt.type, evt.pointerId)
        if (evt.type == "pointerdown") {
            // this.pointerDownPos[evt.pointerId] = {startX: scaledX, startY: scaledY, type: "sticks"}
            // loop over and try to make it a button. if not, try to make it a stick.


            // If we have to make it a stick.
            let stick_idx = (scaledX > 0.5)?1:0;
            this.layout.sticks[stick_idx] = {x: scaledX, y: scaledY, id: evt.pointerId};
            (evt.target as HTMLElement).setPointerCapture(evt.pointerId);

        }
        if (evt.type == "pointerup") {
            // delete this.pointerDownPos[evt.pointerId];
            for (let [button_idx, button] of this.layout.buttons.entries()) {
                if (button?.id == evt.pointerId) {
                    button.id = undefined;
                    screenControllerVirtual.buttons[button_idx].pressed = false;
                }
            }

            for (let [sticks_idx, stick] of this.layout.sticks.entries()) {
                if (stick?.id == evt.pointerId) {
                    stick.id = undefined;
                    screenControllerVirtual.axes[(sticks_idx-0)*2] = 0;
                    screenControllerVirtual.axes[(sticks_idx-0)*2+1] = 0;
                }
            }
        }

        // if (evt.type == "pointermove") {
        for (let [sticks_idx, stick] of this.layout.sticks.entries()) {
            if (stick?.id == evt.pointerId) {
                let [deltaX, deltaY] = [
                    (evt.pageX - stick.x*wWidth) / this.stickSize,
                    (evt.pageY - stick.y*wHeight) / this.stickSize,
                ];

                let dist_div = Math.max(Math.sqrt(deltaX**2 + deltaY**2), 1);

                const clamp = (delta: number) => Math.min(Math.max((delta/dist_div)*32768, -32768), 32767);
                
                screenControllerVirtual.axes[(sticks_idx-0)*2+0] = clamp(deltaX);
                screenControllerVirtual.axes[(sticks_idx-0)*2+1] = clamp(deltaY);

                screenControllerVirtual.timestamp = performance.now();
            }
        }
        // }

        this.paintCanvas(evt.target as HTMLCanvasElement);
    }
}

export let onScreenGamepad = new OnScreenGamepad();