# GPT Starfall — contributor instructions

Scope: this directory. Follow the [repository AGENTS.md](../../AGENTS.md), [Arcade standard](../../docs/standards/arcade.md), [delivery standard](../../docs/standards/delivery.md), and relevant UI/runtime standards. Read [README.md](README.md) and [ROADMAP.md](ROADMAP.md) before changing the game.

Build upon the existing game rather than recreating it. Preserve its UI, working gameplay, stable IDs and saved progression. Reuse shared foundations before writing new ones. Keep desktop and mobile input usable and performance measurable. Do not modify the original Perchance Starfall while developing GPT Starfall.

## Architecture and organization

- Keep files focused on one responsibility. Organize by subsystem, not by arbitrary line counts; avoid giant app.js/model.js/scene.js files and hundreds of tiny fragments. Extract a cohesive responsibility when extending a growing module.
- data/ owns faction, theme, terrain and future unit/building definitions. Stable IDs are authoritative; use names only for presentation. Add new definitions to a shared catalogue instead of hardcoding individual mechanics in UI or renderer.
- core/ owns reusable pure math and seeded random helpers. world/ owns world generation, terrain/sector topology, selection and later campaign state. A seed plus generation options must reproduce the same geography; visual randomness must never mutate the campaign random stream.
- rendering/ owns camera, projection, hit display, buffers, terrain appearance and cached rendering. Derive all visuals from authoritative world data. Do not put ownership, economy, movement or combat rules here. Keep terrain, political overlay and world-generation settings independently replaceable.
- input/ owns pointer/keyboard/touch gestures. ui/ owns DOM, inspectors, menu and responsive styles. app.js is a thin composition root. Keep HTML a small shell and script order explicit. CommonJS exports for pure modules support Node regression tests; no mandatory bundler, CDN or backend.
- Add simulation/ and persistence/ when campaign mechanics or saves actually need them; use shared movement, recruitment, economy, battle and validation systems rather than hardcoded faction or territory branches. Version saves with migration and validation. Avoid duplicate state and speculative empty layers.
- Use stable world/sector IDs and explicit coordinate transforms. Keep campaign and eventual tactical maps linked through the same elevation/sector data, never an independently randomized lookalike. Preserve seed behavior within a generation version.

## Performance, testing and delivery

Cache expensive terrain/geometry, invalidate only on relevant revisions, avoid per-frame allocation and full world recomputation on camera motion. Render on demand for static maps; target smooth desktop and mobile operation and measure before asserting FPS. Bound terrain resolution and generation options. Keep controls compact with accessible names and keyboard/touch alternatives.

Update README, stable roadmap phases, game version/What's New, and the Arcade catalogue if public metadata changes. Add focused regression tests for generation determinism, topology, camera/selection, future persistence and simulation. Run node core/check.cjs and browser checks on desktop and mobile when available. Report actual checks and known limitations. Preserve concurrent changes, use latest main and non-force commits, verify published commit and CI.

## STAR-02 terrain contract

`world/terrain.js` owns generation version 4 and ocean/lake classification. Never classify inland lakes as sea access. `rendering/terrain-mesh.js` owns fixed-angle orthographic projection and depth-tested source-cell rasterization; use the same projection for labels, selection and camera centering. `rendering/terrain-style.js` owns palette, lighting and political tint. `map-renderer.js` composites cached images; pan/zoom must not regenerate the mesh. Preserve this separation when introducing future WebGL/orbit or tactical-map rendering. A change to world geography requires an explicit generation version and compatibility review.

STAR-02B: use the original Starfall's continent-scale height ratio (300 per 4800 world units) as a proportion reference; avoid exaggerating terrain into needle-like peaks. Keep projection and picking coherent. Bilinear surface sampling uses the same depth-tested world coordinates and must not mix different water classes or political owners. Ocean boundary pixels converge to the backdrop colour. Keep snow confined to higher elevations and preserve the independently seeded lake and terrain streams.

STAR-02D: retain the established coastal silhouette, decouple inland relief from the coast mask, use bounded peak stamps with max blending, and carve separated lakes only after validating an enclosed land buffer. Mountain systems and lake budgets live in data/config.js. Version 4 changes inland geography and territory boundaries for existing seeds; there are no campaign saves yet. Keep conifer size continent-scale and do not enlarge it to compensate for raster resolution. Test distinct elevated and inland-water components across seeds.
