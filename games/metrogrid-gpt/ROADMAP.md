# Metrogrid GPT development roadmap
Build upon the existing game rather than recreating it.
- **METRO-01 — Core road sandbox:** initial implementation and incremental audit; browser verification pending: menu, angled camera, keyboard pan, wheel zoom, grid network, catalogue-driven two-lane road and bottom construction toolbar.
- **METRO-01A — Performance audit:** occupied 16-cell chunks, local transaction change sets, per-chunk geometry cache, overlay-only preview and camera/input scheduling fixes. No global navigation rebuild on construction.
- **METRO-02 — Road construction and geometry** — Extend the existing incremental graph and road catalogue, preserving stable IDs and cached geometry. METRO-02A adds data-defined road profiles and an outside connection.
  - **METRO-02A — Road profiles and outside connection** — Implemented initial data: directional lane counts, widths, surface, speed, median and access metadata; stable lane descriptors and a marked prebuilt boundary connection. All six road profiles are now enabled in METRO-02C.
  - **METRO-02B — Editable road nodes and curves** — Implemented initial editor: straight/bend/quadratic curve placement, separate control points and endpoint topology, midpoint splitting, curve-control editing, demolition, bounded undo and starter protection. Freeform crossings require shared endpoints; stable shape IDs are independent of samples. Browser verification pending. Follow-up: arbitrary-position splits, moving existing junction endpoints and full width clearance (METRO-02C); actual lane-change opportunities remain METRO-03C.
  - **METRO-02C — Road family construction** — Implemented initial road families: all six profiles share the editor/renderer, profile-derived widths, asymmetric divider/lane markings, highway median/shoulders, dirt surface, local footprint checks, per-section direction flip and speed inspector with undo. Speed changes use independent rulesRevision. Detailed junction clearance, taper geometry and highway access rules remain later work; browser verification pending.
  - **METRO-02C.1 — Sparse road nodes** — Implemented configurable 10-cell straight-road sections with exact automatic T/cross junction splitting, local chunk indexing and atomic undo. Curve crossings still require explicit splits; starter interior is protected. Browser verification pending.
  - **METRO-02C.2 — Smart intersections and controls** — Implemented initial right-hand approach/movement data, lane arrows, priority-based stop/yield rules, selectable controls, signal phase descriptors, shared admission checks, local updates and undo. Browser verification pending; vehicle conflict reservations, queues and live signals remain METRO-03/04/05.
  - **METRO-02D — Road transitions and roundabout construction** — Create local transition/taper geometry for mixed-width and asymmetric roads, including 2+2 to 2+1. Add directed circular roads with configurable entrances and exits. Leave lane routing to METRO-03.
- **METRO-03 — Directed lane graph** — Derive directional lanes, junction connectors and turn restrictions from road topology. Add reusable pathfinding and connectivity checks without live vehicles. Consume local road change sets; rebuild only affected lane and junction records. No whole-map navigation rebuild or mass vehicle rerouting on ordinary road edits.
  - **METRO-03A — Lane geometry and adjacency** — Use stable segment/direction/lane IDs, arc-length lane paths and compact adjacency. Coalesce geometry-only nodes for routing where safe.
  - **METRO-03B — Lane transitions and junction movements** — Consume the existing MetroJunctionRules movement and approach IDs; add compatible lane connectors, turn geometry, merge/diverge and conflict relationships; support roundabout circulation and entry/exit movement.
  - **METRO-03C — Lane-change opportunities and routing** — See Major Plan 2 for the detailed METRO-03C.1–5 implementation and tests. Generate safe lane-change windows at configurable spacing and junction approaches, independent of rendering samples. Use bounded route searches, local invalidation and no per-frame route recalculation.
  - **METRO-03D — Outside reachability and route diagnostics** — Use entrance boundary/attachment IDs to resolve inbound/outbound lane access. Test disconnected roads, mixed profiles, one-way restrictions and local edit invalidation; add a lane/route overlay.
- **METRO-04 — Traffic sandbox** — Initial METRO-04A implemented early, reusing current lane/junction descriptors. Extend with advanced car following, queues, congestion and bounded route queries. Keep simulation independent of rendering. Consume shared junction admission checks with actual stopped, conflict, priority and exit-clearance state. Use lane distance and neighboring vehicles for motion, stagger expensive decisions and cap spawn rates. No live traffic when disabled.
  - **METRO-04A — Basic outside-to-dead-end traffic** — Implemented initial optional 30 Hz sandbox, 64-car cap, bounded lane routes, profile/override speeds, dead-end U-turns, return trips, basic spacing, shared stop/yield/signal admission, conservative node reservations and projected polygon vehicles. Browser verification pending; advanced lane changes, conflict geometry, rerouting and demand remain future work.
- **METRO-05 — Traffic management** — Use data-driven traffic controls attached to directed approaches/movements, not hardcoded road types.
  - **METRO-05A — Signs and approach priority** — Extend the existing junction inspector and shared stop/give-way/priority data with live queue ordering, right-of-way resolution, conflict reservation and roundabout entry yield.
  - **METRO-05B — Traffic signals and turn restrictions** — Extend the basic METRO-04A signal clock and phase descriptors into conflict-safe concurrent movement groups, configurable phases and turn restrictions. Signal changes must not rebuild the road network.
  - **METRO-05C — Traffic diagnostics** — Expose queues, speeds, throughput, delay and congestion overlays; keep diagnostics bounded and optional.
- **METRO-06 — City foundations** — Add zoning, buildings, destinations, trip demand and versioned save/load.
- **METRO-07 — Scale and optimization** — Profile large networks, introduce spatial partitions, pooling and independent visual LOD, and add reproducible stress tests.

## Major Plan 2 — Intelligent Traffic & Simulation Performance

**Planned, not implemented.** Make wide roads genuinely useful through legal, traffic-aware lane choices, distributed merging and scalable, measurable vehicle intelligence. Extends METRO-03/04/05/07 rather than adding a second traffic engine.

Build upon the existing game rather than recreating it. Follow the root and local AGENTS.md. Preserve 30 Hz fixed-step simulation, 60 FPS rendering target, right-hand traffic, stable IDs and incremental road changes. Read the existing METRO-03/04/05/07 phases as prerequisites and integration points, not duplicate work. Establish seeded baseline fixtures before behavior changes; optimize occupancy and implement a bounded scheduler before enabling expensive live decision passes. METRO-02D is required only for actual taper/roundabout scenarios. Keep the current sandbox operational throughout.

### METRO-03C.1 — Legal lane eligibility and continuity

- Complete METRO-03A/B lane adjacency and compatible transitions where needed. Reuse road profiles, stable lane IDs and MetroJunctionRules; distinguish geometry-only continuation nodes from actual junctions.
- Permit straight travel in all suitable lanes when turning movements are absent or can share lanes; preserve legal dedicated-turn rules, right-hand traffic and renderer arrows from the same movement data. Avoid arbitrary lane jumps at continuation nodes; map mixed-width transitions explicitly (METRO-02D dependency).
- Add deterministic tests for 1+1, 2+1 in both orientations, 2+2, 3+3, highways, T/cross junctions, dead ends and lane reductions.

### METRO-04B — Optimized lane occupancy and following

- Before adding live lane intelligence, replace global vehicle scans and repeated occupancy sorting where profiling justifies it with reusable lane-local ordered occupancy, nearest leader/follower queries and indexed incoming reservations. Handle spawn, transfer, deletion and road edits consistently.
- Keep fixed 30 Hz movement, bounded car-following and downstream clearance, cached metric paths/connectors, deterministic order and no simulation while disabled. Avoid all-pairs scans, per-tick route searches, allocations and rendering-derived logic.
- Measure baseline and changed CPU time, occupancy work, memory and safe spacing in identical seeded workloads. Preserve existing trips and stop/signal behavior.

### METRO-03C.2 — Intelligent lane distribution

- Replace fixed-order lane preference with bounded legal candidate scoring: upcoming movement compatibility, occupancy/queue delay, usable speed, change cost and a small seeded individual preference. Do not choose lanes randomly without regard to legality or impose equal occupancy at all times.
- Keep route intent separate from current lane; use shared cached lane connectivity and localized congestion summaries. Spawn and continuation choices should distribute across viable lanes without pinning all traffic to lane zero.
- Test balanced through traffic on three same-direction lanes, asymmetric demand and unavailable lanes; track lane usage and throughput.

### METRO-03C.3 — Distributed lane-change opportunities

- Generate metric safe lane-change windows independent of road mesh samples and sparse editor nodes; allow changes along sufficiently long road sections. Exclude junction conflict areas, solid markings, inaccessible lanes and unsafe tapers.
- Use bounded adjacent-lane candidates, smooth longitudinal/lateral movement and seeded per-driver timing. Spread merge opportunities across available road length rather than a single fixed point. Preserve stable lane identity and local edit invalidation.
- Test short/long roads, curves and merge/diverge windows; no instantaneous teleport or crossing opposing lanes.

### METRO-03C.4 — Safe merging and driver behaviour

- Require front and rear gaps, relative-speed safety and temporary dual-lane occupancy/reservations throughout a lane change. Resolve competing requests deterministically, prevent collisions and avoid deadlocks.
- Add configurable seeded driver patience, safe gap and lane preference variations, cooldowns and benefit hysteresis; avoid constant weaving. Implement cooperative merging or zipper behavior at genuine lane reductions without mandatory yielding on every lane change.
- Test blocked merges, two competing changes, heavy queues and sustained lane reductions; expose failed/successful merges and safety violations.

### METRO-03C.5 — Upcoming turn anticipation

- Use distance/time-to-turn and number of required lane changes to establish a flexible preparation window; maintain lawful lanes and distribute early enough to reach turns without all drivers merging at the same coordinate.
- Allow through traffic to use spare legal lanes; vehicles with a future left exit should not permanently monopolize the left lane far upstream. When a safe merge cannot be made, wait where lawful or use a bounded legal recovery route rather than force across lanes.
- Test mixed through/left/right demand, consecutive exits, missed turns and high-volume highway exit scenarios. Real capacity limits may still produce legitimate queues.

### METRO-04C — Staggered traffic intelligence

- Introduce deterministic cohorts and explicit budgets before scaling lane decision passes: movement 30 Hz, lane/merge intent evaluation initially 2–4 Hz, congestion summaries initially 1 Hz; tune from profiling. Urgent collision/admission safety remains at movement cadence.
- Event-driven route repair and bounded route queues for meaningful congestion or topology changes; cache reusable route/graph work and use local change sets. Never globally reroute all cars, search per frame or change simulation outcomes based on camera/visual LOD.
- Expose decision backlog, query/cache counts and worst-tick cost; preserve seeded repeatability and elapsed-time accounting.

### METRO-04D — Concurrent conflict-safe junctions

- Extend METRO-03B/05A/B shared movements with cached conflict relationships and reservations per compatible movement rather than one reservation per entire node. Permit simultaneous nonconflicting movements only after geometric and downstream safety checks.
- Keep stop/yield priority, signal phases, queue ordering and fairness in the shared admission policy; prevent blocking the box, starvation and incompatible crossings. Roundabout and taper cases depend on METRO-02D.
- Test independent through movements, protected turns, conflicting movements, signals, gridlock and queue recovery.

### METRO-04E — Traffic Simulation Lab and diagnostics

- Create an optional isolated seeded Traffic Lab using the real simulation, not a second engine. Provide 100/500/1,000/5,000 vehicle targets, configurable demand splits, warmup/run durations and repeatable scenarios: six-lane arterial, highway merge/exit, four-way junction, roundabout (once supported), 3-to-1 lane reduction and large network.
- Add optional lane occupancy/queue heatmap, route and merge-window overlays; metrics: per-direction lane utilization, speed, trip duration, delay, throughput, queue lengths, successful/failed merges, safety violations, route queries/backlog, tick CPU percentiles and FPS. Show actual measured values, not fabricated samples.
- Introduce minimal fixtures and baseline metrics early (before behavior changes); extend the full interactive lab here. Keep profiling/overlays optional and bounded; support headless deterministic regression and exportable reports. Coordinate METRO-03D/05C.

### METRO-04F — Scale and performance acceptance

- Compare identical seeded layouts and demand before/after; test 100, 500, 1,000, 5,000 and 10,000 vehicles progressively, with 25,000+ as an aspirational long-term METRO-07 stress target. Raise the prototype 64-car cap only after safety and CPU budgets pass.
- Target stable 60 FPS rendering and 30 Hz simulation on the owner’s desktop, with mobile checks and independent visual LOD. Record hardware, map size, active/visible vehicles, CPU tick p50/p95/p99, rendering time, memory and route backlog. No FPS guarantees without measurements.
- Require legal paths, no collisions/teleports, bounded work and sustained throughput on deterministic tests; use measured demand-sensitive lane usage rather than arbitrary equal-fill acceptance. Do not introduce zoning or economy until these foundations are verified.

### Camera refinement — implemented in v0.1.8

Maximum zoom increased from 3× to 6×; minimum zoom, cursor anchoring, camera angle and pan behavior remain unchanged. Browser verification pending.
