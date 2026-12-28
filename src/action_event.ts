declare global {
	interface GlobalEventHandlersEventMap {
		["#action"]: ActionEventInterface;
	}
	interface ElementEventMap {
		["action"]: ActionEventInterface;
	}
}

import type { DispatchParams, Atom } from "./type_flyweight.js";

export interface ActionQueuedInterface {
	status: "queued";
	event: Event;
	formData?: FormData;
	target: EventTarget;
	type: string;
}

export interface ActionCompleteInterface {
	status: "resolved";
	event: Event;
	formData?: FormData;
	target: EventTarget;
	type: string;
}

type ActionStatus = ActionQueuedInterface | ActionCompleteInterface;

export interface ActionEventInterface extends Event {
	action: ActionStatus;
}

export class ActionEvent extends Event implements ActionEventInterface {
	action: ActionStatus;

	constructor(actionStatus: ActionStatus, eventInit?: EventInit) {
		super("#action", eventInit);
		this.action = actionStatus;
	}
}

class Action implements Atom {
	#formData: FormData | undefined = undefined;

	#dispatchParams;

	constructor(dispatchParams: DispatchParams) {
		this.#dispatchParams = dispatchParams;

		let { target } = this.#dispatchParams;
		if (target instanceof HTMLFormElement)
			this.#formData = new FormData(target);
	}

	queue(): void {
		let { dispatchTarget, event, target } = this.#dispatchParams;

		let actionEvent = new ActionEvent({
			status: "queued",
			type: this.#dispatchParams.type,
			formData: this.#formData,
			target,
			event,
		});

		dispatchTarget.dispatchEvent(actionEvent);
	}

	exec(): Promise<void> | undefined {
		if (this.#dispatchParams.abortController?.signal.aborted) return;

		let { dispatchTarget, event, target } = this.#dispatchParams;

		let actionEvent = new ActionEvent({
			status: "resolved",
			type: this.#dispatchParams.type,
			formData: this.#formData,
			target,
			event,
		});

		dispatchTarget.dispatchEvent(actionEvent);
	}
}

export function composeAction(
	dispatchParams: DispatchParams,
): Atom {
	return new Action(dispatchParams);
}
