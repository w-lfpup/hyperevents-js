import { HyperEvents } from "hyperevents";
const hyperEvents = new HyperEvents({
    host: document,
    eventNames: ["click"],
});
hyperEvents.connect();
let count = 0;
let span = document.querySelector("span");
document.addEventListener("#action", function (e) {
    if (!span)
        return;
    let { type } = e.action;
    if ("increase_count" === type) {
        count += 1;
        span.textContent = count.toString();
    }
});
