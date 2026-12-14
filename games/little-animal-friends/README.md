# Little Animal Friends GPT

A standalone 2D animal-discovery activity. Open `index.html` from a static server or the Nexus Arcade. Tap Start, then any animal. The visible label and sound spelling update immediately; browser speech says its name before the short synthesized call. Sound can be muted. Rapid taps cancel earlier playback rather than queueing it. Voice availability and audio permissions depend on the browser; the call and visible label are fallback behavior if speech is unavailable. Calls are stylized approximations, not wildlife recordings.

## Ownership
- `animals.js`: stable data entries, SVG shapes, call descriptors; add new animals here.
- `audio.js`: browser speech and Web Audio orchestration.
- `game.js`: DOM events and state; `style.css`: touch layout and reduced motion.
- `ROADMAP.md`: scope and verification status.

No external art/audio assets, required build, storage or telemetry. Browser speech may use a system-provided voice; a local English voice is preferred when available.
