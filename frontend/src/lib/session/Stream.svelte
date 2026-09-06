<script lang="ts">
    import { Session } from "./session.svelte";

    interface Props {
        session: Session;
    }

    let { session }: Props = $props();

    let video = $state<HTMLVideoElement>();

    $effect(() => {
        if (session.mediaStream && video) {
            video.srcObject = session.mediaStream;
        }
    });
</script>

<div class="stream-container">
    {#if session.mediaStream}
        <video bind:this={video}></video>
    {:else}
        Loading or shi
    {/if}
</div>

<style>
</style>
