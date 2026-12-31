declare global {
	interface GlobalEventHandlersEventMap {
		["#json"]: JsonEventInterface;
	}
	interface ElementEventMap {
		["#json"]: JsonEventInterface;
	}
}

import type {
	DispatchParams,
	RequestParams,
	FetchParamsInterface,
	Atom,
} from "./type_flyweight.js";

import { getRequestParams, createRequest } from "./type_flyweight.js";

interface JsonRequestQueuedInterface extends FetchParamsInterface {
	status: "queued";
}

interface JsonRequestRequestedInterface extends FetchParamsInterface {
	status: "requested";
}

interface JsonRequestResolvedInterface extends FetchParamsInterface {
	status: "resolved";
	response: Response;
	json: any;
}

interface JsonRequestRejectedInterface extends FetchParamsInterface {
	status: "rejected";
	error: any;
}

export type JsonRequestState =
	| JsonRequestQueuedInterface
	| JsonRequestRequestedInterface
	| JsonRequestResolvedInterface
	| JsonRequestRejectedInterface;

export interface JsonEventInterface {
	readonly requestState: JsonRequestState;
}

export class JsonEvent extends Event implements JsonEventInterface {
	#requestState: JsonRequestState;

	constructor(requestState: JsonRequestState, eventInitDict?: EventInit) {
		super("#json", eventInitDict);
		this.#requestState = requestState;
	}

	get requestState() {
		return this.#requestState;
	}
}

class JsonFetch implements Atom {
	#dispatchParams;
	#requestParams;

	constructor(dispatchParams: DispatchParams, requestParams: RequestParams) {
		this.#dispatchParams = dispatchParams;
		this.#requestParams = requestParams;
	}

	queue(): void {
		let { target, type } = this.#dispatchParams;

		let { url, method } = this.#requestParams;
		let event = new JsonEvent({ status: "queued", url, method, type });
		target.dispatchEvent(event);
	}

	exec(): Promise<void> | undefined {
		const request = createRequest(
			this.#dispatchParams,
			this.#requestParams,
		);
		return fetchJson(this.#dispatchParams, request);
	}
}

export function composeJson(dispatchParams: DispatchParams): Atom | undefined {
	let requestParams = getRequestParams(dispatchParams);
	if (!requestParams) return;

	return new JsonFetch(dispatchParams, requestParams);
}

function fetchJson(
	dispatchParams: DispatchParams,
	request: Request,
): Promise<void> | undefined {
	if (request.signal.aborted) return;

	let { dispatchTarget, type } = dispatchParams;
	let { url, method } = request;

	let event = new JsonEvent({ status: "requested", url, method, type });
	dispatchTarget.dispatchEvent(event);

	return fetch(request)
		.then(resolveResponseBody)
		.then(function ([response, json]) {
			let event = new JsonEvent({
				status: "resolved",
				response,
				json,
				url,
				method,
				type,
			});
			dispatchTarget.dispatchEvent(event);
		})
		.catch(function (error: any) {
			let event = new JsonEvent({
				status: "rejected",
				error,
				url,
				method,
				type,
			});
			dispatchTarget.dispatchEvent(event);
		});
}

function resolveResponseBody(response: Response): Promise<[Response, string]> {
	return Promise.all([response, response.text()]);
}
