<script lang="ts">
    import "./app.css";
    import JoinSession from "./lib/pages/JoinSession.svelte";

    let view = $state<"enter-code">("enter-code");
</script>

<div class="shell">
    {#if view == "enter-code"}
        <JoinSession />
    {/if}
</div>

<style>
    .shell {
        min-height: 100dvh;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
    }
</style>
