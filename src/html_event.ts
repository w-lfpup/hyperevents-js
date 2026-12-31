declare global {
	interface GlobalEventHandlersEventMap {
		["#html"]: HtmlEventInterface;
	}
	interface ElementEventMap {
		["#html"]: HtmlEventInterface;
	}
}

import type {
	DispatchParams,
	RequestParams,
	FetchParamsInterface,
	Atom,
} from "./type_flyweight.js";

import { getRequestParams, createRequest } from "./type_flyweight.js";

interface HtmlRequestQueuedInterface extends FetchParamsInterface {
	status: "queued";
}

interface HtmlRequestRequestedInterface extends FetchParamsInterface {
	status: "requested";
}

interface HtmlRequestResolvedInterface extends FetchParamsInterface {
	status: "resolved";
	response: Response;
	html: string;
}

interface HtmlRequestRejectedInterface extends FetchParamsInterface {
	status: "rejected";
	error: any;
}

export type HtmlRequestState =
	| HtmlRequestQueuedInterface
	| HtmlRequestRejectedInterface
	| HtmlRequestRequestedInterface
	| HtmlRequestResolvedInterface;

export interface HtmlEventInterface {
	readonly requestState: HtmlRequestState;
}

export class HtmlEvent extends Event implements HtmlEventInterface {
	#requestState: HtmlRequestState;

	constructor(requestState: HtmlRequestState, eventInit?: EventInit) {
		super("#html", eventInit);
		this.#requestState = requestState;
	}

	get requestState(): HtmlRequestState {
		return this.#requestState;
	}
}

class HtmlFetch implements Atom {
	#dispatchParams;
	#requestParams;

	constructor(dispatchParams: DispatchParams, requestParams: RequestParams) {
		this.#dispatchParams = dispatchParams;
		this.#requestParams = requestParams;
	}

	queue(): void {
		let { dispatchTarget, type } = this.#dispatchParams;
		let { url, method } = this.#requestParams;

		let event = new HtmlEvent({ status: "queued", url, method, type });
		dispatchTarget.dispatchEvent(event);
	}

	exec(): Promise<void> | undefined {
		const request = createRequest(
			this.#dispatchParams,
			this.#requestParams,
		);

		return fetchHtml(this.#dispatchParams, request);
	}
}

export function composeHtml(dispatchParams: DispatchParams): Atom | undefined {
	let requestParams = getRequestParams(dispatchParams);
	if (!requestParams) return;

	return new HtmlFetch(dispatchParams, requestParams);
}

function fetchHtml(
	dispatchParams: DispatchParams,
	request: Request,
): Promise<void> | undefined {
	if (request.signal.aborted) return;

	let { dispatchTarget, type } = dispatchParams;
	let { url, method } = request;

	let event = new HtmlEvent({ status: "requested", url, method, type });
	dispatchTarget.dispatchEvent(event);

	return fetch(request)
		.then(resolveResponseBody)
		.then(function ([response, html]) {
			let event = new HtmlEvent({
				status: "resolved",
				response,
				html,
				url,
				method,
				type,
			});
			dispatchTarget.dispatchEvent(event);
		})
		.catch(function (error: any) {
			let event = new HtmlEvent({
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
