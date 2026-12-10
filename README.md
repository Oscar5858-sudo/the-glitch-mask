# THE GLITCH MASK

**Spot the deepfake before it fools you.**

A mobile-first, open-source browser game that teaches everyday people, especially parents and grandparents, to recognise **deepfake video-call scams**. You answer three simulated video calls, inspect each caller's face and voice for AI glitches, then decide whether to **Trust, Verify, or Report**.

Built for the poidh bounty **“Build the best AI scam detection game”** → https://poidh.xyz/base/bounty/1586

> **AI disclosure:** All faces and voices in this game are AI-generated. These people do not exist. This is a safe educational simulation: no real people, no real money.

## Live site

GitHub Pages deploys from `main` via GitHub Actions:

`https://oscar5858-sudo.github.io/the-glitch-mask/`

## What changed in this version

- Seven supported languages: English, Spanish, Chinese Simplified, Hindi, Arabic, French and Portuguese.
- No Persian language option.
- Language auto-detection on first load, saved in `localStorage`.
- Language selector on the mandatory AI-disclosure screen and in settings.
- Arabic uses `dir="rtl"` and mirrored layout details.
- Every fresh load and every restart shows the AI-disclosure notice before play starts.
- Always-visible **AI-generated · fictional** badge on the portrait and footer.
- Web Speech API caller voices after the user taps **Answer**.
- Live subtitles for every caller line, with subtitles-only fallback when a device has no voice for the selected language.
- Synthetic/pushy voice feel for fake calls, calmer voice for the genuine call.
- Mouth/lip animation while speech plays. Fake levels intentionally lag the mouth slightly.
- Tappable voice waveform clue for fake calls, replay button and speech mute.
- Existing WebAudio effects remain generated locally with no external files.

## How to play

1. Read and acknowledge the AI-disclosure notice.
2. Pick a language if needed.
3. Answer the incoming video call.
4. Pinch to zoom, drag to inspect, and tap suspicious face or voice clues.
5. Decide: **Trust**, **Verify**, or **Report**.
6. Finish all three calls and download/share the score card.

## Real-life checklist taught by the game

- Hang up and call back using a number you already have.
- Ask a private question only the real person would know.
- Never pay with gift cards or crypto under pressure.
- Slow down. A real emergency survives 10 minutes of checking.

## Files

```text
index.html
style.css
style-enhancements.css
js/
  audio.js
  game.js
  levels.js
  i18n.js
  enhancements.js
  i18n/
    en.json
    es.json
    zh.json
    hi.json
    ar.json
    fr.json
    pt.json
assets/
  level1.jpg
  level2.jpg
  level3.jpg
  og-image.png
  og-00.png ... og-100.png
share/
  score-00.html ... score-100.html
tools/
  make-og.js
.github/workflows/
  pages.yml
  build-og.yml
```

## Languages

String files live in `js/i18n/*.json`. English is the fallback language. The loader detects the browser language, loads `en.json` first, then loads the selected pack.

Supported language codes:

| Code | Language | Direction |
|---|---|---|
| `en` | English | LTR |
| `es` | Spanish | LTR |
| `zh` | Chinese Simplified | LTR |
| `hi` | Hindi | LTR |
| `ar` | Arabic | RTL |
| `fr` | French | LTR |
| `pt` | Portuguese | LTR |

## How to add a language

1. Copy `js/i18n/en.json` to `js/i18n/<code>.json`.
2. Translate every value, including arrays for scenarios, speech, outcomes and checklist items.
3. Add the code to `I18N.supported` in `js/i18n.js`.
4. Add a display label to `I18N.names`.
5. Add a Web Speech language tag in `voiceTags` inside `js/enhancements.js`.
6. If it is RTL, set `"meta.dir": "rtl"` and add any needed CSS mirroring.
7. Test on a 360px-wide viewport.

## Voice notes

Speech uses the browser’s built-in `speechSynthesis`. Voice availability depends on the device and browser. If no matching voice exists, the game keeps showing live subtitles and displays a small notice.

Speech starts only after the player taps **Answer**, matching browser autoplay rules. Speech stops when the player leaves the call.

## Deployment

1. Keep the repo public.
2. Go to **Settings → Pages → Source: GitHub Actions**.
3. Push to `main`.
4. The workflow runs `node tools/make-og.js` and deploys the static site.

## Open Graph share pages

`tools/make-og.js` generates:

- `assets/og-image.png`
- `assets/og-00.png` through `assets/og-100.png`
- `share/score-00.html` through `share/score-100.html`

The game rounds the score down to the nearest 10 and shares the matching page.

## Accessibility

- Mandatory disclosure uses a focusable button and high-contrast full-screen layout.
- Large tap targets and high-contrast UI.
- Subtitles are always visible while the caller speaks.
- Reduce-effects option and `prefers-reduced-motion` support.
- No flashing faster than 3 Hz.

## License

MIT. See `LICENSE`.
