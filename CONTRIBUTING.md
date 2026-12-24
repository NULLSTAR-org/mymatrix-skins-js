# Sharing a skin

First-ever pull requests are welcome. If you're new to canvas drawing, start with [LEARN.md](LEARN.md).

```sh
npm run new -- my-skin "my skin"   # start from the template
npm run preview                    # http://localhost:8077/?skin=my-skin, reload after each edit
npm run check -- my-skin           # what the pull request will run
```

Then open a pull request with `skins/my-skin.js` and a screenshot or short clip. A draft is fine if you want help.

## What happens next

1. **The check runs.** It scans the code as text before running any of it, checks the settings, and draws 600
   frames at desktop and phone size. If it fails, the log says why.
2. **A maintainer reviews it**: every line, plus how it looks in the preview, at phone size and with reduced motion.
3. **It goes to mymatrix.fun.** After the merge, the mymatrix team checks it again and ships it with an update of
   the site.

Uploading a skin on mymatrix.fun itself will come later, once the [sandbox](SECURITY.md#the-sandbox-planned) that
uploaded skins run in is live.

## What reviewers look for

The [rules for a skin](README.md#rules-for-a-skin), and:

- frame 420 looks finished;
- `text` reads on `surface` (aim for a 4.5:1 contrast ratio);
- it stays near 60 fps in the preview on a laptop, and the number of things scales with the screen.

## Changing something else

- **An existing skin:** change its look in place, never its file name. Saved desktops store it.
- **`skins/scene-kit.js`:** every skin uses it. Add helpers, but keep the existing ones behaving exactly as they do.
- **Tools, lessons and docs:** welcome. No dependencies and no build step.

Commit messages are short: `feat: rainy lisbon skin`, `fix: tokyo rain on phones`.
