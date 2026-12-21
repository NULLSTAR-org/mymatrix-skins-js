# mymatrix skins

The skins of [mymatrix.fun](https://mymatrix.fun), where anyone builds a desktop of their own and publishes it at
`mymatrix.fun/@<name>`. A **skin** gives that desktop a whole look in one click: an animated wallpaper, a color
palette and a font. After that, people can still change every setting on its own.

Each skin is **one JavaScript file** in [`skins/`](skins). No build step and no dependencies: plain ES modules
drawing on a `<canvas>`.

| skin | wallpaper | skin | wallpaper |
|---|---|---|---|
| halloween | halloween night | omarchy | tiling windows |
| pink floyd | prism and flying pig | linux | penguin on the ice |
| san francisco | fog city | xkcd | stick figures |
| tokyo | tokyo nights | apod | spiral galaxy |
| girly | girly dreams | chess | the chessboard |
| america | fourth of july | 2027 | fireworks for 2027 |
| the Matrix | red pill or blue pill | lady gaga | disco ball and lightning |
| zombies | zombie night | dune | desert planet |

To see them all move, run `npm run preview` (see [Preview](#preview)).

## How it works

A skin file has two parts:

```js
import { rng, TAU, glow } from './scene-kit.js';

// 1. Settings: what the studio shows, and the look the skin sets.
export const skin = {
    order: 1000,                  // its place in the studio's list (lower first)
    label: 'my skin',             // the button's name (up to 24 characters)
    wallpaper: 'my animated scene', // the wallpaper's name (up to 40 characters)
    font: 'modern',               // nunito | mono | pixel | serif | modern | hand
    palette: { bg: '#0B1020', bg2: '#16213E', surface: '#141B33', text: '#DDE6FF', accent: '#5EA9FF', accent2: '#F687B3' },
};

// 2. The scene: the animated wallpaper.
export default {
    create({ width, height }) {   // on start and on every resize, in css pixels
        // place things and pick random values here, once
        return {
            draw(ctx, frame) {    // about 60 times a second: paint the WHOLE picture
                // ...
            },
        };
    },
};
```

**The file name is the skin's id** (`skins/my-skin.js` → `my-skin`). People's saved desktops store that id, so
never rename a skin once it is published.

How mymatrix runs a skin:

- **One file at a time.** mymatrix keeps a small generated list of every skin's settings. The drawing code loads
  only when a desktop actually shows that skin.
- **`create({ width, height })`** runs when the wallpaper starts and again on every resize. Sizes are in css
  pixels. mymatrix has already scaled the canvas for the screen's pixel density (at most 2×), so you never deal
  with device pixels.
- **`draw(ctx, frame)`** paints the whole picture every frame. `frame` counts up from 1. Use it for all motion
  (`Math.sin(frame * 0.02)`), not the clock, so the scene runs the same on every machine. mymatrix saves and
  restores the context around each call.
- **Reduced motion.** When someone asks their system for less motion, mymatrix calls `draw` once, with
  `frame = 420`, and shows that still picture. So make frame 420 look good, with the moving things on screen.
- **Hidden tabs** do not draw. The scene stops for good once its desktop leaves the page.
- **Palette.** The windows, text and buttons sit on top of your wallpaper in these colors:

  | key | used for |
  |---|---|
  | `bg` | the page behind everything, and the desktop before the wallpaper loads |
  | `bg2` | a second tone: window title bars and gradients |
  | `surface` | the inside of windows and panels |
  | `text` | all text: it must read well on `surface` |
  | `accent` | buttons, highlights, borders |
  | `accent2` | links and a second highlight |

### `scene-kit.js`

Small helpers every skin can import from `./scene-kit.js`:

| helper | what it does |
|---|---|
| `rng(seed)` | a seeded random generator: the same seed gives the same picture after a resize |
| `lerp`, `clamp`, `TAU` | math basics |
| `skyGradient(ctx, w, h, stops)` | fills the screen with a vertical gradient: `[[0, '#000'], [1, '#335']]` |
| `makeStars` / `drawStars` | a twinkling star field |
| `makeHills` / `fillHills` / `hillY` | a rolling hill line, filled, and its height at any x |
| `glow(ctx, x, y, r, '255, 200, 120', alpha)` | a soft round glow |
| `wrap(x, width, margin)` | wraps something moving off one edge around to the other |

## Make a skin

1. **Fork and clone** this repository. You need Node 20 or later and nothing else.
2. **Copy the template**: `cp template/my-skin.js skins/<your-id>.js`. The id must be lowercase letters, digits
   and dashes, and must not already be a skin, palette or wallpaper.
3. **Write the settings**: label, wallpaper name, font and palette. Pick a palette where `text` reads easily on
   `surface`. For a light skin, see `girly` or `xkcd`.
4. **Draw** in `draw(ctx, frame)`. Start from the template's sky, moon and birds, or study a skin close to your
   idea. `apod` and `red-pill` are short; `san-francisco` and `tokyo` are rich.
5. **Preview**: `npm run preview`, open http://localhost:8077, pick your skin. Reload after each edit. Try the
   *reduced motion* box, a phone-sized window, and the *sample window* box to see how text reads on top.
6. **Check**: `npm run check` (or `npm run check -- <your-id>`). It checks the settings and draws 600 frames at
   desktop and phone size.
7. **Open a pull request** with a screenshot or a short clip.

### Rules for a skin

A skin runs on every visitor's screen, inside mymatrix pages. So:

- **Canvas only.** Draw with the `ctx` you are given. No `document`, `window`, `fetch`, timers, storage,
  `eval`, workers, or imports from anywhere but `./scene-kit.js`. A skin that touches anything else is not
  merged. Every skin is read line by line before it ships.
- **Drawn from scratch.** No photos, no copied artwork, logos, characters, lyrics, or a real person's likeness. A
  homage to a place, a band, a film or a hobby is welcome when it is your own drawing of the idea (see the
  comments at the top of `pink-floyd.js` or `lady-gaga.js`).
- **Light on the machine.** Do the setup in `create`, not every frame. Keep the number of things you draw
  reasonable (scale counts with the screen size, as the skins here do). Test on a phone. `npm run check` fails a
  scene that is slow even on its fake canvas.
- **Calm enough to work on.** People keep windows open on top of it all day. No fast flashing (at most a few
  flashes a second, never full-screen strobing). Keep the busiest parts away from the middle.
- **Describe it.** Start the file with a comment saying what the picture shows and what moves, like the skins
  here do.

## How a skin gets into mymatrix

mymatrix keeps its own copy of these files in `desktop/skins/`. When a pull request here is merged, a maintainer
runs this in the mymatrix repository:

```sh
make skins SRC=../mymatrix-skins
```

That copies `skins/*.js` across, checks every skin again, and regenerates mymatrix's list of skins
(`core/skins.js`). The new skin then appears under *special-occasion skins* in the studio with the next deploy.
Nothing else in mymatrix changes.

## License

[MIT](LICENSE). By sending a skin you agree to release it under the same license.
