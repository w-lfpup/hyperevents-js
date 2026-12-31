export interface DispatchParams {
	type: string;
	target: Element;
	event: Event;
	dispatchTarget: EventTarget;
	abortController: AbortController | undefined;
	hType: string;
	infix: string;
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
export declare function createFetch(
	dispatchParams: DispatchParams,
): Request | undefined;
