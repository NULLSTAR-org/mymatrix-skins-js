# Contributing a skin

Thanks for making something! This repository is meant for learning, so first-ever pull requests are welcome.
If you're new to canvas drawing, start with [LEARN.md](LEARN.md).

## The short version

```sh
npm run new -- my-skin "my skin"   # start from the template
npm run preview                    # http://localhost:8077/?skin=my-skin, reload after each edit
npm run check -- my-skin           # what the pull request will run
```

Then open a pull request that adds **one file**, `skins/my-skin.js`, with a screenshot or a short clip.

## What happens to your pull request

1. **The check runs automatically.** GitHub runs `npm run check` on every pull request. It has three steps,
   and a skin has to pass all of them:
   - **safety**: the code is read as text, before any of it runs, and refused if it does anything but draw
     (see [SECURITY.md](SECURITY.md));
   - **settings**: label, wallpaper name, font and palette;
   - **the scene**: 600 frames at desktop and phone size, without errors, quickly enough.

   If it fails, the log says which line and why. Fix it and push again, and the check reruns.
2. **A maintainer reviews it**, reading every line and looking at it in the preview, at phone size and with
   reduced motion. They may ask for changes. That's normal, and it's how everyone learns.
3. **Merged, then brought into mymatrix.fun.** mymatrix itself is closed source, so the mymatrix team does this
   step. Your skin is checked **again** on their side, with the same safety scan and tests, before it goes live
   with a coming update of the site. Later you'll also be able to upload a skin straight from the studio on
   mymatrix.fun. Uploads will go through the same checks.

## What reviewers look for

- **Canvas only**, readable code, imports only from `./scene-kit.js`.
- **Drawn from scratch**: no copied artwork, logos, characters, lyrics or real people's likeness. Homages are
  welcome when they are your own drawing (say so in the top comment).
- **Frame 420 looks finished** (that's what people with reduced motion see).
- **The middle stays calm** enough to keep windows open on, with no fast flashing.
- **`text` reads on `surface`** (aim for a 4.5:1 contrast ratio).
- **Smooth**: setup in `create`, counts scaled to the screen, near 60 fps in the preview on a laptop.
- **A top comment** that says what the picture shows and what moves.

## Changing something else

- **An existing skin:** never rename or delete one. People's saved desktops store its id. Change its look in
  place.
- **`skins/scene-kit.js`:** every skin uses it, so keep existing functions behaving exactly as they do. Adding a
  helper is fine.
- **The tools, the lessons, the docs:** welcome. Keep them simple: no dependencies and no build step.

## Commit messages

Short and conventional: `feat: rainy paris skin`, `fix: tokyo rain on phones`, `docs: …`.

## Conduct

Be kind, especially to people learning. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
