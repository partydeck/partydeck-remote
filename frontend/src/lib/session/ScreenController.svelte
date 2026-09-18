<script lang="ts">
    import { translateKeyEvt } from "../controls/keyTranslation";
    import { translateMouseEvent } from "../controls/mouse";
    import { client } from "./client.svelte";

    let inputSurface = $state<HTMLCanvasElement>();

    export async function focus() {
        await navigator?.keyboard?.lock();
        await inputSurface?.requestPointerLock();
    }

    const keyEvent = (evt: KeyboardEvent) => {
        const input = translateKeyEvt(evt);
        if (input) client.session.send(input);
    };

    const mouseEvent = (evt: MouseEvent) => {
        for (let inputs of translateMouseEvent(evt)) {
            client.session.send(inputs);
        }
    };
</script>

<svelte:window onkeydown={keyEvent} onkeyup={keyEvent} />

<canvas
    bind:this={inputSurface}
    tabindex="0"
    aria-label="Move yo mouse here. If you are blind why are you using this app"
    onclick={focus}
    onmouseup={mouseEvent}
    onmousedown={mouseEvent}
    onmousemove={mouseEvent}
></canvas>
