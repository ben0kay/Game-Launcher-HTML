# Little Sound Friends GPT

A standalone 2D sound-discovery activity. Open `index.html` from a static server or the Nexus Arcade. Choose Animals or Machinery, then tap any picture. The visible label and sound spelling update immediately; browser speech says its name before the short real sound recording. Sound can be muted. Rapid taps cancel earlier playback rather than queueing it. Voice availability and audio permissions depend on the browser; the recording and visible label are fallback behavior if speech is unavailable. Recordings stream from Wikimedia Commons and are cached in memory when Web Audio decoding succeeds; connection or media failures show a sound unavailable message. See [recording credits](AUDIO-CREDITS.md).

## Ownership
- `animals.js`: stable data entries, SVG shapes, call descriptors; add new animals here.
- `categories.js`: category registry and machinery items; add categories and sound entries here.
- `audio.js`: browser speech and Web Audio orchestration.
- `game.js`: DOM events and state; `style.css`: touch layout and reduced motion.
- `ROADMAP.md`: scope and verification status.

No external art assets, required build, storage or game telemetry. Audio is loaded from Wikimedia Commons. Browser speech may use a system-provided voice; a local English voice is preferred when available.

## v0.3
Twelve animals; call gain 0.72, narration volume 0.35, rate 0.96 and neutral pitch. Enhanced local English voices preferred when available; device-specific voice quality varies. Longer goat and lion clips are limited to five and six seconds respectively during playback.

## v0.4
Renamed to Little Sound Friends; the existing game ID and URL are unchanged. Two menu categories, twelve animals and a car engine start. Pig uses a real short farm oink played twice. The audio mix is unchanged.

## v0.5
Eighteen animals and one car. Added donkey, owl, monkey, turkey, goose and wolf with original illustrated tiles and credited wildlife/farm recordings. Longer clips are capped at eight seconds or less. Only the first four category sounds are preloaded; others load on demand.
