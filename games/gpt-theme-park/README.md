# GPT Theme Park — v0.2

Independent WebGL browser game. The arcade continues to launch `../gpt-theme-park.html`, which redirects here while retaining query parameters and bookmarks.

- `index.html` — menu and HUD.
- `style.css` — responsive interface.
- `model.js` — catalogue, grid, construction, finances and saves.
- `scene.js` — WebGL geometry, materials, camera and ground picking.
- `app.js` — input, build tools, HUD, save/continue and clock.

80 × 80 world units / 40 × 40 tiles (8.16× the former 28 × 28 preview footprint). New Park starts with empty grass, a fixed entrance and public road outside the boundary. Eight build items: three paths, carousel, lemonade stand, shade tree, flowers and bench. Builds are validated and paid for; removal does not refund cash. Camera drag, wheel/pinch, Q/E, WASD/arrow keys and on-screen controls. R rotates an item; Escape cancels the tool. Paths are placed tile by tile.

Existing save/settings keys retained; version 1 saves restore clock/cash/speed into an empty Phase 2 park. Visitors, ride service, income and routing remain Phase 3. No external libraries or assets required. Future assets can live under this folder (e.g. assets/models or assets/audio). Run `node tests/test-gpt-theme-park.cjs` and `node core/check.cjs` from repository root. Real browser testing remains required.
