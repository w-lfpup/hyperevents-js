import { HyperEvents } from "hyperevents";
const hyperEvents = new HyperEvents({
    host: document,
    eventNames: ["click"],
});
hyperEvents.connect();
const ul = document.querySelector("ul");
document.addEventListener("#action", function (e) {
    let { timeStamp, type } = e.action.event;
    const li = document.createElement("li");
    li.textContent = `action occured at <${timeStamp.toFixed(2)}> on <${type}>`;
    ul?.append(li);
});
