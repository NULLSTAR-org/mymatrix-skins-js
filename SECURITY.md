# Security

> [!WARNING]
> **Skins are code that runs on mymatrix.fun, inside the same pages as people's signed-in accounts.** A skin
> that did more than draw could read what's on someone's desktop, act as them, or send their data away. That is
> why the rules below are strict, why every skin passes automatic checks *and* a line-by-line human review, and
> why we would rather turn a skin down than take a risk with it.

## What a skin may do

Draw on the canvas context (`ctx`) it is given, using its own values and the helpers in `./scene-kit.js`.
Nothing else.

## What a skin may not do

The safety scan ([`tools/safety.mjs`](tools/safety.mjs)) refuses a skin that:

- reaches the page or the browser: `window`, `document`, `globalThis`, `self`, `top`, `parent`, `navigator`,
  `location`, `history`, or climbs there from the canvas (`ownerDocument`, `parentNode`, …);
- talks to the network: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, …;
- reads or writes storage: cookies, `localStorage`, `sessionStorage`, `indexedDB`, `caches`;
- runs code it builds or schedules itself: `eval`, `Function`, `import()`, `require`, timers,
  `requestAnimationFrame`, workers, `postMessage`;
- reaches into objects' insides: `constructor`, `prototype`, `__proto__`, `Reflect`, `Proxy`;
- hides what it does: escaped characters (`\x..`, `\u....`), `atob`, `fromCharCode`, property names built from
  pieces (`ctx['con' + 'structor']`), lines over 200 characters;
- loads anything: images, audio, video, fonts, other canvases, or imports from anywhere but `./scene-kit.js`;
- reads the clock or unseeded randomness: `Date`, `performance`, `Math.random`. These aren't dangerous, but they
  make a skin behave differently on every machine.

## How a skin is checked, from pull request to mymatrix.fun

1. **On every pull request, automatically.** GitHub Actions runs `npm run check` ([`.github/workflows/check.yml`](.github/workflows/check.yml)).
   The safety scan reads each file **as text first** and never runs a file that fails it. Then it checks the
   settings and draws 600 frames on a fake canvas. The workflow has read-only access and no secrets.
2. **By a maintainer, line by line.** A text scan is a first gate, not a proof: a determined trick can slip past
   one. So every line of every skin is read before it is merged, and anything unclear is refused.
3. **Again before it goes live on mymatrix.fun.** mymatrix is closed source. The mymatrix team runs the same
   safety scan and settings checks on its side before loading any skin file, stops on the first problem, and
   draws every skin again in its own tests. Skins uploaded from the studio, a feature still to come, will go
   through the same checks before anyone sees them.

### Reviewed exceptions

One skin uses a little more than the rules allow, read and accepted by a maintainer. The check prints it as a
"reviewed exception" (see `REVIEWED` in [`tools/check.mjs`](tools/check.mjs)):

- `san-francisco` makes a spare canvas from the page, so its fog is painted once instead of every frame. This
  should move to a canvas mymatrix hands to skins, and then leave the list.

New skins can't be added to this list.

## Reporting a vulnerability

If you find a way for a skin, the checks, or the preview server to do more than they should, **please report it
privately, not in a public issue or pull request:**

- use GitHub's **Report a vulnerability** button on this repository's *Security* tab, or
- email **hello@nullstar.games** with "security" in the subject.

Tell us what you found and how to reproduce it. We'll reply as soon as we can, fix it, and credit you if you'd
like. Please don't test against other people's accounts on mymatrix.fun.

## Running other people's skins safely

- `npm run check` reads files as text before running them, but loading a skin in the preview runs it in your
  browser. Read a skin before previewing it if you don't know where it came from.
- The preview server only listens on your own computer (127.0.0.1) and only serves this folder.
- Never paste code you don't understand into a page, a browser console or a terminal, here or anywhere.
