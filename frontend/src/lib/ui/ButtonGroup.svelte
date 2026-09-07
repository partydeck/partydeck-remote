<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        children: Snippet;
    }

    let { children }: Props = $props();
</script>

<div class="button-group">
    {@render children?.()}
</div>

<style>
    .button-group {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: calc(var(--spacing));
        background-color: var(--color-container-1);
        border: 1px solid var(--color-border-1);
        border-radius: 999px;
    }
</style>
