<script lang="ts">
    import "./app.css";
    import JoinSession from "./lib/pages/JoinSession.svelte";
    import Session from "./lib/pages/Session.svelte";
    import { client } from "./lib/session/client.svelte";

    let view = $derived<"enter-code" | "running-session">(
        !client.ready ? "enter-code" : "running-session",
    );
</script>

<div class="shell">
    {#if view == "enter-code"}
        <JoinSession />
    {:else if view == "running-session"}
        <Session />
    {/if}
</div>

<style>
    .shell {
        min-height: 100dvh;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        background-color: var(--color-bg);
    }
</style>
