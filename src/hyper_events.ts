/*
	Need to find different than kind or type


	action name
	action resposse type
*/

/*
	Need to decouple throttles and abort signals.

	There are instances where you want to throttle
	a group of descendants via parent node

	<nav click:throttle-ms>
		<li><a click:="_html">
		<li><a click:="_html">
	</nav>
*/

import type { DispatchParams, ComposerCallback } from "./type_flyweight.js";

import { composeAction } from "./action_event.js";
import { composeEsModule } from "./esmodule_event.js";
import { composeJson } from "./json_event.js";
import { composeHtml } from "./html_event.js";
import { throttled } from "./throttle.js";
import { debounced } from "./debounce.js";
import { queued } from "./queue.js";
import { composeArrayBuffer } from "./arraybuffer_events.js";

export interface HyperEventsParamsInterface {
	connected?: boolean;
	eventNames: string[];
	host: EventTarget;
	target?: EventTarget;
	infix?: string;
}

export interface HyperEventsInterface {
	connect(): void;
	disconnect(): void;
}

interface ActionAndResponseType {
	action: string;
	hType: string;
}

const hypereventReactions = new Map<string, ComposerCallback>([
	["_esmodule", composeEsModule],
	["_json", composeJson],
	["_html", composeHtml],
	["_arraybuffer", composeArrayBuffer],
	["_action", composeAction],
]);

export class HyperEvents {
	#params: HyperEventsParamsInterface;
	#target: EventTarget;

	constructor(params: HyperEventsParamsInterface) {
		this.#params = params;
		this.#target = params.target ?? params.host;

		if (this.#params.connected) this.connect();
	}

	connect() {
		let { host, eventNames } = this.#params;

		for (let name of eventNames) {
			host.addEventListener(name, this.#dispatch);
		}
	}

	disconnect() {
		let { host, eventNames } = this.#params;

		for (let name of eventNames) {
			host.removeEventListener(name, this.#dispatch);
		}
	}

	#dispatch = this.#unboundDispatch.bind(this);
	#unboundDispatch(event: Event) {
		dispatch(event, this.#target, this.#params.infix);
	}
}

// need a better logic
// every "request" based controller needs it
// actions might be obtuse
// get abort controller

function dispatch(
	event: Event,
	dispatchTarget: EventTarget,
	infix: string = ":",
) {
	let { type } = event;

	for (let target of event.composedPath()) {
		if (!(target instanceof Element)) continue;

		if (target.hasAttribute(`${type}${infix}prevent-default`))
			event.preventDefault();

		if (target.hasAttribute(`${type}${infix}stop-immediate-propagation`))
			return;

		let actionAndResponseType = getActionAndResponseType(
			event,
			target,
			infix,
		);
		if (actionAndResponseType) {
			// has throttle || queue
			// should throttle
			let { throttle, abortController } = throttled({
				target,
				dispatchTarget,
				event,
				infix,
			});

			// find out if debounce update
			if (throttle) continue;

			// then get throttler (abort controller)

			let { action, hType } = actionAndResponseType;
			let dispatchParams: DispatchParams = {
				hType,
				target,
				dispatchTarget,
				type: action,
				infix,
				event,
				abortController,
			};

			// debounce
			if (!debounced(dispatchParams, dispatchEvent))
				dispatchEvent(dispatchParams);
		}

		if (target.hasAttribute(`${type}${infix}stop-propagation`)) return;
	}
}

function getActionAndResponseType(
	event: Event,
	target: Element,
	infix: string,
): ActionAndResponseType | undefined {
	let action = target.getAttribute(`${event.type}${infix}`);
	let hType = target.getAttribute(`${event.type}${infix}htype`);

	// allow es modules without an action type
	if (null === action && hType === "_esmodule")
		return { action: "__untitled-esmodule-action__", hType };
	if (null === action) return;

	// allow actions without an htype
	if (null === hType) return { action, hType: "_action" };
	if (hypereventReactions.has(hType)) return { action, hType };
}

// this could just be an object, ergonomics might be better for debounce
function dispatchEvent(params: DispatchParams) {
	let { hType } = params;

	let composer = hypereventReactions.get(hType);
	if (!composer) return;

	let Atom = composer(params);
	if (!Atom) return;

	if (queued(params, Atom)) return;

	Atom.exec();
}
