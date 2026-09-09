<script lang="ts">
    import { client } from "../session/client.svelte";
    import Stream from "../session/Stream.svelte";

    // does it almost feel like
    // nothing's changed at all?

    let instances = $derived(
        client.session.remoteStatus?.instances ?? [
            {
                alive: true,
                color: "#ff0000ff",
                id: 1,
                name: "Bih",
            },
            {
                alive: true,
                color: "#00ff00ff",
                id: 2,
                name: "Bih 2",
            },
            {
                alive: true,
                color: "#0000ffff",
                id: 3,
                name: "Bih 3",
            },
        ],
    );

    let selectedStream = $state<number>();
    $effect(() => {
        selectedStream;

        client.session.send({ type: "select", id: selectedStream });
    });
</script>

<div class="session-layout">
    {#if selectedStream != undefined}
        <div class="session-container">
            <Stream session={client.session} />
        </div>
    {:else}
        {#if !instances}
            WHERE ARE THEY???
        {:else}
            <div class="instances-grid">
                {#each instances as instance}
                    <button
                        onclick={() => (selectedStream = instance.id)}
                        class="instance"
                        style={`--inst-color: ${instance.color}`}
                    >
                        <div class="instance-preview"></div>
                        <div class="instance-description">
                            {instance.name}
                        </div>
                    </button>
                {/each}
            </div>
        {/if}
    {/if}
</div>

<style>
    .instances-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: calc(var(--spacing) * 4);
        padding: calc(var(--spacing) * 8);
    }

    .instance {
        display: flex;
        flex-direction: column;
        height: calc(var(--spacing) * 96);
        border: 1px solid var(--color-border-1);
        border-radius: var(--radius-2xl);
        font-size: var(--text-2xl);
        letter-spacing: var(--tracking-tight);
        font-weight: var(--font-weight-medium);
        overflow: hidden;
        text-align: left;
        cursor: pointer;
        box-shadow: 4px 4px 0 0 var(--color-mist-700);

        transition:
            translate 100ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
            filter 100ms linear;

        &:hover {
            translate: 0% -4px;
            filter: brightness(95%);
            transition: translate 100ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
    }

    .instance-preview {
        flex: 1 1;
        background-color: var(--color-container-2);
    }

    .instance-description {
        padding: calc(var(--spacing) * 6);
        border-top: 1px solid var(--color-border-1);
        background: var(--inst-color);
        color: contrast-color(var(--inst-color));

        /* background: var(--color-container-1); */
    }

    .session-container {
        flex: 1 1;
    }
</style>
