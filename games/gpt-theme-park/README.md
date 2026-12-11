# GPT Theme Park — v0.3.1

Independent WebGL browser game. The arcade continues to launch `../gpt-theme-park.html`, which redirects here while retaining query parameters and bookmarks.

- `index.html` — menu and HUD.
- `style.css` — responsive interface.
- `model.js` — catalogue, grid, construction, finances and saves.
- `visitors.js` — shared path graph, visitor profiles, needs, arrivals, wandering and departure.
- `scene.js` — WebGL geometry, materials, camera and ground picking.
- `app.js` — input, build tools, HUD, save/continue and clock.

80 × 80 world units / 40 × 40 tiles (8.16× the former 28 × 28 preview footprint). New Park starts with empty grass, a fixed entrance and public road outside the boundary. Eight build items: three paths, carousel, lemonade stand, shade tree, flowers and bench. Builds are validated and paid for; removal does not refund cash. Camera drag, wheel/pinch, Q/E, WASD/arrow keys and on-screen controls. R rotates an item; Escape cancels the tool. Select garden or plaza paving, drag an inclusive rectangle (up to 16 × 16), preview the cost and release to build. A tap lays one tile. Blocked or unaffordable rectangles are rejected atomically. The construction grid appears in build categories and removal mode; the Pan button clears the active tool. Two-finger gestures cancel a path drag. Path tiles cascade into place using a temporary GPU batch, unless motion is disabled.

Portrait mode places the 3D canvas between compact HUD and toolbars, starts near the entrance, and defaults to Low resolution for new phone users; Fit shows the whole park. Existing preferences are retained. Idle park clock uses a low-frequency wakeup instead of continuous rendering. Actual phone performance and browser layout need device validation.

See [ROADMAP.md](ROADMAP.md) for the flexible Ideas plan inspired by Bullfrog's Theme Park World.

Existing save/settings keys retained; version 1 saves restore clock/cash/speed into an empty Phase 2 park. Phase 3 visitors are live: connect paths to the gate (front row, center four tiles). Visitors arrive from the road, move only on connected paths inside the park, and exit when bored. Needs and thought indicators evolve independently; tap a visitor in Pan mode for details. Desktop cap 36, portrait cap 20. Demolition that would strand guests is blocked. The main menu includes a versioned update log. Visitors are transient and regenerate after loading; construction, clock and cash saves are unchanged. Working rides, shop services, spending and admission remain future passes. No external libraries or assets required. Future assets can live under this folder (e.g. assets/models or assets/audio). Run `node tests/test-gpt-theme-park.cjs` and `node core/check.cjs` from repository root. Real browser testing remains required.

## Phase 3.1 — Ride construction

Select the merry-go-round in Rides; R or the Rotate button rotates the footprint and its two external access tiles. Green/red previews validate footprint, reserved ports, bounds and costs. Blue points into the ride, orange out. Once built, the queue tool is equipped automatically. Start at the blue entrance tile and drag a single straight line; continue from the last tile to form bends. Queues stop on reaching adjacent public paving. Queue geometry follows explicit predecessor/successor links, with rounded turns and continuous rails; adjacent parallel queues do not merge. Remove queues from their free end; remove a ride only after its queue is gone. Exit tiles accept garden or plaza paving. Saved v2 unowned queue tiles migrate to plaza paving at no charge; other valid builds and balances are retained. Existing legacy rides may need relocation if their port is blocked. Queue lanes are not part of the visitor wandering graph; ride operation, boarding and needs fulfillment remain future work.
