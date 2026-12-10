# Assets

The game needs exactly three portrait images. They are **not** committed to this
repo — add them yourself (the original author could not upload binary files
automatically).

| File | Content | Resolution | Notes |
|---|---|---|---|
| `level1.jpg` | Man in a suit (Level 1: obvious glitches) | 1024x768 (3:4... see below) | Front-facing portrait, head and shoulders |
| `level2.jpg` | Woman with glasses (Level 2: subtle glitches) | same as level1 | Front-facing portrait, head and shoulders |
| `level3.jpg` | Older bearded man (Level 3: real human, no glitches) | same as level1 | Front-facing portrait, head and shoulders |

The game expects **portrait 3:4** images (width:height = 3:4). Whatever you
export, name the files exactly `level1.jpg`, `level2.jpg`, `level3.jpg` and
place them in this folder. Any reasonable resolution works — the game renders
them into a fixed-aspect container and hotspot positions are in percentages, so
they scale automatically.

Tip: keep the three images at the **same resolution** so percentages line up
with the calibration page if you re-calibrate hotspots later (see
`README.md#calibrating-hotspots`).

No real people. Use AI-generated or licensed fictional portraits.
