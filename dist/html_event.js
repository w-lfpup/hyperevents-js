import { getRequestParams, createRequest } from "./type_flyweight.js";
export class HtmlEvent extends Event {
    #requestState;
    constructor(requestState, eventInit) {
        super("#html", eventInit);
        this.#requestState = requestState;
    }
    get requestState() {
        return this.#requestState;
    }
}
class HtmlFetch {
    #dispatchParams;
    #requestParams;
    constructor(dispatchParams, requestParams) {
        this.#dispatchParams = dispatchParams;
        this.#requestParams = requestParams;
    }
    queue() {
        let { dispatchTarget, type } = this.#dispatchParams;
        let { url, method } = this.#requestParams;
        let event = new HtmlEvent({ status: "queued", url, method, type });
        dispatchTarget.dispatchEvent(event);
    }
    exec() {
        const request = createRequest(this.#dispatchParams, this.#requestParams);
        return fetchHtml(this.#dispatchParams, request);
    }
}
export function composeHtml(dispatchParams) {
    let requestParams = getRequestParams(dispatchParams);
    if (!requestParams)
        return;
    return new HtmlFetch(dispatchParams, requestParams);
}
function fetchHtml(dispatchParams, request) {
    if (request.signal.aborted)
        return;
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
        .catch(function (error) {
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
function resolveResponseBody(response) {
    return Promise.all([response, response.text()]);
}
