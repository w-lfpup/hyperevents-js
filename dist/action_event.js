export class ActionEvent extends Event {
    action;
    constructor(actionStatus, eventInit) {
        super("#action", eventInit);
        this.action = actionStatus;
    }
}
class Action {
    #dispatchParams;
    constructor(dispatchParams) {
        this.#dispatchParams = dispatchParams;
    }
    queue() {
        let { dispatchTarget, event, target } = this.#dispatchParams;
        let actionEvent = new ActionEvent({
            status: "queued",
            type: this.#dispatchParams.type,
            target,
            event,
        });
        dispatchTarget.dispatchEvent(actionEvent);
    }
    exec() {
        if (this.#dispatchParams.abortController?.signal.aborted)
            return;
        let { dispatchTarget, event, target } = this.#dispatchParams;
        let actionEvent = new ActionEvent({
            status: "resolved",
            type: this.#dispatchParams.type,
            target,
            event,
        });
        dispatchTarget.dispatchEvent(actionEvent);
    }
}
export function composeAction(dispatchParams) {
    return new Action(dispatchParams);
}
