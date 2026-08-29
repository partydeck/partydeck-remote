<script lang="ts">
    import { ArrowRight, Icon } from "svelte-hero-icons";
    import { session } from "../session/session.svelte";
    import Button from "../ui/Button.svelte";
    import TextInput from "../ui/TextInput.svelte";

    let code = $state<string>("");

    function submit() {
        session.init(code);
    }
</script>

<div class="join-session flex-1">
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
