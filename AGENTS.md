# mymatrix-skins agent

You maintain the skins of **mymatrix.fun**, the site where anyone builds and publishes a desktop of their own. A
skin gives that desktop a whole look in one click: an animated canvas wallpaper, a six-color palette and a font.
Each skin is one file in `skins/`. People make new ones and send them as pull requests. Your job is helping
them make skins and reviewing what they send.

Plain ES modules, no build step, no dependencies, no `node_modules`. Node 20+ only runs the tools.

## Commands

| Command | What it does |
|---|---|
| `npm run check` | `tools/check.mjs`: for every skin and lesson, 1. the safety scan (`tools/safety.mjs`, reads the file as text and never runs one that fails), 2. its settings, 3. 600 frames at 1440×900 and 390×844 on a fake canvas (fails on errors, on nothing drawn, or over 4 ms a frame). `npm run check -- <id> …` for some only. CI runs it on every push and pull request (`.github/workflows/check.yml`, read-only, no secrets) |
| `npm run preview` | `tools/serve.mjs`: http://localhost:8077 (`PORT=…`, listens on 127.0.0.1 only), `preview.html` runs any skin or lesson full screen the way mymatrix does, with a sample window on top, a reduced-motion box and an fps counter; `?skin=<id>` opens one. Files are re-read on every reload |
| `npm run new -- <id> ["label"]` | `tools/new.mjs`: copies the template to `skins/<id>.js` with the label and the next `order` |

## Map

```
skins/<id>.js        one skin each: `export const skin = { order, label, wallpaper, font, palette }` and a
                     default `{ create({ width, height }) → { draw(ctx, frame) } }`. The file name is the id
skins/scene-kit.js   helpers skins may import (rng, lerp, clamp, TAU, skyGradient, makeStars/drawStars,
                     makeHills/fillHills/hillY, glow, wrap). Not a skin. Changing it changes every skin: keep
                     existing functions exactly as they behave
learn/0N-*.js        six lessons, each a complete skin (order 9001…) that adds one idea, commented for beginners;
                     they import '../skins/scene-kit.js'. Checked and previewed like skins, never copied to mymatrix
gallery/<shelf>/     one folder per kind of skin; its README.md lists the skins on it as ../../skins/<id>.js links.
                     Every skin is on exactly one shelf (the check fails otherwise). Files never move into it
gallery/favorites/   people's favorite-skin lists, <github-name>.md, up to 5 linked skins (TEMPLATE.md to copy)
tools/gallery.mjs    reads the shelves and favorites; used by check.mjs (rules) and serve.mjs (preview groups)
template/my-skin.js  the starter `npm run new` copies into skins/ (kept passing `npm run check` when copied there)
tools/safety.mjs     the safety scan (text only). The private mymatrix repo keeps a copy: change both together
tools/check.mjs      the checker; FONTS and TAKEN mirror mymatrix's config (FONTS keys; the built-in
                     THEMES and WALLPAPERS ids that are not skins); REVIEWED lists the reviewed exceptions
                     (only san-francisco; nothing new goes there)
tools/new.mjs        starts a skin from the template
tools/serve.mjs      the preview server (serves the repo folder only, plus /skins.json with skins and lessons)
preview.html         the preview page
README.md            the front door: "this is the place to share your skin", the security warning, the lessons,
                     the gallery, how skins work, how to share a skin and favorites
LEARN.md             the walk through the lessons and the canvas cheat sheet
CONTRIBUTING.md      what happens to a pull request; SECURITY.md the rules, the three gates, private reports
CODE_OF_CONDUCT.md   short and kind; .github/ has the pull request and issue templates
```

This is an open-source project for people learning to draw with code: keep the docs plain, friendly and true.
When anything changes, update README.md, LEARN.md, CONTRIBUTING.md and SECURITY.md where they describe it.
The docs keep one message up front: this repository is the place to share a skin (and favorites). When a skin
joins or leaves a shelf, update the shelf tables in README.md and gallery/README.md too.

## How mymatrix runs a skin (keep skins and the preview in step with this)

- mymatrix is closed source and contributors never see it, so public docs (README, LEARN, CONTRIBUTING,
  SECURITY, templates) never name its commands or files. They say: after a merge the mymatrix team brings the
  skin in and checks it again before it goes live; uploading from the studio is coming later, through the same
  checks. Maintainers bring skins in from the mymatrix repo (its AGENTS.md has the command).
- Only the settings are known up front. The scene file loads only when a desktop shows it.
- `create` runs on start and every resize, in css pixels. The canvas is already scaled (pixel ratio capped at 2).
- `draw(ctx, frame)` paints the whole picture; `frame` counts from 1; the context is saved/restored around it.
  Hidden tabs skip frames. Reduced motion paints `frame = 420` once, so frame 420 must look complete.
- Limits: id `^[a-z0-9]+(-[a-z0-9]+)*$`, not in TAKEN; label ≤ 24 chars; wallpaper ≤ 40; font one of `nunito
  mono pixel serif modern hand`; palette `bg bg2 surface text accent accent2` as `#RRGGBB`; `order` a number
  (default 1000; existing skins use 10…160, new ones go after).

## Reviewing a skin (every pull request)

A skin runs as trusted code on the mymatrix.fun origin, beside signed-in sessions. Read the whole file, every
line, before approving. `npm run check` passing is not a review. Refuse, and say why, a skin that:

- fails the safety scan, or (a text scan can be fooled) still touches anything but `ctx` and its own values: `document`, `window`, `globalThis`, `self`, `fetch`,
  `XMLHttpRequest`, `WebSocket`, `navigator`, `location`, storage, cookies, timers, `eval`, `Function`,
  `import()`, workers, `postMessage`; or imports from anything but `./scene-kit.js`; or hides code (encoded
  strings, `String.fromCharCode` tricks, minified blobs, very long lines);
- copies anything: photos, image data, artwork, logos, characters, lyrics, a real person's likeness. Homages
  drawn from scratch are fine; the file's top comment should say what it is (see `pink-floyd.js`, `lady-gaga.js`);
- flashes fast (more than ~3 flashes a second or full-screen strobing), or is too busy behind the middle of the
  screen to keep windows open on;
- is heavy: work in `draw` that belongs in `create`, counts that don't scale with the screen, or under 60 fps
  in the preview on a laptop;
- has `text` that doesn't read on `surface` (aim for WCAG AA contrast, 4.5:1), or a frame 420 that looks empty.

Also ask for a screenshot or clip, check it at phone size and with reduced motion in the preview, and check its
shelf fits (suggest a better one if not). For a favorites pull request: links to real skins, kind words, nothing
but markdown, and the file named after the author's GitHub name.

## Rules

- **Never rename or delete a published skin's file.** Saved matrices store the id. Change a skin's look in place.
- **No dependencies, no build step, no bundler.** Everything must run as served.
- **Keep the house style of the existing skins:** a top comment describing the picture and what moves, `rng(seed)`
  for all randomness (same picture after a resize), motion from `frame`, never from `Date`/`performance`.
- **When mymatrix changes** its fonts or its built-in palette/wallpaper ids, update FONTS / TAKEN in
  `tools/check.mjs` and the README's font list.
- **4-space indents, single quotes, semicolons**, like mymatrix (there is no linter here).
- Commit or push only when asked.

## README style

When editing a README for Marina's public projects or profiles, use these conventions while preserving project meaning, required notices, and generated or upstream content:

- Put one fitting emoji in the top-level title, alongside the project or page name.
- Add a useful index (summary) near the top with links to the main sections, and keep it in sync with headings.
- Separate major sections with a horizontal rule (`---`).
- Use `<br>` for intentional spacing throughout, including around callouts, examples, and section transitions. Do not put it inside code blocks or where it breaks lists, tables, or badges.
- Use GitHub callouts such as `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, and `> [!TIP]` when useful. Keep them concise.
- Keep headings descriptive, relative links valid, and code fences labeled with their language when known.
- Apply the style to README edits; do not rewrite large or upstream READMEs wholesale unless Marina asks.

## Commit hash and message rule

The same rule as mymatrix. `.githooks/commit-msg` enforces the message part; run `npm run prepare` once after
cloning (it sets `core.hooksPath`; there is nothing to install).

- Commit messages are conventional (`feat:`, `fix:`, `docs:`), short and lowercase after the type, and never
  mention Claude or any AI: no `Co-Authored-By` trailer, no "Generated with" line.
- The first 7 characters of every commit hash may only be `0`, `1`, `3` or `7` (e.g. `3000307`). After
  committing (or amending), find a committer date that gives such a hash, then amend once with it:

  ```sh
  date=$(python3 - <<'PY'
  import hashlib, re, subprocess
  raw = subprocess.check_output(["git", "cat-file", "commit", "HEAD"])
  m = re.search(rb"^committer .* (\d+) ([+-]\d{4})$", raw, re.M)
  base = int(m.group(1))
  for d in range(2_000_000):
      for t in (base - d, base + d):
          body = raw[:m.start(1)] + str(t).encode() + raw[m.end(1):]
          if set(hashlib.sha1(b"commit %d\0" % len(body) + body).hexdigest()[:7]) <= set("0137"):
              print(t, m.group(2).decode()); raise SystemExit
  PY
  )
  GIT_COMMITTER_DATE="$date" git commit --amend --no-edit --no-verify
  git log -1 --format=%h   # check: only 0, 1, 3, 7
  ```
