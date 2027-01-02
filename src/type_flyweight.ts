export interface DispatchParams {
	type: string;
	target: Element;
	event: Event;
	dispatchTarget: EventTarget;
	abortController: AbortController | undefined;
	hType: string;
	infix: string;
}

export interface RequestParams {
	method: string;
	timeoutMs: number;
	url: string;
}

export interface Atom {
	queue(): void;
	exec(): Promise<void> | undefined;
}

export interface ComposerCallback {
	(params: DispatchParams): Atom | undefined;
}

export interface FetchParamsInterface {
	type: string;
	url: string;
	method: string;
}

const FALLBACK_TIMEOUT_MS = 10000;

export class Queue {
	#inRoute: Atom | undefined;
	#inbound: Atom[] = [];
	#outbound: Atom[] = [];

	enqueue(atom: Atom) {
		this.#inbound.push(atom);
		atom.queue();

		if (!this.#inRoute) this.#queueAtom();
	}

	#queueAtom() {
		if (!this.#outbound.length) {
			while (this.#inbound.length) {
				let pip = this.#inbound.pop();
				if (pip) this.#outbound.push(pip);
			}
		}

		this.#inRoute = this.#outbound.pop();
		this.#execAtom();
	}

	async #execAtom() {
		if (this.#inRoute) {
			await this.#inRoute.exec();
			this.#queueAtom();
		}
	}
}

export function getRequestParams(
	dispatchParams: DispatchParams,
): RequestParams | undefined {
	let { target, event, infix } = dispatchParams;
	let { type } = event;

	let url = target.getAttribute(`${type}${infix}url`);
	if (!url) return;

	let method = target.getAttribute(`${type}${infix}method`) ?? "GET";
	let timeoutMsAttr = target.getAttribute(`${type}${infix}timeout-ms`);
	let timeoutMs = parseInt(timeoutMsAttr ?? "");
	if (Number.isNaN(timeoutMs)) timeoutMs = FALLBACK_TIMEOUT_MS;

	return {
		timeoutMs,
		url,
		method,
	};
}

export function createRequest(
	dispatchParams: DispatchParams,
	requestParams: RequestParams,
): Request {
	let { abortController, target } = dispatchParams;
	let { url, timeoutMs, method } = requestParams;

	let signals = [AbortSignal.timeout(timeoutMs)];
	if (abortController) signals.push(abortController.signal);
	let signal = AbortSignal.any(signals);

	let body: FormData | undefined;
	if (target instanceof HTMLFormElement) body = new FormData(target);

	return new Request(url, {
		body,
		signal,
		method,
	});
}
