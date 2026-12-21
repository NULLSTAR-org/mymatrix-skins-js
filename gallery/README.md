# 🖼️ the skins gallery

**This is the place to share your skin.** Every skin on [mymatrix.fun](https://mymatrix.fun) is shared here
first, and each one sits on a **shelf**: a folder for one kind of skin. Browse the shelves, pick a favorite, and
share your own.

<br>

**Contents**

- [The shelves](#the-shelves)
- [Share your skin](#share-your-skin)
- [Share your favorite skins](#share-your-favorite-skins)
- [Suggest a new shelf](#suggest-a-new-shelf)

<br>

---

<br>

## The shelves

| shelf | what's on it | skins |
|---|---|---|
| [🎆 celebrations](celebrations/README.md) | holidays, fireworks, big nights | america, 2027 |
| [🎃 spooky](spooky/README.md) | night, fog, graves, monsters | halloween, zombies |
| [🏙️ places](places/README.md) | real cities and landscapes | san francisco, tokyo |
| [🌌 sky and nature](sky-and-nature/README.md) | space, weather, seas, forests | apod |
| [🎸 music](music/README.md) | homages to bands, singers and sounds | pink floyd, lady gaga |
| [🎬 screen and story](screen-and-story/README.md) | films, books, comics | the Matrix, dune, xkcd |
| [💻 tech](tech/README.md) | terminals, desktops, code | omarchy, linux |
| [🧸 cozy and play](cozy-and-play/README.md) | cute things, games, hobbies | girly, chess |

The skin files themselves always stay in [`skins/`](../skins), one file each: a shelf only lists them. That way a
skin never moves, and the desktops people saved keep working.

<br>

---

<br>

## Share your skin

Made a skin? Share it here. It is how a skin gets onto mymatrix.fun, where anyone can put it on their desktop in
one click. One pull request does it:

1. **Make it.** `npm run new -- <your-id> "<your label>"`, then draw (the [README](../README.md) and the lessons
   show how).
2. **Pick its shelf.** Choose the one shelf above that fits it best. When two fit, pick the one where people
   would look for it first.
3. **Add its line** to that shelf's `README.md`, in the table, linking your file:

   ```md
   | [rainy paris](../../skins/rainy-paris.js) | rain on the seine | rain, umbrellas, a glowing tower |
   ```

4. **Check it.** `npm run check -- <your-id>` checks the skin *and* that it sits on exactly one shelf.
5. **Open a pull request** with your skin file, the shelf line, and a screenshot or a short clip. The check runs
   on it automatically, a maintainer reads every line, and after the merge it is checked once more before it goes
   live on mymatrix.fun ([CONTRIBUTING.md](../CONTRIBUTING.md) has the details).

<br>

> [!TIP]
> Not finished, or not sure it's good enough? Share it anyway as a **draft pull request** and ask. Half-done
> skins, first-ever pull requests and questions are all welcome.

<br>

---

<br>

## Share your favorite skins

You don't have to make a skin to share something. Tell people which ones you love: your list goes in
[`favorites/`](favorites), one small file per person.

1. **Copy** [`favorites/TEMPLATE.md`](favorites/TEMPLATE.md) to `favorites/<your-github-name>.md`, all
   lowercase (`favorites/ada-lovelace.md`).
2. **Pick up to 5 skins**, your top ones, and link each the same way the shelves do:
   `[tokyo](../../skins/tokyo.js)`.
3. **Say why** in a line each: what you love about it, when you put it on, what it goes well with.
4. **Check it** with `npm run check` (it makes sure each link points to a real skin), and **open a pull request**.

Change your list whenever you like, with another pull request. Be kind about other people's skins: say what you
love, not what you don't. No pull request? Open a [favorites issue](https://github.com/NULLSTAR-org/mymatrix-skins/issues/new?template=favorites.md)
instead, and a maintainer adds your list for you.

<br>

---

<br>

## Suggest a new shelf

A skin that fits no shelf is a good reason for a new one. Add a folder `gallery/<shelf-id>/` (lowercase, dashes)
with a `README.md` in the same shape as the others (an emoji title, a line about what belongs there, the table),
add it to the table above, and explain why in your pull request. Keep shelves broad: a new shelf should be able
to hold many skins, not just yours.
