<script lang="ts">
    import {
        devicePixelRatio,
        innerHeight,
        innerWidth,
    } from "svelte/reactivity/window";
    import { checkAndSendGamepads } from "../controls/controls";
    import { screenControllerVirtual } from "../controls/gamepad";
    import { translateKeyEvt } from "../controls/keyTranslation";
    import { translateMouseEvent } from "../controls/mouse";
    import { client } from "./client.svelte";
    import { DefaultGamepadLayout, type GamepadLayout } from "./gamepad-layout";

    interface Props {
        layoutMode?: boolean;
        touchMode?: boolean;
    }

    let { layoutMode = $bindable(false), touchMode = $bindable(false) }: Props = $props();

    let inputSurface = $state<HTMLCanvasElement>();

    export async function focus() {
        if (!touchMode) {
            await inputSurface?.requestPointerLock();
        }
        await navigator?.keyboard?.lock();
    }

    const keyEvent = (evt: KeyboardEvent) => {
        const input = translateKeyEvt(evt);
        if (input) client.session.send(input);
    };

    const pointerEvent = (evt: PointerEvent) => {
        if (touchMode) {
            input(evt);
        } else {
            for (let inputs of translateMouseEvent(evt)) {
                client.session.send(inputs);
            }
            paintCanvas(evt.target as HTMLCanvasElement);
        }
    };

    function minScale(size: number): number {
        return (
            size *
            Math.min(innerWidth.current ?? 0, innerHeight.current ?? 0) *
            (devicePixelRatio.current ?? 0)
        );
    }

    let layout = $state<GamepadLayout>(DefaultGamepadLayout);
    let stickSize = $derived(minScale(1 / 20));

    function paintCanvas(canvas: HTMLCanvasElement) {
        let wWidth = window.innerWidth;
        let wHeight = window.innerHeight;

        canvas.width = wWidth;
        canvas.height = wHeight;

        let ctx = canvas.getContext("2d", { alpha: true });
        if (!ctx) return;

        if (!touchMode) return;

        for (let [sticks_idx, stick] of layout.sticks.entries()) {
            if (stick?.pid == undefined) continue;
            let stickMotion: [number, number] = [
                screenControllerVirtual.axes[sticks_idx * 2 + 0] / 32768,
                screenControllerVirtual.axes[sticks_idx * 2 + 1] / 32768,
            ];

            let start_stick_pos = [stick.x * wWidth, stick.y * wHeight];
            let final_stick_pos = [
                start_stick_pos[0] + stickMotion[0] * stickSize,
                start_stick_pos[1] + stickMotion[1] * stickSize,
            ];

            ctx.save();

            // Background
            ctx.beginPath();
            ctx.fillStyle = "#00000022";
            ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            ctx.arc(
                start_stick_pos[0],
                start_stick_pos[1],
                stickSize,
                0,
                Math.PI * 2,
            );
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
            ctx.setLineDash([stickSize / 21, (3 * stickSize) / 21]);
            ctx.lineWidth = stickSize / 20;
            ctx.moveTo(start_stick_pos[0], start_stick_pos[1]);
            ctx.lineTo(final_stick_pos[0], final_stick_pos[1]);
            ctx.stroke();

            // lil nub
            ctx.beginPath();
            ctx.fillStyle = "#44444422";
            ctx.moveTo(final_stick_pos[0], final_stick_pos[1]);
            ctx.arc(
                final_stick_pos[0],
                final_stick_pos[1],
                stickSize / 5,
                0,
                Math.PI * 2,
            );
            ctx.fill();

            ctx.restore();
        }

        for (let [button_idx, button] of layout.buttons.entries()) {
            if (button == undefined) continue;

            ctx.save();

            ctx.beginPath();
            ctx.fillStyle = `hsl(${(button_idx / 15) * 360}deg, 50%, 50%)`;
            ctx.roundRect(
                button.x * wWidth,
                button.y * wHeight,
                minScale(button?.w),
                minScale(button?.h),
                minScale(0.01),
            );
            ctx.fill();

            ctx.beginPath();
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "black";
            ctx.font = `${minScale(0.02)}px sans-serif`;
            ctx.fillText(
                // "ASD",
                button.text,
                button.x * wWidth + minScale(button?.w) / 2,
                button.y * wHeight + minScale(button?.h) / 2,
            );

            ctx.restore();
        }
    }

    function input(evt: PointerEvent) {
        let wWidth = window.innerWidth;
        let wHeight = window.innerHeight;

        let scaledX = evt.pageX / wWidth;
        let scaledY = evt.pageY / wHeight;

        try {
            (evt.target as HTMLElement).setPointerCapture(evt.pointerId);
        } catch {}
        
        if (evt.type == "pointerdown")
            (() => {
                // loop over and try to make it a button. if not, try to make it a stick.

                // Idk now to get a button, because like what size are they?

                for (let [button_idx, button] of layout.buttons.entries()) {
                    if (button == undefined || button?.pid != undefined)
                        continue;

                    if (!(
                        evt.pageX > button.x * wWidth &&
                        evt.pageX < button.x * wWidth + minScale(button.w)
                    ))
                        continue;
                    if (!(
                        evt.pageY > button.y * wHeight &&
                        evt.pageY < button.y * wHeight + minScale(button.h)
                    ))
                        continue;

                    button.pid = evt.pointerId;

                    if (!layoutMode) {
                        screenControllerVirtual.buttons[button_idx].pressed =
                            true;
                        screenControllerVirtual.timestamp = performance.now();
                    }

                    return;
                }

                // If we have to make it a stick.
                let stick_idx = scaledX > 0.5 ? 1 : 0;

                if (layout.sticks[stick_idx].pid != undefined) return;

                layout.sticks[stick_idx] = {
                    x: scaledX,
                    y: scaledY,
                    pid: evt.pointerId,
                };
            })();

        // Pointer move. This is before pointer up, so we get a final update before we unbind.
        for (let [sticks_idx, stick] of layout.sticks.entries()) {
            if (stick?.pid !== evt.pointerId) continue;

            let [deltaX, deltaY] = [
                (evt.pageX - stick.x * wWidth) / stickSize,
                (evt.pageY - stick.y * wHeight) / stickSize,
            ];

            let dist_div = Math.max(Math.sqrt(deltaX ** 2 + deltaY ** 2), 1);

            const clamp = (delta: number) =>
                Math.min(
                    Math.max(Math.round((delta / dist_div) * 32768), -32768),
                    32767,
                );

            screenControllerVirtual.axes[(sticks_idx - 0) * 2 + 0] =
                clamp(deltaX);
            screenControllerVirtual.axes[(sticks_idx - 0) * 2 + 1] =
                clamp(deltaY);

            screenControllerVirtual.timestamp = performance.now();
        }
        for (let [button_idx, button] of layout.buttons.entries()) {
            if (button?.pid !== evt.pointerId) continue;

            if (layoutMode) {
                button.x = (evt.pageX - minScale(button.w) / 2) / wWidth;
                button.y = (evt.pageY - minScale(button.h) / 2) / wHeight;

                button.x = Math.max(
                    0,
                    Math.min(1 - minScale(button.w) / wWidth, button.x),
                );
                button.y = Math.max(
                    0,
                    Math.min(1 - minScale(button.h) / wHeight, button.y),
                );
            }
        }

        if (evt.type == "pointerup") {
            for (let [button_idx, button] of layout.buttons.entries()) {
                if (button?.pid !== evt.pointerId) continue;
                button.pid = undefined;

                if (!layoutMode) {
                    screenControllerVirtual.buttons[button_idx].pressed = false;
                    screenControllerVirtual.timestamp = performance.now();
                }
            }

            for (let [sticks_idx, stick] of layout.sticks.entries()) {
                if (stick?.pid !== evt.pointerId) continue;
                stick.pid = undefined;

                screenControllerVirtual.axes[(sticks_idx - 0) * 2 + 0] = 0;
                screenControllerVirtual.axes[(sticks_idx - 0) * 2 + 1] = 0;
                screenControllerVirtual.timestamp = performance.now();
            }
        }

        paintCanvas(evt.target as HTMLCanvasElement);

        checkAndSendGamepads();
    }
</script>

<svelte:window onkeydown={keyEvent} onkeyup={keyEvent} />

<canvas
    bind:this={inputSurface}
    tabindex="0"
    onclick={focus}
    onpointerup={pointerEvent}
    onpointerdown={pointerEvent}
    onpointermove={pointerEvent}
></canvas>

<style>
    canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        outline: none;
    }
</style>