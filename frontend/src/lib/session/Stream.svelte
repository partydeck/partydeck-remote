<script lang="ts">
    import {
    ArrowLeft,
        ArrowsPointingOut,
        Cog6Tooth,
        Icon,
        Variable,
    } from "svelte-hero-icons";
    import { translateKeyEvt } from "../controls/keyTranslation";
    import { translateMouseEvent } from "../controls/mouse";
    import Button from "../ui/Button.svelte";
    import ButtonGroup from "../ui/ButtonGroup.svelte";
    import { client } from "./client.svelte";
    import { Session } from "./session.svelte";
    import {onScreenGamepad} from "../controls/onScreenGamepad"
    import "../controls/controls"

    interface Props {
        session: Session;
        selectedStream: number | undefined
    }

    let { session, selectedStream = $bindable() }: Props = $props();

    let video = $state<HTMLVideoElement>();
    let inputSurface = $state<HTMLCanvasElement>();

    async function focusStream() {
        await navigator?.keyboard?.lock();
        await inputSurface?.requestPointerLock();
    }

    async function fullscreenStream() {
        focusStream();
        // video?.requestFullscreen();
        inputSurface?.requestFullscreen();
    }

    $effect(() => {
        if (session.mediaStream && video) {
            video.srcObject = session.mediaStream;
        }
    });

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

<!--svelte-ignore a11y_click_events_have_key_events-->
<div class="stream-container">
    <!--svelte-ignore a11y_no_static_element_interactions-->
    <div class="video-container">
        {#if session.mediaStream}
            <video
                bind:this={video}
                autoplay
                muted
                playsinline
                tabindex="-1"
                controls={false}
            ></video>

            <canvas
                bind:this={inputSurface}
                tabindex="0"
                aria-label="Move yo mouse here."
                // onclick={focusStream}
                // onmouseup={mouseEvent}
                // onmousedown={mouseEvent}
                // onmousemove={mouseEvent}

                onpointerdown={(e) => {onScreenGamepad.input(e)}}
                onpointermove={(e) => {onScreenGamepad.input(e)}}
                onpointerup={(e) => {onScreenGamepad.input(e)}}
                style="touch-action: none"
            >
            </canvas>
        {:else}
            <div>
                <p>Loading or shi</p>
            </div>
        {/if}
    </div>

    <div class="stream-controls">
        <ButtonGroup>
            <Button size="md-square" radius="full" onclick={() => {selectedStream = undefined}}>
                <Icon src={ArrowLeft} solid size="28" />
            </Button>
            <Button size="md-square" radius="full">
                <Icon src={Cog6Tooth} solid size="28" />
            </Button>
            <Button size="md-square" radius="full" onclick={() => {onScreenGamepad.layoutMode = !onScreenGamepad.layoutMode; console.log(onScreenGamepad.layoutMode)}}>
                <Icon src={Variable} solid size="28" />
            </Button>
            <Button size="md-square" radius="full" onclick={fullscreenStream}>
                <Icon src={ArrowsPointingOut} solid size="28" />
            </Button>
        </ButtonGroup>
    </div>
</div>

<style>
    .stream-container {
        width: 100vw;
        height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: calc(var(--spacing) * 4);
        gap: calc(var(--spacing) * 4);
        min-height: 0;
    }

    .video-container {
        max-width: 100%;
        max-height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 0;
    }

    video {
        width: 100%;
        height: 100%;
        user-select: none;
        pointer-events: none;
        border-radius: var(--radius-xl);
        min-height: 0;
    }

    canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        outline: none;
    }

    .stream-controls {
        position: relative;
        display: flex;
        flex-direction: row;
        border-radius: 9999px;
        padding: calc(var(--spacing) * 1);
        gap: calc(var(--spacing) * -2);
        z-index: 0;
    }
</style>
