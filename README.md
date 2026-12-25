# 🎨 mymatrix skins

The skins of [mymatrix.fun](https://mymatrix.fun), where anyone can have a Matrix, their own operating system in
the NULLSTAR. A **skin** gives a Matrix a whole look in one click: an animated wallpaper, a color palette and a
font. Each one is a single JavaScript file, and anyone can make one.

<br>

**Contents**

- [Quick start](#quick-start)
- [The skins](#the-skins)
- [How a skin works](#how-a-skin-works)
- [Rules for a skin](#rules-for-a-skin)
- [Share your skin](#share-your-skin)
- [Safety and the sandbox](#safety-and-the-sandbox)
- [More](#more)

<br>

---

<br>

## Quick start

You need [Node](https://nodejs.org) 20 or later. There is nothing to install and no build step.

```sh
git clone https://github.com/NULLSTAR-org/mymatrix-skins.git
cd mymatrix-skins
npm run preview                            # every skin and lesson, at http://localhost:8077
npm run new -- rainy-lisbon "rainy lisbon" # starts skins/rainy-lisbon.js from the template
npm run check -- rainy-lisbon              # safety scan, settings and 600 test frames
```

Edit the file, save, reload the page.

<br>

> [!TIP]
> New to drawing with code? The six short lessons in [`learn/`](learn) go from one colored rectangle to a
> lighthouse by the sea. [LEARN.md](LEARN.md) lists them and has a cheat sheet.

<br>

---

<br>

## The skins

These are the skins on mymatrix.fun, in the studio's order.

| skin | wallpaper |
|---|---|
| [wild year](skins/new-year-2027.js) | midnight drone show |
| [america](skins/america.js) | fourth of july in the west |
| [san francisco](skins/san-francisco.js) | fog city |
| [tokyo](skins/tokyo.js) | tokyo nights |
| [nyc](skins/nyc.js) | new york at dusk |
| [los angeles](skins/los-angeles.js) | palms at sunset |
| [hawaii](skins/hawaii.js) | aloha beach |
| [paris](skins/paris.js) | paris at the blue hour |
| [berlin](skins/berlin.js) | berlin after dark |
| [cats](skins/cats.js) | the attic cat cafe |
| [dogs](skins/dogs.js) | the good boys' garage |
| [linux](skins/linux.js) | penguin den under the aurora |
| [xkcd](skins/xkcd.js) | stick figures |
| [nasa apod](skins/apod.js) | artemis, webb & the spiral galaxy |
| [chess](skins/chess.js) | a cosmic chess match |
| [pink floyd](skins/pink-floyd.js) | prism and flying pig |
| [david bowie](skins/david-bowie.js) | disco ball and lightning |
| [heroes](skins/dune.js) | desert planet |
| [zombies](skins/zombies.js) | zombie night |
| [vampires](skins/vampires.js) | the castle at midnight |
| [ghosts](skins/ghosts.js) | the haunted lake |

<br>

---

<br>

## How a skin works

```js
import { rng, TAU, glow } from './scene-kit.js';

// 1. Settings: what the studio shows, and the look the skin sets.
export const skin = {
    order: 1000,                    // its place in the studio's list (lower first)
    label: 'my skin',               // up to 24 characters
    wallpaper: 'my animated scene', // up to 40 characters
    font: 'modern',                 // nunito | mono | pixel | serif | modern | geometric | hand
    palette: {
        bg: '#0B1020',              // the page behind everything
        bg2: '#16213E',             // title bars and gradients
        surface: '#141B33',         // inside windows
        text: '#DDE6FF',            // all text: must read well on surface
        accent: '#5EA9FF',          // buttons, highlights, borders
        accent2: '#F687B3',         // links
    },
};

// 2. The scene: the animated wallpaper.
export default {
    create({ width, height }) {     // on start and on every resize, in css pixels
        // place things and pick random values here, once
        return {
            draw(ctx, frame) {      // about 60 times a second: paint the WHOLE picture
                // ...
            },
        };
    },
};
```

- **The file name is the skin's id.** Saved desktops store it, so a published skin is never renamed.
- **`frame` counts up from 1.** Use it for all motion, never the clock.
- **Frame 420 must look finished.** It is the still picture people with reduced motion see.
- **[`scene-kit.js`](skins/scene-kit.js)** has helpers for randomness, skies, stars, hills and glows.

<br>

---

<br>

## Rules for a skin

- **Only draw.** Use the `ctx` you are given and `./scene-kit.js`, nothing else: no page, network, storage, timers
  or images. The full list is in [SECURITY.md](SECURITY.md).
- **Readable code.** Nothing encoded or minified, no lines over 200 characters.
- **Same picture every time.** Randomness from `rng(seed)`, motion from `frame`.
- **Your own drawing.** No copied artwork, photos, logos, characters, lyrics or real people's likeness. Homages
  are welcome.
- **Calm and light.** No fast flashing, a quiet middle where windows sit, and heavy work in `create`, not `draw`.
- **Described.** Start the file with a comment saying what it shows and what moves.

<br>

---

<br>

## Share your skin

Open a pull request with your `skins/<id>.js` and a screenshot. The check runs by itself, a maintainer reads every
line, and after the merge the mymatrix team checks it again and brings it to mymatrix.fun.
[CONTRIBUTING.md](CONTRIBUTING.md) has the details.

<br>

---

<br>

## Safety and the sandbox

A skin is code that runs on other people's screens. Today skins run inside mymatrix.fun's own pages, next to
signed-in accounts, so only skins reviewed and merged here go live.

<br>

> [!IMPORTANT]
> **Coming later: upload your own skin on mymatrix.fun.** Uploaded skins will run in a **sandbox** deployed with
> mymatrix.fun: a closed-off space with a canvas to draw on, and no access to the page around it, to accounts or
> to anyone's data. The sandbox is not live yet, and uploads won't open without it. Until then, a pull request is
> the only way in.

<br>

The rules above are meant to carry over: a skin that only needs a canvas is a good fit for the sandbox.
[SECURITY.md](SECURITY.md) explains the checks, the sandbox and how to report a problem privately.

<br>

---

<br>

## More

- [LEARN.md](LEARN.md): the lessons and a canvas cheat sheet.
- [CONTRIBUTING.md](CONTRIBUTING.md): how a pull request goes.
- [SECURITY.md](SECURITY.md): what a skin may do, the sandbox, private reports.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): be kind, especially to people learning.
- [LICENSE](LICENSE): MIT. By sending a skin you agree to release it under the same license.
