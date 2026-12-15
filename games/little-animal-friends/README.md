# Little Animal Friends GPT

A standalone 2D animal-discovery activity. Open `index.html` from a static server or the Nexus Arcade. Tap Start, then any animal. The visible label and sound spelling update immediately; browser speech says its name before the short real animal recording. Sound can be muted. Rapid taps cancel earlier playback rather than queueing it. Voice availability and audio permissions depend on the browser; the recording and visible label are fallback behavior if speech is unavailable. Recordings stream from Wikimedia Commons and are cached in memory when Web Audio decoding succeeds; connection or media failures show a sound unavailable message. See [recording credits](AUDIO-CREDITS.md).

## Ownership
- `animals.js`: stable data entries, SVG shapes, call descriptors; add new animals here.
- `audio.js`: browser speech and Web Audio orchestration.
- `game.js`: DOM events and state; `style.css`: touch layout and reduced motion.
- `ROADMAP.md`: scope and verification status.

No external art assets, required build, storage or game telemetry. Audio is loaded from Wikimedia Commons. Browser speech may use a system-provided voice; a local English voice is preferred when available.

## v0.3
Twelve animals; call gain 0.72, narration volume 0.35, rate 0.96 and neutral pitch. Enhanced local English voices preferred when available; device-specific voice quality varies. Longer goat and lion clips are limited to five and six seconds respectively during playback.
