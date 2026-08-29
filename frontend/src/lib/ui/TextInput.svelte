<script lang="ts">
    import type { ClassValue, HTMLInputAttributes } from "svelte/elements";

    const sizes = {
        md: "input-md",
        lg: "input-lg",
    };

    interface Props extends Omit<HTMLInputAttributes, "size"> {
        label?: string;
        affixes?: boolean;
        size?: keyof typeof sizes;
        class?: ClassValue;
    }

    let {
        value = $bindable(),
        size = "md",
        label,
        affixes = true,
        class: clazz,
        ...rest
    }: Props = $props();
</script>

<label class={["input-label", clazz]}>
    {#if label}
        <span class={[!affixes && "hidden sr-only:block"]}>{label}</span>
    {/if}
    <input type="text" bind:value class={["input", sizes[size]]} {...rest} />
</label>

<style>
    .input-label {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing));
    }

    .input {
        background-color: var(--color-container-1);
        border-radius: var(--radius-lg);
        border: 1px solid var(--color-border-1);

        &:focus {
            outline: none;
        }
    }

    .input-md {
        padding: calc(var(--spacing) * 1.5) calc(var(--spacing) * 3);
    }

    .input-lg {
        padding: calc(var(--spacing) * 1.75) calc(var(--spacing) * 4);
    }
</style>
