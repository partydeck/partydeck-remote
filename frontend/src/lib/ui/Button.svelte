<script lang="ts">
    import type { Snippet } from "svelte";
    import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";

    const colors = {
        primary: "btn-primary",
        secondary: "btn-secondary",
    };

    const sizes = {
        md: "btn-md",
        "md-square": "btn-md-square",
    };

    interface Props extends HTMLButtonAttributes {
        color?: keyof typeof colors;
        size?: keyof typeof sizes;
        children?: Snippet;
        class?: ClassValue;
    }

    let {
        color = "primary",
        size = "md",
        children,
        class: clazz,
        ...rest
    }: Props = $props();
</script>

<button class={["btn", colors[color], sizes[size], clazz]} {...rest}>
    {@render children?.()}
</button>

<style>
    .btn {
        font-size: var(--text-sm);
        border-radius: var(--radius-lg);
        height: max-content;
        width: max-content;
    }

    .btn-primary {
        background-color: var(--color-accent);
        color: var(--color-on-accent);

        &:hover {
            filter: brightness(90%);
        }

        &:active {
            filter: brightness(80%);
        }
    }

    .btn-md {
        padding: calc(var(--spacing) * 1.5) calc(var(--spacing) * 2);
    }

    .btn-md-square {
        padding: calc(var(--spacing) * 2.5) calc(var(--spacing) * 2.5);
        aspect-ratio: 1 / 1;
    }
</style>
