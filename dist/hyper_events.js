import { composeAction } from "./action_event.js";
import { composeEsModule } from "./esmodule_event.js";
import { composeJson } from "./json_event.js";
import { composeHtml } from "./html_event.js";
import { throttled } from "./throttle.js";
import { debounced } from "./debounce.js";
import { queued } from "./queue.js";
import { composeArrayBuffer } from "./arraybuffer_events.js";
const hypereventReactions = new Map([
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
            let { action, hType } = actionAndResponseType;
            let dispatchParams = {
                hType,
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
    let hType = target.getAttribute(`${event.type}${infix}htype`);
    if (null === action && hType === "_esmodule")
        return { action: "__untitled-esmodule-action__", hType };
    if (null === action)
        return;
    if (null === hType)
        return { action, hType: "_action" };
    if (hypereventReactions.has(hType))
        return { action, hType };
}
function dispatchEvent(params) {
    let { hType } = params;
    let composer = hypereventReactions.get(hType);
    if (!composer)
        return;
    let Atom = composer(params);
    if (!Atom)
        return;
    if (queued(params, Atom))
        return;
    Atom.exec();
}
