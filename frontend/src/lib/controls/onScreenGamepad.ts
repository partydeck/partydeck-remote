import { checkAndSendGamepads } from "./controls";
import { screenControllerVirtual } from "./gamepad";

// All xy are 0-1.
type GamepadLayout = {
    // X, Y
    buttons: ({x: number, y: number, w: number, h: number, pid?: number, text: string} | undefined)[] & {length: 17},
    sticks: {x: number, y: number, pid?: number}[] & {length: 2}
}

// Pids are used to denote if a button is currently pressed, and if so, who is pressing it, so when they release, we release the button.
// W and H are values from min(height, width) so its square on any monitor.
const DefaultGamepadLayout: GamepadLayout = {
    buttons: [
        {x: 0.0, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'A'},
        {x: 0.1, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'B'},
        {x: 0.2, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'X'},
        {x: 0.3, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'Y'},
        {x: 0.4, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'LT'},
        {x: 0.5, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'RT'},
        {x: 0.6, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'LT2'},
        {x: 0.7, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'RT2'},
        {x: 0.8, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: 'Select'},
        {x: 0.0, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: 'Start'},
        {x: 0.1, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: 'Lstick'},
        {x: 0.2, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: 'Rstick'},
        {x: 0.3, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: '\u{2191}'},
        {x: 0.4, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: '\u{2193}'},
        {x: 0.5, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: '\u{2190}'},
        {x: 0.6, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: '\u{2192}'},
        {x: 0.7, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: 'Mode'},
    ],
    sticks: [
        {x: 0, y: 0, pid: undefined},
        {x: 0, y: 0, pid: undefined},
    ]
}

function minScale(size: number): number {
    let wWidth = window.innerWidth
    let wHeight = window.innerHeight
    return size * Math.min(wWidth,wHeight)
}

export class OnScreenGamepad {
    layout: GamepadLayout = DefaultGamepadLayout;
    layoutMode: boolean = false;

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
            if (stick?.pid == undefined) continue;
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

            ctx.save();

            // Background
            ctx.beginPath();
            ctx.fillStyle = "#00000022";
            ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            ctx.arc(start_stick_pos[0], start_stick_pos[1], this.stickSize, 0, Math.PI*2);
            ctx.fill();

            // // Center dot
            // ctx.beginPath();
            // ctx.fillStyle = "black";
            // ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            // ctx.arc(start_stick_pos[0], start_stick_pos[1], 10, 0, Math.PI*2);
            // ctx.fill();


            // Line to outside.
            ctx.beginPath();
            ctx.lineCap = "round";
            ctx.strokeStyle = "#44449955";
            ctx.setLineDash([this.stickSize/21, 3*this.stickSize/21]);
            ctx.lineWidth = this.stickSize/20;
            ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            ctx.lineTo(final_stick_pos[0], final_stick_pos[1]);
            ctx.stroke();

            // lil nub
            ctx.beginPath();
            ctx.fillStyle = "#44444422";
            ctx.moveTo(final_stick_pos[0], final_stick_pos[1]);
            ctx.arc(final_stick_pos[0], final_stick_pos[1], this.stickSize/5, 0, Math.PI*2);
            ctx.fill();

            ctx.restore();
        }

        for (let [button_idx, button] of this.layout.buttons.entries()) {
            if (button == undefined) continue;

            ctx.save();


            ctx.beginPath();
            ctx.fillStyle = `hsl(${button_idx/15*360}deg, 50%, 50%)`;
            ctx.roundRect(
                button.x * wWidth ,
                button.y * wHeight,
                minScale(button?.w),
                minScale(button?.h),
                minScale(0.01)
            );
            ctx.fill();

            ctx.beginPath()
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle="black";
            ctx.font = `${minScale(0.02)}px sans-serif`;
            ctx.fillText(
                // "ASD", 
                button.text,
                button.x * wWidth  + minScale(button?.w)/2,
                button.y * wHeight + minScale(button?.h)/2
            );
            

            ctx.restore();
        }        
    }

    input(evt: PointerEvent) {
        let wWidth = window.innerWidth
        let wHeight = window.innerHeight

        let scaledX = evt.pageX / wWidth;
        let scaledY = evt.pageY / wHeight;

        (evt.target as HTMLElement).setPointerCapture(evt.pointerId);


        if (evt.type == "pointerdown") (()=>{
            // loop over and try to make it a button. if not, try to make it a stick.

            // Idk now to get a button, because like what size are they?

            for (let [button_idx, button] of this.layout.buttons.entries()) {
                if (button == undefined || button?.pid != undefined) continue;

                if (!(evt.pageX > button.x * wWidth  && evt.pageX < button.x * wWidth  + minScale(button.w))) continue;
                if (!(evt.pageY > button.y * wHeight && evt.pageY < button.y * wHeight + minScale(button.h))) continue;

                button.pid = evt.pointerId;

                if (!this.layoutMode) {
                    screenControllerVirtual.buttons[button_idx].pressed = true;
                    screenControllerVirtual.timestamp = performance.now();
                }

                return;
            }


            // If we have to make it a stick.
            let stick_idx = (scaledX > 0.5)?1:0;

            if (this.layout.sticks[stick_idx].pid != undefined) return;

            this.layout.sticks[stick_idx] = {x: scaledX, y: scaledY, pid: evt.pointerId};
        })();


        // Pointer move. This is before pointer up, so we get a final update before we unbind.
        for (let [sticks_idx, stick] of this.layout.sticks.entries()) {
            if (stick?.pid !== evt.pointerId) continue;
            
            let [deltaX, deltaY] = [
                (evt.pageX - stick.x*wWidth) / this.stickSize,
                (evt.pageY - stick.y*wHeight) / this.stickSize,
            ];

            let dist_div = Math.max(Math.sqrt(deltaX**2 + deltaY**2), 1);

            const clamp = (delta: number) => Math.min(Math.max(Math.round((delta/dist_div)*32768), -32768), 32767);
            
            screenControllerVirtual.axes[(sticks_idx-0)*2+0] = clamp(deltaX);
            screenControllerVirtual.axes[(sticks_idx-0)*2+1] = clamp(deltaY);

            screenControllerVirtual.timestamp = performance.now();
            
        }
        for (let [button_idx, button] of this.layout.buttons.entries()) {
            if (button?.pid !== evt.pointerId) continue;

            if (this.layoutMode) {
                button.x = (evt.pageX-minScale(button.w)/2) / wWidth;
                button.y = (evt.pageY-minScale(button.h)/2) / wHeight;

                button.x = Math.max(0, Math.min(1-minScale(button.w)/wWidth, button.x));
                button.y = Math.max(0, Math.min(1-minScale(button.h)/wHeight, button.y));
            }
        }



        if (evt.type == "pointerup") {
            for (let [button_idx, button] of this.layout.buttons.entries()) {
                if (button?.pid !== evt.pointerId) continue;
                button.pid = undefined;

                if (!this.layoutMode) {
                    screenControllerVirtual.buttons[button_idx].pressed = false;
                    screenControllerVirtual.timestamp = performance.now();
                }
            }

            for (let [sticks_idx, stick] of this.layout.sticks.entries()) {
                if (stick?.pid !== evt.pointerId) continue;
                stick.pid = undefined;

                screenControllerVirtual.axes[(sticks_idx-0)*2+0] = 0;
                screenControllerVirtual.axes[(sticks_idx-0)*2+1] = 0;
                screenControllerVirtual.timestamp = performance.now();
            }
        }

        
        this.paintCanvas(evt.target as HTMLCanvasElement);

        checkAndSendGamepads();
    }
}

export let onScreenGamepad = new OnScreenGamepad();