# THE GLITCH MASK

**Spot the deepfake before it fools you.**

A mobile-first, open-source browser game that teaches everyday people — parents and grandparents especially — to recognise **deepfake video-call scams**. You answer three simulated "urgent" video calls, inspect each caller's face for AI glitches, and decide whether to **Trust, Verify, or Report**. One caller is a real human, so you also learn not to be paranoid.

Built for the poidh bounty **"Build the best AI scam detection game"** → https://poidh.xyz/base/bounty/1586

> **100% safe and simulated.** No camera, no microphone, no real calls, no real money, no real people. Every "glitch" is drawn in code on top of three fictional portraits.

---

## Why it works

Deepfake scams succeed because victims react emotionally and fast. This game trains the opposite instinct through **muscle memory, not reading**:

- **Tactile inspection** — pinch to zoom, drag to look around, tilt the phone and the face tilts with it (gyroscope/touch parallax). This makes people *look closely* at a face, which is the whole skill.
- **Immediate feedback** — each real glitch you tap shatters that part of the face into a neon wireframe mesh and shows a one-line lesson.
- **Consequences** — your decision plays out: what the scam would have cost, or what to do in real life.
- **Anti-paranoia** — Level 3 is a genuine human. Falsely reporting him costs points, teaching people to *verify*, not accuse.

---

## How to play

1. **Answer** an incoming video call with a scary, urgent story (a "boss" needs gift cards; a "grandchild" needs bail money).
2. **Inspect** the face: pinch-zoom, drag, tilt. **Tap anything that looks wrong.** Deepfakes glitch first at the **eyes, lips, ears, hairline and neck**.
3. Each correct tap "breaks" the face into a wireframe and teaches you the tell.
4. **Decide: Trust, Verify, or Report.** See the consequence.
5. After three calls, read the **real-life checklist** and get a **shareable score card** with your rank.

**Ranks:** Easy Target → Cautious → Sharp Eyes → Scam Hunter → Deepfake Slayer.

### Levels
| Level | Caller | Truth | Glitches |
|---|---|---|---|
| 1 | "The boss" (man in suit) | Deepfake | 5 obvious: unnatural blink, lip-sync, flickering ear edge, neck colour mismatch, warped collar |
| 2 | "Granddaughter Sara" (woman with glasses) | Deepfake | 5 subtle: hair-edge blur, glasses-frame warp, melting earring, over-smooth cheek, lip-sync lag |
| 3 | "Baba" (older bearded man) | **Real human** | None — decide it is genuine; false report costs points |

---

## Run locally

It is pure static HTML/CSS/JS — no build step, no dependencies.

```bash
# any static server works; for example:
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser (some features like the Web Share API need HTTPS, i.e. the deployed site).

### Add the three portraits
The game references three images that are **not committed** (binary files could not be uploaded automatically). Add your own fictional, non-real portraits:

```
assets/level1.jpg   # man in a suit        (Level 1)
assets/level2.jpg   # woman with glasses   (Level 2)
assets/level3.jpg   # older bearded man    (Level 3, the real human)
```

Portrait aspect **3:4**, any reasonable resolution. See `assets/README.md`. No real people — use AI-generated or licensed fictional faces.

---

## Deploy on GitHub Pages

Two supported ways:

**A. GitHub Actions (recommended, already configured)**
1. Push to `main`.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions** (one time).
3. The included workflow `.github/workflows/pages.yml` publishes the whole repo automatically on every push.
4. Your game is live at `https://Oscar5858-sudo.github.io/the-glitch-mask/`.

**B. Classic branch deploy**
1. **Settings → Pages → Source: Deploy from a branch → `main` / root.**
2. The `.nojekyll` file (already included) stops Jekyll from hiding the `assets` folder.

Remember to add the three JPGs to `/assets` before or after deploy — the site works without them but shows empty portraits.

---

## Open Graph / share images

A static host can't render per-score OG images on the fly, so they are **pre-generated**:

- `assets/og-image.png` — default 1200×630 card referencing the game and the bounty.
- `assets/og-00.png … og-100.png` — one card per score step of 10.
- `share/score-00.html … score-100.html` — tiny pages, each with its own `og:image`/`og:title`, that **redirect to `index.html`**. The in-game **Share** button links to the page matching your score, so a shared link shows a card with that score.

These are built by **`tools/make-og.js`** — a **zero-dependency** Node script with its own pure-JS PNG encoder and bitmap font (no `npm install`). Regenerate anytime:

```bash
node tools/make-og.js
```

The GitHub Action `.github/workflows/build-og.yml` runs it and commits the PNGs and share pages for you, so they exist on the deployed site without you committing binaries by hand. To trigger it: push a change to `tools/make-og.js`, or run the workflow manually from the **Actions** tab (**Run workflow**).

---

## Calibrating hotspots

Tap targets are stored as **percentage coordinates** `{x, y, r}` in `js/levels.js`, so they scale to any image size. The defaults suit typical head-and-shoulders portraits. To match your exact photos:

1. Open the game at `index.html#calibrate=1` (or `#calibrate=2`, `#calibrate=3` for the other levels).
2. Tap each spot on the face. The page prints a ready-to-paste line like
   `{ x: 50.0, y: 36.0, r: 8, glitch: 'g-blink', lesson: { en: '', fa: '' } },`
3. Copy the `x`/`y`/`r` values into the matching hotspot in `js/levels.js`.

---

## Accessibility & safety

- Large tap targets, high-contrast neon-on-navy, monospace HUD.
- **Reduce effects** toggle disables animation and scanlines; also respects `prefers-reduced-motion`. No flashing faster than 3 Hz.
- **Sound** is off by default (WebAudio synth, no external files) with a mute toggle.
- **EN / FA** language switch with full right-to-left layout for Persian.
- Clear, repeated "simulation only" messaging so no one thinks a real relative is involved.

---

## Project structure

```
the-glitch-mask/
├── index.html                  # app shell + Open Graph defaults
├── style.css                   # dark-navy neon HUD, mobile-first
├── js/
│   ├── i18n.js                 # EN/FA dictionary + RTL
│   ├── audio.js                # WebAudio synth (no files)
│   ├── levels.js               # level data, % hotspots, outcomes, ranks
│   └── game.js                 # game loop, touch zoom/tilt, scoring, scorecard, calibrate mode
├── assets/
│   ├── README.md               # how to add the 3 portraits
│   ├── level1.jpg / level2.jpg / level3.jpg   # add these yourself
│   └── og-*.png                # generated OG cards (via Action)
├── share/
│   └── score-*.html            # generated per-score share pages (via Action)
├── tools/
│   └── make-og.js              # zero-dependency OG/PNG generator
├── .github/workflows/
│   ├── pages.yml               # deploy to GitHub Pages
│   └── build-og.yml            # build + commit OG images and share pages
├── .nojekyll
├── LICENSE                     # MIT
└── README.md
```

---

## Screenshots

> Add screenshots here after you drop in the portraits and run the game. Suggested shots:
>
> 1. Incoming-call screen with the scary story.
> 2. Inspect phase with a face half-broken into neon wireframe.
> 3. Decision screen (Trust / Verify / Report).
> 4. Final score card.
>
> ```md
> ![Incoming call](docs/shot-call.png)
> ![Inspect phase](docs/shot-inspect.png)
> ![Decision](docs/shot-decision.png)
> ![Score card](docs/shot-score.png)
> ```

---

## License

MIT — see [LICENSE](LICENSE). Use it, fork it, teach with it.

Built for the poidh bounty **"Build the best AI scam detection game"** → https://poidh.xyz/base/bounty/1586
