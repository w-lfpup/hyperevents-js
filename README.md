# HyperEvents-js

A hypertext extension for the browser.

## About

HyperEvents enables developers to leverage any UI Event in HTML to:

- Dispatch redux-like actions
- Fetch HTML fragments
- Lazy-load ESModules
- Query JSON APIs
- Retrieve ArrayBuffers
- Throttle, queue, and debounce any hyperevent

It's a declarative, server friendly, html spec-compliant syntax with all the frontend neccessities.

## Install

Install directly from github:

```bash
npm install https://github.com/w-lfpup/hyperevents-js
```

Install via npm:

```bash
npm install @w-lfpup/hyperevents
```

## Setup

Assign a `host` and include `eventNames` on instantiation. Then `connect` the instance to the `host`.

```ts
let hyperEvents = new HyperEvents({
	host: document,
	eventNames: ["click", "input", "pointerdown", "pointermove"],
});
hyperevents.connect();
```

## How to use HyperEvents

Let's start with Action Events.

### Action events

Action events are the most basic (and useful) HyperEvent. They're similar to redux events. They're meant for syncronous local client-side interactions between HTML and a datastore.

Dispatch an action event with the following syntax:

```html
<button click:="update_state"></button>
```

The above declares that when a person `clicks` that button an `ActionEvent` is dispatched with the type `update_state`.

Then listen for `#action` events in javascript-land and .

```ts
document.addEventListener("#action", function (e: ActionEvent) {
	let { type } = e.action;
	// let { type, event, target, status } = e.action;

	if ("update_state" === type) {
		// update a datastore here here
	}
});
```

## Throttle

Any hyperevent can be throttled.

The example below below will throttle clicks on the `<button>` element every 500 ms under two conditions:
(1) the same event occured on (2) the same element.

```html
<section
	pointermove:="showcase_throttle"
	pointermove:throttle-ms="500">
</section>
```

## Debounce

Any hyperevent can be debounced.

The example below below will debounce clicks on the `<button>` element every 500 ms under two conditions:
(1) the same event occured on (2) the same element.

```html
<input
	input:="showcase_debounce"
	input:debounce-ms="300">
```

## Queue

Any hyperevent can be queued. However, for ease and simplicity, there is only one (1) document-wide queue.

The example below will queue a hyperevent with the following syntax:

```html
<button
	click:="showcase_queue"
	click:queue>
</button>
```

## Fetch Events

HyperEvents let developers fetch files from a server declaratively.

Json, Html, ArrayBuffer, and ESModule requests all share the following attributes:

```html
<button
	submit:="get_some_html"
	submit:url="fragment.html"
	submit:method="GET"
	submit:timeout-ms="2500"
	submit:htype="_html">
	Bark!
</button>
```

Fetch Events declared on a form element will send the form as the request body. Use the `submit:prevent-default` attribute to prevent form submission
in the DOM.

```html
<form
	submit:="get_some_html"
	submit:url="form_response.html"
	submit:method="POST"
	submit:timeout-ms="2500"
	submit:prevent-default
	submit:htype="_html">
	<button type="submit">bark!</button>
</form>
```

The associated form data is sent as the request body.

### Fetch HTML

Fetch html using the following syntax:

```html
<button
	input:="get_some_html"
	input:url="fragment.html"
	input:htype="_html">
	Bork!
<button>
```

Then listen for request state with `#html` events in javascript-land.

```ts
document.addEventListener("#html", function (e: HtmlEvent) {
	let { requestState: rs } = e;

	if ("queued" === rs.status) {
	}
	if ("requested" === rs.status) {
	}
	if ("resolved" === rs.status) {
		let { html } = rs;
	}
	if ("rejected" === rs.status) {
	}
});
```

### Fetch JSON

Fetch and dispatch JSON using the following syntax:

```html
<span
	pointerdown:="get_some_json"
	pointerdown:url="/ping/api.json"
	pointerdown:htype="_json">
</span>
```

Then listen for request state with `#json` events in javascript-land.

```ts
document.addEventListener("#json", function (e: JsonEvent) {
	let { requestState: rs } = e;

	if ("queued" === rs.status) {
	}
	if ("requested" === rs.status) {
	}
	if ("resolved" === rs.status) {
		let { json } = rs;
	}
	if ("rejected" === rs.status) {
	}
});
```

In typescript the JSON payload is `any`. Developers will need to
verify objects and reduce type-scope.

### ArrayBuffers

Retrieve a block of memory using ArrayBuffors with the following syntax:

```html
<span
	pointerdown:="get_some_data"
	pointerdown:url="/ping/video/api"
	pointerdown:htype="_arraybuffer">
</span>
```

Then listen for request state with `#json` events in javascript-land.

```ts
document.addEventListener("#arraybuffer", function (e: ArrayBufferEvent) {
	let { requestState: rs } = e;

	if ("queued" === rs.status) {
	}
	if ("requested" === rs.status) {
	}
	if ("resolved" === rs.status) {
		let { arrayBuffer } = rs;
	}
	if ("rejected" === rs.status) {
	}
});
```

### Import EsModules

Import EsModules using the following syntax:

```html
<div
	pointerover:="lazy_load_web_component"
	pointerover:url="/components/yet-another-button.js"
	pointerover:htype="_esmodule">
</div>
```

Then listen for request state with `#esmodule` events in javascript-land.

```ts
document.addEventListener("#esmodule", function (e: EsModuleEvent) {
	let { type, status, url } = e.requestState;

	if ("queued" === rs.status) {
	}
	if ("requested" === rs.status) {
	}
	if ("resolved" === rs.status) {
	}
	if ("rejected" === rs.status) {
	}
});
```

## License

`HyperEvents-js` is released under the BSD 3-Clause License.
