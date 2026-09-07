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

    interface Props {
        session: Session;
    }

    let { session }: Props = $props();

    let video = $state<HTMLVideoElement>();

    function focusStream() {
        video?.requestPointerLock();
    }

    $effect(() => {
        if (session.mediaStream && video) {
            video.srcObject = session.mediaStream;
        }
    });
</script>

<!--svelte-ignore a11y_click_events_have_key_events-->
<!--svelte-ignore a11y_click_events_have_key_events-->
<div class="stream-container">
    {#if session.mediaStream}
        <video
            onclick={focusStream}
            bind:this={video}
            autoplay
            muted
            playsinline
        ></video>
    {:else}
        Loading or shi
    {/if}
    <div class="stream-controls">
        <ButtonGroup>
            <Button size="md-square" radius="full">
                <Icon src={Cog6Tooth} solid size="28" />
            </Button>
            <Button size="md-square" radius="full">
                <Icon src={Variable} solid size="28" />
            </Button>
            <Button size="md-square" radius="full">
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
