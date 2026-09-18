<script lang="ts">
    import {
        ArrowLeft,
        ArrowsPointingOut,
        Cog6Tooth,
        Icon,
        Variable,
    } from "svelte-hero-icons";
    import "../controls/controls";
    import { onScreenGamepad } from "../controls/onScreenGamepad";
    import Button from "../ui/Button.svelte";
    import ButtonGroup from "../ui/ButtonGroup.svelte";
    import ScreenController from "./ScreenController.svelte";
    import { Session } from "./session.svelte";

    interface Props {
        session: Session;
        selectedStream: number | undefined;
    }

    let { session, selectedStream = $bindable() }: Props = $props();

    let video = $state<HTMLVideoElement>();
    let controller = $state<{ focus?: () => void }>();

    async function fullscreenStream() {
        controller?.focus?.();
        video?.requestFullscreen();
    }

    $effect(() => {
        if (session.mediaStream && video) {
            video.srcObject = session.mediaStream;
        }
    });
</script>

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

            <ScreenController bind:this={controller} />
        {:else}
            <div>
                <p>Loading or shi</p>
            </div>
        {/if}
    </div>

    <div class="stream-controls">
        <ButtonGroup>
            <Button
                size="md-square"
                radius="full"
                onclick={() => {
                    selectedStream = undefined;
                }}
            >
                <Icon src={ArrowLeft} solid size="28" />
            </Button>
            <Button size="md-square" radius="full">
                <Icon src={Cog6Tooth} solid size="28" />
            </Button>
            <Button
                size="md-square"
                radius="full"
                onclick={() => {
                    onScreenGamepad.layoutMode = !onScreenGamepad.layoutMode;
                    console.log(onScreenGamepad.layoutMode);
                }}
            >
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
