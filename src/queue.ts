import type { DispatchParams, Atom } from "./type_flyweight.js";

import memory from "./memory.js";

// There should be a check here
export function queued(dispatchParams: DispatchParams, atom: Atom): boolean {
	let { target, event, infix } = dispatchParams;

	let queueAttr = target.hasAttribute(`${event.type}${infix}queue`);
	if (queueAttr) memory.queue.enqueue(atom);

	return queueAttr;
}
