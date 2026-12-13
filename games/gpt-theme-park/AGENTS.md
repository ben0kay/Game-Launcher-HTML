# GPT Theme Park — contributor instructions

Scope: this directory. Also follow [repository AGENTS.md](../../AGENTS.md).

## Read the relevant standards first

- New or changed buildings, rides, shops, staff facilities or scenery: [Building creation standard](docs/building-creation.md).
- Existing plans and stable phase IDs: [ROADMAP.md](ROADMAP.md).
- Source inventory and release history: [README.md](README.md).
- UI and responsive changes: [UI standard](../../docs/standards/ui.md).
- Visitor decisions and activity registration: [Visitor activity contract](docs/visitor-activities.md).
- Building inspector changes: [Building inspector contract](docs/building-inspectors.md).
- Facility provider and demand changes: [Facility provider contract](docs/facility-providers.md).
- Runtime, storage and optimization: [runtime standard](../../docs/standards/runtime.md).
- Testing and commits: [delivery standard](../../docs/standards/delivery.md).

## Owner preferences

Ben prefers clean, modular, data-driven code; reuse existing systems before writing new ones. Avoid hardcoded per-building gameplay, duplicate interfaces and special-case loops. Asset-specific geometry and declared capabilities belong in the catalogue/model builders; reusable logic belongs in the appropriate engine module. Keep UI compact, with consistent controls, helpful tooltips and desktop/mobile input preserved.

Performance matters: cache meshes and routes, rebuild on relevant revisions, avoid per-frame allocation, avoid per-guest searches or per-building draw calls where batching is feasible, and measure before claiming an optimization. Prefer staged work and lightweight mobile quality options. No unnecessary dependency or framework.

Keep stable IDs, save compatibility, construction/closure safety and independent guest prices. Add focused regressions and update the game README, roadmap and in-game release notes. Use the game’s release notes for Theme Park-only updates. Keep script and CSS query versions aligned with the service-worker cache. Read current main before committing; preserve concurrent updates. Run node core/check.cjs and browser/device checks when possible; report actual checks and blockers.

## Visitor appearance

Extend `appearancePools`, `outfits` and `appearanceFor` in simulation/visitors/visitors.js for cosmetic variants; author shared hair/garment geometry in `assets/models/characters/`. Use a separate cosmetic random stream, assign once at spawn, preserve scale/seat transforms and accessibility equipment. Cache templates per guest/pose and keep the single crowd batch. Do not add cosmetic decisions to per-tick simulation.

## Staff roles

Declare stable role metadata and applicants in `assets/staff/catalogue.js` (exposed by ParkModel as `staffRoles` and `staffCandidates`); recruitment, saves and worker creation use the same catalogue. Use role IDs for job eligibility, display names only for UI. Declare shared uniform colours, hat style and optional held tool on the role; author reusable tool geometry in `assets/models/characters/equipment.js` and reuse cached crowd templates. Do not duplicate pathing, patrol, needs, lounge or roster logic for new roles. Preserve legacy candidate IDs and role-less mechanic records. Register new jobs through the [staff job provider contract](docs/staff-jobs.md).

## File and folder organization

Keep modules focused on one responsibility. Put asset data, shared gameplay rules, rendering and UI wiring in the files that own those concerns. When a feature has several cohesive parts, group them in a clearly named feature folder with descriptive filenames, as in `assets/definitions.js` and `assets/registry.js`. When touching a long file, first look for a natural extraction of the code you are changing, such as a definition table, validator or independent subsystem. Keep entry points and compatibility adapters thin. Use responsibility boundaries to decide where to split, and avoid unrelated file moves or arbitrary line limits.

Document new module entry points in the game README. Keep classic browser scripts in dependency order, mirror versioned URLs in the offline precache and preserve CommonJS entry points used by tests. Check startup, saves and the affected gameplay when moving code.

## Delivery to main

Ben wants completed GPT Theme Park changes pushed to `main` as part of delivery. Fetch the latest `main`, preserve concurrent changes, run the relevant checks, and use a non-force update. Verify the published commit and report the actual CI status.

## Visual models and animation

Use the [building creation standard](docs/building-creation.md#2-model-and-art) to register static geometry, ride motion and visual effects. Shared primitives and material metadata live in `assets/models/geometry.js`. Extend the nearest model family, including `assets/models/rides/` for ride shells and moving parts. Keep simulation poses in the existing ride and track modules. The scene owns transforms, shader and buffer operations, preview orchestration and batching. Mirror model scripts in HTML and the offline cache. Compare mesh and draw parity for architecture-only moves.

Environment geometry belongs in `assets/models/environment/` (terrain, waterfront, roads, parking, entrance, vehicles, paths and title diorama). Custom channel, flow distance and track preview geometry belong in `assets/models/rides/custom-track.js`. Keep ParkModel frontage and land metadata, queue links and track simulation as authoritative inputs; the scene owns revision scheduling, shadows and GPU resources. Preserve the single terrain batch and existing contact/shadow callbacks.

Character geometry and pose templates live in `assets/models/characters/`: use shared primitives, body assembly, hair, clothing, uniforms and equipment rather than role-specific meshes in the scene. `templates.js` owns normal/seated CPU mesh caching; `rendering/crowd.js` owns visibility, transforms, animation and GPU crowd batching. Preserve the existing appearance and simulation metadata, cache invalidation and vertex order in refactors.

Camera mathematics, focus, hit-testing and projection live in `rendering/camera.js`; retain the ParkScene facade and CSS-pixel input coordinates. Keep app.js gestures separate from camera math and rendering/scene.js viewport sizing. Major Plan 8 in ROADMAP.md defines the ordered VIS-08 renderer passes; avoid duplicate registries and new graphics features during architecture-only work.

## Asset Codex

`ui/codex/asset-codex.js` reads the same public catalogue and asset definitions as the build menu. Add new assets to the authoritative registry, never to a codex-specific list. Exclude save-only legacy records and planned placeholder names from public asset entries. Use shared Guide tabs and read-only data; keep metadata in definitions and previews in the existing model pipeline. Every new authored asset requires a concise, accurate `description` (nonblank, at most 240 characters). The codex and structure inspector read this same field; never duplicate it in UI or imply planned mechanics. Optional height is in world units; do not invent missing heights. Feature styling lives in `ui/codex/codex.css`.

Shader source/compilation, lighting/ground texture, and stencil/contact shadow passes live in `rendering/shaders.js`, `lighting.js`, and `shadows.js`. Preserve material IDs, uniform contracts, enhanced/fallback support, stencil/depth/blend order and revision caches. The scene retains pass scheduling and GPU buffer ownership until VIS-08C. Use the lighting parity fixtures before changing architecture; actual GFX improvements are separate.

CODEX-03: use `ui/asset-thumbnails.js` for static catalogue/codex previews. Keep the single registered model pipeline, cached by asset ID, and generate visible cards only; keep icon fallbacks and do not create preview-only asset geometry. `ParkScene.preview` returns true only for drawn geometry, restoring its temporary vertex buffer even on error. Context-dependent path geometry may use representative preview parameters without altering live links.

VIS-08C1: `rendering/mesh-buffers.js` owns GPU buffer lifecycle and uploaded-byte totals for a single GL context. Keep scene revision decisions and drawing separate. VIS-08C2 also centralizes existing packing, normal encoding and auxiliary vertex attributes; avoid pooling or layout changes during either phase.


## Save compatibility

Follow the [save compatibility guide](docs/save-compatibility.md) when changing persisted asset layouts, park data or named map slots. Keep world validation in the model and use the persistence modules for migrations and storage.


## Map layouts

Follow the [map configuration guide](docs/map-configuration.md). Keep the shipped layout in `maps/sunshine-meadows.js`. Derive navigation and visual coordinates from the compiled map and preserve the existing tile-key grids for saves.

VIS-08E: `construction.js` owns stage and hoarding caches. `overlays.js` builds placement and access markers. `preview.js` uses the shared placed-model registry and restores the mesh sink and detail profile after drawing.

CONSTRUCT-01: operational assets inherit the assembly construction profile at registry initialization; declare `construction:{profile:'track',trackPreset:'skyloop'}` (using the appropriate registered preset key) for a preset track ride. Override shell, finish and lift only when needed. Preserve existing custom geometry and timings; legacy save-only assets without construction stay instant. CONSTRUCT-02: new assembly buildings default to generic geometry: build only the normal full static model; the renderer supplies the footprint pad, scaffolding and rise/finish animation. Existing authored stages explicitly use `construction.geometry:'custom'`; track profiles require custom stages. Declare height for appropriate scaffolding sizing and adjust lift for tall models. CONSTRUCT-03: register authored circuits in `assets/tracks/presets.js`, compile their shared timeline via `ParkTrackCore.placementTimeline(samples, options)`, and use its delay values for stage meshes. Rendering and impact audio resolve the same named preset; never add an asset-ID check or a second sound scheduler. Splash Ride's player-built route remains separate. Do not put building construction in the cosmetic placement system.

CONSTRUCT-04: `assets/registry.js` resolves explicit `placementEffect` overrides (`none`, `grow`, `drop`) before Nature-tag growth and the scenery-category drop default. `rendering/scenery-growth.js` retains its original API and owns the shared real-time cosmetic scheduler and cached mesh poses for both profiles; no per-asset animation hooks, save fields or construction timers. New scenery automatically drops unless tagged Nature or explicitly overridden. Preserve path motion, reduced-motion defaults, ordered row delays and paved-scenery elevation.

SCENERY-LINE-01: `simulation/placement/scenery-line.js` plans held scenery rows by the shared Scenery tag and rotated footprint. Stage purchases through the normal placement API, rebuild once on release, keep previews and pointer gestures in app/overlays, and use the existing cosmetic placement scheduler for staggered Nature and drop effects. Do not add per-asset row rules.

RES-UI-01: `ui/progression/research-panel.js` owns the research presentation and queued discovery notifications. Use the shared model thumbnail cache and authoritative research rows. Update live metrics at the existing UI cadence, not per frame or by rebuilding controls; keep other modal pause behavior and research/save mechanics unchanged.

RES-UI-02: use `ParkResearchPanel.createNotice` and `createUnread` for generic discovery effects and per-park unread tracking; normalize optional unread IDs against completed research. Use cached model previews, finite CSS animation with motion preference, and non-positional `ParkAudio.enqueueUI` respecting the existing mixer and master settings. Acquisition history and actions use the shared research view and purchase transaction; never replay on load or auto-purchase.

RES-HIDE-01: use `ParkResearchView.assetHidden(park,id)` and park-aware `label(ref,park)` / `describe(rule,park)` on all player-facing progression surfaces. Before discovery, never request model thumbnails or expose names, descriptions, prices, footprints, tags or silhouettes. Main-menu codex has no park context and conceals research-gated assets. Known locks still use the shared requirement tooltip. No new asset flags or save data.

Random research: `researchField:'all'` is a selection mode, not an asset research field. Use the existing weighted eligible candidate engine and share field checkpoints across manual/random modes; normalize the optional active `researchWork.autoField` only if its project survives. New parks default to all; never auto-enable funding or reveal project identity.

RES-07A: the live catalogue in `assets/progression/upgrades.js` and validated read-only registry in `simulation/progression/upgrade-registry.js` expose `ParkModel.upgrades`. Multiple compatible upgrades, stable IDs, purchased blueprint references, shared progression requirements, explicit installed prerequisites, additive family levels and exclusive groups are supported. Stat/capability/visual descriptors are metadata only until RES-07B/C implement validated effect handlers; no live research or save changes. RES-07D owns per-building installation state/UI and RES-08 owns the first live retrofit. Keep all compatibility selectors data-driven; never introduce per-asset upgrade branches or a second blueprint transaction. Use the building creation standard for the contract. Never expose undiscovered upgrade metadata to players.

RES-07B: `simulation/progression/upgrade-effects.js` validates registered stat/capability keys and compatible consumers at catalogue creation. `ParkModel.upgradeEffects` resolves completed `installedUpgrades` only, multiplies factors in stable ID order with bounded totals, unions capabilities, suppresses conflicting choices and missing dependency chains, and caches per building. Maintenance wear and breakdown probability, ordinary ride dispatch and wheel dwell, and counter/indoor service times consume the effects. The optional early dispatch capability is restricted to queued non-wheel rides. No live discoveries, saved fields or installation transactions are added; RES-07C/D and RES-08 remain required. Do not read active refit IDs as installed; new effect keys require a real shared consumer. Keep effects separate from baseline data and cache immutable results.

PATH-HINT-01: `ui/placement/cursor-hint.js` owns pointer-following hint positioning, edge clamping and visibility. Pass placement eligibility and action text from the existing app tool state; never intercept pointer input or add per-asset tooltip rules. Keep the hint off touch input and out of dialogs.

PERF-01A/02: never enqueue a second RAF from in-frame invalidation; preserve the one-owner wake/RAF scheduling contract. Profiler report v2 counts unique render timestamps separately from raw submissions. Optimize the existing crowd batch without changing geometry or seat/normal transforms; keep the reference comparison switch until on-device validation. Do not confuse CPU submission time with GPU execution.

RES-07C: `assets/models/upgrade-visuals.js` owns reusable visual definitions and validates optional `visualAttachments` and `upgradeMaterialGroups`. The effect resolver returns unique installed visual IDs; `rendering/upgrade-visuals.js` appends static art and material changes in the existing placed-model/preview pipeline and shares one moving mesh per effect. Footprint lights need no asset changes; machinery, roof beacon and trim require optional authored metadata. Unsupported visual extras are skipped for mixed gameplay upgrades; visual-only purchases require at least one applicable effect on each eligible asset. Future installation/removal must call the existing app rebuild/invalidate path to advance the scene revision. No live upgrades or saved fields added. Register new custom visual builders in the visual effect registry, not per-asset simulation branches. Keep motion cosmetic and bounded; preserve normal construction staging, preview, selection, and reduced motion.

Major Plan 9 in ROADMAP.md is now Foundational Performance & Engine Simplification (FOUND-01–05), mirrored in Arcade Ideas under a fresh path ID. Former PERF plan is retired from active Ideas, with its scope, benchmarks and unfinished verification preserved. Prefer eliminating unnecessary work at its source to adding optimization layers; correct allocation before considering page merging, simplify shared preparation, reuse shadow geometry, measure simulation work and evaluate shared character geometry only after simpler changes. Preserve appearance, simulation, saves and CPU fallback; compare matching warmed captures and document actual results.

PERF-03: use `ParkCamera.sphereVisibility` with actual drawing-buffer dimensions for conservative character culling before template lookup/packing. Keep `ParkCrowdRenderer.characterRadius` large enough for current standing/seated bodies, walking offsets, equipment and orthonormal ride poses; extend its envelope and tests for larger future character geometry. Never use render visibility to gate simulation or cache pruning. Keep people contact shadows independent until measured optimization.

RES-07D: `simulation/progression/upgrade-state.js` validates building-local `installedUpgrades` and `upgradeWork` records and provides redacted status/preview rows via `ParkModel.upgradeState`. Save normalization and relocation copy these optional fields, retaining paid cost and original duration; invalid or incompatible paid state rejects the load or move rather than losing upgrades. `ui/inspectors/upgrade-section.js` presents compatible designs with anonymous undiscovered rows, separate fees, current/proposed factors, progress and shared discovery links. Research rows derive upgrade classification from the registry. RES-08 supplies the paid mechanic transaction, safe shutdown and completion. Only completed installed IDs contribute effects. Do not create a parallel purchase system or silently discard paid upgrade records. RES-08 must advance the existing scene revision on completion.

PERF-04: `rendering/gpu-crowd.js` owns optional atlas/instance program, bounded cache and resource lifecycle. Use existing templates and shared camera/buffer APIs; do not quantize appearances or alter guest simulation. Preserve opt-in default off, CPU fallback for unsupported poses/lighting/capabilities, attribute divisor/program/texture-unit restoration and existing culling. Validate actual browser shader and visual parity before enabling globally.

PERF-05: GPU crowd instances carry complete world basis vectors. Keep CPU pose equations and authoritative world lighting shader in sync; enhancedSources derives its variant from the world shader contract and falls back to CPU if anchors change. Ambient uses two atlas rows, enhanced three; adaptive pages and cold eviction obey the same bounded memory budget. Keep opt-in until measured visual/device parity.

Public-path walking variation belongs in `simulation/visitors/walking-waypoints.js`; keep it deterministic from visitor ID and tile, bounded inside the tile, and separate from gameplay RNG. Preserve exact gate/facility access and provider-owned poses. No collision or congestion system for this feature.

Public route diversity: use `simulation/visitors/route-choice.js` to build canonical next-hop maps and cache equally short alternatives in their lifecycle. Choose deterministic per-visitor hops only when assigning a public route segment; no per-frame search or crowd awareness. GPU crowds default on as of v0.5.181 at owner request, with existing automatic CPU fallback and Debug comparison. Device/visual validation remains necessary.

RES-07 review: installed-ID validation deduplicates before checking compatibility and rejects sparse/unknown IDs. The inspector omits proposed factors when a missing installed prerequisite or exclusive conflict prevents the upgrade from applying; it does not imply that a conflicting installation would remove existing effects. RES-08 owns safe paid installation and staff work.


PERF-06: character-only tessellation profiles live in assets/models/characters/templates.js; rendering/crowd.js owns projected-size thresholds, per-object hysteresis and protected detail. CPU and GPU consume the same immutable cached templates. Preserve high-detail bytes, pose/appearance identity, selected people, ride passengers and mobility aids; keep LOD independent of gameplay, global graphics and culling. Debug Character LOD is the full-detail A/B switch. Measure before claiming speedup.

PERF-06 follow-up: round-robin budget of 12 ordinary LOD changes per rendered frame in crowd.js; do not consume a second budget in GPU fallback. Keep protected detail and explicit full-detail mode immediate, continue pending work when paused, and clear history on park/menu reset. Profile transitions and pending count; never change gameplay or global model detail in this path.

PERF-07A.1: use simulation/placement/change-scope.js for explicit append-only placement domains. Unknown/destructive/load/relocate/completion edits default to full. Never skip provider synchronization for amenity or operational scenery. Reuse public graph arrays only when public paths are unchanged; refresh waypoint cache identity when facility access changes. Scene global static revision remains until chunking; ride/water/queue/access cache revisions independent. Placement profiling must include synchronous event work outside RAF and separate render rebuild costs.

PERF-07A.2: rendering/static-chunks.js owns whole-object anchor chunks and GPU lifecycle. Scene supplies immutable visual dependency signatures, including queue links and paving. Full/unknown edits and model profile changes invalidate all chunks; temporary growth/path FX/selection exclude objects from static chunks without altering gameplay. Draw identical static geometry in the shadow pass; keep channel/support and apron dependencies separate until PERF-07A.4. Measure chunk size/draw-call tradeoffs before claiming speedup.

World LOD follow-up: separate static chunk target profile from full-layout revision. Budget one unchanged-content profile replacement per render, retain the prior mesh until the replacement is ready, discard obsolete pending targets on reversal, and prioritize synchronous actual content edits. Pending profile work must wake paused renders; profile-only track/apron detail updates wait for a separate frame. Clear pending resources on menu/context loss. No gameplay delays.

Optional world LOD: `worldLOD` diagnostic defaults false (also when diagnostics unavailable); select the configured graphics profile without camera-dependent switching unless explicitly enabled. Keep the independent characterLOD default true and existing world transition budget/hysteresis for opt-in comparisons. Do not change graphics preference persistence or gameplay.

Thought bubbles: UI lifecycle lives in ui/visitors/thought-bubbles.js. Visitor notifications are opt-in, capture direct provider writes, and never change thought selection or simulation RNG. Keep real-time lifetime/fade and display caps, reuse bounded DOM nodes, share camera projection per paint; only candidate discovery is throttled. Reset on mode/park changes and preserve no-UI simulation usage.

RES-08: `simulation/progression/retrofit.js` owns payment, a per-park pending-work index and the shared exclusive mechanic job. The `retrofit` shutdown reason derives from paid `upgradeWork`. Preserve manual, hazard and breakdown reasons, and only grant effects after work and mechanic exit. Active paid work blocks demolition and relocation, has no cancellation/refund action and must retain access for reassignment. Update scene revision only for installed visual effects. Register site adapters for new operating families; never branch on a specific building in the transaction.

Mechanics guide: keep the read-only player explanations in ui/guide/park-guide.js aligned with implemented gameplay when adding or changing mechanics. Distinguish simulation timers from real-time presentation, discovery from blueprint acquisition/installation, and live systems from roadmap plans. Preserve existing card layout and model-driven condition legend.

Roadmap consolidation: Major Plan 3 now owns remaining research, upgrades, staffing and operations; former Major Plan 4 is retired. RES-01–08 and delivered staff foundations are historical baseline, not active tasks. Nine ordered remaining phases share the existing job dispatcher, research and retrofit systems. Keep Major Plans 5+ and all game/save IDs unchanged. The Arcade Ideas mirror keeps surviving phase IDs; the removed Plan 4's local checkbox keys are no longer displayed. Use the merged ROADMAP.md as authoritative for remaining work; do not reimplement completed RES or staff foundations. Preserve surviving phase IDs and mirror the plan in arcade/catalog/gpt-games.json, then regenerate arcade/catalog.js with node arcade/sync-catalog.cjs.

Major Plan 8 retirement: VIS-01–08 renderer modularisation is implemented; the completed VIS-08 plan is no longer an active Arcade Ideas path. Retain the historical summary and outstanding live browser/device verification in ROADMAP.md. Do not repeat the extraction; continue GFX and PERF in their existing plans and retain all renderer tests.

Visitor balance: use simulation/visitors/behaviour-settings.js for common tuning values and recreation-policy.js for pure available-offer probabilities. Keep facility-specific thresholds and admission in the authoritative asset/facility system. Essential service and rest attempts precede recreation; do not make a recreational provider compulsory or reroll every frame. Browse claims are bounded and released on lifecycle changes. Future Debug lab must call the same decision rules, remain inactive when closed and apply edits only explicitly.

Visitor Lab: debug/visitor-lab.js mounts lazily; use previewVisitor and actual read-only service/rest/recreation candidate helpers, no simulation RNG or reservations in previews. Apply through normalized per-simulation tuning; never mutate frozen defaults, existing guest profiles or saved parks. Scenario inputs remain hypothetical. No chart work in the game loop.

Gameplay limits: declare new opt-in hard caps in `simulation/limits.js` with stable IDs, units and scope. Reuse `ParkModel.limits` for UI text and `check` for authoritative planning/commit validation. Count the actual scoped objects (e.g. total owned queue tiles, not segments). Keep save restoration separate from new construction restrictions; never delete or silently truncate older valid content. No blanket cap on unregistered features.

Queue lab tuning: use normalized per-simulation queue settings from behaviour-settings.js and queue-patience.js for both live decisions and previews; keep stored queue-entry tolerance stable, use simulation seconds, distinguish per-check probability from cumulative abandonment. Preserve defaults and keep drafts inert until Apply.

Original expansion retirement: the initial Living Theme Park plan is no longer an active Ideas path. Its implemented foundations are summarized in ROADMAP.md. OPS-08 now owns entrance fees and finances; Plan 5 Ideas 22 and 23 own transport and themed collections; Plan 6 MUSIC-04 owns soundtrack content and ambient audio. Preserve existing registry and payment systems, surviving phase IDs, saves, tests and Plan 2/3/5/6/7/9 numbering. No duplicate implementation prompts.

Visitor Lab reports: copy only normalized editable fields and hypothetical forecast outputs; identify active versus draft balance and simulation units. Copying never applies tuning, writes saves or modifies source defaults. Keep clipboard fallback available and calculate only on explicit request.


Visitor population lab: debug/visitor-population.js owns explicit, seeded paired forecasts. Reuse prepareVisitorPreview and shared queue policy, never tick or reserve or consume live RNG. Label expected next decisions and continuous-wait queue assumptions, not full visits. Local named presets contain editable settings and lab inputs only; import into draft. Cancel on hide, replacement or edits. No frame-loop work.

OPS-01: simulation/staff/payroll.js owns one park-time wage ledger. Role metadata supplies five qualification rates; ParkModel.staffDailyWage is the shared quote. Whole-dollar wage credit is purchased before each funded work interval; fractional unused credit and cumulative paid wages persist. If funds cannot cover the next interval, all staff suspend new work and leave active assignments safely; partial repair/retrofit progress remains and already completed work can finish egress. Resume automatically when funded. No offline accrual, negative cash or backdated bills for old saves. Rates cover all hired staff time until shift support in OPS-03. OPS-08 should consume this ledger rather than duplicate it.

OPS-02: Staff Canteens serve up to 12 employees for hunger and thirst, and Staff Restrooms serve up to four employees for toilet relief. Connected lounges retain stamina recovery. All three use the `staff-only` audience, free reserved visits and the shared needs engine. `simulation/staff/welfare.js` owns temporary claims and break routing; the staff dispatcher resumes work after safe exit. Staff needs persist through existing save fields. Inspectors report need levels, destinations, access and capacity.

ORG-05: maintain the current public entry points and directory ownership table in README.md. Keep `index.html`, `model.js`, `app.js`, `park-install.js`, `park-sw.js`, manifest and icons at stable paths. Run `tests/test-gpt-theme-park-org-05.cjs` with existing ORG-01 and ORG-03 fixtures and `node core/check.cjs` after structural changes. Do not regenerate historical parity fingerprints to hide a regression; separate intentionally changed gameplay from organization comparisons. Keep PWA scope, storage keys, classic script order and exact precache versions stable. Do not mark ORG-05 fully verified without recorded parity and browser results.

PERF atlas budget experiment: `rendering/gpu-crowd.js` owns supported MiB choices and budget normalization. Desktop profiler passes the transient diagnostic choice through the existing scene draw; mobile/non-debug and reset retain 96 MiB. Increasing a cap never reserves memory or invalidates existing pages; decreasing below allocated bytes clears resources before lazy rebuild. Preserve GL failure and CPU fallback paths, report requested and actual limits, and compare warmed captures before claiming speedup.

PERF GPU batching: preserve exact template/pose bytes, shader, CPU fallback and GL restoration. Desktop Profiler original batching restores 32-slot allocation and per-batch uploads; non-debug/mobile retain 32-slot allocation and 96 MiB ceiling with one upload. Page/packing changes clear cache; budget increases retain it. Compact at most eight templates per 30 preparations into existing pages. Compare warmed captures before claiming improvement.

CORE-13A/B — implemented foundation: `simulation/facilities/operational-state.js` owns shared shutdown flags and status precedence. `ParkModel.operationalState(build, inputs)` resolves construction, down reasons, cached connectivity, readiness, closing, boolean specialist checks and admission blockers. Unknown connectivity, ongoing work and exit permissions remain null; closure never implies unsafe exit. Facility providers may opt into `operational(record, descriptor)`; the registry adds a fresh `operational` observation for the four existing provider families without changing legacy `available`, busy, eligible, state, admit, cancel or protection behavior. CORE-12 is not yet delivered at this baseline: consume its cached access facts later, never add another path search. CORE-13C remains migration of live consumers and specialist admission/evacuation checks, including staff welfare/research/repair/retrofit; CORE-13D remains inspector consolidation and full decision/closure/refund/device parity. Do not replace provider-owned admissions or exits with one boolean, change saved fields, or mark CORE-13 complete on A/B alone.
