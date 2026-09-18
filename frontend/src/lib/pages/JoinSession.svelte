<script lang="ts">
    import {
        ArrowLeft,
        ArrowPath,
        ArrowRight,
        Check,
        ExclamationTriangle,
        Icon,
    } from "svelte-hero-icons";
    import { client } from "../session/client.svelte";
    import type { State } from "../session/session.svelte";
    import Button from "../ui/Button.svelte";
    import TextInput from "../ui/TextInput.svelte";

    let code = $state<string>("");

    function submit() {
        client.startSession(code);
    }

    const messages: Record<State["status"], string> = {
        preconnect: "",
        "rtc-load": "Starting RTC",
        ice: "Gathering ICE candidates",
        "websocket-connect": "Connecting to control server",
        "websocket-response": "Waiting for host connection",
        rtc: "Connecting via WebRTC",
        control: "Waiting for controls",
        status: "Waiting for remote status",
        start: "Waiting for host to start session",
        ready: "Ready",
        failed: "Uh oh",
    };
</script>

<div class="join-session flex-1">
    {#if client.session.state.status == "preconnect"}
        <h1 class="header">Enter code</h1>
        <form
            onsubmit={(e) => {
                e.preventDefault();
                submit();
            }}
            class="flex flex-row gap-2 items-end"
        >
            <TextInput
                label="Enter code"
                placeholder="ABC123"
                size="lg"
                oninput={() => (code = code?.toUpperCase())}
                class="peer"
                minlength={6}
                maxlength={6}
                required
                affixes={false}
                bind:value={code}
            />
            <Button
                color="primary"
                size="lg-square"
                class="peer-invalid:opacity-50"
            >
                <Icon mini size="20" src={ArrowRight} />
            </Button>
        </form>
    {:else}
        {#if client.session.state.status == "failed"}
            {client.session.state.message}
        {/if}
        <div class="flex flex-col gap-8 items-center">
            <div class="flex flex-row items-center gap-2">
                <div
                    class={[
                        "rounded-xl w-9 h-9 grid place-items-center",
                        "text-zinc-400",
                    ]}
                >
                    {#if client.session.state.status == "start" || client.session.state.status == "failed"}
                        <div class={["w-6 h-6"]}>
                            <Icon
                                src={{
                                    start: Check,
                                    failed: ExclamationTriangle,
                                }[client.session.state.status]}
                                mini
                            />
                        </div>
                    {:else}
                        <div class={["animate-spin", "w-6 h-6"]}>
                            <Icon src={ArrowPath} mini />
                        </div>
                    {/if}
                </div>
                <div class="flex flex-col">
                    {#if client.session.state.status == "start"}
                        <div class="font-medium text-lg tracking-tight">
                            Connected!
                        </div>
                    {:else}
                        <div class="font-medium text-lg tracking-tight">
                            Connecting
                        </div>
                    {/if}

                    {#if client.session.state.status == "ice"}
                        <div class="text-sm text-zinc-400">
                            {messages[client.session.state.status] +
                                " - " +
                                client.session.iceCanidateCount}
                        </div>
                    {:else}
                        <div class="text-sm text-zinc-400">
                            {messages[client.session.state.status]}
                        </div>
                    {/if}

                    <!-- TODO add a "skip" button after a single ice canidate is avaliable so people can try to just skip to the connection with less ice canidates. The channel may fail, but oh well, you took that risk. -->
                </div>
            </div>

            {#if client.session.state.status == "ice"}
                <Button
                    size="md"
                    radius="md"
                    color="primary"
                    onclick={() => client.session.finishIceGathering?.()}
                >
                    Skip gathering
                </Button>
            {:else}
                <Button
                    size="md"
                    radius="md"
                    color="secondary"
                    onclick={() => {
                        client.session.closeSession();
                    }}
                    icon={ArrowLeft}
                >
                    Back
                </Button>
            {/if}
        </div>
    {/if}
</div>

<style>
    .header {
        font-size: var(--text-2xl);
        letter-spacing: var(--tracking-tighter);
    }

    .join-session {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: calc(var(--spacing) * 4);
    }
</style>
