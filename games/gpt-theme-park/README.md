# GPT Theme Park — v0.4.2

Independent WebGL browser game. The arcade continues to launch `../gpt-theme-park.html`, which redirects here while retaining query parameters and bookmarks.

- `index.html` — menu and HUD.
- `style.css` — responsive interface.
- `navy.css` — compact dark game skin.
- `model.js` — catalogue, grid, construction, finances and saves.
- `visitors.js` — shared path graph, visitor profiles, needs, arrivals, wandering and departure.
- `scene.js` — WebGL geometry, materials, camera and ground picking.
- `app.js` — input, build tools, HUD, save/continue and clock.

80 × 80 world units / 40 × 40 tiles (8.16× the former 28 × 28 preview footprint). New Park starts with empty grass, a fixed entrance and public road outside the boundary. Eight build items: three paths, carousel, lemonade stand, shade tree, flowers and bench. Builds are validated and paid for; removal does not refund cash. Camera drag, wheel/pinch, Q/E, WASD/arrow keys and on-screen controls. R rotates an item; Escape cancels the tool. Select garden or plaza paving, drag an inclusive rectangle (up to 16 × 16), preview the cost and release to build. A tap lays one tile. Blocked or unaffordable rectangles are rejected atomically. The construction grid appears in build categories and removal mode; the Pan button clears the active tool. Two-finger gestures cancel a path drag. Path tiles cascade into place using a temporary GPU batch, unless motion is disabled.

Portrait mode places the 3D canvas between compact HUD and toolbars, starts near the entrance, and defaults to Low resolution for new phone users; Fit shows the whole park. Existing preferences are retained. Idle park clock uses a low-frequency wakeup instead of continuous rendering. Actual phone performance and browser layout need device validation.

See [ROADMAP.md](ROADMAP.md) for the flexible Ideas plan inspired by Bullfrog's Theme Park World.

Existing save/settings keys retained; version 1 saves restore clock/cash/speed into an empty Phase 2 park. Phase 3 visitors are live: connect paths to the gate (front row, center four tiles). Visitors arrive from the road, move only on connected paths inside the park, and exit when bored. Needs and thought indicators evolve independently; tap a visitor in Pan mode for details. Desktop cap 36, portrait cap 20. Demolition that would strand guests is blocked. The main menu includes a versioned update log. Visitors are transient and regenerate after loading; construction, clock and cash saves are unchanged. Working rides, shop services, spending and admission remain future passes. No external libraries or assets required. Future assets can live under this folder (e.g. assets/models or assets/audio). Run `node tests/test-gpt-theme-park.cjs` and `node core/check.cjs` from repository root. Real browser testing remains required.

## Phase 3.1 — Ride construction

Select the merry-go-round in Rides; R or the Rotate button rotates the footprint and its two external access tiles. Green/red previews validate footprint, reserved ports, bounds and costs. Blue points into the ride, orange out. Once built, the queue tool is equipped automatically. Start at the blue entrance tile and drag a single straight line; continue from the last tile to form bends. Queues stop on reaching adjacent public paving. Queue geometry follows explicit predecessor/successor links, with rounded turns and continuous rails; adjacent parallel queues do not merge. Remove queues from their free end; remove a ride only after its queue is gone. Exit tiles accept garden or plaza paving. Saved v2 unowned queue tiles migrate to plaza paving at no charge; other valid builds and balances are retained. Existing legacy rides may need relocation if their port is blocked. Queue lanes remain separate from the public wandering graph; assigned ride visitors use the queue system implemented in v0.4.

## Phase 4 — Operating rides and shared path effects

`rides.js` owns reusable seat slots, destination route maps, curved queue lanes and the loading/running lifecycle. Eight carousel slots include one accessible platform. A ride needs a public entrance connection and exit path, both reachable from the gate. Visitors randomly choose an affordable reachable open ride, maintain 1.55 world units along its FIFO queue and pay their quoted fare when boarding. A cycle starts with at least two passengers after 3 seconds or one after 10 seconds, then runs for 12 simulation seconds. Close stops new admissions and finishes existing guests. Guests exit onto public paving; ride revenue is added to cash. Price and open/closed state save with the building. Live guest and ride cycle statistics regenerate on load. Condition decreases slightly per cycle; actual repairs, breakdowns and staff scheduling are deferred.

In Pan mode click a structure to replace the bottom construction toolbar with its inspector. Ride pricing and open/close are interactive; capacity, queue, condition, cycles, revenue and automatic staffing status are displayed. The top-right render readout measures rendered frames per second and submitted triangles, not GPU-visible triangle counts. Phone rendering remains capped more conservatively.

`path-fx.js` is shared by all successful path placements, including queues. Each tile drops, bounces and flashes over 0.72 seconds, with an optional stagger up to 0.65 seconds; successive placements can overlap. The independent Path placement animation setting defaults on unless the OS requests reduced motion. The effect does not change simulation timing or queue topology. Run `node tests/test-gpt-theme-park-operating-rides.cjs` for deterministic lifecycle and animation checks. Real browser/device verification is still required.

## Phase 4.1 — Expanded grounds and compact navy UI

The original 80 × 80 world-unit starter plot (40 × 40 owned tiles) remains unchanged in save coordinates. The surrounding landscape now extends from −80 to 160 on both horizontal axes: 240 × 240 world units, nine times the old land area. The model distinguishes LAND, STARTER and FRONTAGE metadata; construction remains confined to the original grid, not the wider landscape. Tall decorative walls sit outside the owned footprint and meet the gate. A public road runs across the landscape, with a coach stopping bay, marked crosswalk, pedestrian spine and large parking lot on the opposite side. The parking and drop-off areas are scenery only; no vehicle simulation or land acquisition is enabled. Park fits the starter plot and Land fits the broader landscape. Expanded pan/zoom limits and projection depth support the wider map. All frontage geometry is cached in the static terrain batch.

The standalone navy skin uses compact horizontal PC controls and a wide inspector, preserves portrait touch targets, and does not change the game world palette. Existing save and settings keys are unchanged. Run `node tests/test-gpt-theme-park-grounds.cjs` for bounds, save compatibility, gate path and static geometry checks. Actual browser layout and GPU performance remain unverified.

## Phase 4.2 — Coaster and construction polish

The preset looping coaster occupies 12 × 12 tiles (24 × 24 world units) and costs $8,500. `coaster.js` defines a closed sampled track with one vertical inversion, independent of mesh generation for later train movement. It has a lift, drop, twin rails, cross ties, supports, covered station platform and parked train. Uses shared footprint, rotations, reserved entrances and exits, and automatically equips queue construction. It is explicitly excluded from the operating ride simulation until a later pass. In Pan mode selected structures have a cyan tint and footprint outline; elevated structure picking uses a projected bounding volume. Click the close button or empty ground to deselect. Right-click cancels active placement/demolition; right-drag retains rotation. Matching entrance/exit aprons extend into the existing ride footprint when connected, without adding build tiles or changing path connectivity. Run `node tests/test-gpt-theme-park-coaster.cjs` for the geometry and selection checks. Actual browser appearance remains unverified.
