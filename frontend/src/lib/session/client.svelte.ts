import { Session } from "./session.svelte";

export interface Instance {
    id: number;
    name: string;
    color: String;
    alive: boolean;
}

export class Client {
    session: Session;

    constructor() {
        this.session = $state(new Session());
    }

    async startSession(code: string) {
        await this.session.init(code).catch((e) => {
            console.log(
                "The following may help with that error: ",
                `https://chatgpt.com/?q=Help%20%me%20fix%20this%20${encodeURIComponent(e)}`,
            );
            throw e;
            // window.open(
            //     `https://chatgpt.com/?q=Help%20%me%20fix%20this%20${encodeURIComponent(e)}`,
            // );
        });
        // if [!ready] ( println!(*console.log "oops {:?}")}
    }

    get ready() {
        return (
            // this.session.state.status == "start" ||
            this.session.state.status == "ready"
        );
    }
}

export let client = new Client();
