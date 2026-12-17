# GPT Theme Hospital development roadmap

**Build upon the existing game rather than recreating it.**

This roadmap mirrors the game's Arcade Ideas paths. Status is repository-based; no planned phase is marked implemented merely because it is documented. Preserve the current standalone Canvas 2D game and save compatibility.

## Major Plan 1 — Living Hospital

Phases 1–2 construction, assets and custom rooms implemented; subsequent passes establish room authoring, patient flows and the tycoon economy.

- **Phase 1 — Menu & construction foundation** (`hospital-01`) — Implemented: standalone isometric sandbox, compact navy HUD, four furnished room presets, two objects, placement validation, camera and local save.
- **Phase 1.1 — Cartoon graphics & asset foundation** (`hospital-011`) — Implemented: stable-ID declarative asset catalogue, rounded and shaded visual primitives, 72 × 66 landscaped world, protected starter clinic and separate camera fit controls.
- **Phase 2 — Room construction & corridors** (`hospital-02`) — Implemented: draw closed tile-snapped orthogonal wall outlines, confirm empty rooms, manual doors and exterior-wall closure, one reception and repeatable bathrooms, contextual furnishing with shared and specialized assets. Patient movement and required equipment checks remain future work.
- **Phase 3 — Patient arrivals & navigation** (`hospital-03`) — Spawn varied patients outside the clinic, route them to reception and GP offices, add queues and waiting benches, and expose individual patient inspection.
- **Phase 4 — Staff & diagnosis** (`hospital-04`) — Hire receptionists, doctors and nurses. Assign roles and rooms, add fatigue and diagnosis stages, and route patients between accessible staffed departments.
- **Phase 5 — Treatment & hospital economy** (`hospital-05`) — Add fictional illnesses, treatment rooms, outcomes, fees, wages and operating costs. Track reputation, queues and finances.
- **Phase 6 — Hospital expansion & polish** (`hospital-06`) — Add more room types, facilities, land expansion and scenario objectives. Improve animation, visual variety, sound and performance while preserving saves.

## Major Plan 2 — Hospital Asset Architecture & Reusable Catalogue

Foundation-first, small ordered passes before patient simulation and large content expansion. Keep the existing Canvas 2D engine, appearance, asset IDs, construction and saved hospitals. 01A, 01B and 02 implemented; remaining phases planned.

Recommended sequence: 01A → 01B → 02 → 03 → 04 → 05. Purely decorative content may follow 01B; functional content requires 04. Major Plan 1 remains intact; coordinate its patient/staff phases with 04.

### HOSP-ASSET-01A — Shared registry and pilot asset folders

**Status: Implemented** · stable Ideas ID `hosp-asset-01a`

Implemented: extracted the shared primitives/recipes, authoritative registry and four pilot prop folders; preserved all 16 definitions and geometry, classic script order, CommonJS loading, construction and save versions 1–3. Isolated regression checks passed; full repository CI and live browser verification remain outstanding.

- Codex · Prerequisite: current construction prototype. Read root AGENTS.md, relevant standards, existing assets.js/model.js/scene.js/app.js and Theme Park's building-creation reuse rules; borrow principles, not its WebGL engine.
- Extract one authoritative catalogue/registry and shared local-space primitive and furniture/medical/vegetation recipes. Maintain HospitalAssets.types, entries, orient and CommonJS compatibility through a thin facade. Preserve registration order, stable IDs, footprints, prices and room eligibility.
- Pilot individual catalogue-aligned prop folders with definition.js and model.js for chair, doctor-desk and both bed variants; use shared chair/desk/bed recipes, not duplicate geometry. No empty speculative modules.
- Create local AGENTS.md, README.md and docs/asset-creation.md with exact registration, model composition, validation, file ownership and authoring instructions. Reuse before adding new helpers; unique geometry stays local.
- Acceptance: all 16 existing assets remain registered exactly once; pilot geometry matches baseline; browser script order and Node loader work; preserve existing build, preview, rotation and save versions 1–3. Run focused tests and core/check.cjs; report actual browser checks.

### HOSP-ASSET-01B — Migrate remaining props and room definitions

**Status: Implemented** · stable Ideas ID `hosp-asset-01b`

Implemented: all 11 props and five room definitions now have individual folders; original registry order, 16 definitions and 115 parts match the baseline. Retained legacy furnished-room recipes without adding runtime rendering. Isolated classic/CommonJS, construction, rotation, collision, deletion and save checks passed; full repository CI and live browser verification remain outstanding.

- ChatGPT or Codex · Requires 01A. Move the remaining props into individual category/asset-ID folders and all five room definitions into individual room folders; use definition.js and model.js only where meaningful. Keep explicit category registration and the existing runtime facade.
- Preserve all existing art, names, prices, dimensions, IDs, placement/door rules, contextual furnishing and catalogue order. Review old furnished-room recipes for live, demo or legacy usage; remove only proven unused data. Avoid room-specific renderer or placement branches.
- Add reusable model helpers only for coherent existing shapes, not speculative components. Update the authoring guide and inventory with a complete new-prop example.
- Acceptance: compare all 16 definitions and rendered part recipes with baseline, test room outline/doors, rotated props, collision, deletion, and old/new save round trips. No new gameplay.

### HOSP-ASSET-02 — Visual Prop and Room Asset Catalogue

**Status: Implemented** · stable Ideas ID `hosp-asset-02`

Implemented: Settings → Developer · Asset catalogue; registry-driven prop, room and shared component cards with search, filters, pagination, rotation, footprint, cost, eligibility and part/recipe references. Uses the existing Canvas renderer, a 24-thumbnail cache cleared on close, and empty-room previews (legacy geometry labeled separately). Isolated model/UI/canvas-call checks passed; live visual and full repository CI verification remain outstanding.

- ChatGPT · Requires 01B. Add a compact developer-accessible in-game catalogue driven by the existing registry. Distinguish placeable props, room types and reusable visual components; do not maintain a second manually duplicated placeable list.
- Show registered ID, name, category, footprint, cost, eligible rooms, model preview, part count and shared component references where available. Render previews using the existing Canvas 2D model renderer or its shared drawing helpers; cache on demand and bound memory.
- Use search/filter and compact responsive layout. New registered content must appear automatically; no gameplay changes or invented triangle counts.
- Acceptance: all current assets are discoverable, previews match placement and rotation, catalogue opens/closes on desktop/mobile, and repeated use does not grow retained preview resources.

### HOSP-ASSET-03 — Rendering and placement performance

**Status: Planned** · stable Ideas ID `hosp-asset-03`

- Codex · Requires 01B; can follow 02. Establish a small repeatable baseline with sparse and dense hospitals. Preserve existing dirty-state rendering and cached ground layer.
- Measure redraw cost, then reuse immutable oriented parts and local shape outlines where useful; avoid per-redraw allocation and unnecessary offscreen prop work. Keep caches bounded and invalidate on relevant geometry/camera changes.
- Measure placement, collision and corridor reachability; add a tile occupancy index or revision-based cached reachability only if justified. Update from construction/removal/load; authoritative saves remain unchanged.
- Acceptance: compare before/after timings and visual parity; test pan/zoom, edits, doors, removal, save/load and cache invalidation. No claimed FPS improvement without measured evidence.

### HOSP-ASSET-04 — Functional props and room readiness

**Status: Planned** · stable Ideas ID `hosp-asset-04`

- Codex · Requires 01B and coordinate with Major Plan 1 hospital-03/04. Declare reusable interaction anchors, facing, equipment capabilities and slot capacity via validated asset metadata; use the existing rotated footprint and door model.
- Define required equipment and optional furniture as data on rooms; separate construction from operational readiness. Use shared checks for placement, reachable interaction space and equipment availability. Do not add a separate patient, staff, queue or pathfinding engine in this phase.
- Deliver a minimal working readiness/anchor example using reception desk, GP desk, bed and bathroom fixtures; generic seating may share the same slot contract. Do not claim patient simulation is implemented.
- Acceptance: validate anchors and rotated access, missing/added/removed equipment, room closure and save compatibility. Document how future Major Plan 1 patient/staff phases consume these contracts.

### HOSP-ASSET-05 — Incremental content expansion

**Status: Planned** · stable Ideas ID `hosp-asset-05`

- ChatGPT · Requires 01B for purely decorative assets and 04 for functional equipment/rooms. Add small independent content packs (furniture and decoration, clinical equipment, sanitation, diagnostic and treatment room types) only when requested.
- Compose from the shared library, introduce a reusable component with its first real consumer when needed, and register once. No asset-specific duplicate rendering, placement or simulation loops. Preserve human scale, footprints, catalogue categories and visual style.
- Acceptance per pack: catalogue visibility, previews, placement/rotation/eligibility, access and save/load; validate functional requirements through shared contracts. Document new components and report real tests.
