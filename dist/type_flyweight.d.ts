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
export declare class Queue {
	#private;
	enqueue(atom: Atom): void;
}
export declare function getRequestParams(
	dispatchParams: DispatchParams,
): RequestParams | undefined;
export declare function createRequest(
	dispatchParams: DispatchParams,
	requestParams: RequestParams,
): Request;
