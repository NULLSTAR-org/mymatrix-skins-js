# mymatrix-skins agent

The skins of **mymatrix.fun**: one file each in `skins/`, an animated canvas wallpaper with a palette and a font.
People send new ones as pull requests. Your job is helping them make skins and reviewing what they send.

Plain ES modules, no build step, no dependencies. Node 20+ only runs the tools.

## Commands

| Command | What it does |
|---|---|
| `npm run check` | for every skin and lesson: the safety scan (as text, a file that fails is never run), the settings, 600 frames at two sizes. `-- <id> …` for some only. CI runs it on every push and pull request |
| `npm run preview` | http://localhost:8077 (`PORT=…`): any skin or lesson full screen, with a sample window, reduced motion and fps. `?skin=<id>` opens one |
| `npm run new -- <id> ["label"]` | copies the template to `skins/<id>.js` |

## Map

```
skins/<id>.js        one skin each; the file name is the id
skins/scene-kit.js   helpers every skin may import. Existing functions must keep behaving exactly as they do
learn/0N-*.js        six commented lessons, checked and previewed like skins, never shipped to mymatrix
template/my-skin.js  what `npm run new` copies
tools/check.mjs      the checker. FONTS and TAKEN mirror mymatrix's config; REVIEWED is for exceptions, none today
tools/safety.mjs     the safety scan. mymatrix keeps a copy: change both together
tools/new.mjs, tools/serve.mjs, preview.html
```

## Keeping in step with mymatrix.fun

- `skins/` holds exactly the skins mymatrix ships, byte for byte, plus merged ones waiting to ship. When a skin is
  added, redrawn or retired there, do the same here, and update the table in README.md.
- Those changes arrive as a pull request from the `sync-mymatrix` branch, opened from the mymatrix side. It leaves
  merged skins that are still waiting to ship alone. Merge it by fast-forward, never with GitHub's merge button,
  which makes a commit that breaks the hash rule.
- Before bringing skins from here into mymatrix, compare both folders: the import overwrites, so an older copy here
  would undo newer work there.
- When mymatrix's fonts or built-in palette and wallpaper ids change, update FONTS and TAKEN.
- mymatrix is closed source: public docs never name its commands or files.
- mymatrix calls `create` on start and every resize (css pixels, pixel ratio capped at 2) and `draw(ctx, frame)`
  with `frame` from 1. Reduced motion paints frame 420 once. The preview must do the same.
- **The sandbox is planned, not live.** Uploaded skins will run in a sandbox deployed with mymatrix.fun, away from
  its pages and accounts. Until it ships, skins run as trusted code and the review below is the real protection.
  When it does ship, update README.md, SECURITY.md and CONTRIBUTING.md.

## Reviewing a skin

A skin runs on the mymatrix.fun origin, beside signed-in sessions. Read every line; a passing check is not a
review. Refuse, and say why, a skin that:

- touches anything but `ctx`, its own values and `./scene-kit.js`, or hides code (SECURITY.md has the list);
- copies artwork, photos, logos, characters, lyrics or a real person's likeness (homages drawn from scratch are fine);
- flashes more than about 3 times a second, or is too busy behind the middle of the screen;
- does heavy work in `draw`, doesn't scale with the screen, or drops under 60 fps on a laptop;
- has `text` under 4.5:1 contrast on `surface`, or an unfinished frame 420.

## Rules

- Never rename a published skin's file: saved matrices store the id. Remove one only when mymatrix retires it.
- House style: a top comment saying what it shows and what moves, `rng(seed)` for randomness, motion from `frame`.
- 4-space indents, single quotes, semicolons.
- Keep the docs short, plain and true, and say each thing in one place.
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
