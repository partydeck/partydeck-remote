import { Session } from "../session/session.svelte";

interface Props {
    session: Session;
}

let { session }: Props = $props();

// session.send()
