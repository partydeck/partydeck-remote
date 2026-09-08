<script lang="ts">
    import {
        ArrowsPointingOut,
        Cog6Tooth,
        Icon,
        Variable,
    } from "svelte-hero-icons";
    import Button from "../ui/Button.svelte";
    import ButtonGroup from "../ui/ButtonGroup.svelte";
    import { Session } from "./session.svelte";
    import { containerKeyEventCB, containerMouseEventCB } from "../helper/controls";

    interface Props {
        session: Session;
    }

    let { session }: Props = $props();

    let videoContainer = $state<HTMLDivElement>();
    let video = $state<HTMLVideoElement>();

    async function focusStream() {
        let a = navigator?.keyboard?.lock();
        if (a) await a;
        let b = videoContainer?.requestPointerLock();
        if (b) await b;
    }

    async function fullscreenStream() {
        focusStream();
        videoContainer?.requestFullscreen();
    }

    $effect(() => {
        if (session.mediaStream && video) {
            video.srcObject = session.mediaStream;
        }
    });
</script>

<svelte:window 
    onkeydown={containerKeyEventCB}
    onkeyup={containerKeyEventCB}
/>
<!--svelte-ignore a11y_click_events_have_key_events-->
<div class="stream-container">
<!--svelte-ignore a11y_no_static_element_interactions-->
    <div 
        class="video-container" 
        bind:this={videoContainer}

        onmouseup={containerMouseEventCB}
        onmousedown={containerMouseEventCB}
        onmousemove={containerMouseEventCB}
        // onpointermove={containerPointerEventCB}
        // onpointerup={containerPointerEventCB}
        // onpointerdown={containerPointerEventCB}
        >
        {#if session.mediaStream}
            <video
                bind:this={video}
                onclick={focusStream}
                autoplay
                muted
                playsinline
            ></video>
        {:else}
            <div>
                <p>
                    Loading or shi
                </p>
            </div>
        {/if}
    </div>

    <div class="stream-controls">
        <ButtonGroup>
            <Button size="md-square" radius="full">
                <Icon src={Cog6Tooth} solid size="28" />
            </Button>
            <Button size="md-square" radius="full">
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
        min-width: 100vw;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: calc(var(--spacing) * 4);
        gap: calc(var(--spacing) * 4);
    }


    .video-container {
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .video-container > * {
        background-color: darkslategrey;
    }

    video {
        border-radius: var(--radius-xl);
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
