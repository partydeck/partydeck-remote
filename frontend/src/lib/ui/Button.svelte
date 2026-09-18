<script lang="ts">
    import type { Snippet } from "svelte";
    import { Icon, type IconSource } from "svelte-hero-icons";
    import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";

    const colors = {
        primary: "btn-primary",
        secondary: "btn-secondary",
    };

    const sizes = {
        md: "btn-md",
        lg: "btn-lg",
        "md-square": "btn-md-square",
        "lg-square": "btn-lg-square",
    };

    const radii = {
        none: "",
        md: "rounded-md",
        lg: "rounded-lg",
        full: "rounded-full",
    };

    interface Props extends HTMLButtonAttributes {
        color?: keyof typeof colors;
        size?: keyof typeof sizes;
        radius?: keyof typeof radii;
        icon?: IconSource;
        children?: Snippet;
        class?: ClassValue;
    }

    let {
        color = "secondary",
        size = "lg",
        radius = "md",
        icon,
        children,
        class: clazz,
        ...rest
    }: Props = $props();
</script>

<button
    class={["btn", colors[color], sizes[size], radii[radius], clazz]}
    {...rest}
>
    {#if icon}
        <Icon src={icon} size="18" mini class="text-mist-400" />
    {/if}
    {@render children?.()}
</button>

<style>
    .btn {
        font-size: var(--text-sm);
        height: max-content;
        width: max-content;
        cursor: pointer;
        background-clip: padding-box;
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: calc(var(--spacing) * 1);
        font-weight: var(--font-weight-medium);
    }

    .btn-primary {
        background-color: var(--color-accent);
        color: var(--color-on-accent);
        box-shadow: 0px 1.5px 0px 0px inset var(--color-mist-50);
        border: 1px solid var(--color-dark-accent);

        &:hover {
            filter: brightness(80%);
        }

        &:active {
            transition: 0s;
            filter: brightness(70%);
        }
    }

    .btn-secondary {
        background-color: var(--color-container-1);
        border: 1px solid var(--color-mist-950);
        box-shadow: 0 1px 0 0px inset var(--color-mist-600);
        color: var(--color-on-container);

        &:hover {
            background-color: var(--color-container-0);
            color: var(--color-text-base);
        }
    }

    .btn-md {
        padding: calc(var(--spacing) * 1.5) calc(var(--spacing) * 2);
    }

    .btn-lg {
        padding: calc(var(--spacing) * 2.5) calc(var(--spacing) * 3);
    }

    .btn-md-square {
        padding: calc(var(--spacing) * 2.5) calc(var(--spacing) * 2.5);
        aspect-ratio: 1 / 1;
    }

    .btn-lg {
        padding: calc(var(--spacing) * 2.5) calc(var(--spacing) * 3);
    }

    .btn-lg-square {
        padding: calc(var(--spacing) * 3) calc(var(--spacing) * 3);
        aspect-ratio: 1 / 1;
    }
</style>
