<script lang="ts">
    import { type IconSource, Icon } from "svelte-hero-icons";

    interface Props {
        icon: IconSource;
        title: string;
        body: string;
    }

    let { icon, title, body }: Props = $props();
</script>

<div class="placeholder">
    <div class="placeholder-icon">
        <Icon src={icon} size="20" solid />
    </div>
</div>

<style>
    .placeholder {
        display: flex;
        flex-direction: row;
        gap: calc(var(--spacing) * 2);
    }

    .placeholder-icon {
        background-color: var(--color-container-1);
    }
</style>
