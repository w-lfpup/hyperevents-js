import { composeAction } from "./action_event.js";
import { composeEsModule } from "./esmodule_event.js";
import { composeJson } from "./json_event.js";
import { composeHtml } from "./html_event.js";
import { throttled } from "./throttle.js";
import { debounced } from "./debounce.js";
import { queued } from "./queue.js";
import { composeArrayBuffer } from "./arraybuffer_events.js";
const hEventReactions = new Map([
    ["_esmodule", composeEsModule],
    ["_json", composeJson],
    ["_html", composeHtml],
    ["_arraybuffer", composeArrayBuffer],
    ["_action", composeAction],
]);
export class HyperEvents {
    #params;
    #target;
    constructor(params) {
        this.#params = params;
        this.#target = params.target ?? params.host;
        if (this.#params.connected)
            this.connect();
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
    #unboundDispatch(event) {
        dispatch(event, this.#target, this.#params.infix);
    }
}
function dispatch(event, dispatchTarget, infix = ":") {
    let { type } = event;
    for (let target of event.composedPath()) {
        if (!(target instanceof Element))
            continue;
        if (target.hasAttribute(`${type}${infix}prevent-default`))
            event.preventDefault();
        if (target.hasAttribute(`${type}${infix}stop-immediate-propagation`))
            return;
        let actionAndResponseType = getActionAndResponseType(event, target, infix);
        if (actionAndResponseType) {
            let { throttle, abortController } = throttled({
                target,
                dispatchTarget,
                event,
                infix,
            });
            if (throttle)
                continue;
            let { action, responseType } = actionAndResponseType;
            let dispatchParams = {
                responseType,
                target,
                dispatchTarget,
                type: action,
                infix,
                event,
                abortController,
            };
            if (!debounced(dispatchParams, dispatchEvent))
                dispatchEvent(dispatchParams);
        }
        if (target.hasAttribute(`${type}${infix}stop-propagation`))
            return;
    }
}
function getActionAndResponseType(event, target, infix) {
    let action = target.getAttribute(`${event.type}${infix}`);
    if (!action)
        return;
    let responseType = target.getAttribute(`${event.type}${infix}responseType`);
    if (null === responseType)
        return { action, responseType: "_action" };
    if ("_esmodule" === responseType)
        return { action, responseType };
    if (hEventReactions.has(responseType))
        return { action, responseType };
}
function dispatchEvent(params) {
    let { responseType } = params;
    let composer = hEventReactions.get(responseType);
    if (!composer)
        return;
    let Atom = composer(params);
    if (!Atom)
        return;
    if (queued(params, Atom))
        return;
    Atom.exec();
}
