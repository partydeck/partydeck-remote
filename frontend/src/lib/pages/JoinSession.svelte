<script lang="ts">
    import type { IconSource } from "svelte-hero-icons";
    import {
        ArrowPath,
        ArrowRight,
        Icon,
        ServerStack,
        Wifi,
    } from "svelte-hero-icons";
    import { session } from "../session/session.svelte";
    import Button from "../ui/Button.svelte";
    import TextInput from "../ui/TextInput.svelte";

    let code = $state<string>("");

    function submit() {
        session.init(code);
    }
</script>

<div class="join-session flex-1">
    {#if session.state == "waiting"}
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
                bind:value={code}
            />
            <Button
                color="primary"
                size="md-square"
                class="peer-invalid:opacity-50"
            >
                <Icon mini size="20" src={ArrowRight} />
            </Button>
        </form>
    {:else}
        {#snippet step(
            state: "ready" | "rtc" | "waiting" | "connecting",
            body: string,
            icon?: IconSource,
        )}
            {let active = $derived(state == session.state)}
            {#if active}
                <div class="flex flex-row items-center gap-2 w-64">
                    <div
                        class={[
                            "rounded-xl w-9 h-9 grid place-items-center",
                            active ? "bg-accent text-on-accent" : "bg-zinc-800",
                        ]}
                    >
                        <div class={[active && "animate-spin", "w-6 h-6"]}>
                            <Icon src={active ? ArrowPath : icon} mini />
                        </div>
                    </div>
                    <div class="font-medium text-lg tracking-tight">
                        {body}
                    </div>
                </div>
            {/if}
        {/snippet}

        {@render step("rtc", "Starting WebRTC", Wifi)}
        {@render step("connecting", "Connecting to server", ServerStack)}
    {/if}
    <div class="flex flex-row gap-4">
        <button onclick={() => (session.state = "waiting")}>waiting</button>
        <button onclick={() => (session.state = "rtc")}>rtc</button>
        <button onclick={() => (session.state = "connecting")}
            >connecting</button
        >
        <button onclick={() => (session.state = "ready")}>ready</button>
    </div>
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
