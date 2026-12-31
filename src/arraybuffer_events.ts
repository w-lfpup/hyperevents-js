declare global {
	interface GlobalEventHandlersEventMap {
		["#arraybuffer"]: ArrayBufferEventInterface;
	}
	interface ElementEventMap {
		["#arraybuffer"]: ArrayBufferEventInterface;
	}
}

import type {
	DispatchParams,
	FetchParamsInterface,
	Atom,
	RequestParams,
} from "./type_flyweight.js";

import { getRequestParams, createRequest } from "./type_flyweight.js";

interface ArrayBufferRequestQueuedInterface extends FetchParamsInterface {
	status: "queued";
}

interface ArrayBufferRequestRequestedInterface extends FetchParamsInterface {
	status: "requested";
}

interface ArrayBufferRequestResolvedInterface extends FetchParamsInterface {
	status: "resolved";
	response: Response;
	arrayBuffer: ArrayBuffer;
}

interface ArrayBufferRequestRejectedInterface extends FetchParamsInterface {
	status: "rejected";
	error: any;
}

export type ArrayBufferRequestState =
	| ArrayBufferRequestQueuedInterface
	| ArrayBufferRequestRejectedInterface
	| ArrayBufferRequestRequestedInterface
	| ArrayBufferRequestResolvedInterface;

export interface ArrayBufferEventInterface {
	readonly requestState: ArrayBufferRequestState;
}

export class ArrayBufferEvent
	extends Event
	implements ArrayBufferEventInterface
{
	#requestState: ArrayBufferRequestState;

	constructor(requestState: ArrayBufferRequestState, eventInit?: EventInit) {
		super("#arraybuffer", eventInit);
		this.#requestState = requestState;
	}

	get requestState(): ArrayBufferRequestState {
		return this.#requestState;
	}
}

class ArrayBufferFetch implements Atom {
	#dispatchParams;
	#requestParams;

	constructor(dispatchParams: DispatchParams, requestParams: RequestParams) {
		this.#dispatchParams = dispatchParams;
		this.#requestParams = requestParams;
	}

	queue(): void {
		let { dispatchTarget, type } = this.#dispatchParams;
		let { url, method } = this.#requestParams;

		let event = new ArrayBufferEvent({
			status: "queued",
			url,
			method,
			type,
		});
		dispatchTarget.dispatchEvent(event);
	}

	exec(): Promise<void> | undefined {
		const request = createRequest(
			this.#dispatchParams,
			this.#requestParams,
		);

		return fetchArrayBuffer(this.#dispatchParams, request);
	}
}

export function composeArrayBuffer(
	dispatchParams: DispatchParams,
): Atom | undefined {
	let requestParams = getRequestParams(dispatchParams);
	if (requestParams) {
		return new ArrayBufferFetch(dispatchParams, requestParams);
	}
}

function fetchArrayBuffer(
	dispatchParams: DispatchParams,
	request: Request,
): Promise<void> | undefined {
	if (request.signal.aborted) return;

	let { dispatchTarget, type } = dispatchParams;
	let { url, method } = request;

	let event = new ArrayBufferEvent({
		status: "requested",
		url,
		method,
		type,
	});
	dispatchTarget.dispatchEvent(event);

	return fetch(request)
		.then(resolveResponseBody)
		.then(function ([response, arrayBuffer]) {
			let event = new ArrayBufferEvent({
				status: "resolved",
				response,
				arrayBuffer,
				url,
				method,
				type,
			});
			dispatchTarget.dispatchEvent(event);
		})
		.catch(function (error: any) {
			let event = new ArrayBufferEvent({
				status: "rejected",
				error,
				url,
				method,
				type,
			});
			dispatchTarget.dispatchEvent(event);
		});
}

function resolveResponseBody(
	response: Response,
): Promise<[Response, ArrayBuffer]> {
	return Promise.all([response, response.arrayBuffer()]);
}
