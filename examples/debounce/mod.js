import { HyperEvents } from "hyperevents";
const hyperEvents = new HyperEvents({
    host: document,
    eventNames: ["input"],
});
hyperEvents.connect();
const section = document.querySelector("section");
document.addEventListener("#action", function (e) {
    let { type, target } = e.action;
    if ("display_input" === type && target instanceof HTMLInputElement) {
        section?.setHTMLUnsafe(target.value);
    }
});
