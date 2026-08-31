<script lang="ts">
    import { client } from "../session/client.svelte";

    // does it almost feel like
    // nothing's changed at all?

    let instances = $derived(
        client.session.remoteStatus?.instances ?? [
            {
                alive: true,
                color: [255, 0, 0, 255],
                id: 1,
                name: "Bih",
            },
            {
                alive: true,
                color: [0, 255, 0, 255],
                id: 2,
                name: "Bih 2",
            },
        ],
    );
</script>

<div class="session-layout">
    {#if !instances}
        WHERE ARE THEY???
    {:else}
        <div class="instances-grid">
            {#each instances as instance}
                <div
                    class="instance"
                    style="--border-color: rgb({instance.color[0]}
                        {instance.color[1]}
                        {instance.color[2]});"
                >
                    {instance.name}
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .session-layout {
        padding: calc(var(--spacing) * 8);
    }

    .instances-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: calc(var(--spacing) * 4);
    }

    .instance {
        padding: calc(var(--spacing) * 6);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: calc(var(--spacing) * 96);
        background: linear-gradient(
            to bottom,
            var(--color-container-1) 20%,
            --alpha(var(--border-color) / 20%)
        );
        border-radius: var(--radius-2xl);
        font-size: var(--text-2xl);
        letter-spacing: var(--tracking-tight);
        font-weight: var(--font-weight-medium);

        border: 1px solid --alpha(var(--border-color) / 50%);
    }
</style>
