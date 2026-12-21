# 🎨 mymatrix skins

Learn to draw animated wallpapers with code, and see yours on real desktops.

<br>

> [!IMPORTANT]
> **This is the place to share your skin.** Every skin on mymatrix.fun is shared here first, as a pull request,
> and this is the only way one gets there. Made one? [Share it](#share-your-skin-here). Love one? [Share your
> favorites](#share-your-favorite-skins). Browse them all, sorted onto shelves, in [the gallery](gallery/README.md).

[mymatrix.fun](https://mymatrix.fun) is a place where anyone can have a Matrix, their own operating system in the
NULLSTAR, published at `mymatrix.fun/@<name>`. A **skin** gives that Matrix a whole look in one click: an
animated wallpaper, a color palette and a font. Every skin on mymatrix.fun lives here, as **one JavaScript
file**, and anyone can make one.

You don't need to know canvas drawing to start. Six short lessons take you from a single colored rectangle to a
lighthouse sweeping its beam over a moving sea. Then you make your own skin and share it here.

No build step, no dependencies, nothing to install but [Node](https://nodejs.org) 20 or later.

<br>

**Contents**

- [Start here: your first skin in 15 minutes](#start-here-your-first-skin-in-15-minutes)
- [The gallery: every skin, by shelf](#the-gallery-every-skin-by-shelf)
- [How a skin works](#how-a-skin-works)
- [Share your skin here](#share-your-skin-here)
- [Share your favorite skins](#share-your-favorite-skins)
- [How a skin gets onto mymatrix.fun](#how-a-skin-gets-onto-mymatrixfun)
- [Commands](#commands)
- [Contributing, conduct and license](#contributing-conduct-and-license)

<br>

> [!WARNING]
> **A skin is code, and it runs on other people's screens.** Every skin runs inside mymatrix.fun pages, next to
> people's signed-in accounts. So a skin may only draw on the canvas it is given, nothing else, and every skin is
> checked before it ships:
>
> 1. **Every pull request runs `npm run check` automatically.** It scans the code as text, before running any of
>    it, for anything that isn't drawing (the page, the network, storage, timers, `eval`, hidden code). Then it
>    checks the settings and draws 600 frames at desktop and phone size.
> 2. **A maintainer reads every line** before merging. A passing check is not enough on its own.
>    For a skin to go live on mymatrix.fun, a maintainer must approve and merge it.
> 3. **mymatrix.fun checks every skin again before it goes live.** The mymatrix team runs the same safety scan and
>    tests on its side before a skin is loaded, and only then ships it.
>
> Read [SECURITY.md](SECURITY.md) for the full rules and how to report a problem privately. And a tip for
> anywhere on the internet: never paste code you don't understand into a page, a console or a terminal.

<br>

---

<br>

## Start here: your first skin in 15 minutes

```sh
git clone https://github.com/NULLSTAR-org/mymatrix-skins.git
cd mymatrix-skins
npm run preview
```

Open http://localhost:8077 and pick **lesson 1** in the list. Then open `learn/01-first-paint.js` in your editor,
change a color, save, and reload the page. That's the whole loop: **edit, save, reload**.

Work through the lessons in order. Each one is a complete, working skin that adds one new idea, with comments
explaining every line. [LEARN.md](LEARN.md) walks through them and has a cheat sheet of canvas drawing.

| lesson | you learn | it draws |
|---|---|---|
| [1. first paint](learn/01-first-paint.js) | the screen's coordinates, colors, rectangles | a sky and the ground |
| [2. shapes](learn/02-shapes-and-color.js) | gradients, circles, hills, seeded randomness | a moon over the hills |
| [3. motion](learn/03-make-it-move.js) | the `frame` number, `Math.sin`, looping across | a rising moon, a drifting cloud |
| [4. many things](learn/04-lots-of-things.js) | arrays made once in `create`, loops in `draw` | snowfall |
| [5. depth](learn/05-depth-and-glow.js) | layers at different speeds, shapes point by point, glow | mountains at dusk |
| [6. make it yours](learn/06-make-it-yours.js) | putting it together, what makes a skin good | a lighthouse by the sea |

<br>

When you're ready:

```sh
npm run new -- rainy-paris "rainy paris"   # makes skins/rainy-paris.js from the template
```

<br>

---

<br>

## The gallery: every skin, by shelf

Every skin sits on one **shelf** in [`gallery/`](gallery/README.md): a folder for one kind of skin, with a page
that lists its skins and ideas for new ones. The skin files themselves always stay in `skins/`.

| shelf | skins |
|---|---|
| [🎆 celebrations](gallery/celebrations/README.md) | america, 2027 |
| [🎃 spooky](gallery/spooky/README.md) | halloween, zombies |
| [🏙️ places](gallery/places/README.md) | san francisco, tokyo |
| [🌌 sky and nature](gallery/sky-and-nature/README.md) | apod |
| [🎸 music](gallery/music/README.md) | pink floyd, lady gaga |
| [🎬 screen and story](gallery/screen-and-story/README.md) | the Matrix, dune, xkcd |
| [💻 tech](gallery/tech/README.md) | omarchy, linux |
| [🧸 cozy and play](gallery/cozy-and-play/README.md) | girly, chess |

Run `npm run preview` to see them all move (the list is grouped by shelf). Reading them is the best next step after the lessons: `apod.js` and
`red-pill.js` are short, `tokyo.js` and `san-francisco.js` are rich.

<br>

---

<br>

## How a skin works

A skin file has two parts:

```js
import { rng, TAU, glow } from './scene-kit.js';

// 1. Settings: what the studio shows, and the look the skin sets.
export const skin = {
    order: 1000,                    // its place in the studio's list (lower first)
    label: 'my skin',               // the button's name (up to 24 characters)
    wallpaper: 'my animated scene', // the wallpaper's name (up to 40 characters)
    font: 'modern',                 // nunito | mono | pixel | serif | modern | hand
    palette: { bg: '#0B1020', bg2: '#16213E', surface: '#141B33', text: '#DDE6FF', accent: '#5EA9FF', accent2: '#F687B3' },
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

**The file name is the skin's id** (`skins/my-skin.js` is `my-skin`). People's saved desktops store that id, so
a skin is never renamed once it is published.

How mymatrix runs it:

- **`create({ width, height })`** runs when the wallpaper starts and again on every resize, with sizes in css
  pixels. The canvas is already scaled for the screen's pixel density, so you never deal with device pixels.
- **`draw(ctx, frame)`** paints the whole picture every frame. `frame` counts up from 1. Use it for all motion,
  never the clock, so the scene runs the same on every machine.
- **Reduced motion.** When someone asks their system for less motion, mymatrix calls `draw` once, with
  `frame = 420`, and shows that still picture. So frame 420 must look finished.
- **One file at a time.** mymatrix only loads a skin's drawing code when a desktop shows it. Hidden tabs don't
  draw.
- **Palette.** The windows, text and buttons sit on top of your wallpaper in these colors:

  | key | used for |
  |---|---|
  | `bg` | the page behind everything, and the desktop before the wallpaper loads |
  | `bg2` | a second tone: window title bars and gradients |
  | `surface` | the inside of windows and panels |
  | `text` | all text: it must read well on `surface` |
  | `accent` | buttons, highlights, borders |
  | `accent2` | links and a second highlight |

<br>

### `scene-kit.js`

Small helpers every skin can import from `./scene-kit.js`:

| helper | what it does |
|---|---|
| `rng(seed)` | a seeded random generator: the same seed gives the same picture after a resize |
| `lerp`, `clamp`, `TAU` | math basics (`TAU` is a full turn, 2π) |
| `skyGradient(ctx, w, h, stops)` | fills the screen with a vertical gradient: `[[0, '#000'], [1, '#335']]` |
| `makeStars` / `drawStars` | a twinkling star field |
| `makeHills` / `fillHills` / `hillY` | a rolling hill line, filled, and its height at any x |
| `glow(ctx, x, y, r, '255, 200, 120', alpha)` | a soft round glow |
| `wrap(x, width, margin)` | brings something moving off one edge back in at the other |

<br>

---

<br>

## Share your skin here

This repository is where skins are shared: one pull request puts yours in front of the maintainers, onto a shelf
in the gallery, and then onto mymatrix.fun for anyone to use.

1. **Fork and clone** this repository.
2. **Start a skin**: `npm run new -- <your-id> "<your label>"`. The id is lowercase letters, digits and dashes.
3. **Pick the settings**: label, wallpaper name, font and palette. Make sure `text` reads easily on `surface`.
   For a light skin, look at `girly` or `xkcd`.
4. **Draw.** Start from the template's sky, or borrow ideas from a lesson or a skin close to yours.
5. **Preview**: `npm run preview`, open `http://localhost:8077/?skin=<your-id>`, reload after each edit. Try the
   *reduced motion* box, a phone-sized window, and the *sample window* box.
6. **Pick its shelf**: add one line for your skin to the table in one `gallery/<shelf>/README.md`, the shelf
   where people would look for it first ([the gallery](gallery/README.md#share-your-skin) shows the line). No
   shelf fits? [Suggest a new one](gallery/README.md#suggest-a-new-shelf).
7. **Check**: `npm run check -- <your-id>`. It checks the skin and that it sits on exactly one shelf.
8. **Share it**: open a pull request with your skin, its shelf line and a screenshot or a short clip. The check
   runs on it automatically. [CONTRIBUTING.md](CONTRIBUTING.md) explains what happens next.

<br>

> [!TIP]
> Stuck, or not sure it's good enough? Share it anyway as a draft pull request and ask. Questions, half-done
> skins and first-ever pull requests are all welcome.

<br>

### Style transfer: borrowing a look

A skin is a style in a small package: a palette, a font and a way of moving. So a good way to start one is to
take the *feel* of something you love, a film, a website, a painting, a city at night, and carry it over into a
scene of your own. AI tools can help: point one at a video, a site or a piece of art and ask it to describe the
style in words, the main colors as hex codes, the mood, the shapes, how things move. Then turn that into your
`palette`, pick the closest `font`, and draw the scene yourself with the canvas.

[This how-to video](https://www.youtube.com/watch?v=JmUtEbcOrtY) shows the idea: pulling the "taste" out of
videos, sites and art with an AI skill.

<br>

> [!NOTE]
> Style transfer here means borrowing the look, not the picture. The rules below still hold: no images, no
> copied artwork, logos or characters. Use what you learn about a style to draw something new, and name what
> inspired it in the top comment.

<br>

### Rules for a skin

- **Canvas only.** Draw with the `ctx` you are given. No `window`, `document`, `fetch`, timers, storage, `eval`,
  workers, images, or imports from anywhere but `./scene-kit.js`. The check refuses these, and a maintainer
  reads every line too. The full list and the reasons are in [SECURITY.md](SECURITY.md).
- **Readable code.** No encoded or minified code, no lines over 200 characters, no property names built from
  pieces. If it looks like it is hiding something, it won't be merged.
- **Seeded and frame-based.** All randomness from `rng(seed)`, all motion from `frame`. No `Math.random`, `Date`
  or `performance`.
- **Drawn from scratch.** No photos, copied artwork, logos, characters, lyrics, or a real person's likeness. A
  homage to a place, a band, a film or a hobby is welcome when it is your own drawing of the idea. Say so in the
  top comment (see `pink-floyd.js` or `lady-gaga.js`).
- **Light on the machine.** Set things up in `create`, not every frame. Scale the number of things with the
  screen size. The check fails a scene that is slow even on its fake canvas.
- **Calm enough to work on.** People keep windows open on top of it all day. No fast flashing (a few flashes a
  second at most, never full-screen strobing), and keep the busiest parts away from the middle.
- **Describe it.** Start the file with a comment saying what the picture shows and what moves.

<br>

---

<br>

## Share your favorite skins

You don't have to make a skin to share something here. Tell people which ones you love: add a small file,
`gallery/favorites/<your-github-name>.md`, with your top 5 skins at most and a line each on why.

1. Copy [`gallery/favorites/TEMPLATE.md`](gallery/favorites/TEMPLATE.md) to `gallery/favorites/<your-github-name>.md`
   (all lowercase).
2. Link each skin like the shelves do, `[tokyo](../../skins/tokyo.js)`, and say why you love it.
3. Run `npm run check` (it makes sure every link points to a real skin) and open a pull request.

No pull request? Open a [favorites issue](https://github.com/NULLSTAR-org/mymatrix-skins/issues/new?template=favorites.md)
and a maintainer adds your list. Be kind: say what you love, not what you don't.

<br>

---

<br>

## How a skin gets onto mymatrix.fun

mymatrix itself is closed source. This repository is the open part, where skins are made, shared and reviewed,
and the one place to share a skin for mymatrix.fun.

**Today:** when your pull request is merged here, the mymatrix team brings the skin into mymatrix.fun. It is
checked again there, with the same safety scan and tests, before it goes live. Then it shows up under
*special-occasion skins* in the studio, and anyone can put it on their desktop in one click.

**Coming later:** uploading your own skin straight from the studio on mymatrix.fun, without a pull request.
Uploads will go through the same safety scan and checks before anyone sees them, and skins made here will keep
working there. Learning here is the best way to get ready.

<br>

---

<br>

## Commands

| command | what it does |
|---|---|
| `npm run preview` | the preview at http://localhost:8077: every skin and lesson, full screen, with a sample window, a reduced-motion box and an fps counter |
| `npm run new -- <id> ["label"]` | starts `skins/<id>.js` from the template |
| `npm run check` | the safety scan, settings and 600-frame test for every skin and lesson, then the gallery: every skin on one shelf, every favorites link real (`npm run check -- <id>` for one) |

<br>

---

<br>

## Contributing, conduct and license

- [CONTRIBUTING.md](CONTRIBUTING.md): how to share a skin, what the check and the review look at.
- [gallery/](gallery/README.md): the shelves, how to share your skin and your favorites, how to suggest a shelf.
- [SECURITY.md](SECURITY.md): what a skin may do, and how to report a problem privately.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): be kind, especially to people learning.
- [MIT](LICENSE). By sending a skin you agree to release it under the same license.
