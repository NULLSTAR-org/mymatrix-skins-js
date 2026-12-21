# Learn to make a skin

This guide goes with the six lessons in [`learn/`](learn). Each lesson is a complete skin you can run, change
and break. Nothing you do there can harm anything: the worst case is a blank screen and an error in the preview.

**Set up once:**

```sh
npm run preview      # then open http://localhost:8077
```

Keep the preview open beside your editor. After every change: **save, then reload the page.** If something goes
wrong, the error shows in the preview's window, and in your browser's console (F12, or Cmd+Option+I on a Mac).

---

## Lesson 1: first paint ([`learn/01-first-paint.js`](learn/01-first-paint.js))

The canvas is a grid of pixels. **(0, 0) is the top-left corner.** x grows to the right, y grows *downward*,
so the bottom of the screen is `y = height`.

You draw with `ctx`, the canvas's drawing tool: pick a color, then fill a shape.

```js
ctx.fillStyle = '#FF8A1F';          // a color: '#RRGGBB', or 'rgba(255, 138, 31, 0.5)' for see-through
ctx.fillRect(x, y, width, height);   // a rectangle
```

**Try:** change the sky's color. Add a third rectangle as a little house (the lesson's comment has one to copy).

## Lesson 2: shapes and color ([`learn/02-shapes-and-color.js`](learn/02-shapes-and-color.js))

- **Circles** are paths: `ctx.beginPath()`, then `ctx.arc(x, y, radius, 0, TAU)` (TAU is a full turn), then
  `ctx.fill()`.
- **Order matters.** Whatever you draw later covers what you drew before, like paint.
- **Sizes as fractions** (`width * 0.72`, `Math.min(width, height) * 0.07`) look right on a monitor and on a
  phone.
- **Seeded randomness.** `rng(7)` gives the same "random" numbers every time, so your hills don't jump around
  when someone resizes the window. Change the seed to get other hills.

**Try:** move the moon to the left. Change `rng(7)` to `rng(8)`. Add a second, smaller moon.

## Lesson 3: make it move ([`learn/03-make-it-move.js`](learn/03-make-it-move.js))

`draw(ctx, frame)` is called about 60 times a second with `frame = 1, 2, 3, …`. **Anything you compute from
`frame` moves.**

- `Math.sin(frame * 0.005)` swings smoothly between -1 and 1. A bigger number means faster.
- `frame * 0.6` grows forever: something moving across. `wrap(x, width, margin)` brings it back in on the other
  side.

Always move things with `frame`, never with the clock. With frames, everyone sees exactly the same picture, and
the "reduced motion" still frame (420) is always the same.

**Try:** make the moon bounce (`0.05` instead of `0.005`). Make the cloud go the other way (`width - …`).

## Lesson 4: lots of things ([`learn/04-lots-of-things.js`](learn/04-lots-of-things.js))

To draw hundreds of things, **make them once in `create`**, as an array of small objects, and **move them all
in `draw`** with a loop. Making them inside `draw` would redo the work 60 times a second, and they would jump.

Scale how many you make with the screen (`width * height / 4000`), so a phone isn't overloaded.

**Try:** make big flakes fall faster (`speed: r * 0.4`). Turn the snow into rain: thin, fast lines.

## Lesson 5: depth and glow ([`learn/05-depth-and-glow.js`](learn/05-depth-and-glow.js))

Things far away look slow, small and pale. Things near look fast, big and dark. Slide three layers of mountains
at three speeds, and the screen suddenly feels deep. This is called *parallax*.

The lesson also draws a shape **point by point** (`moveTo`, then `lineTo` in a loop, then `fill`), and adds a
soft `glow()` behind the mountains.

**Try:** add a fourth, nearest layer. Make it day instead of dusk by changing the gradient's colors.

## Lesson 6: make it yours ([`learn/06-make-it-yours.js`](learn/06-make-it-yours.js))

A small finished scene that uses everything so far. Read it top to bottom, then start your own:

```sh
npm run new -- my-skin "my skin"
```

What makes a skin good:

1. **Frame 420 looks finished.** People who ask their computer for less motion only ever see that frame. Tick
   *reduced motion* in the preview.
2. **The middle stays calm.** Windows sit there all day. Keep the busy parts near the edges.
3. **Text reads.** Tick *sample window* in the preview: the palette's `text` color must read easily on
   `surface`.
4. **It runs smoothly.** The preview's fps counter should stay near 60 on a laptop.

Then put it on a shelf in [the gallery](gallery/README.md), run `npm run check -- my-skin`, and share it with a
pull request: this repository is the place to share your skin. See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Cheat sheet

| you want | write |
|---|---|
| a color | `ctx.fillStyle = '#FFD66E'` or `'rgba(255, 214, 110, 0.5)'` (the last number: 0 clear, 1 solid) |
| a rectangle | `ctx.fillRect(x, y, w, h)` |
| a circle | `ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();` |
| an oval | `ctx.beginPath(); ctx.ellipse(x, y, rx, ry, angle, 0, TAU); ctx.fill();` |
| a line | `ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();` |
| any shape | `ctx.beginPath(); ctx.moveTo(…); ctx.lineTo(…); …; ctx.closePath(); ctx.fill();` |
| a curve | `ctx.quadraticCurveTo(controlX, controlY, x, y)` |
| text | `ctx.font = '24px serif'; ctx.fillText('hello', x, y);` |
| a gradient fill | `const g = ctx.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); ctx.fillStyle = g;` |
| see-through everything | `ctx.globalAlpha = 0.5` (set it back to `1` after) |
| move / turn / grow | `ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s); …draw…; ctx.restore();` |
| glowing light that adds up | `ctx.globalCompositeOperation = 'lighter'` inside `save()` / `restore()` |
| swing back and forth | `Math.sin(frame * speed + offset)` |
| move across and loop | `wrap(start + frame * speed, width, margin)` |
| random but the same every time | `const random = rng(42);` in `create`, then `random()` |

The full canvas reference is on
[MDN](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D). Remember, a skin may only use
the `ctx` it is given (see [SECURITY.md](SECURITY.md)).
