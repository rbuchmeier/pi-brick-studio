# Pi Brick Studio

A birthday puzzle for a friend who loves LEGO and π. The player starts with `3`, presses the decimal point, and builds a sculpture one digit at a time. The last brick triggers a quarter-turn.

## Open and play

On a Mac, run this from the repository directory to open the game in Safari.

```sh
open -a Safari 'dist/index.html'
```

Choose **Build with π**. Press **.** or click **Press . to start**, then type `1415` to place the first four bricks. The on-screen keypad also works. An incorrect digit gives a hint and leaves the build in place. The first 54 correct decimal digits complete the puzzle. **Start over** returns to `3`.

On another computer, open `dist/index.html` from the browser’s **Open File** menu. The app runs directly from the checkout, including offline.

## Inspect the design

**Brick library** shows the shape and color for each digit. Select a brick to enlarge it. The library also lets you compare alternate shapes for 5 and 7. The birthday sculpture uses the equal-arm elbows.

**Birthday reveal** opens the finished sculpture beside its front view. Use **Rotate** to spin it through 360°, **Tilt** to move up to 90°, or **Top view** to inspect the baseplates. **Play quarter-turn** previews the surprise without entering the digits. The expandable **Build sequence** contains all 54 digits.

<details>
<summary>See the birthday message</summary>

The bricks spell **HAPPY** above **BDAY**. The grey studded decks share a grid, so the two tiers appear to be one surface from above.

![The same sculpture from the side and from the angle that reveals HAPPY BDAY](birthday-angles.png)

</details>

## Project map

| File | What it controls |
| --- | --- |
| [dist/index.html](dist/index.html) and [dist/app.js](dist/app.js) | Brick library, keyboard and keypad input, game progress, and final turn |
| [dist/reveal.html](dist/reveal.html) and [dist/reveal.js](dist/reveal.js) | Interactive inspection of the completed build |
| [dist/pieces.js](dist/pieces.js) | Digit shapes, colors, and library variants |
| [dist/layouts.js](dist/layouts.js) | Digits of π and the ordered placement for each piece |
| [dist/model.js](dist/model.js) | Brick geometry, stand, camera projection, and SVG rendering for both pages |
| [dist/style.css](dist/style.css) and [dist/reveal.css](dist/reveal.css) | Shared styles and reveal controls |

The HTML, CSS, and JavaScript in `dist/` are the editable source. The [hosting manifest](.openai/hosting.json) points to this same directory.

## Decision records

- [Drive the build with 54 decimal digits of π](docs/adr/0001-pi-sequence.md)
- [Encode each digit as a stud count](docs/adr/0002-digit-pieces.md)
- [Reveal HAPPY BDAY through brick geometry and a quarter-turn](docs/adr/0003-geometric-reveal.md)
- [Seat both words on matching studded baseplates](docs/adr/0004-two-tier-stand.md)
- [Render the game and inspector from one browser-local model](docs/adr/0005-shared-model.md)

The saved prototype is commit `2c91117` on `main`. Further work began on `birthday-next`. Repository-specific editing and verification notes are in [AGENTS.md](AGENTS.md).
