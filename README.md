# THE GLITCH MASK

**Spot the deepfake before it fools you.**

A mobile-first, open-source browser game that teaches everyday people, especially parents and grandparents, to recognise deepfake video-call scams. Players answer six simulated calls, inspect faces and voices, then choose **Trust, Verify, or Report**. Four callers are deepfakes and two are genuine people.

Built for the poidh bounty “Build the best AI scam detection game”: https://poidh.xyz/base/bounty/1586

> **AI disclosure:** All faces and voices in this game are AI-generated. These people do not exist. This is a safe educational simulation: no real people, no real money.

## Live site

https://oscar5858-sudo.github.io/the-glitch-mask/

## Release scope

The current release is **English only**. All UI, scenarios, caller dialogue, subtitles, speech, lessons, score cards, and share pages use English. There is no language selector or active RTL path.

The source keeps one structured language pack at `js/i18n/en.json`. Additional languages are a post-deadline roadmap item, not part of the live release.

## Game flow

1. A mandatory AI-disclosure screen appears on every fresh load and restart.
2. The player answers an incoming simulated call.
3. The caller speaks through the Web Speech API while English subtitles remain visible.
4. The player pinches, drags, and taps suspicious visual or voice clues.
5. The player chooses Trust, Verify, or Report.
6. After all six calls, the game shows a real-life checklist and an English score/share card (0 to 100).

## Fairness rules

- The simulation never uses real people, real calls, or real money.
- Fake callers contain discoverable visual and voice clues.
- The two genuine callers contain no planted glitches, and no caller's appearance is ever a clue; every lesson explains whether a glitch or a behaviour gave it away.
- Reporting the genuine caller costs points, teaching verification rather than paranoia.
- Voice availability varies by device; subtitles always preserve the complete message.
- Reduce Effects disables unnecessary motion, and no effect flashes faster than 3 Hz.
- The score rewards found clues, correct decisions, and speed across six levels; it penalises false accusations.
- Each call has at least 45 seconds, the timer can be paused, and an accessibility mode removes the timer entirely.

## Real-life checklist

- Hang up and call back using a number you already have.
- Ask a private question only the real person would know.
- Never pay with gift cards or crypto under pressure.
- Slow down. A real emergency survives ten minutes of checking.

## Voice behaviour

Speech begins only after the player taps **Answer**. The game prefers a natural English voice, first checking enhanced/natural voices and then `en-US` or `en-GB`. If no English voice is installed, subtitles remain visible and the game displays a notice.

Callers are not still photographs: every portrait breathes and sways very slightly, and the mouth moves while the caller speaks, so the call feels live. On fake calls the lips lag behind the voice, which is one of the clues. Each caller also has a voice profile matched to the person on screen: the game looks for a male or female system voice by name, then applies that caller's pitch and rate, so the young man sounds young, the older woman sounds older, and the middle-aged callers sit in between. The Web Speech API exposes no true age or gender switch, so this is a best-effort match rather than a guarantee on every device. When a device offers only one voice, the game shifts pitch strongly so male and female callers still sound clearly different. Fake calls add a slight synthetic pitch/rate shift and intentional lip lag; the genuine callers are calmer and synchronised.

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
  i18n/en.json
assets/
  level1.jpg ... level6.jpg
  og-image.png
  og-00.png ... og-100.png
share/
  score-00.html ... score-100.html
tools/make-og.js
.github/workflows/pages.yml
```

## Future language roadmap

1. Copy `js/i18n/en.json` to a new locale file.
2. Translate every value and array without changing keys.
3. Extend the loader and add a selector only after the pack passes completeness checks.
4. Add an appropriate Web Speech language tag.
5. For RTL languages, implement and test layout mirroring as a separate release.
6. Test every screen at 360 px before enabling the locale.

## Mobile and accessibility checks

The UI targets a 360 px minimum viewport with wrapping controls, large tap targets, high contrast, safe-area padding, visible focus styles, subtitles, and `prefers-reduced-motion` support.

## Deployment

1. Keep the repository public.
2. In **Settings → Pages**, choose **GitHub Actions**.
3. Push to `main`.
4. The workflow generates English share pages and deploys the static site.

## License

MIT. See `LICENSE`.
