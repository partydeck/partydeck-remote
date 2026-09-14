<script lang="ts">
    import { client } from "../session/client.svelte";
    import Stream from "../session/Stream.svelte";

    // does it almost feel like
    // nothing's changed at all?

    let instances = $derived(
        client.session.remoteStatus?.instances ?? [],
    );
    let instances_previews = $derived(
        client.session.remotePreviews ?? {},
    );

    let selectedStream = $state<number>();
    $effect(() => {
        selectedStream;
        // Todo should we have a option for enable / disable video stream here?
        client.session.send({ type: "select", id: selectedStream });
    });
    $effect(() => { // TODO may run too often
        client.session.remoteStatus;
        
        let selectedInstanceAlive = client.session.remoteStatus && 
            client.session.remoteStatus?.instances.some((instance) => {
            return instance.id == selectedStream && instance.alive
        })

        if (!selectedInstanceAlive && selectedStream != undefined) selectedStream = undefined;
    })

    let update_preview_interval: number | undefined = undefined;
    $effect(() => {
        client.session.remoteStatus?.instances;
        selectedStream;

        // console.log("B", selectedStream, client.session.remoteStatus?.instances, update_preview_interval);

        if (selectedStream != undefined || client.session.remoteStatus?.instances == undefined) {
            if (update_preview_interval != undefined) {
                clearInterval(update_preview_interval)
                update_preview_interval = undefined;
            }
        } else {
            let interval_callback = () => {
                if (client.session.remoteStatus?.instances == undefined) return;

                console.log("A")

                for (let instance of client.session.remoteStatus.instances) {
                    client.session.send({
                        type: "request_preview",
                        id: instance.id
                    });
                }
            };

            update_preview_interval ??= (() => {
                setTimeout(interval_callback, 500);
                return setInterval(interval_callback, 5000);
            })()
        }
    })
</script>

<div class="session-layout">
    {#if selectedStream != undefined}
        <div class="session-container">
            <Stream session={client.session} bind:selectedStream={selectedStream} />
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
                        disabled={!instance.alive}
                    >
                        <!-- svelte-ignore a11y_missing_attribute -->
                        <div class="instance-preview"><img src={instances_previews[instance.id]} /></div>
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

        --inst-color-mixed: var(--inst-color);

        &:hover {
            translate: 0% -4px;
            filter: brightness(95%);
            transition: translate 100ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        &:disabled {
            --inst-color-mixed: color-mix(in oklab, var(--inst-color), #000 70%);
            border-bottom: 5px solid red;
            margin-bottom: -5px;
        }
    }
    .instance-preview {
        flex: 1 1;
        background-color: var(--color-container-2);
    }

    .instance-description {
        padding: calc(var(--spacing) * 6);
        border-top: 1px solid var(--color-border-1);
        background: var(--inst-color-mixed);
        color: contrast-color(var(--inst-color-mixed));

        /* background: var(--color-container-1); */
    }

    .session-container {
        flex: 1 1;
    }
</style>
