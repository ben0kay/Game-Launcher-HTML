# Metrogrid GPT — v0.1.8
A lightweight browser city-road sandbox. Start/resume a flat 2.048 km square map with a marked 128 m outside connection at the west boundary, select Roads > Two-lane road, click a start and end grid point, then continue from the endpoint. Escape or right-click cancels the current start; cancel again to deselect. Arrow keys pan, mouse wheel zooms around the cursor (0.22×–6×, previously capped at 3×), drag while in Pan mode or right/middle drag in road mode. Zoom buttons and tap placement are available. The session survives returning to the menu but not page reload.

## Foundation
- 128 × 128 cells, 16 m spacing; straight orthogonal road placement, dominant-axis snapping. Straight segments now have sparse nodes, with automatic splitting at actual T and four-way intersections. Existing same-type segments are reused; completely duplicate roads are rejected. Optional prototype lane routing and traffic are available. No grade separation, buildings, economy or persistence yet.
- Six data-defined road profiles cover two-lane, asymmetric 2+1, four-lane, six-lane, six-lane highway and dirt. All six profiles are buildable via the shared road editor. Profiles include directional counts, lane widths, shoulders, medians, sidewalks, default speeds, surfaces and access metadata. The lane descriptor helper derives stable directional IDs and offsets from oriented edges, including nullable segment speed overrides. The basic traffic router queries directional lane descriptors and shared junction movements on demand. Renderer uses a fixed angled affine projection; topology is independent of visuals.
- Canvas 2D avoids WebGL scene/object overhead. Frame requests only during movement or dirty state, occupied-chunk queries, cached Path2D surfaces per changed chunk, separate transparent preview canvas, capped pixel resolution per layer. This is an optimization design, not a measured FPS guarantee.
- Road builds return a change set containing added edge IDs, affected node and chunk IDs, and the new graph revision. Validation checks only nearby segments along the proposed corridor; no global navigation grid, connectivity rebuild or routing exists. Rejected edits do not change revisions. Future lane and traffic consumers must update locally from this contract.
- See [AGENTS.md](AGENTS.md) and [ROADMAP.md](ROADMAP.md). Run node tests/test-metrogrid.cjs from Nexus root.

Verification: scoped regressions exercise a 96-road stress network (960 sparse sections instead of 9,216 elementary sections) and mock Canvas rendering. Browser visuals and hardware FPS require separate checks.

## Outside connection
- Starter scenario builds one standard road section (128 m) through the existing incremental build path. The boundary node is (0,64); the interior attachment is (8,64). A single stable entrance record identifies both nodes and the protected edge IDs, with arrival and departure permissions.
- The camera starts near the marked interior attachment. Extend it using the normal Roads tool. Disconnected roads can still be constructed; future vehicles must require a reachable outside connection. The starter edges are protected from demolition, splitting, direction and speed edits. Optional traffic now uses the outside connection.

## Road editor (METRO-02B)
- Select Roads > Two-lane road, then Straight (two clicks, original orthogonal grid placement), Bend (start, corner, end; two straight authored segments), or Curve (start, control point, end; one quadratic segment). After placement the end becomes the next start. Escape cancels the latest step.
- Split node: hover a section and click to insert its midpoint; the gold marker shows the split position. Curves are split with de Casteljau so their shape is preserved. Snap to the new node to connect another road. Straight-road intersections automatically split existing straight sections; authored curves and bends require explicit connections when not using the straight tool.
- Edit curve: click a curve, then click a new control point. The curve's stable ID and endpoints remain unchanged. Moving endpoint/junction positions and arbitrary-position splitting are not yet supported.
- Demolish: click a highlighted section; the starter road is protected. Undo button or Ctrl+Z reverses the last successful transaction (100-edit session history). The starter scenario is not part of history.
- Road length is maintained incrementally, including approximate curve arc lengths. Centerline and nearby road-width validation use bounded samples and spatial chunks. Detailed junction footprint and transition geometry remain METRO-02D.

## Road families (METRO-02C)
- Roads: 1+1 (40), 2+1 (50), 2+2 (60), 3+3 (60). Highways: divided 3+3 (100). Rural: dirt 1+1 (30). Speeds are default km/h, not live traffic behavior.
- All profiles use straight, bend and curve modes. Width, shoulders, sidewalk, lane divider/markings, median and dirt surface come from the catalogue. For asymmetric roads the start-to-end direction has two lanes, with a forward arrow in the preview.
- Inspect road: click an individual section, set its speed (10–130 km/h), restore the profile default, or flip an asymmetric section. Undo reverses edits. Speed updates do not invalidate the geometry cache or topology. Straight roads use sections up to 10 cells (160 m), shortened as needed for intersections; authored curves/bends retain their own sections.
- Clearance rejects overlapping nearby corridors using sampled centerline distances and profile half-widths. Existing grid intersections, collinear corridors and shared endpoint junctions have exceptions. This is an initial conservative local check, not an exact road polygon or junction design system. Mixed-width joins can still be abrupt; highway ramps/access restrictions, transition geometry and actual vehicle routing are later phases.

## Sparse nodes
- The 16 m construction grid stays unchanged. New straight roads divide into balanced sections of at most 10 cells (160 m), plus exact intersections and endpoints. Example: a 30-cell road has 3 edges and 4 nodes, rather than 30 edges and 31 nodes.
- Crossing or ending a straight road on an existing straight section inserts a shared junction node by splitting only that section. Existing road type, direction and speed limit carry over to both child sections. Undo reverses the complete intersection edit. Protected entrance interior and arbitrary curved crossings still require their existing restrictions.
- Preview shows planned continuation and junction nodes. The configurable spacing is a topology/editor setting, not a vehicle lane-change frequency.

## Smart intersections (METRO-02C.2)
- Right-hand traffic; actual incoming lanes determine turn arrows. For a 2+1 road with two lanes entering a T junction on a 2+2 road, inner lane turns left and outer turns right; the opposite orientation has one shared left/right incoming lane.
- Default Auto stop gives the higher-ranked road (profile class, lane count and default speed) priority. Equal-class T junctions favor the through pair; equal-class four-way junctions default to all-way stops.
- Choose Intersections in the road toolbar and click a junction. Modes: Auto stop, Give way, All-way stop, Traffic lights, Uncontrolled. Undo restores control changes and deleted junction modes.
- Shared approach and movement records, stop/yield flags and admission checks are data for future traffic simulation. Signal phase descriptors conservatively serve one approach at a time; METRO-04A now runs these descriptors with a basic signal clock and conservative node reservations; full conflict geometry remains future work.
- Road markings and medians trim back at junctions. Cached approach data produces arrows, lines and sign symbols. Only affected junctions are recomputed; mode changes do not rebuild road geometry or topology.

## Basic traffic (METRO-04A)
- Click Traffic off in the header to enable the sandbox. Cars enter through the western connection, select a reachable dead end, U-turn and take a legal lane route back out. No buildings or trip destinations required. A network without a reachable dead end may not spawn cars.
- Six road profile speed defaults (30–100 km/h) and live per-section speed overrides govern vehicle speed. Cars use right-hand lanes, accelerate, follow with spacing, slow for turns and observe stop/yield/signal admission. Signal timing uses the existing green/amber/all-red descriptors. Node reservation serializes conflicting traffic conservatively.
- Simulation runs at 30 Hz, capped at 64 cars, with a spawn attempt every 2.5 seconds and bounded lane searches at spawn. Lane paths are cached, moving cars and signal lamps use the dynamic overlay, and static road geometry stays cached. Traffic off clears cars and reservations. Menu/hidden tabs pause stepping.
- Traffic is an early sandbox: no free lane changes, no advanced conflict geometry, no trip demand or sophisticated traffic fairness. Edits discard affected trips rather than rerouting them. U-turn paths and vehicle polygon rendering need actual browser visual verification. The cars are projected simple polygons in the existing Canvas 2D renderer, not a new WebGL engine.
- Run node tests/test-metrogrid-traffic.cjs for deterministic route and movement regressions in addition to the existing road test.

## Major Plan 2 — Intelligent Traffic & Simulation Performance
See [ROADMAP.md](ROADMAP.md#major-plan-2--intelligent-traffic--simulation-performance) for the planned lane distribution, safe distributed merges, turn anticipation, optimized occupancy, staggered decisions, junction concurrency and Traffic Lab. The current 64-car prototype is unchanged by this roadmap update.
