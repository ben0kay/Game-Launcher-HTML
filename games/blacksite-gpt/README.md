# Blacksite GPT v0.1.0
Standalone desktop first-person shooter prototype, original industrial setting inspired by late-1990s science-fiction shooters. Open index.html directly or from Nexus Arcade. No runtime libraries, downloads or backend.
- core/ configuration; world/ authoritative room objects and collision; simulation/ fixed-step movement, aim and pistol state; rendering/ mesh generation and WebGL; input/ keyboard/pointer lifecycle; ui/ interface; content/ version history; app.js composition.
- One 12 × 16 m room; 60 Hz simulation with bounded catch-up; one static world buffer and one camera-space weapon buffer, third draw only during muzzle flash. 1.92 million pixel resolution ceiling. No continuous paused loop. FPS is displayed, not guaranteed.
- Arrow keys/WASD, inverted Y by default, mouse lock or drag fallback, left-click fire, R reload, Escape pause. Settings are local to the browser. Desktop only for now.
- No enemies, hit detection, damage, audio, saves or campaign yet. Health is a static HUD placeholder.
- Run node tests/test-blacksite.cjs and node core/check.cjs. Hardware/browser validation is separate.
