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
    <input
        type="text"
        bind:value
        class={["input", sizes[size]]}
        autofocus
        {...rest}
    />
</label>

<style>
    .input-label {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing));
    }

    .input {
        background: var(--color-container-1);
        color: var(--color-on-container);
        border-radius: var(--radius-md);
        box-shadow: 0 1px 0 0 inset var(--color-mist-700);
        border: 1px solid var(--color-mist-950);

        &:focus {
            outline: none;
        }
    }

    .input-md {
        padding: calc(var(--spacing) * 1.5) calc(var(--spacing) * 3);
    }

    .input-lg {
        padding: calc(var(--spacing) * 2.5) calc(var(--spacing) * 5);
    }
</style>
