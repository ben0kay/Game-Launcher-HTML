# Tank Warfare — development roadmap
## TW-01 — Free-roam foundation
Implemented in source: deterministic 640 × 640 m terrain, one original fictional tank, 60 Hz movement, static tree/rock collision, third-person orbit camera, WebGPU-first renderer with WebGL 2 fallback, graphics presets and HUD. Browser/device verification outstanding.
## TW-02 — Environmental rendering
v0.2.0 source implementation: original alpha-cutout branch-and-leaf tree templates, pooled grass cells with density profiles, feathered roads, irregular rocks, continuous distant terrain, procedural cloud sky and revised lighting. Optional CC0 photographic terrain maps resolve through Poly Haven; procedural materials remain available. Outstanding: browser/device benchmarks, measured visual comparison, verified photo downloads and further art refinement.
## TW-03 — Vehicle presentation
Improve authored model details, suspension articulation, independent visual turret controls and engine/track audio; preserve movement state boundary.
## TW-04 — Sandbox expansion
Add additional authored training terrain layouts, reusable map definitions and non-combat exploration objectives.

### TW-02 refinement — v0.3.0
Source implementation: opaque curved blade meshes, r180 TSL wind and distance fade, full-map coarse grass cell data and bounded near-cell pool, muted vegetation, +18% tree height and meadow macro coverage. Road mesh/material code retained. Deterministic placements, prefix stability, road exclusion and sampled cell budgets checked in JS. Browser shader compilation, FPS and visual comparison remain outstanding. Static blade fallback provided.

### TW-02 refinement — v0.4.0
Source implementation: optional native r180 bloom with direct-render fallback, world-aligned sun disc and directional light, texel-aligned shadow camera, continuous meadow habitat sampling, 220 pass-through shrubs in 12 hedgerows and 27 thickets, and 75 rocks enlarged 20%. Shrubs expose stable IDs and querySoftVegetation for later gameplay; no concealment or destruction mechanics yet. Road mesh and tank model preserved. Pure data checks passed; live GPU/postprocessing, browser FPS and visual results remain unverified.

### TW-02 maintenance — v0.4.1
Fixed HUD pointer-event exclusion of the bloom checkbox/label; added a frame-boundary graphics settings coordinator, one drawing-buffer resize per changed size/DPR, staged grass quality transitions, and explicit low/unavailable bloom state. Browser/GPU verification remains pending.

### TW-03 / TW-04 foundation — v0.5.0
Source implementation: shared weathered vehicle meshes by material/articulation, independent smooth turret/barrel aiming, cursor terrain range reticle and actual barrel marker, left-click visual firing, cooldown, barrel/chassis recoil, pooled flash/smoke/dust/tracers, touch FIRE, and right-button camera orbit. Range expanded to 960 × 960 m; 36 terrain tiles, bounded near/far grass pools, world-derived road/minimap/obstacle bounds. No opponents, damage, or multiplayer. Pure logic checks passed; live visual and FPS tests outstanding.

## TW-05 — Scalable team battles (planned)
Target 100 total tanks at 60 FPS on measured desktop hardware, not an achieved benchmark. Profile 10/25/50/100 vehicles; establish shared assets, distance LOD, spatial indexing, staggered AI, batched vehicle rendering and shared bounded effects before adding team rules, damage and combat objectives. Keep authoritative simulation separate from rendering and measure CPU/GPU frame times.

### TW-03 refinement — v0.5.1
Source implementation: smooth cursor-relative camera yaw/elevation and look offsets, original synthesized engine/track/firing audio with Sound toggle, terrain-conforming tread marks in a 4096-stamp circular mesh buffer, enlarged fictional tracer/flash/smoke and impact visuals using bounded pools. No change to aiming rules, damage, vehicle performance or terrain layout. Pure camera and track-path checks passed; browser visuals, audio and GPU performance remain unverified.

### TW-03 refinement — v0.5.2
Source implementation: speed-dependent arcade accuracy with settling and firing bloom, compact ring and corresponding fictional visual shot dispersion; 154 enlarged concealment-eligible shrubs within the existing 360-shrub budget, no camouflage rules; continuous warped field UVs, independent macro coverage UV and stronger natural colour variation. Top-right FPS and renderer-submitted triangle counts (including render passes). Road and tank models retained. Focused source and pure logic checks passed; browser visuals and FPS remain unverified.

### TW-05A — Team field test v0.6.0
Source implementation: continuous edge orbit with bounded elevation; three rural buildings on low-slope sites with foundations and collision; two team spawn zones and 40 total tanks (19 blue AI + player, 20 red AI). AI uses shared vehicle movement at 20 Hz, staggered waypoint decisions, local spatial collision and five instanced visual batches with interpolated pose. Team minimap and counts added. No AI firing/damage/scoring. A 120-second DOM-free simulation confirmed all 39 AI move more than 10 metres, no invalid centre positions and at least 4.65 m AI centre separation. Browser/GPU measurements pending.

### TW-05B — AI mobility and rendering audit v0.6.1
Baseline 360-second run revealed prolonged stalls after spawn (worst 352.2 s). Corrected blocked-turn detection, staggered local clearance steering, per-step heading tracking, progress watchdog, reverse recovery and symmetric conservative dynamic hull spacing. Six-minute stationary-player test: all 39 AI travelled at least 3049 m cumulatively; longest stationary interval 8.9 s, zero invalid static centres, minimum separation 6.80 m. Moving-player 120-second test: all AI travelled at least 845 m, longest stop 4 s, zero invalid static centres. Near/far shared instanced templates use cached original armour shapes near the camera, simplified distant geometry, 95/120 m LOD hysteresis, view culling with nearby shadow-caster retention and dirty-buffer updates. HUD AI count denotes submitted AI instances, not only visible tanks. Tracks on AI remain simplified/static, and browser rendering/FPS/core CI remain unverified. No AI firing or damage changes.
