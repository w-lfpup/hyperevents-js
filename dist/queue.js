import memory from "./memory.js";
export function queued(dispatchParams, atom) {
    let { target, event, infix } = dispatchParams;
    let queueAttr = target.hasAttribute(`${event.type}${infix}queue`);
    if (queueAttr)
        memory.queue.enqueue(atom);
    return queueAttr;
}
