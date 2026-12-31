import { HyperEvents } from "hyperevents";
const hyperEvents = new HyperEvents({
    host: document,
    eventNames: ["click"],
});
hyperEvents.connect();
let section = document.querySelector("section");
document.addEventListener("#json", function (e) {
    let { requestState: rs } = e;
    if ("resolved" === rs.status) {
        section?.setHTMLUnsafe(rs.json);
    }
});
