import { HyperEvents } from "hyperevents";
const hyperEvents = new HyperEvents({
    host: document,
    eventNames: ["click"],
});
hyperEvents.connect();
