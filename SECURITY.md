# Security

> [!WARNING]
> **Today, skins run inside mymatrix.fun's own pages, next to people's signed-in accounts.** A skin that did more
> than draw could read someone's desktop or act as them. So the rules are strict, and every skin is checked by a
> tool *and* read by a person before it goes live.

## What a skin may do

Draw on the `ctx` it is given, using its own values and the helpers in `./scene-kit.js`. Nothing else.

The safety scan ([`tools/safety.mjs`](tools/safety.mjs)) refuses a skin that uses:

- **the page or browser:** `window`, `document`, `navigator`, `location`, …
- **the network:** `fetch`, `XMLHttpRequest`, `WebSocket`, …
- **storage:** cookies, `localStorage`, `indexedDB`, …
- **code it builds or schedules:** `eval`, `Function`, `import()`, timers, workers, `postMessage`
- **objects' insides:** `constructor`, `prototype`, `Reflect`, `Proxy`
- **hidden code:** escaped characters, `atob`, property names built from pieces, lines over 200 characters
- **anything loaded:** images, audio, fonts, other canvases, imports other than `./scene-kit.js`
- **the clock or unseeded randomness:** `Date`, `performance`, `Math.random` (not dangerous, but the picture must
  be the same everywhere)

One older skin, `san-francisco`, has a reviewed exception: it makes a spare canvas for its fog. New skins can't get
one.

## How a skin is checked

1. **On every pull request**, `npm run check` scans the file as text and never runs one that fails. Then it checks
   the settings and draws 600 test frames.
2. **A maintainer reads every line.** A text scan can be fooled, so passing it is not enough.
3. **The mymatrix team checks it again** before it goes live.

## The sandbox (planned)

> [!NOTE]
> The sandbox is **not live yet**. This section says what it is for.

Later, people will be able to upload their own skins on mymatrix.fun. Nobody can read every line of every upload in
time, so uploaded skins will not run inside the site's pages. They will run in a sandbox deployed with
mymatrix.fun, which must guarantee that a skin:

- gets a canvas to draw on, its size and the frame number, and nothing more;
- can't reach the page around it, the signed-in account, cookies, storage or the network;
- can be stopped if it is too slow or misbehaves, without taking the desktop down with it.

The safety scan will still run on every upload, as a second layer. Uploads won't open before the sandbox does.

## Reporting a problem

If a skin, the checks or the preview server can do more than they should, **please tell us privately, not in a
public issue**: use **Report a vulnerability** on this repository's *Security* tab, or email
**hello@nullstar.games** with "security" in the subject. Say how to reproduce it, and please don't test against
other people's accounts.

## Previewing other people's skins

The preview runs a skin in your own browser, without a sandbox. Run `npm run check` and read the file first if you
don't know where it came from.
