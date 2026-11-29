# Working on Pi Brick Studio

Edit the tracked files in `dist/` directly. The repository contains a buildless static app. Both HTML pages load classic scripts in dependency order, starting with `pieces.js`, followed by `layouts.js`, `model.js`, and the page controller. Keep the relative asset paths usable from a local file URL.

## Changing the sculpture

- Edit the catalog in `pieces.js` when changing a digit’s piece. The library comparison can change its selected 5 or 7 for the current page session. The sculpture is constructed with the canonical elbows when `model.js` loads.
- Keep the digit string and placement array in `layouts.js` together. Placement `i` belongs to `birthdayDigits[i]`, including repeated digits. Reordering placements changes the build sequence.
- Each letter has a fixed origin on its deck. A placement such as `firstP(0, 2, 4)` puts a brick at local column 0, two brick heights above the deck, with four studs of footprint width across the front. All footprints lie flat. Tiles and pads have one-third brick height. Each piece must connect to studs already present when its digit is entered. An optional fourth value sets the piece that many studs back from the letter's front face, e.g. `H(0, 3, 1, 3)`; the six smooth tiles that would otherwise stick out above or below a stroke are tucked behind it this way, so every letter's front view stays clean. Keep a set-back piece inside the letter's front silhouette and out from under later pieces.
- Use `renderBuild(rotation, count, tilt)` for sculpture views. The count is the number of accepted decimals. The prebuilt decks and piers are separate from that count.
- When changing tier height, update the shelf and pier geometry, the letter placements, and the upper/lower draw partition in `model.js` together. The current upper word starts at `y = 6`.
- The agreed design and its rationale are in the [README decision index](README.md#decision-records). The saved baseline is `2c91117`.

## Checking a change

Choose the checks that exercise the part you edited. For a JavaScript syntax check run the following from the repository root.

```sh
for file in dist/*.js; do node --check "$file" || exit 1; done
```

- **Input changes.** Open `dist/index.html` (the build is the default view), press `.`, and enter `1`. Enter `9` when the game expects `4`: only the first brick should be present and the answer must not appear. Enter `4` using the keypad, press Backspace, and press H twice, then a third time for the skip dialog. For changes to completion, use the full sequence listed on the reveal page and check the tip-up reveal, **Inspect the sculpture**, and **Start over**, including with reduced motion enabled.
- **Geometry changes.** Run `node --test test/layout.test.cjs` to check stud orientation, placement order, and support. Inspect the overhead game view, the inspector's starting side view, the 90° reveal, an oblique angle, and **Top view**. Look for legible gaps inside the letters, contact between each foot and its deck, and continuous stud spacing where the decks overlap from above. Compare the completed game with the inspector. Refresh `birthday-angles.png` if the documented side or front view changes.
