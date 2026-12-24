# Learn to make a skin

Run `npm run preview`, open http://localhost:8077 and pick **lesson 1**. Then open its file in your editor, change
something, save and reload the page. The worst that can happen is a blank screen and an error in the preview.

Each lesson is a complete skin that adds one idea, with comments that explain it:

| lesson | you learn | it draws |
|---|---|---|
| [1. first paint](learn/01-first-paint.js) | coordinates, colors, rectangles | a sky and the ground |
| [2. shapes](learn/02-shapes-and-color.js) | gradients, circles, hills, seeded randomness | a moon over the hills |
| [3. motion](learn/03-make-it-move.js) | the `frame` number, `Math.sin`, looping across | a rising moon, a drifting cloud |
| [4. many things](learn/04-lots-of-things.js) | arrays made once in `create`, loops in `draw` | snowfall |
| [5. depth](learn/05-depth-and-glow.js) | layers at different speeds, glow | mountains at dusk |
| [6. make it yours](learn/06-make-it-yours.js) | putting it together, what makes a skin good | a lighthouse by the sea |

Then start your own with `npm run new -- my-skin "my skin"`, and [share it](CONTRIBUTING.md). For a short real skin
to read next, try [`ghosts.js`](skins/ghosts.js).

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
