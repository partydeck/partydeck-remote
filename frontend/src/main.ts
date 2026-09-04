import { mount } from "svelte";
import "./app.css";
import App from "./App.svelte";

const app = mount(App, {
    target: document.getElementById("app")!,
});

// console.log("AAA")
import a from "./lib/helper/key_translation"
console.log(a.a);

export default app;
