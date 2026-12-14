# GPT Theme Park — v0.5.334

COASTER-06A/B — v0.5.334: reconcile precision crossing regression with measured separated/overlapping intervals; verify 32 certified circuits, 256 sections and 57,600 car-pose samples with unchanged circuit/geometry identities, local index ownership, failed edit atomicity, undo and route reconstruction. Socket, route and motion caches now also invalidate on station transform changes, preventing stale coordinates. No new simulation work, physics, clearance policy or ride mechanics. Synthetic CPU checks only; integrated browser/GPU/crowd/device profiling and full regression review remain COASTER-06C.

OPS-06 roadmap expansion (planned only): nine ordered subphases OPS-06A–I cover shared person needs, staff boredom/preferences, welfare and leisure breaks, recreation facilities, long-term job satisfaction, training, retention, inspector/demand views and scale verification. Preserve the shared ParkNeeds engine and existing dispatcher/payroll; staff shifts remain OPS-09. No gameplay or version changes.

LITTER-04B asset preparation — v0.5.333: `recycling_centre` is an available-from-start 8×14 staff-only placeable in Facilities → Waste ($3,200, 5.4 world units high). The existing facility model family builds a static sorting hall, open concrete service yard, three open skips, parked disposal truck and fencing. Standard construction, frontage, catalogue, preview and save contracts apply. No waste-disposal tag, delivery provider, storage, vehicle movement or cleanliness effects are enabled. LITTER-04B mechanics remain planned.

COASTER-04 roadmap refinement: 04A implemented in v0.5.328; optional 04B within-tile collision precision, 04C local slope/bank clearance and 04D obstruction visualization are planned as nested subphases in Major Plan 5, Idea 25. Existing COASTER-05/06 scope and statuses remain unchanged. Documentation and Arcade Ideas only; no simulation changes.

LITTER-04A — implemented in v0.5.329: `simulation/staff/local-jobs.js` provides a shared staggered cardinal BFS (eight path steps, three park minutes, maximum two searches per funded staff tick; at most 145 visited tiles per default search). `simulation/staff/ground-cleaning.js` registers a janitor-only finite provider with exclusive occurrence claims, retained short routes and five park-minute base work adjusted by existing qualifications (7.5/6.25/5/4.25/3.5 minutes for stars 1–5). The shared dispatcher checks safety, defers ordinary welfare during work, removes the original mess on successful completion and schedules one budgeted rescan after welfare reevaluation. No recycling load, saved claims, graph rebuild or separate dispatcher. Bin and toilet providers, live cleanliness contributions and new cleaning animations remain deferred.

Review (v0.5.331): GitHub CI run 49312455066 passed the new ground-cleaning regression, existing janitor recruitment/patrol, staff providers, payroll, research staffing, waste review, litter visuals, startup and offline checks. The full Theme Park suite reported 65 failing groups versus 64 on the immediately preceding commit (run 49311291472). The newly failing TIME-01 assertion expected the old inline payroll conversion; the equivalent conversion now uses `parkMinutes` shared with local discovery. The review updates that assertion without changing simulation. Full suite and live desktop/mobile performance verification remain outstanding.

TIER-01F refinement — v0.5.330: Park Guide Asset Codex cards replace the Prestige text row with a compact top-right Roman-numeral shield, steel/teal/blue/purple/gold for I–V. Native title and accessible name retain full classification. Reserve header space on narrow cards, hide emblems on secret and unranked assets, and keep build catalogue, inspector, gameplay and saves unchanged.

COASTER-04A — v0.5.328: precision clearance for certified pillar profiles uses the same sampled pose basis as the train. Straight level spans use certified transverse width plus the existing margin, separate longitudinal overhang and asymmetric vertical clearance; curved, sloped and banked spans use corner extents plus bounded inter-pose orientation variation, retaining the original sphere as fallback. Keep cached tile intervals, separate support volumes, original join handling, protected ports, legacy profiles and saves. This pass still reserves every touched tile and does not add within-tile narrow-phase checks. Focused isolated regression checked 13,496 interpolated train corners; full CI and visual/device verification pending.

TIER-01F — v0.5.327: player-facing Prestige I–V uses the existing optional tier metadata, with compact Roman numerals in the build catalogue and full classification in the structure inspector and Asset Codex. Unranked assets omit the label; undiscovered assets remain concealed. Prestige is independent of park stars, maintenance condition and future building ranks. No gameplay, research or save changes.

LITTER-03 — v0.5.326: visible static ground litter and full-bin markers use the existing authoritative waste state. Registered ground types resolve stable art and rotation; both waste layers cache occupied 16-tile chunks, upload only changed chunks, cull outside the camera and release on reset/context loss. The bin inspector shows live fill, capacity and remaining units. No new save fields, navigation rebuilds, visitor behaviour, cleaning jobs or cleanliness effects. Focused geometry, chunk, persistence and bin logic checks passed in an isolated JavaScript harness; full CI and live desktop/mobile verification pending.

`assets/models/ground-mess.js` owns registered static waste art; `rendering/ground-mess.js` owns revision-based GPU chunk caching. The existing `simulation/waste/ground-mess.js` and `bins.js` remain authoritative.

TIER-01B–E — v0.5.325: Mini Swing Roundabout T1, Kraken T2 (including legacy layout). Attraction selection weight and ride completion happiness compound by 20% per tier (1, 1.2, 1.44, 1.728, 2.0736); queue patience adds 0.5 of the Tier 1 baseline per tier (1, 1.5, 2, 2.5, 3). Unranked and T1 remain neutral. Cached ride profiles affect existing personality-weighted destination selection, queue-entry tolerance and actual completion mood with the condition multiplier. Overall recreation-channel odds, full-queue retries, eligibility, needs, prices, research and other categories remain unchanged. TIER-01F and destination goals remain planned.

COASTER-05B — implemented in v0.5.323; startup repaired in v0.5.324. Steel Viper uses the shared pillar-coaster adapter and ordinary ride lifecycle with one 12-seat train, compiled duration, cached car poses, $9 fare, mechanical maintenance and optional attendant. Registered trainClearance and station runningLane contracts gate admission through bounded sweep checks and construction readiness. Occupied/active rides cannot enter track editing; invalid paid circuits remain repairable. No continuous clearance calculations. Focused operation, startup, motion, geometry and existing stress fixtures passed in CI run 49308539631; full repository CI failed and live device/POV playtesting remains outstanding.

Startup repair — v0.5.324: load Track Core before profiles, coaster construction and ParkModel in the classic browser script list and aligned offline precache. The previous order invoked the CommonJS-only require fallback in browsers and prevented scene/app startup. Extend startup regression to execute the authoritative initial script sequence without require, check model creation, and test New Park in the existing browser smoke. Existing coaster, tier, waste, shader and save mechanics unchanged. Browser/device verification pending.

TIER-01B — v0.5.322: owner-selected initial tiers: Merry-go-round and Ferris wheel (including the legacy layout) T1; Abyss Drop and Splash Ride T2; Skyloop T3; Steel Viper T4. All other assets remain unchanged and unranked where no tier is declared. Tier 5 is unassigned. No gameplay modifiers, research locks, prices, operational readiness, UI or save changes. Remaining ride assignments can be made later.

TIER-01A — v0.5.321: the asset registry validates optional integer `tier` (1–5) for any asset category and exposes immutable shared profiles. `ParkModel.assetTier(assetId)` resolves a profile; omitted tiers use Unranked (`tier:null`). All three effect multipliers are neutral at 1. No existing asset assignments, gameplay consumers, UI, research gates or save fields were added. TIER-01B–F are deferred.

LITTER-01 / LITTER-02B–E review — v0.5.320: paid takeaway service retains existing immediate need relief; a separate 12-park-minute drink or 20-park-minute burger timer generates one waste unit, with at most two transient carried items. Bounded BFS uses one 313-node scratch buffer (12 cardinal steps maximum), indexed access and short routes. Unrelated facility edits retain valid routes; graph edits validate remaining hops, and invalidated or urgency-abandoned approaches consume one of three instance attempts. Expired waste cannot deposit; actual toilet entry before expiry resolves it. Age radius and retry tendency use existing Lab tuning. Sparse typed mess persists on existing disconnected public paths until demolition or cleaning. No waste-related graph rebuild, per-bin route field, physical litter mesh, fullness UI, cleanliness penalty or janitor cleaning yet; LITTER-03/04/05 remain planned.

Review verification: parent c126e9e and implementation b61ddfc each reported 60 Theme Park regression failures with identical failing groups; the existing bin and new disposal fixtures passed. Added 15,000 deterministic synthetic shortest-path comparisons (1,484,805 visited nodes; maximum 313) and interruption, expiry and disconnected persistence checks: 36,690 assertions passed in an isolated JavaScript environment with a synthetic model and assertion adapter. Full CI and live browser/device performance verification for this review remain outstanding.

COASTER-05A — compiled custom coaster motion and Steel Viper car art (v0.5.319). The new compiler joins immutable paid curve samples to the straight station lane, centers the entire train for loading, and uses existing Track Core distance/time tables with registered speed parameters and a station speed cap. The pillar-coaster motion adapter shares cached car poses with seats, art and future POV. Steel Viper's three four-seat cars use a separate rail-relative model. No guest admission, simulation, ride lifecycle or save changes yet; operational wiring and production train/passenger/station clearance certification remain COASTER-05B.

Destination ride visitors — planned under Major Plan 5 Idea 30: optional admission-time goals for eligible Tier 4–5 rides, using existing recreation, queue tolerance and visitor memories. Depends on shared ride tiers; no gameplay changes.

COASTER-04 — v0.5.316 construction clearance; v0.5.317 verification and attachment fix. Registered construction-capable pillar profiles use cached per-tile vertical intervals with conservative curve deviation, provisional carrier reservation and separate support volumes. Elevated paths, scenery, buildings and compatible coaster crossings are allowed when separated; protected ports, support ground occupancy and legacy Splash conflicts remain conservative. Full cubic derivative checks reject sharp/reversing turns, steep grades and fast bank transitions. Paid v1 routes remain loadable and repairable; the editor reports warnings and readiness retains the train-operation gate. Existing station, length and support prices are unchanged. No clearance work is introduced into normal simulation ticks.

Verification of commit 3f1d6c0: GitHub CI passed the coaster clearance, construction, review, art, assembly, roadmap, existing coaster, custom profile/station, fixed ride box, Track Core and track clearance fixtures. Full repository CI failed other checks; device and live FPS testing are not complete. Independent synthetic JavaScript checks indexed 1,024 track sections (45,056 interval records over 40,960 cells), answered 200,000 local queries, removed 256 sections, validated 2,000 seeded curves, and checked 194,790 derivative samples of 1,510 accepted curves against the profile limits with no violations. A 128-pillar paid route and 50 edit previews preserved unchanged section identity and paid route state. Synthetic results are not device FPS benchmarks. Whole proposed-route validation and construction-time build-list synchronization remain; profile opt-in is not a production train/passenger sweep certificate.

Review fix: export the upgrade attachment clearance helper on ParkUpgradeVisuals (rather than on an individual render pose), and update the Guide to reflect available elevated construction. Future train operation remains COASTER-05.

GUIDE-01C layout correction — v0.5.317: the Park Guide uses one viewport-relative fixed-size flex shell, with the existing Done button in a non-scrolling header, fixed main tabs and a single flexible vertical content scroller. Reserve the scrollbar gutter regardless of content length; sticky topic tabs and horizontal chart tables remain supported. Keep other dialogs and guide content unchanged.

LITTER-02A — v0.5.315 (implemented foundation): `simulation/waste/bins.js` resolves the existing waste-disposal tag to default 100-unit capacity and a 100% emptying threshold, with optional validated asset overrides. `visitors.bins` indexes all connected cardinal footprint access tiles on graph/facility edits and exposes immutable access lists, live inspection and atomic all-or-nothing deposits against one shared building fill. Optional `wasteFill` survives normalization and relocation; absent/invalid fill defaults to zero, integer values clamp to capacity. No visitor routing, disposal obligations, ground mess, cleanliness penalties, bin visuals or janitor behaviour yet. Remaining LITTER-02 work stays planned.

FOUND-04F (planned): experimental Debug visitor walking rate Original / 30 / 20 / 15 Hz and independent render-only interpolation toggle, without lowering the main simulation or graphics frequency. Preserve Original as default, independent needs controls, authoritative route/admission transitions, pause and mode-switch behavior; benchmark net cost and visual continuity at 1,000–5,000 guests before changing defaults. Mirrored in Major Plan 9 Arcade Ideas; no gameplay implementation yet.

COASTER-03 animation correction (v0.5.314): successful editor commits explicitly deliver the new paid section identities to the existing assembly renderer; no dependency on revision inference. Clear the committed preview until the next target/control change, and honor the existing Placement animations toggle consistently (including an explicit opt-in on reduced-motion devices). Existing saves, costs, collision rules, mesh group timings and ride operation unchanged.

Ground selection — v0.5.313: shared camera picker uses ordinary assets' rotated ground tile footprint, not their full physical/operating height. Hover, inspection, eyedropper and single-object demolition share the picker; path fallback and the permanent entrance's map selection envelope remain intact. Physical clearance, track reservations, height metadata, placement, saves and simulation are unchanged. Focused camera regression covers empty space behind Skyloop, rotated footprints, four camera headings and desktop/phone viewports; live browser verification pending.

COASTER-03 sequential assembly: paid pillar/return-span edits now drop the support and physical rail assembly groups in quick succession using the shared Track Core timeline and GPU drop shader. Steel Viper uses approximately 2.4 wu groups; future continuous meshes can use one group. Explicit successful edits only; no replay on load/undo, no collision, navigation, save, audio or geometry certification changes. Existing placement-motion and reduced-motion settings are respected. Temporary meshes are released on settle/removal/menu and reused during animation.

Demolition fix — v0.5.311: remove the misplaced relocation-only staff assignment call from the shared demolition commit callback and restore it in commitMove before the existing rebuild. Confirmed single/area demolition and immediate path removal use the existing safety checks and atomic plan; moves retain assignment intent. Focused callback regression covers cancel, confirm, blocked/stale selection, immediate path removal and move remapping. Live browser verification pending.

GUIDE-01C — implemented v0.5.310: Mechanics and Controls use the existing nested guide tabs with stable topic keys, preserving all cards and mount IDs. Condition legend is in Maintenance; construction shortcut help is current. Guide-only tab changes reset content scroll; mobile tabs scroll horizontally and topic navigation stays visible. Assets and Milestones content, visitor charts, gameplay, saves and other dialogs are unchanged. Focused topic coverage/navigation fixtures added; live device validation pending.

COASTER-03 visual pass (v0.5.309): Steel Viper now renders banked lime twin rails, a charcoal spine, spaced ties, braced tubular supports, concrete footings and steel collars from its existing paid section samples and support boxes. Committed art is separate from lightweight editing previews, cached by immutable section/profile/detail and batched into the existing route mesh. Normal simulation, saves, costs, clearance and Splash/Skyloop unchanged. Inspector distinguishes incomplete circuits and pending train operation. Production train and advanced curve/clearance certification remain COASTER-04/05; device and integrated construction/audio verification pending.

COASTER-02R — Correction pass (v0.5.308): reject newly built or changed underground rail using the cached curve deviation bound and rail radius; preserve already-paid v1 drafts for repair/removal and exact undo, but block completing an underground circuit. Ground preview/committed supports, separate affordability from cached geometry and collision checks, and invalidate the draft mesh only on paid route identity changes. Restore construction grid and update inspector/Guide. Focused module regression passed; live desktop/mobile and long-circuit incremental validation remain outstanding. COASTER-03/04/05 remain planned. The focused `tests/test-gpt-theme-park-coaster-review.cjs` fixture exercises the actual construction, geometry, editor and route-invalidation modules with an isolated park and minimal DOM; no browser/FPS claim. Full CI and device checks pending. No new save schema or navigation rebuild.

Major Plan 5, Idea 29 — Quality of life & management experience: QOL-01–09 consolidate the remaining construction, building management, notification, overlay, camera, bulk operations, save, accessibility and presentation ideas. QOL-01's existing shortcut dock remains partial; all new scope is planned. Mirrored in Arcade Ideas. No gameplay changes.

QOL-01 — v0.5.307: `ui/placement/build-shortcuts.js` owns the reusable search/recent provider registry, authoritative catalogue index, bounded device-local recent selections and eyedropper eligibility. `ui/placement/build-shortcuts.css` owns the independent four-icon dock. The app connects the existing placement registry, hit testing, research concealment and normal asset cards; no simulation tick, topology rebuild, park save changes or bypass of availability checks. Browser/device checks pending.

COASTER-01B.7 and COASTER-02 — v0.5.306: Place Steel Viper under Rides → Thrill, select its station and choose Build Track. Position a pillar and adjust its height or angles in the placement HUD. The preview shows track coverage and price. Select a paid pillar to edit it, use Undo to reverse the last transaction, or choose Finish Editing to resume later. Complete Circuit previews and connects to the return socket. Closed routes remain unavailable to guests until train operation is implemented.

EXPORT-01 — v0.5.305: `ui/standalone-export.js` packages the authored menu shell, ordered classic scripts, CSS, icons and registered soundtrack media on demand. The main-menu Export HTML button downloads readable standalone HTML without the PWA registration, portal link, export control or live save data. No per-frame work, bundler or new dependency. Browser file-origin storage and external editor size limits may vary; browser smoke verification remains pending.

COASTER-01B.7 (partial) — v0.5.304: Steel Viper has a charcoal/lime industrial station with exposed bracing, two-tone roof, lime rails and Viper signage. Its catalogue icon, Guide and incomplete-circuit inspector message are updated. Asset/profile IDs, 8 × 5 footprint, 5.3 wu height, station price, sockets, ports and draft transactions are unchanged. Focused real CPU mesh checks at origin and translated placement: 2,201 triangles, finite vertices, local bounds X ±8, Y 0.04–5.194, Z ±4.9; no footprint/height escape. No live visual/device verification. B.7 still needs the generalized station design contract before COASTER-02; no editor or train operation yet.

LITTER-00 review — v0.5.303: borrow the shared immutable public-path graph and BFS reachability count; skip unchanged graph snapshots, validate canonical map tile keys, and never mutate graph-owned arrays/sets on reset. The panel refreshes on paused recruitment changes and rejects opening during placement. Source counts and score remain derived, not saved. Focused source, lifecycle, graph-isolation and panel checks passed; live desktop/mobile verification remains outstanding. CI reported 67 Theme Park failures both before and after LITTER-00; the new cleanliness and offline tests passed. No unrelated gameplay changes.

LITTER-00 — v0.5.302: `simulation/maintenance/cleanliness.js` owns the incremental source registry, stable source keys, capped per-tile contributions and cached 0–100 score normalized by connected public-path tiles. Registered sources can expose clean facility counts and affected counts; no actual waste source is registered yet. Local tile and bounded area queries are read-only; topology changes reconcile removed paths, new/load parks start fresh and owners will rebuild sources from their durable state in later phases. `ui/hud/cleanliness-panel.js` uses the existing insight toolbar and HUD cadence, shows actual employed janitors and marks unavailable mechanics as not yet active. The broom is hidden during placement. No save fields, rating effects, visitor logic, litter rendering or janitor jobs. Focused logic/mock checks passed; full CI and live desktop/mobile checks pending.

GUIDE-01A/B — v0.5.301: refreshed non-Assets Park Guide text for Guest Insights, ticketing, rating, finances, merchandise, ride attendants, shows, custom coaster development and maintenance. Six new static source-driven charts explain starting needs, hourly needs, stamina profiles, age modifiers, queue tolerance and accessibility. Shared accessibility metadata preserves spawn thresholds, pace and RNG order; existing SVG renderer supports signed values. No gameplay balance, Assets tab, milestone activation or navigation changes. GUIDE-01C completed in v0.5.310.

Queue balance — v0.5.300: shared default queue tolerance multiplier increases from 1.5 to 1.875 (+25%) for every queued ride and age. Base patience, boredom, needs, appeal, abandonment odds/cadence, full-queue retries and attendant bonuses are unchanged. Existing queue visits retain their admission-time snapshot; newly admitted guests use the active tuning. Visitor Lab retains explicit overrides and now uses a 0.025 multiplier slider step for the exact default.

MERCH-01 review: existing unadorned pose templates remain cached after a carry acquisition; obsolete appearance templates retire only their own GPU atlas entries before the next prepare. Public-path/queue pose allowlist keeps items stowed in shop doors, service interiors, rides and seated activities. No navigation, world mesh or population rebuild on purchase. Failed merchandise transactions neither grant goods nor mark a shop visit successful. Updated the intentional $3 price fixture and added targeted cache/doorway/transaction assertions. Original v0.5.298 CI passed the new merchandise test, character mesh/LOD, CPU crowd and GPU crowd tests; full CI had 68 failing Theme Park fixtures versus 67 at the preceding commit (new failure was the obsolete free-balloon price assertion). Isolated execution of current character geometry passed base-cache retention, doorway stowing, LOD reuse, six obsolete template retirements and culling checks for an adult fixture (66/42/26 additional triangles high/medium/low). Mock-WebGL execution passed targeted GPU retirement, one replacement upload and empty-page cleanup. Live hardware measurements remain outstanding.

MERCH-01 — Visitor merchandise: `assets/visitor-items.js` declares stable item IDs, one exclusive carry slot and one top clothing slot, deterministic colours and visit-local acquisition. Balloon shop now sells a $3 balloon via the existing admission quote, completion payment and shop pricing; no grant on failed purchase, no repeated purchases in an occupied slot. Character templates render static carried props in the existing LOD/crowd batch, stow props in rides and seated/indoor activities, and invalidate only on merchandise/pose changes. A park T-shirt definition supports future clothing shops but is not sold yet. No visitor pose changes, save schema, independent inventory UI or per-frame item meshes. Focused regression added; full CI/browser/device verification pending.

OPS-10 roadmap planning: Major Plan 3 now includes eight planned entertainer subphases (recruitment, dynamic influence, bounded guest encounters, patrols, measured outcomes, entrance/queue entertainment, visual polish and verification). Reuse the current staff role, patrol/payroll/welfare, visitor needs and crowd foundations; SHOW-06 uses the same staff later, and OPS-09 remains the final shift layer. Arcade Ideas mirrors the roadmap and the earlier TIME-01 reconciliation. Planning only; no gameplay changes.

**COASTER-01B.6:** The $6,500 Steel Viper station (formerly Custom Roller Coaster) is available under Rides → Thrill. `simulation/tracks/coaster-construction.js` owns socket transforms, versioned draft routes, authoritative plan/edit/undo and strict reservations. Stations can be placed, saved, moved while empty and demolished. Track edits are development APIs for COASTER-02. Train dispatch stays disabled pending production geometry and COASTER-05.

COASTER-01B.5: validated draft custom_steel_coaster profile (shared station/socket data, 3 cars/12 seats, 3–18 wu spans, 1–36 wu height, ±60° pitch, ±65° bank, 128 pillars, provisional $110/wu and $65/support). Conservative 2.7 wu envelope is a provisional carrier/passenger allowance, not certified production clearance. Profile remains outside live builtins until B.6; Splash and Skyloop unchanged.

COASTER-01B station art draft: reusable 8 × 5 station model with roof, loading platforms, straight rails, separate front access and end sockets. Development-only; profile certification, public catalogue and live construction/save integration remain pending.

OPS-04A (v0.5.295): shared mechanical ride reliability curve has neutral hourly hazards 0.0005 at 100%, 0.01 at 40%, and 0.12 approaching zero (zero condition forces failure). Cubic interpolation above the existing threshold; linear below. Existing resistance, upgrades, usage-dependent wear, closure reasons, legacy mechanical threshold and manual repair remain. Running exposure is 1; available idle/loading is 0.10, closed idle or missing live record is 0; no live operations map retains ordinary open exposure 1. Optional fifth tickWear argument is a weather callback returning wearMultiplier and breakdownRiskMultiplier, finite positive clamped 0.1–5; absent/invalid is neutral. No new state, per-frame loops or active weather. Seeded condition tests and calibration added; full CI/live verification pending.

OPS-04E visual foundation (v0.5.294): added public `maintenance_depot` (6 × 4, $1,800, measured 4.70 wu), with twin roller shutters, safety markings, workshop props, glazed staff door and rooftop vents. Existing facility model family, generic assembly, public frontage, catalogue and Codex are reused. No mechanic routing, depot occupancy, repair/service behavior or custom UI. OPS-04E remains incomplete until staff integration; 04G owns the dashboard.

TIME-01B–D reconciliation: [8bc43ee](https://github.com/ben0kay/Nexus/commit/8bc43eeb7af1c23ebf1ff79e161281ef7089a021) restores 6/8/8/6 park-hour outings, ±2-hour variation, up to 2-hour mood extension and 12-hour cap. Hunger/thirst/toilet, shared walking stamina consumption, boredom accumulation and boredom mood penalty coefficient are halved. Arrival scheduling, construction ETA, Guide charts and Lab metadata/legacy preset semantics are updated. Regression coverage was extended; the push workflow reported failure, and full population/browser/device verification and the wider C time-domain audit remain outstanding. Documentation reconciliation only; no gameplay changes.

TIME-01A — v0.5.293: `simulation/time-climate/calendar.js` owns `MINUTES_PER_SIMULATION_SECOND=1`, `toParkMinutes(seconds)` and `toSimulationSeconds(minutes)`. App clock and research share the frame's converted park-minute delta; staff payroll and finite job progress use the same conversion. Guide and Guest Insights convert durations through Calendar. Existing absolute park minutes, construction deadlines, saved work and daily wage amounts remain unchanged. Movement, needs integration, visitor decision cadence, authored ride/service seconds and playback speeds remain unchanged. The initial A-only balance retained shorter outings; this temporary state was superseded by TIME-01B.


**COASTER-01A.4 / 01B foundation:** Verified base heights are required for all physical assets. `model.fixedClearance` resolves rotated fixed volumes. `simulation/tracks/profiles.js` validates track metadata, and `clearance.js` caches per-section coverage and height intervals. The active Splash placement and save rules stay compatible. A playable 3D station and live strict placement integration are pending.

Roadmap planning only: OPS-04A–H now covers condition/reliability with rare high-condition failures, preventative servicing, universal mechanical repairs, five-star mechanic speed/quality, optional Maintenance Depot, maintenance policies, genuine histories/dashboard and integrated balancing. Mechanic-led construction is explicitly excluded; future weather uses neutral-by-default shared modifiers. No runtime, save or balance changes.

COASTER-01A.3 corrections: inset Merry-go-round base/finial and Skyloop station/site geometry. Original 4 × 4 and 12 × 12 footprints, track and motion unchanged. Refine developer-only continuous track envelope with interval bounds; declare Skyloop height 15.3 wu for conservative passenger clearance. Focused source geometry tests show no XYZ exceedance; full CI/live checks pending. A.4 height enforcement is described above.

**Visitor Life 13A/B — Guest Insights:** `simulation/visitors/guest-insights.js` aggregates observed guests inside during the existing requested HUD stats pass; `ui/hud/guest-insights-panel.js` and `guest-insights.css` own compact Happiness/Demographics/Activities/Departures views. Current age groups come from runtime profiles; age activity filter, access counts, mood and activity shares use inside denominators. Session completed-visit durations use two running counters, not histories or new save fields. Park-wide feedback uses observed stamina (≤30%) and existing missed-service demand (≥5), with demand/rating shortcuts. No new tick work, RNG, routing, provider queries per guest or visitor decision changes. Focused helper regression; full CI and device verification pending.

Visitor Life roadmap: Phase 12 remaining work deferred; Phase 13 expands the existing right-side Guest Happiness smile-button panel into tabbed Guest Insights, keeping the original happiness view, separate Facility Demand, stable IDs and HUD cadence. No new toolbar icon or gameplay changes.

Staff garden lounge (v0.5.289): redesigned current 5 × 3 lounge as a timber garden retreat with two cushioned terrace sofas, low tables, planter greenery, glass frontage, slatted pergola and emissive wall details. No new dynamic lights or simulation work. Ten staff rest slots, access, construction stages, height metadata and legacy model preserved. Focused source geometry/rotation/assembly checks passed (1560 triangles vs 1740 at normal detail; actual maximum Y 3.385 within 3.9). Full CI and browser/device visual checks pending.

Visitor Life roadmap reconciliation (Phases 12–14): retain implemented queue patience, five-entry memories, urgency, thoughts, live happiness/demand panels, gate rating, Visitor Lab forecasts and stress/profiler tools. Remaining work is live queue estimates and optional bounded preference effects, live demographic/activity insights and integrated competing-guest lifecycle validation. Value/reviews/reputation remain RATING-02–08; economic balancing RATING-09; scale benchmarks PERF-07. Stable phase IDs preserved. Planning only; no gameplay changes.

CORE-17C — v0.5.288: Added `tests/test-gpt-theme-park-legacy-relocation.cjs` with the real ParkModel transaction across the four historical assets and all four rotations. It checks nonmutating previews, blocked footprint/access/outside moves, free relocation, legacy/current save round trips, preserved prices/condition/closure flags, attached queue removal, attendant assignment remapping and compatible/paid/incompatible upgrade handling. CORE-17A/B registry, original save-migration and upgrade-state regressions passed in the previous CI run. New full-model fixture is added; its CI result and browser/device verification remain outstanding. Existing unrelated CI failures remain separate. No production engine or layout data change.

Asset hover (v0.5.287): retain the existing cyan mesh tint during an ordinary left-button press and transfer to the selected mesh on release. Cancel the tooltip dwell separately; clear hover for camera drags, other buttons, touch, placement and cancellation. Existing static vertex-range tint, selection outline, geometry and simulation are unchanged. Focused pointer lifecycle regression; browser/device verification pending.

CORE-17A/B — v0.5.286: `assets/registry.js` checks model key syntax; `assets/models/registry.js` resolves actual registered builders and rejects missing or duplicate models when the families are available. `assets/layouts.js` remains the single source of historical layout ownership; `persistence/migrations.js` validates and compiles the reverse relocation map once (including ambiguity, invalid versions and chained targets). `model.js` delegates explicit moves to `relocationId`; existing footprint, progression, pricing, configuration and paid-upgrade safeguards are unchanged. No new scripts, runtime tick work, save schema or asset changes. Focused isolated registry and migration checks; CORE-17C full integration regression and browser/device verification remain outstanding.

Asset hover (v0.5.285): immediate pointer-movement cyan mesh tint replaces the hover footprint outline. Static chunks retain per-object vertex ranges at upload and split only the hovered batch into at most three draw ranges; no hover-driven geometry upload, chunk rebuild or shadow rebuild. Moving parts and temporary scenery reuse the selected tint; click selection and delayed 500 ms name tooltip remain unchanged. No gameplay or saves changed. Browser/device verification outstanding.

**Roadmap planning only — Wild Ideas:** added eight optional end-game concepts to Major Plan 10 in the Arcade Ideas menu and roadmap. No gameplay, priority or save changes.

**SHOW-02 amphitheatre:** Seven widening concentric rows (8/10/10/12/12/14/14). Rotated chair meshes and visitors share the same seat positions and inward headings. Narrower semicircular timber stage, adjusted canopy/curtains/lights and side steps, curved paving inlays. Retains 78 chairs plus two wheelchair spaces, 12×10 footprint, 5.8-unit height, access ports and show mechanics. No per-frame layout computation. Geometry/seat clearance checks passed in isolated JS; browser/device testing pending.

**COASTER-01A.3 — operating-box audit tool:** `tools/audit-ride-boxes.cjs` captures production CPU ride meshes/motion callbacks, checks static XYZ and continuous conservative envelopes, flags sampled escapes separately from conservative passenger/track bounds and keeps Splash route clearance separate from its station. Read-only, no browser import or simulation work. Both audit regression tests passed in CI; seven fixed ride envelopes contained, Carousel/Skyloop mesh escapes and Splash station-only result documented. Targeted corrections, train-envelope review and full repository CI remain outstanding.

**SHOW-02 visual polish:** Shallow curved timber apron, warm plank deck, brass fascia band, decorative footlights, richer curtains, paired side stairs and upholstered chairs. Retains 12×10 footprint, 5.8-unit height, 80 audience anchors, access, construction, duration and animation cache. Static geometry only; no added lighting passes or simulation logic. Registered geometry also feeds catalogue and viewer previews. Expanded geometry checks; live visual/performance checks pending.

**CODEX-06A/B:** Known physical asset thumbnails in the Park Guide open a single full-screen rest-pose viewer. `rendering/preview.js` shares the existing geometry capture; `rendering/asset-orbit-renderer.js` uploads one model only and draws on input/resize; `ui/codex/asset-viewer.js` owns mouse/touch orbit, pinch/wheel zoom, keyboard/buttons, modal focus and resource disposal. No context or extra mesh while browsing, no continuous viewer RAF, no simulation/save changes. Preserves research concealment and static fallback. CODEX-04 remains browsing/filtering; optional animation CODEX-06C remains planned. Focused tests added; full browser/CI verification pending.

**SHOW-01–03 review:** Previous focused CI tests passed. The stage now opts into ordinary structural condition/maintenance so shared close/reopen and save flags work. Stationary wheelchair spaces are reserved for wheelchair users; ordinary guests wait for the next cycle if chairs are full. The shared dance/bow bank lazily uploads only requested visible poses, removing the initial 44-mesh burst; repeated poses are reused. No changes to existing moving rides, 30/60-second timings or staffing. Added real-model closure/save and reserved-seat tests; current CI/device validation pending.

**Roadmap planning only — COASTER:** revised Idea 25 to verify permanent footprint × height operating boxes for fixed rides and stations, and reserve every touched tile of individual custom-track sections (never the circuit's whole rectangle). New profiles start with conservative full-tile blocking; later clearance checks use cached per-section vertical intervals. Preserve Splash bridge/save behavior and avoid runtime collision scans. No gameplay or asset changes.

**SHOW-02/03:** Open-air Stage (`open_air_stage`) is a 12×10, $6,500 public Attractions > Shows asset, 80 audience positions (78 chairs and two accessible spaces), $4 ticket, 30-second inactivity dispatch and 60-second performance. `assets/models/rides/stage.js` uses shared model/character geometry and one cached 32-frame dance + 12-frame bow bank across stages (plus idle pose); no staff or guest entities. Actors appear automatically when the attraction is ready and dance only while running; respects decorative motion, visibility and simulation clock. The shared inspector labels audience, shows and automatic performers. No new settings or save schema. SHOW-04/05/06 remain planned. Source geometry/lifecycle regression added; full CI and visual/device verification pending.

**SHOW-01 — implemented foundation:** stationary ride profile (`ride.motion:'stationary'`) uses validated frozen local seats, placement-keyed cached world poses and indexed ordinary/accessibility seat allocation in the shared ride motion and lifecycle. Full or inactivity timeout dispatch, completion, closure and refunds reuse existing ride behavior. No public show, actor, UI or save changes; SHOW-02 supplies the first asset. Focused regression added; full CI/device verification pending.

**Roadmap planning only — Idea 27 (SHOW-01–06):** Major Plan 5 adds the reusable stationary seated show profile, 80-seat open-air stage, cosmetic performers, CORE-16 timing controls, audience movement and later entertainer integration. No runtime or save changes.

**COASTER-01A.2:** `tools/audit-asset-heights.cjs` provides a read-only Node authoring audit using the existing CPU mesh initialization, all detail profiles, cardinal rotations, queue topology and paved scenery variants. See [height inventory](docs/coaster-height-inventory.md). No browser load, precache entry, definition writes or simulation work. Full source-mesh regression and moving envelopes pending.

**OPS-03H.2:** Manual attendant selection uses the cached placement overlay batch to draw an open, bright green three-dimensional box around each eligible ride, sized by rotated footprint and declared height. Unknown heights retain the original footprint outline. No staff eligibility, dispatch, save or simulation changes. Focused geometry checks passed; browser/device validation pending.

**COASTER-01A — inventory complete (documentation only):** [Physical asset height inventory](docs/coaster-height-inventory.md) records every public and legacy asset, missing values, measurement method and handover. COASTER-01 remains incomplete; no height or runtime behavior changed.

**UI-ART-01:** Bottom build toolbar uses dedicated coloured `build-*` SVG symbols in the existing inline sprite. Button sizes, responsive CSS and actions remain unchanged. Public ride catalogue entries all declare unique artwork, including Abyss Drop, Kraken and Mini Swing Roundabout; food kiosk fallback art matches SHOP-VIS-01. Existing research secrecy and cached model previews remain intact. Browser/device verification pending.

GATE-01/02 — v0.5.276: `simulation/transport/gate.js` owns the map-derived permanent entrance selection envelope and saved whole-dollar admission quote (0–1000, default free). `ui/inspectors/gate-inspector.js` integrates with existing bottom inspector selection, camera hit testing and outline, with Overview/Tickets/Rating/Reviews/Finances and rating HUD shortcut. Fees are quoted at guest creation, charged once at entry through existing payment callback and categorized in ParkStatistics; unaffordable guests return outside without admission or completed-visit feedback. Existing ticket-free saves, physical gate, land, transport and attraction prices remain. Reviews, full finances, reputation and GATE-03 are not implemented. Focused isolated checks; full CI and browser/device validation pending.

**RIDE-VIS-02 / POV-MOTION-01:** `rendering/construction.js` owns a bounded independent celebration map, with one cached mesh per site and twelve varied central arcs lasting up to 6.1 park minutes versus 3.2 for walls. Placement motion, closure, removal and menu cleanup are honored. `rendering/pov/perspective-camera.js` derives subtle eye-height bob from actual walking distance; `povHeadBob` is device-local in Motion & visitors, enabled by default except reduced motion. No simulation or save changes. Browser/device verification pending.

**SHOP-VIS-01:** `assets/models/shops.js` builds Burger Stand as a layered sesame burger and Lemonade Stand as a tapered yellow cup with a striped bent straw, recessed service openings and illuminated counters. Both retain the existing 2×2 footprints, assembly stages, access, prices and service. Shared warm ground-light metadata supplies both pools; no new renderer or simulation hooks. Browser/device verification pending.

Roadmap planning only: Idea 18 now includes GATE-01–03, making the existing entrance the selectable park management building with Overview, Tickets, Rating, Reviews and Finances tabs. RATING-04–09 add evidence-based departing-visitor reviews, qualification-based service outcomes, per-building operating budgets, value and integrated balancing. OPS-08 and LITTER-04 are aligned with shared transactions and evidence. Existing rating HUD and gameplay are unchanged.

RATING-01 — v0.5.273: `simulation/progression/park-rating.js` owns a validated weighted component registry, cached 0–100 quality score and ten named star tiers. Visitor satisfaction combines the most recent 32 completed visit moods (saved) with current guests who have spent at least 60 simulation seconds inside; require at least five completed visits and ten total observations before rating. Until then display New Park with empty stars; missing components are excluded, not assumed perfect. Recalculate every 20 park minutes using the existing HUD stats traversal, not a per-tick visitor scan. Cash/Guests/Rating remain in the same HUD stats group, with compact portrait styling. Cleanliness can register independently after LITTER-00/05; no cleanliness penalty or reputation/arrival-rate change yet. RATING-02 remains planned. Focused tests and actual device/CI verification outstanding as applicable.

RATING-00/00B — v0.5.270: ordinary transport arrivals have no total population limit; app.js no longer resets 36/20. The existing finite-cap mode remains only for explicit test/legacy callers; debug injection keeps its own ceiling. `simulation/transport/arrival-demand.js` owns one park-wide simulation-time scheduler (10s checks, 20% car / 3% coach, approximately 6.36 requested passengers per simulation minute before transport constraints), one pending starter coach, bounded request drops and requested/dispatched/unloaded/admitted counters. Starter intent is persisted only for explicitly new parks until the introductory coach unloads; old saves do not get a bonus coach. Visitors remain transient on reload, including those already unloaded. Existing vehicle limits (8 desktop / 5 portrait at park launch), serialized moving cars and one active coach are interim transport bottlenecks, not population caps. VISIT-01 unchanged. Focused isolated scheduler/transport verification and new integration regressions; full CI and actual device balancing outstanding.

VISIT-01 balance follow-up: happiness can extend personal visits by up to two park hours (60 simulation seconds), instead of 90 minutes. The 12-hour global limit, personal baselines, early departure rules and needs scheduling remain unchanged.

**Ride celebrations:** `rendering/construction.js` adds one cosmetic confetti reveal for a newly constructed ride when its perimeter walls first descend (including delayed readiness). Uses existing rotated panels, placement-motion setting and cached burst meshes; at most three simultaneous sites, eight small burst meshes per site. No save or simulation changes, no repeat on ordinary reopening. Browser/device verification pending.

Roadmap planning only: RATING-00/00B precede rating implementation, removing fixed normal visitor caps and introducing one starter coach plus modest probabilistic demand. RATING-01–03 cover evidence-based rating, gradual reputation-driven arrivals, transport throughput and measured balancing without a replacement population cap. Idea 22 is aligned; VISIT-01 stays and debug safeguards remain. No runtime or save changes yet.

VISIT-01: personal outing baselines are 180 simulation seconds for children and older adults (6 park hours), 240 for teens and adults (8 park hours), with ±60 simulation seconds (2 park hours) of individual variation. Current-mood extension is 0–60 simulation seconds above 40% happiness; global limit is 360 simulation seconds (12 park hours). Existing early-departure rules, needs profiles, RNG draw count, scheduling and safe provider exits remain. The Lab allows baseline values through 255 simulation seconds; short legacy presets retain a positive duration by narrowing variation at generation. Guide displays park-hour ranges and the existing simulation-second graph. No save schema or new per-tick work. Full CI and live gameplay verification pending.

Roadmap planning only: CORE-16A–C adds shared asset configuration, generated inspector controls and safe per-building setting transactions. Major Plan 5 Idea 26 (FLEET-01–05) pilots independent Splash boats, passenger limits, spacing, crossing reservations and safe operation; COASTER-05 references the reusable foundation. Existing gameplay, settings and saves remain unchanged.

DROP-01: Abyss Drop is an immediately available 8×8 thrill ride ($12,500, $12 admission, ages 12–64) with 32 outward-facing seats and a 30-unit tower. The reusable `vertical-drop` provider in `simulation/rides/motion.js` drives a 30-second shared carriage/passenger pose; `assets/models/rides/drop-tower.js` owns static geometry, cached carriage, preview and custom assembly. Both ports face front. Cyan lights use LIGHT-01. The recessed chamber is a raised-platform visual illusion, not terrain excavation. Reuses ordinary ride lifecycle and shared maintenance profile; no new save fields or track. Focused source tests only; browser/full CI outstanding.

CORE-14: `simulation/maintenance/condition.js` resolves validated catalogue profiles and owns wear, condition-driven shutdown and paid repair. ParkModel remains the public entry point. Ride repair jobs retain their existing access and progress rules.

Roadmap planning only: COASTER-01 now audits and verifies every physical asset height and updates the building creation standard. COASTER-01B owns shared footprint/height clearance volumes and station profiles. Pillar editing and reverse placement validation are clarified; no gameplay, asset geometry or height changes yet.

LIGHT-02: Skyloop declares 20 cyan (#8beaff) fence-post lights with radius 2.4 world units, strength .24 and height 1.22. The existing cap meshes read the same authored positions and tint via emissive material, without additional static geometry. The shared LIGHT-01 ground-light renderer handles rotation, batching, construction eligibility and removal. Access gaps, construction delays, ride footprint, operation and saves unchanged. Browser appearance verification outstanding.

FOUND-04D.1B: The same Original/20/10/5 Hz Debug selector now batches every existing visitor needs profile, including walking to destinations, queueing, riding, dining, resting and carnival play. Preserve null profiles (no new needs where the original engine did not integrate any), full-rate staff, movement, provider timers, critical needs and shared service effects. Retain the previous profile on accrued time and flush on profile changes, decision/event boundaries, removal and mode changes. Original remains default. Nonlinear mood and stamina-dependent pace may differ slightly in experimental modes; device performance and gameplay validation pending.

Idea 25 (COASTER-01–06) plans player-built 3D roller coasters in Major Plan 5. Reuse Track Core pillar curves, Splash's placement tools and shared ride motion/lifecycle; keep existing ride profiles and saves intact. Finish/reconcile CORE-12 and CORE-13C/D before operation, coordinate PERF-07A.4, cache by committed route revision, use bounded spatial/vertical clearance queries, batch geometry, and avoid global rebuilds during preview or unchanged operation. First scope is one train without inversions; measure before claiming performance.

FOUND-04D.1: Debug → Profiler → Visitor needs frequency offers Original (default), 20 Hz, 10 Hz and 5 Hz. Only ordinary wandering visitor needs are batched, with stable-ID initial phase offsets and accrued simulation time; time spent in facility profiles, staff, movement, activity decisions and existing thought/departure timers are not throttled. Pending walking time is flushed before destination decisions, thoughts, departure checks when due, critical needs, activity changes, shared service effects and mode changes. Scenery exposure is time-weighted. Linear need rates are conserved over uninterrupted activity after flushing; nonlinear mood and stamina-dependent movement can differ slightly, so this remains experimental. Profiler reports actual `visitorNeedsCalls` (main-loop integration including in-step flushes), `visitorNeedsFlushes` and `visitorNeedsDeferred` (deferral opportunities, including possible later same-step flushes). Synthetic 64-visitor 2s test at 60 steps/sec: original 7,680 needs calls; 20 Hz 2,602; 10 Hz 1,333; 5 Hz 698. No actual FPS or full device gameplay claim. D.2 decision scheduling is deferred pending D.1 evaluation. Restore default switches restores Original without losing accrued time on the next simulation step; no park save or preference changes.

FOUND-04C.1: coarse visitor profiling remains active during captures, but rotating detailed visitor samples are opt-in through Debug → Profiler (off/reset off). `visitorSampledMs` is null when no visitor samples were taken; step/update counts and coarse timing remain. Transport checks short-circuit on a single membership query and share a tick-local set only on repeated queries; unload invalidates it. No simulation frequency, decisions or RNG changes. Graphics settings now own the device-local `gpuAtlasBudgetMiB` preference, default 256 MiB (all devices). Missing/invalid values normalize to 256; valid values 64/96/128/192/256/512/1024 persist independently of graphics presets, and Reset Settings restores 256. Debug reset no longer changes budget; page capacity remains a debug choice. This is a maximum allocation, not memory reservation; actual device limits and CPU fallback still apply. Retest phones with large populations; lower budget if memory constrained. Real-device performance verification pending.

The performance banner displays the loaded release version after FPS and triangles. `ui/hud/display.js` reads the title-screen version once at initialization; no independent version string is maintained.

Roadmap planning only: LITTER-00 now precedes takeaway consumption and establishes the shared cleanliness service, live score and right-side broom icon/panel. LITTER-05 integrates real waste sources and LITTER-06 extends the existing panel. No gameplay or toolbar implementation yet.

Roadmap planning only: LITTER-02 now requires all connected cardinal bin sides to be usable regardless of cosmetic facing, bounded age-based radius pings at consumption/rejection events, nearest reachable untried access, patience-weighted give-up/retry and a three-visit maximum. Urgent needs override bin detours without resetting the deadline; actual public toilet admission before expiry removes carried waste as implicit disposal, otherwise drop safely along the urgent route. LITTER-04A–C use a reusable welfare-deferral job-phase policy for committed cleaning and bin delivery even at zero stamina, with welfare checked before the next job and exceptional safety/payroll/access recovery preserved. No gameplay changes.

Roadmap planning only: LITTER-02/03 will share a registered typed ground-mess store, placement, visual and cleanliness contract (litter first; future vomit or other types use the same system). One mess total per tile, at most nine placement checks, no stacking. LITTER-04A uses one generic janitor cleaning job with type-specific duration/presentation and deletes cleaned ground mess without carrying it to a bin or Recycling Centre; bin waste alone requires delivery. LITTER-05/06 use registered type counts and shared cleanliness contributions. No vomiting behaviour, new runtime code or save changes yet; LITTER-00 remains implemented.

Roadmap planning only: OPS-05 LITTER-02 now specifies 100-unit bins, visitor discovery of fullness at arrival, a bounded retry/30-park-minute disposal budget and binary litter fallback. LITTER-04B now includes a placeable staff-only Recycling Centre and actual janitor pickup, walking delivery, unloading and recoverable in-transit loads, reusing the existing dispatcher. Full bins remain filled if there is no reachable receiver. Toilet priority, local patrol discovery, LITTER-04A ground cleaning and existing stable phase IDs remain unchanged. No gameplay or save changes yet.

Roadmap planning only: Major Plan 3 OPS-05 now exclusively owns former Major Plan 5 Idea 01, including LITTER-00–06 for the cleanliness panel, walking takeaway consumption, functional capacity-limited bins, binary one-pile-per-tile litter with a maximum nine-tile drop attempt, janitor ground collection/bin emptying/toilet cleaning (LITTER-04A–C) using staggered local scans, toilet-first priorities and patrol resumption, visitor reactions and scale testing. Existing LITTER IDs remain; Idea 01 is retired from active Ideas and other idea numbers remain unchanged. Idea 24 owns park rating/reputation/demand. No runtime or save changes.

FOUND-04A–C: preserve simulation timing, RNG, provider order and behavior while removing redundant zero cooldown writes, transient need sorting, stable population filtering allocations, repeated transport membership scans and unnecessary needs arithmetic. A tick-local transport membership set is lazy and invalidated after unload; no persistent scheduler/cache. Needs retain live personality values and arithmetic order, skip zero wait/boredom relief work and reuse immutable base rates. Profiler adds `visitorBreakdownMs` (arrivals/transport, visitor loop and cleanup), `visitorSampledMs` (raw mean time spent timing a rotating 1-in-32 visitor sample, not whole-population times), `visitorSteps`, `visitorUpdates`, `visitorSampledPeople`, and `visitorCpuMsPerStep` excluding activity ticks. Nested values are not additive to main frame totals. Seeded isolated actual loop with mocked providers/transport and actual needs arithmetic matches pre-change fingerprints, including profiling on/off, closure, departure, ties, mutable appetite and service relief. Full facility integration CI, real-device measurement and D/E remain outstanding; no staggering or changed decisions.

Visitor contact shadows are disabled by default on all devices at owner request. The scene supplies no people to the shadow pass unless the desktop debug comparison is explicitly enabled. No per-person shadow geometry generation, upload or draw occurs in the default path. Existing building/scenery contact and sunlight shadows, character lighting and ground lights are unchanged. FOUND-03 instancing is deferred while this feature is disabled. No new settings, save fields or rendering systems. Focused mock regression confirms default-off, optional comparison and buffer release; real-device FPS remains unmeasured.

CHAR-GEO-01: character-only visual tessellation pass. Shared sphere primitive optionally omits its redundant pole triangles; default world geometry is byte-identical. Character profiles opt in at all LODs, cap high sphere tessellation at 10×5 and head rings at four, medium rods at three sides, and retain low profile's minimum shape resolution. No additional cache, shader, gameplay, save or LOD threshold changes. Actual 80 standing outfit/hair combinations per mobility type: regular walking H/M/L means 310.55→250.60, 232.15→189.80, 167.50→142.70 triangles (19.3%, 18.2%, 14.8%); wheelchair H/M/L 702.15→530.20, 367.75→277.40, 223.10→166.30. Across the full unweighted standing/seated visitor fixture matrix, reductions 21.5%, 20.3%, 17.9% respectively; not a population-weighted prediction. All 969 appearance/mobility fixtures preserve finite mesh data, LOD order and cache lifetime. Actual device FPS and close-up visual review pending.

VISITOR-LAB-UI: widen the desktop lab to 1280px and keep slider values, tabs, selects and tables within their responsive grid columns; other debug tabs and mobile visibility remain unchanged.

FOUND-02 foundation: `rendering/crowd.js` compares stable person identity during its existing visibility traversal and prunes CPU/GPU template caches only when population membership changes, including same-ID replacement. POV hides the subject without removing its cache membership. Avoid unchanged LOD history writes, unprofiled tier counters and all-GPU fallback scans. `gpu-crowd.js` resolves cached packed entries once and stores frame instance pairs in existing page arrays rather than allocating per-person objects. Preserve exact templates, page order, CPU packing modes, fallback, LOD and atlas limits. Profiler report adds `crowdBreakdownMs` (nested, not additional frame time), `crowdPopulationChanges` and `gpuPrunePasses`; warmed stable frames should report zero prune passes. No new cache or scheduling layer. Controlled actual 5,000-person before/after measurement and real browser/device verification pending.

Park Guide shortcut: title-screen and in-park buttons reference the same open-book SVG symbol.

LIGHT-01 hotfix: rename reserved GLSL ES identifier `packed` to `tintCode` in the shared vertex shader. Basic/enhanced world and derived crowd source use the corrected identifier. RGB decoding math, lighting, gameplay and saves unchanged. Updated shader-source/mock-compile fingerprints and reserved-token regression; real browser compile verification outstanding because local WebGL initialization is unavailable.

LIGHT-01: validated asset `lights` arrays (legacy `groundLight` remains supported) declare model-centred x/z offsets, optional source height, explicit radius or height × spread, strength and optional RGB hex colour. Ground lights follow cardinal rotation and saved scenery yaw, and height-derived radii follow scenery height variation. The existing ground-light chunk cache batches mixed colours with two triangles per source and an optional existing float auxiliary buffer; no per-light uniforms, extra pass, or simulation work. Default amber and both existing lamp radii/strengths are retained; Lemonade has one warm counter-front pool. These remain flat ground decals, not true 3D lights or shadow casters. See the building creation standard. Browser and full CI verification outstanding.

FOUND-01 foundation: existing `rendering/gpu-crowd.js` allocator grows pages progressively per compatible group, starting small and doubling the largest existing capacity when another page is needed, capped by configured page capacity, actual GL dimensions and atlas byte budget. Original diagnostic mode and non-debug/mobile allocation remain unchanged. Retain bounded sparse-page compaction for departures (fixture confirms useful); skip full source pages, no merging or additional cache. Profiler reports actual capacity histogram. Controlled mock-GL gradual arrival of 200 compatible characters: 25 → 5 pages/batches, 200 → 248 reserved slots, 19,200 → 23,808 atlas bytes; all 200 GPU accepted. This is a synthetic allocation comparison, not a real FPS result. Warm a fixed-camera 5,000-visitor park at 256 MiB before recording; device/CI verification pending.

Roadmap refresh only: Major Plan 9 is now [Foundational Performance & Engine Simplification](ROADMAP.md#major-plan-9--foundational-performance--engine-simplification), with FOUND-01–05 and a fresh Arcade Ideas path. Former PERF scope and benchmark history are retained, including deferred work; no optimization code or gameplay changes.

GUIDE-UI-01: the top-right park toolbar question-mark button opens the existing Park Guide dialog directly; the duplicate paused-menu shortcut is removed. Title-screen access, modal pause behavior and saved settings are unchanged.

CORE-13A/B — implemented foundation: `simulation/facilities/operational-state.js` owns shared shutdown flags and status precedence. `ParkModel.operationalState(build, inputs)` resolves construction, down reasons, cached connectivity, readiness, closing, boolean specialist checks and admission blockers. Unknown connectivity, ongoing work and exit permissions remain null; closure never implies unsafe exit. Facility providers may opt into `operational(record, descriptor)`; the registry adds a fresh `operational` observation for the four existing provider families without changing legacy `available`, busy, eligible, state, admit, cancel or protection behavior. CORE-12 is not yet delivered at this baseline: consume its cached access facts later, never add another path search. CORE-13C remains migration of live consumers and specialist admission/evacuation checks, including staff welfare/research/repair/retrofit; CORE-13D remains inspector consolidation and full decision/closure/refund/device parity. Do not replace provider-owned admissions or exits with one boolean, change saved fields, or mark CORE-13 complete on A/B alone.

PERF GPU batching: one instance buffer upload with per-page byte offsets; desktop Profiler optimized batching on, adaptive 128-template maximum (32/64/128/256 selector), bounded by GL texture size and atlas budget. Prefer visible, fuller pages and allocate for missing templates. Every 30 preparations up to eight exact templates may migrate to fuller existing pages; failed copies retain old entries. Original switch restores 32-slot allocation and per-batch uploads. Changing packing/page capacity clears cache. Non-debug/mobile retain 32-slot allocation and 96 MiB ceiling with one instance upload. Reports include uploads/frame, geometry groups, occupancy, pages, batch size and migration counts. No geometry, shader, save or simulation changes. Warm caches before A/B; device performance unverified.

LIGHT-VIS-01: extend the Tall park lamp pole to give 50% more actual mesh height (3.32 → 4.98 world units), and Garden lantern to give 25% more height (2.21 → 2.7625). Keep lamp heads, bases, horizontal extents, emissive materials and triangle counts unchanged. Correct declared heights to match the mesh, and scale existing groundLight radii from 3.7 to 5.55 and 2.35 to 2.9375 respectively; strength and warm colour unchanged. Shared ground-light batching, IDs, footprints, prices and saves are unchanged. Browser appearance verification outstanding.

PERF atlas experiment: desktop Debug → Profiler → GPU atlas budget offers 64/96/128/192/256/512/1024 MiB, default 96 MiB including phones and non-debug rendering. The value is a ceiling, not a reservation; increasing retains pages, decreasing below current usage clears the atlas and lazily rebuilds within the cap. No park save or persistent settings change. Restore defaults and park reset restore 96 MiB; captures include requested diagnostic budget and measured atlas budget. Unsupported poses, singleton batches and GL failures may still fall back. Warm the atlas before recording. Added mock GL regression coverage; full Node suite and device performance are not yet verified.

ICON-01–03: `simulation/visitors/thought-definitions.js` declares stable thought metadata, artwork IDs, tone and overhead eligibility; `ui/visitors/visitor-icons.js` owns reusable vector shapes and rendering, including history-only outcomes. `visitor-icons.css` styles shared glyphs in the world, guide and inspector. Routine activity thoughts remain text-only. Service memories retain their served-thought ID so meals, drinks, burgers and shopping have distinct icons. Existing pooled bubbles, cap, projection throttling and 3-second On change duration remain. New/reset preferences default to On change; explicit saved modes persist. No new experience events, need thresholds, happiness or departure changes.

## Current source inventory (ORG-05)

Public launch and PWA identity stay at `games/gpt-theme-park/index.html`, `park.webmanifest` (id and scope `./`), `park-install.js`, `park-sw.js` and the two root icons. Classic scripts are loaded in dependency order by index.html and mirrored at identical query versions in the offline inventory. `app.js` is the browser composition root, not a second engine; `model.js` is the ParkModel browser/CommonJS facade for world state and transactions. The following are the existing ownership boundaries, not new layers:

| Directory | Responsibility and entry points |
| --- | --- |
| assets/ | definitions.js, registry.js and layouts.js: stable catalogue, validated capabilities and legacy layouts; models/ owns authored meshes and shared primitives; tracks/, staff/ and progression/ own data. |
| maps/ | sunshine-meadows.js and configuration.js: shipped map definition and compiled coordinates. |
| simulation/ | visitors/visitors.js, rides/rides.js, staff/staff.js and facilities/facilities.js: live gameplay; feature folders own placement, construction, land, finance, navigation/movement, progression, climate, transport and tracks. |
| rendering/ | scene.js (ParkScene) orchestrates shared camera, mesh buffers, shader, shadow, construction, path and crowd modules; no game state ownership. |
| ui/ | input, settings, HUD, guide, codex, inspectors, placement, POV and progression: DOM presentation and input adapters. |
| persistence/ | migrations.js, map-slots.js, settings.js and map-dialogs.js: save compatibility, slots, preferences and dialogs. |
| runtime/ | frame-loop.js: RAF/idle wake and title scheduling; the park frame callback remains composed in app.js. |
| audio/ | audio.js: effects and cues; soundtrack/ owns music configuration, registry and manager. |
| debug/ | debug.js, performance.js and visitor lab/population tools: opt-in diagnostics. |
| docs/ | authoritative feature contracts and compatibility notes; tests live under repository tests/. |

**ORG-05 partial verification:** audited the current classic-script and offline file inventories against GitHub main, plus 60 relative documentation links at the preceding head. The existing frame-loop fixture passed 17 assertions in an isolated JavaScript execution with test doubles. The new `tests/test-gpt-theme-park-org-05.cjs` guard checks duplicate/orphan scripts, exact offline URL sets, key initialization order, stable PWA/storage identity, combined classic syntax, CSS and documentation paths. The shell portion was exercised against the retrieved repository tree; full filesystem/Node execution of the new guard and `node core/check.cjs` are outstanding (checkout blocked by DNS/network; connector retrieval limit prevents a complete checkout). Pre-ORG versus current seeded gameplay/render comparison is not established, especially with intentional gameplay updates between phases. Existing ORG-01, ORG-03, frame-loop, render, gameplay and offline fixtures remain unchanged. Desktop/mobile screenshots, live GPU/fallback, audio, cold/warm offline launch and comparable performance measurements remain unverified; no benchmark claim. No runtime JS, CSS, asset, save schema or settings changes in this commit; only documentation, test guard, release notes and offline cache generation. Keep ORG-05 partial until remaining verification is recorded.


GUIDE-VIS-01: `ui/guide/park-guide.js` supports data-driven subcategories for any existing guide panel; optional mountId moves an existing content container without changing its external controller. The stable thoughts tab/panel IDs are retained under the Visitors label. `ui/guide/visitor-guide.js` owns seven visitor topics and chart data from ParkVisitorBalance, ParkVisitorUrgency, ParkQueuePatience and ParkVisitorMemories. `guide-charts.js` renders static accessible SVG line/grouped-bar charts and expandable exact values, styled by guide.css. Graphs show source defaults, not session-local Visitor Lab overrides or telemetry. Existing icons, asset codex, milestones and general operations remain accessible. No simulation or save changes.

ORG-04 keeps composition in `app.js`. `ui/input/gestures.js` owns pointer and keyboard event wiring, `ui/settings/dialog.js` owns the settings form, `ui/hud/display.js` paints the clock, cash and guest counters, `persistence/map-dialogs.js` owns the save and load dialog lifecycle, and `ui/placement/demolition.js` owns demolition confirmation and safety checks. `runtime/frame-loop.js` owns RAF, wake timers and title rendering. Park simulation and draw order stay together in the park frame callback.

URG-01–03: `simulation/visitors/urgency.js` combines available need urgency with recreation weights. Curves interpolate percentage knots from severity 30–100 (fatigue is 100 − stamina); independent need probabilities combine as 1−product of remaining probabilities, capped at 99%, then split among available needs by urgency odds. Selected need trips may enter earlier through explicit early-service intent; legacy direct admissions retain original thresholds. Existing access, prices, capacity, gender/mobility restrictions, demand reporting and departure rules remain. Runtime and previews share the same pure plan, sampled at the existing recreation decision cadence. Visitor Lab Needs tab edits all four curves and exports/imports them with existing presets; legacy reports default to source curves. No save schema changes.

OPS-02: Staff Canteens serve up to 12 employees for hunger and thirst, and Staff Restrooms serve up to four employees for toilet relief. Connected lounges retain stamina recovery. All three use the `staff-only` audience, free reserved visits and the shared needs engine. `simulation/staff/welfare.js` owns temporary claims and break routing; the staff dispatcher resumes work after safe exit. Staff needs persist through existing save fields. Inspectors report need levels, destinations, access and capacity.

ORG-03 retains the `model.js` facade. Staff data lives in `assets/staff/catalogue.js`, land rules in `simulation/land/ownership.js`, construction timing in `simulation/construction/lifecycle.js`, prices in `simulation/finance/guest-pricing.js`, footprint checks in `simulation/placement/footprint-validation.js`, and graphics and motion preferences in `persistence/settings.js`. World restoration and transactions still enter through ParkModel.

MENU-NEWS-01: the in-park pause dialog has a compact What’s new toggle. It copies the existing title-menu release-note articles on opening, with no second authored list or network requests. Desktop uses an adjacent scrollable panel, narrow screens stack it under the pause actions. Closing the pause dialog resets the panel; Escape closes the panel first. No gameplay, save or title-menu behavior changes. Browser layout verification outstanding.

OPS-01: simulation/staff/payroll.js owns one park-time wage ledger. Role metadata supplies five qualification rates; ParkModel.staffDailyWage is the shared quote. Whole-dollar wage credit is purchased before each funded work interval; fractional unused credit and cumulative paid wages persist. If funds cannot cover the next interval, all staff suspend new work and leave active assignments safely; partial repair/retrofit progress remains and already completed work can finish egress. Resume automatically when funded. No offline accrual, negative cash or backdated bills for old saves. Rates cover all hired staff time until shift support in final OPS-09. OPS-08 should consume this ledger rather than duplicate it.

ORG-02: the scene and path effects now live in `rendering/`, the sound-effects mixer in `audio/`, the desktop debug panel in `debug/`, the Park Guide in `ui/guide/`, and base styles in `ui/styles/`. The HTML and offline cache load the relocated files in their existing order.

Nexus MIG-04 infrastructure: offline cache names are isolated by service-worker registration scope using a namespace outside legacy cleanup prefixes. The current asset list, game code, saves, manifest and install path remain unchanged. Legacy caches are retained; dual-prefix offline verification is tracked on the Nexus roadmap.

CORE-11: `simulation/visitors/route-choice.js` owns the single-root route adapter and its seeded alternate hops. `simulation/movement.js` provides tile centres and horizontal walking for visitors, facilities and staff. Facility and job code retain arrival state, and the public-path waypoint module still owns visitor offsets.

MEM-01–03: `simulation/visitors/memories.js` keeps an immutable five-entry newest-first visitor history, updated only at activity outcomes. `Needs.applyEvent` optionally records the actual clamped immediate happiness delta; `Needs.remember` records outcomes without an additional mood change. Completed rides, shops/toilets, carnival games, completed rests, full/abandoned queues and existing deduplicated facility-demand misses are connected. `ui/visitors/experience-list.js` renders only changed histories in the existing inspector; no additional world bubbles, per-tick memory scans, RNG, save changes or departure/mood changes. MEM-04 lingering influence remains deferred; free walking past scenery is not a discrete memory event.

Major Plan 7 extends CORE-01–10 with eight planned CORE-11–18 consolidation passes, mirrored in Arcade Ideas and ROADMAP.md. Reuse existing navigation, access, operational state, maintenance, recreation, inspector, model and legacy compatibility foundations. Coordinate with ORG; no gameplay, visual, save or performance changes are implemented by this roadmap update.

ORG-01: 11 former root simulation/track modules are now in simulation/visitors, staff, rides, facilities, transport, tracks and assets/tracks. All classic script URLs, CommonJS imports, scene test loaders, offline precache and current documentation use the relocated files. Park* interfaces and script order are retained. No simulation logic, assets, balance, visuals, save formats or settings changed. Static relocation and seeded browser/CommonJS parity regression added; CI and real browser/device results must be checked separately.

Major Plan 1 — Code Organization & Structure: ORG-01–05 are planned in ROADMAP.md and Arcade Ideas under a new stable path. The original plan remains retired. File relocation precedes small model/app extractions, with per-phase behavioral parity and dependency/offline checks. No game code or mechanics changed by adding this plan.

Original expansion retirement: the initial Living Theme Park plan is no longer an active Ideas path. Its implemented foundations are summarized in ROADMAP.md. OPS-08 now owns entrance fees and finances; Plan 5 Ideas 22 and 23 own transport and themed collections; Plan 6 MUSIC-04 owns soundtrack content and ambient audio. Preserve existing registry and payment systems, surviving phase IDs, saves, tests and Plan 2/3/5/6/7/9 numbering. No duplicate implementation prompts.

Major Plan 8 retirement: VIS-01–08 renderer modularisation is implemented; the completed VIS-08 plan is no longer an active Arcade Ideas path. Retain the historical summary and outstanding live browser/device verification in ROADMAP.md. Do not repeat the extraction; continue GFX and PERF in their existing plans and retain all renderer tests.

CONSTRUCT-05: the shared construction renderer creates a cached, low grey-beige foundation from the authoritative rotated footprint for generic and custom assembly and preset-track profiles. Draw it immediately, before wall rise, and throughout finishing. Preserve authored site/station/track stages, reuse the pad slot for legacy assembly-only sites, release on completion/removal, and retain finished terrain and placement validation colours. Custom tracks receive the fixed station footprint only, not a bounding box over their route. No construction timing, occupancy or save changes. Browser appearance verification outstanding.

Roadmap consolidation: Major Plan 3 now owns remaining research, upgrades, staffing and operations; former Major Plan 4 is retired. RES-01–08 and delivered staff foundations are historical baseline, not active tasks. Nine ordered remaining phases share the existing job dispatcher, research and retrofit systems. Keep Major Plans 5+ and all game/save IDs unchanged. The Arcade Ideas mirror keeps surviving phase IDs; the removed Plan 4's local checkbox keys are no longer displayed.

RES-08: Engineering can discover Rapid loading controls. Acquire its $1,400 park blueprint, then install it on individual Skyloop rides for $950 and 75 park minutes of mechanic work. It applies a 1.2× loading-speed factor after installation and mechanic exit. The ride drains through its normal shutdown, and interrupted work survives saving or reassignment. Active work blocks moving and demolition.

MENU-FIX-02: the title frame branch runs before park-specific updates and owns its own redraw cadence. An explicit menuMotion preference controls both phase advance and draw; system reduced motion determines the default, not a second veto. The settings Done button immediately invalidates the title. Restored original MENU-01–04 walker scale, route and speed; gameplay motion settings unchanged. Browser smoke exercises default reduced motion, explicit opt-in, opt-out, dialog close and portrait redraw.

LAND-VIS-03: fix the Ground Detail shader's hardcoded green replacement masking unowned grass. Unowned meadow and exterior arrival grass use material ID 13, preserving authored dark albedo with the same meadow noise frequency and grain. Owned meadow stays material 9 with the historical colour override. Geometry, batching, purchased overlays, fallback rendering and saves remain compatible. Browser visual verification outstanding.

MENU-FIX-01: menu motion uses a separate local `menuMotion` preference (default enabled unless reduced motion). Existing in-park motion preference is preserved. Walkers are 35% larger and cover visible plaza and entrance loops faster; the title clock, draw flag and scheduling share the same menu preference. No live simulation or new per-frame uploads.

MENU-01–04: `assets/models/environment/title-diorama.js` expands the original title scene with a cached coaster track and three-car train, carousel motion, six decorative walking guests (four on portrait mobile), fountain jets, two gently swaying trees and staggered car/coach passes on a small arrival road. `rendering/scene.js` draws the cached models using existing pose/rotation uniforms; `rendering/camera.js` adds small title-only camera drift. `app.js` advances the phase only on the animated menu, pauses for dialogs and hidden tabs, stops for reduced motion, and limits portrait-mobile menu redraws to roughly 30 Hz. No park simulation, save changes, new UI or per-frame geometry uploads.

Ride animation and guest seating share the [ride-motion contract](docs/ride-motion.md). Each ride definition selects a motion ID.

GFX-09B projects warm, soft-edged ground pools from garden lanterns and tall park lamps. Asset `groundLight` descriptors set radius (world units) and strength. `rendering/ground-lights.js` draws cached visible chunks at night, blending over grass and standard paving.

LAND-VIS-02: darken and further desaturate unowned meadow stripes (#50594b / #555e50). Owned grass, meadow material, geometry and parcel refresh behavior remain unchanged. Browser appearance verification outstanding.

LAND-VIS-01: mute the two unowned meadow stripe colours while preserving the original starter/purchased grass overlays, meadow material, terrain geometry and single batch. The existing parcel-key invalidation regenerates terrain after land purchases or loading. No gameplay or save changes. Browser appearance verification outstanding.

GFX-09A uses the existing emissive material and clock-driven night strength for lamp bulbs, lanterns, tall lamps and the lemonade stand sign. It adds one world-shader uniform and uses existing geometry, buffers and draw calls. The basic shader retains the original fixture colours. Ground light pools remain planned.

CORE-02 registers staff jobs by stable provider ID, role eligibility and priority. The dispatcher handles assignment and safe exit. See [the staff job guide](docs/staff-jobs.md) for adding a job or configuring the repair policy.

POV look-around adds a session-only control for mouse, touch and keyboard. Horizontal look is limited to 90° per side relative to the followed heading. Turning the control off recenters the view.

POV-03 follows the selected guest through boarding, the ride and unloading. It uses the shared passenger pose and seat-local eye offset, follows ongoing seat yaw directly, eases heading at transitions and keeps the horizon level.

POV turning now eases along the shortest arc with a capped angular speed, independently of the cosmetic motion setting. Only an active POV turn can keep the frame scheduler awake.

QUEUE-01 balance: actual queue tolerance increases by 50% via the shared toleranceMultiplier; the full-queue admission retry baseline increases from 2 to 3 simulation seconds. Existing age/personality and ride-appeal factors, five-second abandonment checks, happiness penalties, cooldowns and dispatch stay unchanged.

POV-02 completes shared visitor and employee tracking in `ui/pov/walking-view.js`. Eye height follows the rendered standing, seated or wheelchair pose. Hidden interiors hold the last visible view with an activity notice, then tracking resumes outside. Passenger camera motion is planned for POV-03.

RES-07 review: installed-ID validation deduplicates before checking compatibility and rejects sparse/unknown IDs. The inspector omits proposed factors when a missing installed prerequisite or exclusive conflict prevents the upgrade from applying; it does not imply that a conflicting installation would remove existing effects. RES-08 still owns safe paid installation and staff work.

QUEUE-01: `simulation/visitors/queue-patience.js` shares ride appeal with selection and calculates actual-wait tolerance from existing individual patience × (0.5 + appeal) × 1.5. At tolerance and every five simulation seconds afterward, abandonment probability rises from 5% to 95% with excess wait. Abandoning visitors leave the boarding FIFO immediately and follow a separate spaced reverse stream along the existing queue, lose 8 mood points once, display the existing unhappy face and avoid that ride for 30 simulation seconds after exiting. No fare is charged. Ride closure and demolition protection include the outbound stream. Full-queue approach mechanics, prices, saves and dispatch rules remain unchanged (retry baseline now 3 seconds); estimated wait prediction is not implemented.

VISITOR-11: optional sceneryInfluence metadata (radius 1–16 tiles, strength >0–1) drives a bounded tile field in simulation/visitors/scenery-influence.js. The field rebuilds with the existing visitor network on layout changes. Walking visitors reduce only the boredom component of happiness loss by local influence × age-profile appreciation (children 0%, teens 5%, adults 25%, older adults 40% maximum). Influence falls with distance from the rotated footprint and sums to at most 1. No new needs, UI, save fields, pathfinding or accessibility mechanics.

CORE-09: `ui/placement/tool-registry.js` resolves active tools using stable IDs. The shared toolbar and pointer handlers in `app.js` dispatch to existing preview, validation and build transactions. See [the placement tool contract](docs/placement-tools.md).

POV-01 / walking portion of POV-02: select a guest in public view and choose **POV** in their inspector. The perspective math lives in `rendering/pov/perspective-camera.js`. `ui/pov/walking-view.js` owns tracking, the session lifecycle and the `enabled` feature switch. Exit POV or Escape restores management framing. The session ends when the guest leaves public view or the park. POV state is session-only.

KRAKEN-VIS-04: an enlarged lobed mantle skirt and raised, thicker tentacle roots overlap the shared pivot without changing arm endpoints or passenger poses. The static platform uses open annular geometry, shaded recessed walls and a dark floor to suggest an abyss above the existing terrain mesh; no terrain excavation or pathing changes. Dark spear-tipped fences and lantern pillars retain the front/rear gate gaps on both footprint sizes. Static geometry is batched and moving templates remain cached. Browser appearance/FPS verification outstanding.

RES-07D: `simulation/progression/upgrade-state.js` validates building-local `installedUpgrades` and `upgradeWork` records and provides redacted status/preview rows via `ParkModel.upgradeState`. Save normalization and relocation copy these optional fields, retaining paid cost and original duration; invalid or incompatible paid state rejects the load or move rather than losing upgrades. `ui/inspectors/upgrade-section.js` presents compatible designs with anonymous undiscovered rows, separate fees, current/proposed factors, progress and shared discovery links. Research rows derive upgrade classification from the registry. The live catalogue remains empty and install actions are disabled until RES-08 implements the paid mechanic transaction, safe shutdown and completion.

KRAKEN-VIS-03: enlarge the Kraken mantle and facial details by 60% in all three axes, while leaving the mechanical mounting collar, tentacles, platforms, seating and shared radial-wave motion unchanged. Update registered model height for both layouts; no save or gameplay changes. Cached mesh triangle counts are unchanged. Live appearance verification outstanding.

KRAKEN-VIS-02: Kraken now has a 12×12 current layout with a wider sweep, eight faster lifting waves per 24-second cycle, four counter-rotating head turns, a faceted ridged mantle, amber eyes under angled brows, chitin beak, tapered continuous tentacles with paired sucker cups, and dark armored seats. Shared radial-wave pose, boarding, seat offsets, price and blueprint are retained. Legacy layout 1 loads as `kraken_legacy` on its original 10×10 footprint with the new size-aware art and original motion. Moving a legacy Kraken uses validated current layout placement. Both moving mesh sizes are cached independently. Browser appearance and performance verification outstanding.

RES-07C review: integrate upgrade animation into the existing ambient-motion wake path and include the new renderer in the model mesh regression harness. No new live content.

RES-07C: `assets/models/upgrade-visuals.js` owns reusable visual definitions and validates optional `visualAttachments` and `upgradeMaterialGroups`. The effect resolver returns unique installed visual IDs; `rendering/upgrade-visuals.js` appends static art and material changes in the existing placed-model/preview pipeline and shares one moving mesh per effect. Footprint lights need no asset changes; machinery, roof beacon and trim require optional authored metadata. Unsupported visual extras are skipped for mixed gameplay upgrades; visual-only purchases require at least one applicable effect on each eligible asset. Future installation/removal must call the existing app rebuild/invalidate path to advance the scene revision. No live upgrades or saved fields added.

PATH-HINT-01: `ui/placement/cursor-hint.js` is a shared, pointer-only hint controller. Desktop public and queue paths show LMB Set start/Place and RMB Cancel beside the mouse; the label clamps inside the viewport and hides during gestures, modal dialogs, cancellation and touch input. No placement, simulation or save changes.

PATH-CONTINUE-01: Public paving shares the queue placement anchor lifecycle. Select a start once, then click/tap successive endpoints to lay lines or rectangles. Successful placements retain the chosen public path endpoint (or nearest newly paved tile when blocked); failed placements retain the prior anchor. Done, stationary RMB, Escape or tool change exits. Existing prices, 64×64 limit, animations and camera gestures are unchanged.

RES-07B: `simulation/progression/upgrade-effects.js` validates registered stat/capability keys and compatible consumers at catalogue creation. `ParkModel.upgradeEffects` resolves completed `installedUpgrades` only, multiplies factors in stable ID order with bounded totals, unions capabilities, suppresses conflicting choices and missing dependency chains, and caches per building. Maintenance wear and breakdown probability, ordinary ride dispatch and wheel dwell, and counter/indoor service times consume the effects. The optional early dispatch capability is restricted to queued non-wheel rides. No live discoveries, saved fields or installation transactions are added; RES-07C/D and RES-08 remain required.

RES-07A: the empty live catalogue in `assets/progression/upgrades.js` and validated read-only registry in `simulation/progression/upgrade-registry.js` expose `ParkModel.upgrades`. Multiple compatible upgrades, stable IDs, purchased blueprint references, shared progression requirements, explicit installed prerequisites, additive family levels and exclusive groups are supported. Stat/capability/visual descriptors are metadata only until RES-07B/C implement validated effect handlers; no live research or save changes. RES-07D owns per-building installation state/UI and RES-08 owns the first live retrofit.

SCENERY-RANDOM-01: the placement toolbar offers a session-local Randomize toggle for square-footprint Scenery-tagged objects. Each cell receives a stable cosmetic yaw offset in [0,360) degrees and a height multiplier in [0.9,1.1]. Single placement and drag rows use the same seeded per-cell variation. Normal grid rotation, costs and footprints remain unchanged; rectangular scenery is excluded. The shared placed-model renderer applies the transform once when building meshes, corrects normals, and composes with growth/drop effects. Functional bench seat poses and entry preference follow the variant. Optional `sceneryVariant` fields survive saves and moves; missing/invalid variants use normal geometry. Browser/device verification outstanding.

Random research: All Fields — Random is the default focus for new parks (funding remains off). The existing weighted candidate selector chooses an eligible design across registered fields, keeps one active project, and advances to another on discovery. Manual and random modes share per-field checkpoints. Optional `researchWork.autoField` preserves the active random choice across saves; existing focus selections and unselected older parks remain unchanged. No balancing or secrecy changes.

RES-HIDE-01: `ParkResearchView.assetHidden(park,id)` derives secrecy from existing research/blueprint references and permanent availability. Before any linked design is discovered, an unavailable asset has an anonymous dark circular padlock in the catalogue, favourites and Asset Codex (including the main menu without an active park). Research rows, active title, details and dependency labels redact undiscovered names and skip previews. Discovery reveals the design; acquisition and all other gates still control placement. Milestone-only locks remain visible. No new save fields, balance changes or asset-specific exceptions. Browser verification outstanding.

RES-UI-02: the queued centre-screen notification now uses a blueprint-style silhouette of the cached registered model, a grid-to-colour reveal, finite CSS spark/sweep effects and a short original non-positional UI chime via `ParkAudio.enqueueUI`. Respects motion and audio settings. `ParkResearchPanel.createUnread` tracks newly discovered IDs per park; optional `progression.unreadResearch` is normalized against completed research and survives saves, clearing on viewing Discoveries. Old saves do not replay historical discoveries. Discoveries keeps acquired designs and uses the existing validated purchase transaction for direct purchases. Corrects the prior notice fee syntax error. Browser verification outstanding.

The [Building Creation Standard](docs/building-creation.md) is the single asset-authoring reference: required/optional fields, category and capability keys, inherited animations, research/blueprint/milestone gates, example definitions, existing model/operation contracts and acceptance checks. Documentation-only update; no gameplay changes.

RES-UI-01: `ui/progression/research-panel.js` and `research.css` present visual field cards, cached model previews, an accessible live progress bar, compact staffing/rate metrics and optional browse controls. Research no longer pauses while the panel is open; live metrics update with the existing half-second UI cadence without rebuilding controls on ordinary ticks. Newly discovered designs queue a centre-screen notification (12 seconds or dismiss, View discovery opens the existing purchase screen); no auto-purchase, save changes or research balancing. Browser verification outstanding.

SCENERY-LINE-01: `simulation/placement/scenery-line.js` plans grid-aligned rows for the shared Scenery tag, using rotated footprints, existing placement validation and one staged payment. Hold and drag then release, or tap for one; blocked spots are skipped and insufficient funds reject the batch. Maximum 24 objects per stroke; Nature growth starts 90 ms apart in drag order, honoring Placement animations. Mobile retains Move camera and two-finger gestures. No save changes; browser verification outstanding.

RES-06: `simulation/progression/blueprint-acquisition.js` owns manual, one-time blueprint transactions. Research definitions declare an explicit nonnegative integer `acquisitionFee` (zero supported) and optional `purchaseRequirements` using the existing all/any references. `ParkModel.blueprintAvailability(park,id)` and `acquireBlueprint(park,id)` validate discovery, requirements and cash; successful purchases deduct once and normalize permanent grants. Discoveries and Tree share the purchase action, and the HUD/catalogue update immediately. Ferris wheel remains $4,200 to build after its $1,200 blueprint is bought. Other live starter assets are unchanged; milestone-only and combined gates are exercised by test fixtures, not newly imposed on existing buildings. Save format remains version 3.

Locked catalogue cards (including favorites) use shared `ui/progression/locked-cards.js` for a desaturated thumbnail, padlock, dark slate background and concise LOCKED label. A single viewport-positioned hover/keyboard-focus tooltip uses the authoritative unmet requirement tree, preserving ALL/ANY groups and differentiating research, milestone and blueprint purchase requirements. Click/tap still opens the existing Research panel. No changes to progression or saves.

Research Centre (`research_centre`) is now a real, always-available 6×4 staff facility, with a $2,400 provisional build cost, 16 park minutes of assembly construction, public frontage and shared condition maintenance. Its laboratory geometry lives in `assets/models/facilities.js`. Scientist posts, assignment, wages, research inspector and operational research remain for RES-04 onward. No new visitor service or save schema.

Construction completion now plays an industrial ratchet and rising motor sweep resolving in a heavy steel-lock impact, with a short low resonant tail (v0.5.135, replacing the original mallet chime). `ParkAudio.completionCues` captures the shared construction deadline before it is cleared; the existing spatial mixer, master audio settings and one-voice completion limit prevent overlapping or offscreen sounds. Independent of placement animation settings; no replay on load, pause, mute or instant placement. No gameplay or save changes.

Every Arcade Ideas phase now starts with the shared requirement to read the repository-root and Theme Park `AGENTS.md` files and relevant standards. All existing plan-specific instructions and phase IDs are preserved. This is a planning-only change.

Planning only: Major Plan 3 is expanded to ten ordered Research, Upgrades & Park Progression phases in ROADMAP.md and the Arcade Ideas catalogue. Proposed asset requirements support research, milestones and all/any combinations, with permanent per-park unlocks. The staff research phase references the same Research Centre and scientist work. No research, milestone or upgrade gameplay has been implemented by this update.

WEATHER-01: `simulation/time-climate/` owns `calendar.js` (unchanged repeating calendar), `weather-types.js` (registered weather properties), `climate-profiles.js` (four seasonal weight tables) and `weather-system.js` (daily selection and save validation). Sunny is the only implemented weather, weighted 100 in every season. The HUD shows season and weather while retaining time and day/night phase. A loaded/started park initializes weather on its first clock update; daily selection uses absolute elapsed day, and named saves retain the current day and weather ID. Old saves require no migration. To add weather, register its definition and adjust seasonal weights. No lighting, temperature, precipitation, forecast, visitor or ride changes.

CODEX-03 displays actual static model thumbnails in the Assets guide, generated by the existing `ParkScene.preview` projection of registered geometry. `ui/asset-thumbnails.js` owns the shared 96-entry session LRU cache (256 × 160 PNGs), used by the codex and existing scenery/carnival/play catalogue cards. IntersectionObserver schedules visible cards at most one per animation frame; closed groups, hidden tabs and dialogs do not eagerly render. Queue tiles use a standalone straight segment of the existing rail geometry; land purchase and unavailable previews keep catalogue icons. No new WebGL contexts, saved data, meshes or simulation behavior. Browser/device verification outstanding.

Visitors retain full individual walking pace at 50–100% stamina, with a linear slowdown below 50% to a maximum 20% penalty at zero stamina. The shared `ParkNeeds.walkingPace` uses a visitor balance profile by default and an explicit staff profile for employee movement and dispatch ETA calculations. Age, mobility, stamina consumption/recovery, staff walking speed and repair durations remain unchanged.

CODEX-02 adds concise descriptions to all 43 public build items and three save-only legacy models. The Assets guide displays description, shared tags and height in world units where explicitly declared, alongside existing footprint and base cost. The selected-structure inspector displays the same description directly below its tags, independent of dynamic operational status. Missing optional metadata is omitted; new authored assets must include a meaningful description (maximum 240 characters). The registry validates supplied descriptions and heights. No models, gameplay, storage or IDs change. Real desktop/mobile appearance verification outstanding.

The park clock and saved-map picker now display a repeating 365-day calendar. New parks begin May 1 at 09:00; existing saves derive their date from their unchanged absolute `minutes` value. `simulation/time-climate/calendar.js` exposes `clock(minutes)` via `ParkModel.clock`, returning the existing elapsed `day` and `time` plus one-based `month`, `dayOfMonth`, `dayOfYear` and display `date`. December 31 rolls into January 1 and February always has 28 days. Calendar dates are presentation and future climate inputs only; construction, wear, repairs, visitor timers and daylight retain their existing time base. No years, weather or seasonal effects are added.

Path placement help now explains the current click/tap step, including moving the mouse to preview an area and clicking the end tile. Queue help explains continuous extension and Done. Tile totals, prices, validation and placement behavior are unchanged.

Connected ride queues have a small rounded teal arch with a cream header at the public-paving end. `assets/models/environment/paths.js` uses the existing queue chain and selected public connection, adding geometry to the same cached queue tile mesh. Extending, shortening or reconnecting a queue moves or removes the arch on the next build revision. No new save fields, placement rules or simulation behavior.

CODEX-01 adds the shared Park Guide to the title menu and introduces a read-only Assets tab. `ui/codex/asset-codex.js` derives category and subgroup membership, name, tile footprint, base cost and catalogue icon from `ParkModel.catalogue` / `ParkModel.items`. Native expandable categories and the existing guide grid keep browsing compact; planned placeholders and save-only legacy definitions are not entries. `ui/codex/codex.css` owns codex styling. No new save state or simulation behavior. Descriptions, real model thumbnails, filtering and details are later phases. Browser/device verification outstanding.

Desktop placement: hold MMB and drag horizontally for 90° turns (144 CSS pixels per step; small movements and reversals do not trigger a turn), with the preview anchored while dragging. Scroll always zooms. MMB no longer pans during any placement mode; left-drag still pans except for existing land/demolition selection. Right-drag orbits, stationary RMB cancels, and R/touch rotation remains available.

Queue placement now continues from the last actual queue tile after each valid segment, including segments ending next to public paving. Select a blue entrance, free queue end or access warning once, then click/tap successive straight endpoints; invalid segments retain the start. Done or stationary RMB exits, while drag/pan/orbit/pinch gestures remain available. Public paths originally used independent two-click rectangles; PATH-CONTINUE-01 now extends them continuously.

Scenery now has ten registry-defined groups: Trees, Flowers, Shrubs, Furniture, Lighting, Water, Fences & Walls, Structures, Decor and Theming. The 25 existing scenery assets are retained; lamps, fountains/pond and gazebo move to the appropriate groups, while Park bin remains under Facilities → Waste. Fifteen planned items use the shared disabled Coming later cards, without asset IDs or gameplay. The existing tab strip scrolls horizontally at narrow widths. Models, prices, footprints, placement, saves and favorites remain unchanged. Building tags and Guide reflect the new groups. Browser/device verification outstanding.

The public Flat ride tag is removed from building inspectors and the Guide. Gentle, Family, Children and other classifications remain; internal ride mechanics, preferences, categories and saves are unchanged.

CORE-05 moves building inspector controls into capability-based sections. See the [building inspector contract](docs/building-inspectors.md).

Attractions replaces the Carnival toolbar button. Registry groups are Carnival (Water Blaster Race), Shows, Exhibitions, Experiences, Events and Sports. Thirteen planned items use the shared `future` placeholder renderer. No new operational attraction systems are added; the existing carnival asset retains its ID, internal category and gameplay. Building tags and Guide reflect the new categories.

Shops now uses seven registry-defined subcategories: Food (Burger stand, Garden Restaurant), Drink (Lemonade stand), Sweets, Clothing, Gifts (Balloon gift shop), Photo Shops and Premium Luxury. Food is the default and the four unused groups show the shared empty state. Existing asset IDs, service capabilities, prices and saved parks are unchanged.

CORE-03 registers facilities through a shared lifecycle and aggregates demand from registered service needs. See the [facility provider contract](docs/facility-providers.md).

Facilities replaces the Staff toolbar category with Staff, Hygiene, Medical, Waste, Utilities and Security. Existing recruitment, lounge, restroom and bin IDs and mechanics are unchanged; the toilet and bin are now found in Facilities rather than Shops or Scenery. A shared `future` list and disabled catalogue card renderer support planned items without registering them as buildings. No new operational facilities or cleaning mechanics are added.

Major Plan 7 now includes a plan-specific shared prompt requiring focused modules, clean feature folders, safe extraction of oversized files, clear documentation and compatibility checks in every CORE phase. No source files are reorganized in this planning-only update.

The Rides catalogue reuses grouped tabs: Scenic (reserved), Thrill (Skyloop and Splash Ride), Gentle (Merry-go-round and Ferris wheel; default), and Children (Mini Swing Roundabout, formerly Play Area). Group selection is remembered independently for each catalogue category. The mini ride retains its internal play-area type and all existing assets keep their IDs, operational rules and saved data. No new rides are introduced.

Major Plan 7 — Core Foundations & Modular Architecture is available in Arcade Ideas and [ROADMAP.md](ROADMAP.md), with ten individually copyable CORE-01–CORE-10 phases. CORE-01 validates asset IDs, footprints and capabilities at startup. Asset definitions supply build menu membership, order and art. See the [building creation standard](docs/building-creation.md).

CORE-04 extends the ordered visitor activity interface with route previews, thoughts, needs profiles and departure hooks. See the [visitor activity contract](docs/visitor-activities.md) for registering an activity, its stages and optional lifecycle handlers.

JANITOR-01 enables three janitor applicants via the shared role catalogue, recruitment tabs, staff movement, two-point patrols, needs, lounges and roster/GPS. Green/cream uniform, cap, pouch and held mop use cached character geometry. Stable applicant IDs and roleId persist; legacy mechanic records retain compatibility. Only mechanics take ride repairs; janitor cleaning jobs are deferred to JANITOR-02. Browser/device verification outstanding.

Placement uses the existing camera and build-status controls at the bottom centre, in place of the normal footer. Desktop help is larger and bolder; touch buttons remain compact and safe-area aware, and placement notifications appear above the world rather than over the buttons.

Broken rides dispatch the closest available mechanic by walking time. The mechanic waits for evacuation, follows the queue to the ride, repairs it and walks back out. Work starts at one park hour, scales by skill and ride cost, and continues from saved progress. Automatic repairs have no call-out fee.

Ground detail is optional in Graphics settings. Low replaces the visible grass bands with subdued meadow variation and adds gentle path mottling. High adds close-up grain that fades when zooming out. The shared deterministic noise texture adds no geometry or draw calls.

Optional material reflections add sky-tinted highlights to the Ferris wheel and kiosks. Contact shading grounds structures, trees, fence posts and visitors. Both controls have independent quality and strength settings, with existing profiles left opt-in.

Graphics settings include Classic, Performance, Balanced and Enhanced presets. Resolution, projected shadows, sun intensity, sky fill and the sun path can be adjusted separately. Classic preserves the original appearance, and unsupported lighting controls are hidden. See the [GFX-01 and GFX-02 baseline](docs/graphics-baseline.md) for fixed-scene measurements.

Play Area starts with a 3×3 Mini Swing Roundabout. Connect its shared entrance and exit to a public path leading to the gate. Up to four kids can board directly, with a short seated dispatch delay and no standing queue. The ride is free by default. Its inspector can lower the maximum age from 12 to as young as 4.

Major Plan 6 — Graphics, Lighting & Visual Polish is documented in [ROADMAP.md](ROADMAP.md) and Arcade Ideas (GFX-01–GFX-10). This is a planned optional renderer/material/terrain/model upgrade, not an implemented graphics change; existing settings and gameplay remain unchanged.

A ride can declare an optional minimum age. The inspector shows the age requirement, and the same rule applies when guests choose a ride or try to enter its queue. Existing rides remain open to all ages.

Panels can opt into the shared entrance in `ui/styles/navy.css` with `data-panel-enter="left"`, `"right"`, or `"bottom"`. The panel keeps its existing visibility and focus handling. Entrances respect the system reduced-motion preference.

Settings includes optional time-of-day shadows. With a stencil-capable WebGL context, buildings, scenery, and the park boundary cast ground shadows that rotate with the park clock and fade out at night.

Indoor visits use the configured baseline and each guest’s preferences, with a smaller effect at toilets. Family members who choose the same restaurant try to share a terrace table when seats are free. Indoor facility inspectors show occupancy, queue counts where supported, and revenue for the current session.

The two right-side icons open Facility Demand and Guest Happiness. Demand shows recent missed attempts for food, drinks, toilets and rest, plus live occupancy and waiting counts. Repeated failed searches by the same guest for the same need count at most once per park hour. The happiness window shows current and departing guest averages.

Independent WebGL browser game. The arcade continues to launch `../gpt-theme-park.html`, which redirects here while retaining query parameters and bookmarks.

- `index.html` — menu and HUD.
- `ui/styles/style.css` — responsive interface.
- `ui/styles/navy.css` — compact dark game skin.
- `simulation/tracks/track.js` — existing Splash Ride planning, curved routing and vehicle transforms.
- `simulation/tracks/track-core.js` — independent 3D cubic sampling, pillar curves, closed-circuit arc length, speed profile, frames and vehicle/seat transforms.
- `assets/tracks/coaster.js` — authored Skyloop track and perimeter definition; delegates motion to Track Core.
- `assets/definitions.js` — build and save-only asset definitions.
- `assets/registry.js` — validation and derived build catalogue.
- `assets/layouts.js` — current layout numbers and legacy asset IDs.
- `persistence/migrations.js` — park format and asset layout compatibility rules.
- `persistence/map-slots.js` — named map storage, legacy slot reads and safe replacement.
- `model.js` — grid, construction, finances and world validation for restored parks.
- `maps/sunshine-meadows.js` — shipped starter land, entrances, frontage and arrival districts.
- `maps/configuration.js` — validation, stable tile keys, gate spans, parking stalls and shoreline interpolation.
- `simulation/transport/transport.js` — vehicle and walking routes derived from frontage, parking reservations and group arrivals.
- `simulation/facilities/shops.js` — walk-up shop access, short counter queues, sales and need relief.
- `simulation/visitors/visitors.js` — shared path graph, guest profiles, arrivals, walking and departure.
- `simulation/visitors/activity-planner.js` — validated registration, decision priorities and stage ownership.
- `simulation/visitors/built-in-activities.js` — existing ride, shop, rest and carnival activity policies.
- `simulation/visitors/route-preview.js` — route preview traversal and shared park labels.
- `simulation/visitors/needs.js` — shared rates, stamina, need relief and happiness effects.
- `simulation/rides/rides.js` — ride and queue lifecycle.
- `simulation/staff/staff.js` — crew simulation and shared job dispatch.
- `simulation/facilities/facilities.js` — shared facility adapters.
- `simulation/facilities/carnival.js` — walk-up games and service reservations.
- `assets/models/geometry.js` and `assets/models/scenery-tools.js` — shared mesh primitives, materials and scenery helpers.
- `assets/models/registry.js` — validated placeable visual registration.
- `assets/models/{trees,flowers,shrubs,furniture,decor,shops,facilities}.js` — static model families and saved variants.
- `assets/models/rides/spinners.js`, `ferris.js`, `coaster.js`, `splash.js` — ride models, construction stages and moving-part descriptors.
- `assets/models/carnival.js` — Water Blaster booth, water jets and winner flash.
- `rendering/scene.js` — WebGL startup, model wiring, revision scheduling and draw order.
- `rendering/{mesh-buffers,crowd,construction,overlays,placed-models,preview}.js` — mesh packing, crowd batches, construction caches, placement guides, model transforms and thumbnails.
- `app.js` — input, build tools, HUD, save/continue and clock.
- `ui/inspectors/structure-inspector.js` — section registry, selection and focus, shared header and preview.
- `ui/inspectors/shared-sections.js` — condition, shutdown and price controls.
- `ui/inspectors/service-sections.js` — service access, occupancy, capacity and visit duration.
- `ui/inspectors/staff-section.js` — recruitment, staff roster and lounge occupants.
- `ui/inspectors/attraction-sections.js` — ride access, queues, age limits and carnival operations.

80 × 80 world units / 40 × 40 tiles (8.16× the former 28 × 28 preview footprint). New Park starts with empty grass, a fixed entrance and public road outside the boundary. Eight build items: three paths, carousel, lemonade stand, shade tree, flowers and bench. Builds are validated and paid for; removal does not refund cash. Camera drag, wheel/pinch, Q/E, WASD/arrow keys and on-screen controls. R rotates an item; Escape cancels the tool. Select garden or plaza paving, drag an inclusive rectangle (up to 16 × 16), preview the cost and release to build. A tap lays one tile. Start on grass or existing paving. The drag fills and charges only for free, buildable tiles, skipping existing construction, reserved entrances, and incomplete ride tracks. If the new tiles exceed your budget, the drag makes no changes. The construction grid appears in build categories and removal mode; the Pan button clears the active tool. Two-finger gestures cancel a path drag. Path tiles cascade into place using a temporary GPU batch, unless motion is disabled.

Portrait mode places the 3D canvas between compact HUD and toolbars, starts near the entrance, and defaults to Low resolution for new phone users; Fit shows the whole park. Existing preferences are retained. Idle park clock uses a low-frequency wakeup instead of continuous rendering. Actual phone performance and browser layout need device validation.

See [ROADMAP.md](ROADMAP.md) for the flexible Ideas plan inspired by Bullfrog's Theme Park World.

Existing save/settings keys retained; version 1 saves restore clock/cash/speed into an empty Phase 2 park. Phase 3 visitors are live: connect paths to the gate (front row, center four tiles). Visitors arrive from the road, move only on connected paths inside the park, and exit when bored. Needs and thought indicators evolve independently; tap a visitor in Pan mode for details. Desktop cap 36, portrait cap 20. Demolition that would strand guests is blocked. The main menu includes a versioned update log. Visitors are transient and regenerate after loading; construction, clock and cash saves are unchanged. Working rides, shop services, spending and admission remain future passes. No external libraries or assets required. Future assets can live under this folder (e.g. assets/models or assets/audio). Run `node tests/test-gpt-theme-park.cjs` and `node core/check.cjs` from repository root. Real browser testing remains required.

## Phase 3.1 — Ride construction

Select the merry-go-round in Rides; R or the Rotate button rotates the footprint and its two external access tiles. Green/red previews validate footprint, reserved ports, bounds and costs. Blue points into the ride, orange out. Once built, the queue tool is equipped automatically. Start at the blue entrance tile and drag a single straight line; continue from the last tile to form bends. Queues stop on reaching adjacent public paving. Queue geometry follows explicit predecessor/successor links, with rounded turns and continuous rails; adjacent parallel queues do not merge. Remove queues from their free end; remove a ride only after its queue is gone. Exit tiles accept garden or plaza paving. Saved v2 unowned queue tiles migrate to plaza paving at no charge; other valid builds and balances are retained. Existing legacy rides may need relocation if their port is blocked. Queue lanes remain separate from the public wandering graph; assigned ride visitors use the queue system implemented in v0.4.

## Phase 4 — Operating rides and shared path effects

`simulation/rides/rides.js` owns reusable seat slots, destination route maps, curved queue lanes and the loading/running lifecycle. Eight carousel slots include one accessible platform. A ride needs a public entrance connection and exit path, both reachable from the gate. Visitors randomly choose an affordable reachable open ride, maintain 1.55 world units along its FIFO queue and pay their quoted fare when boarding. Capacity follows the usable lane length. Guests who reach a full queue wait briefly for space, then lose some happiness and try another activity or head for the gate if unhappy enough. A cycle starts with at least two passengers after 3 seconds or one after 10 seconds, then runs for 12 simulation seconds. Close stops new admissions and finishes existing guests. Guests exit onto public paving; ride revenue is added to cash. Price and open/closed state save with the building. Live guest and ride cycle statistics regenerate on load. Condition decreases slightly per cycle; actual repairs, breakdowns and staff scheduling are deferred.

In Pan mode click a structure to replace the bottom construction toolbar with its inspector. Ride pricing and open/close are interactive; capacity, queue, condition, cycles, revenue and automatic staffing status are displayed. The top-right render readout measures rendered frames per second and submitted triangles, not GPU-visible triangle counts. Phone rendering remains capped more conservatively.

`rendering/path-fx.js` is shared by all successful path placements, including queues. Each tile drops, bounces and flashes over 0.72 seconds, with an optional stagger up to 0.65 seconds; successive placements can overlap. The independent Path placement animation setting defaults on unless the OS requests reduced motion. The effect does not change simulation timing or queue topology. Run `node tests/test-gpt-theme-park-operating-rides.cjs` for deterministic lifecycle and animation checks. Real browser/device verification is still required.

## Phase 4.1 — Expanded grounds and compact navy UI

The original 80 × 80 world-unit starter plot (40 × 40 owned tiles) remains unchanged in save coordinates. The surrounding landscape now extends from −80 to 160 on both horizontal axes: 240 × 240 world units, nine times the old land area. The model distinguishes LAND, STARTER and FRONTAGE metadata; construction remains confined to the original grid, not the wider landscape. Tall decorative walls sit outside the owned footprint and meet the gate. A public road runs across the landscape, with a coach stopping bay, marked crosswalk, pedestrian spine and large parking lot on the opposite side. The parking and drop-off areas are scenery only; no vehicle simulation or land acquisition is enabled. Park fits the starter plot and Land fits the broader landscape. Expanded pan/zoom limits and projection depth support the wider map. All frontage geometry is cached in the static terrain batch.

The standalone navy skin uses compact horizontal PC controls and a wide inspector, preserves portrait touch targets, and does not change the game world palette. Existing save and settings keys are unchanged. Run `node tests/test-gpt-theme-park-grounds.cjs` for bounds, save compatibility, gate path and static geometry checks. Actual browser layout and GPU performance remain unverified.

## Phase 4.2 — Coaster and construction polish

The preset looping coaster occupies 12 × 12 tiles (24 × 24 world units) and costs $8,500. `assets/tracks/coaster.js` defines a closed sampled track with one vertical inversion, independent of mesh generation for later train movement. It has a lift, drop, twin rails, cross ties, supports, covered station platform and parked train. Uses shared footprint, rotations, reserved entrances and exits, and automatically equips queue construction. It is explicitly excluded from the operating ride simulation until a later pass. In Pan mode selected structures have a cyan tint and footprint outline; elevated structure picking uses a projected bounding volume. Click the close button or empty ground to deselect. Right-click cancels active placement/demolition; right-drag retains rotation. Matching entrance/exit aprons extend into the existing ride footprint when connected, without adding build tiles or changing path connectivity. Run `node tests/test-gpt-theme-park-coaster.cjs` for the geometry and selection checks. Actual browser appearance remains unverified.

## Phase 4.3 — Skyloop opens

The former looping coaster prototype is now Skyloop, an operating ride with a themed station, large 3D billboard, three cars and twelve seat slots. `assets/tracks/coaster.js` provides an arc-length track lookup, precomputed lift/drop/braking speed profile and fully oriented car/passenger transforms. The train runs one circuit per 24 simulation seconds, returns to the station, and discharges riders to the existing exit. Default ticket $9; preferred minimum three passengers, 14-second maximum loading wait. Wheelchair users cannot board this coaster because it has no accessible slot; the existing carousel retains its accessible platform. Price/open state persists; live passengers and cycle statistics regenerate on load. The inspector shows a cached model-derived preview, live capacity, queue and condition bars, status, price and revenue. Queue construction no longer stops at the first neighboring public path: extend the free end, and the current endpoint determines connection. For safety, close an occupied attraction and let guests finish before extending. No real coaster physics, safety simulation or manual track editing is included. Tests: `node tests/test-gpt-theme-park-skyloop.cjs`. Browser and phone verification remains outstanding.

## Phase 4.4 — Player-built Splash Ride

Build a Splash Ride station under Attractions ($4,200). The attached starter channel points out from the back. Click or tap park tiles to add control points, then click the gold return socket to close the loop. Right-click or press Undo point to remove the last point. Use Pan or Escape to leave a draft and Resume track in the station inspector to pick it up again, including after a save and reload. Points snap to tile centers and the water channel rounds each turn. A straight span can cross its own channel at a clear angle. The banks open into shared water, and the boat follows the points in the order they were placed. Crossings between separate rides and overlapping runs are blocked. Build the circuit before paving over it.

Complete the circuit and connect its queue and exit to the gate to open the ride. One boat has four assigned seats and departs when full. Closing the ride allows a partial group to finish. Garden paths and plaza paving placed across a completed channel keep guests at ground level and raise the channel on either side of the crossing. The boat and its passengers pitch through the climb and descent. Old placements automatically use the bridge geometry, and removing the crossing paving lowers the channel again. Queue paving uses its own surface lanes.

## Phase 4.4 — Ambient day/night lighting

The existing saved simulation clock drives smooth cyclic ambient RGB and night-strength values from `ParkScene.daylight(minutes)`. Daylight retains original colours; sunrise begins at 05:00, sunset begins after 17:00, and full night starts at 21:00. The title scene stays in daylight. A single vertex-shader uniform applies the ambient tint; the background darkens with night strength. Placement previews, access arrows, grid and selection outlines retain their original contrast. Clock and simulation speeds are unchanged. Lighting changes do not rebuild geometry or add draw calls. No building meshes, emitters, local lights, lighting coverage or visitor behaviour have been altered. Future lights can use the shared night-strength input; physical illumination and shadows remain future work. Focused simulated renderer checks passed; actual browser appearance and performance remain unverified.

## v0.4.7 — Park personality UI

The existing navy skin now has colour-coded category accents, illustrated build cards using ten original local SVG symbols (including the Splash Ride), tactile button hover/pressed states, and a collapsible desktop park guide. The clock uses a sun/moon icon matching the existing lighting phase. Cash, guest count and mood animate briefly only when the displayed value changes; motion preferences and reduced-motion settings suppress the value animation, and the CSS respects reduced motion. Portrait controls remain compact and touch-friendly. All existing building, queue, track and simulation code is retained. No new 3D geometry, renderer passes, external assets or gameplay mechanics. Focused syntax, catalogue event wiring and HUD-change checks passed; actual browser layout and FPS remain unverified.

## v0.4.8 — Road frontage and vehicle arrivals

The road, coach stopping lane, curb markings, zebra crossing, parking entrances and parking aisles share a consistent visual layout. `PARKING_SLOTS` defines 72 marked stalls, including accessible bays reserved from the current general traffic system. Cars arrive via the public road, take a reserved space, and unload 2–5 guests (adults and, for larger groups, children or teenagers). Passengers emerge individually and follow exterior waypoints via the pedestrian spine and zebra crossing into the normal park graph. Cars wait for all their visitors to return before leaving. Coaches approach from the opposite direction and unload groups of up to 14, depending on available visitor capacity, then depart. Coach guests currently leave through the exterior gate without a return pickup. A connected gate path is required for arrivals. Inbound vehicles reserve group capacity, sharing the existing 36 desktop / 20 portrait guest limits; active vehicles are capped at 8 / 5. Vehicle geometry is cached and transformed per draw. Vehicle traffic uses authored routes and simple serialization, not full traffic collision/yield or parking-demand simulation. Saves retain existing layouts; live vehicle and guest groups regenerate on reload. `node tests/test-gpt-theme-park-transport.cjs` checks group lifecycles and capacity. Simulated geometry checks passed; actual browser performance and appearance remain unverified.

## Phase 5 — Lemonade stands

Select the lemonade stand from Food & shops and hover near public paving to snap its counter to the path. Its foundation matches the facing paving. One reachable frontage tile is enough for service. Visitors join on the left and leave on the right of the counter, using the available frontage to rejoin public paving.

Thirsty guests check reachable counters for space, try a different stand if their first choice fills up, and lose some happiness when they cannot get a drink. Lemonade costs $3 and reduces thirst. The stand inspector shows current line length, sales and revenue. New service buildings can reuse the counter logic by defining a need, service time, capacity, price and relief amount.

## v0.5.1 — Scenery on paving

Scenery overlays can share garden and plaza path tiles, while primary occupancy continues to identify public paving for routing and ride/shop access. One decoration per tile. Queue paths, ride ports, gate clearance and track restrictions remain protected. Demolition removes scenery first, preserving the underlying path. Decorations sit above the paved surface. Existing save format and cash rules are unchanged; visitors retain their existing non-colliding movement. No scenery interaction or obstacle avoidance has been added. Focused regression: `node tests/test-gpt-theme-park-scenery.cjs`.

## v0.5.2 — Scenery collection

The model catalogue now groups 21 scenery assets into five compact families: trees (5), flowers (4), shrubs (4), furniture (4), decor (4). All are 1 × 1 tile and share the existing grass/public-paving placement and separate demolition system. Original tree, flower and bench IDs and meshes are preserved. Each category displays only its assets, with one-time cached thumbnails generated by the existing model preview renderer. Static meshes are cached in the existing build batch. Lamps, bins, benches, picnic tables and fountain are decorative; no lighting, litter, seating or fountain simulation is added. Focused mocked rendering and catalogue interaction checks passed; browser/device performance remains unverified.

## v0.5.3 — Grand scenery

The scenery catalogue now has 26 assets. Grand fountain (2×2, $620), Flower island (2×2, $210), Garden gazebo (2×2, $480), Long hedge (2×1, $110) and Lily pond (3×2, $540) are grouped in their existing categories. All use the shared rotated footprints, one-time model thumbnails and static mesh cache. Multi-tile scenery detects paving anywhere in its footprint; the low bases extend to ground to avoid floating at mixed grass/paving boundaries. Demolishing any occupied tile removes the entire decoration but preserves paths. Existing visitor routing is unchanged (decorations are not navigation obstacles). No animated water, seating, lighting or new mechanics. The expanded scenery regression passes focused simulated tests; actual browser appearance and full repository CI are outstanding.

## Land expansion

Open Manage and select Buy land. Click or drag a rectangle across the map; the former 15-tile limit is removed. Switch the contextual Rectangle button to Brush to paint an irregular or L-shaped selection. Both modes preview the connected new 3 × 3 plots and their total price ($500 each), and purchase on release only if affordable. Already-owned plots and protected frontage are skipped. A plot needs to share an edge with the park or another plot purchased in the same drag. Construction, guest routing and the perimeter update immediately. The south frontage stays open for the road, coach stops and parking. Purchased plots save with the park, and the Park camera button fits the expanded footprint.

## Named map saves

New parks start with $100,000. In the park, choose Save and give the map a name. Saving a loaded map under its current name updates that save. A new name makes a separate copy. Use Load on the main menu to pick a saved map. An older single save is listed as Previous park and can be saved under a new name. Saves are stored in the current browser.

## v0.5.6 — Live visitor inspector

Tap a visitor in Pan mode to open a compact nonmodal bottom-left card above the construction tools. The simulation and camera remain active; needs and destination refresh twice per second. A thin cyan route follows the visitor’s existing movement plan, with moving directional arrows and a destination marker. Route display reads shared next-hop maps and queue/exterior waypoints, not new path searches. Wandering guests show only their current next step; stationary guests show a selection marker rather than an invented destination. Close, Escape, empty ground, visitor departure or changing parks clears the selection. Motion preferences disable pulsing and arrow travel. Browser/device layout remains to be verified.

## Ride construction and access warnings

Pulsing red bubbles mark a missing queue entrance, a queue end that cannot reach the gate, or an exit without a route to the gate. The ride inspector names the problem.

New Skyloops take eight seconds at normal game speed. The station rises with temporary scaffolding, then track arrives in staggered segments. The countdown follows park speed, pauses with the simulation, and saves with the park. Existing Skyloops stay complete. Other buildings can opt into the construction schedule later.

## v0.5.7 — Focused placement

Selecting a build item, path, queue, land purchase or track editor hides the entire bottom footer. The same live status, access legend and relevant camera/tool controls move into a compact upper-right floating panel. On portrait devices the canvas extends to the bottom of the screen. Done, Escape or existing right-click cancellation restore the footer; Done retains the current catalogue. Rotate, land brush, undo, zoom and view rotation remain available as appropriate. Repeated placement and the automatic queue/track transitions remain unchanged. This is a UI-only change; saves, prices and simulation are unaffected. Actual desktop and phone browser layout remains unverified.

## v0.5.8 — Phone layout and offline install

On Android, open the game in Chrome while online. Use **Install app** in the game when offered, or Chrome's **⋮ → Add to Home screen → Install**. Wait for **Offline ready** on the title screen before going offline. The home-screen app opens the park without Chrome's address bar. Save and Load use the existing browser-local storage. The park's service worker covers only this game directory.

Portrait phones get a shorter top HUD and one row of build categories. Tap **View** to open camera and removal controls. Tap it again to reclaim the space. Build placement keeps the floating **Done** controls from v0.5.7.

When shipping a game update, bump the worker cache version and keep its precache asset URLs in sync with the HTML. A downloaded update normally activates after the previous game windows close. The main-menu **Update & Reload** button checks for a new worker, waits for its complete precache, and requests early activation only with no other park windows open. The requesting menu waits for the new controller and reloads; other windows and live parks never automatically reload. If offline or activation fails, keep the current release and retry. Existing saved parks/settings and PWA scope are unchanged. Users on releases before this control must close all old game tabs/app windows once to receive it.

## Planned visitor-life expansion

The Arcade's GPT Theme Park Ideas now includes Major Plan 2 — Visitor Life, Families & All-Ages Park (14 phases), mirrored in [ROADMAP.md](ROADMAP.md). It extends existing guest needs, services, rides, age profiles and arrival groups into a shared happiness/decision model, functional resting and dining, accessible age-diverse activities, coordinated companions and management feedback. This is a development plan only; current gameplay and save formats are unchanged.


## v0.5.9 — Burger stand

Build a 2 × 2 Burger stand from Food & shops for $600. Face its counter toward gate-connected public paving. Guests with hunger at 60% or higher can queue for a $5 burger that reduces hunger by 55 points. It uses the existing walk-up shop system, with its own service data and no direct happiness bonus. The inspector shows the price, line and sales. Broader visitor happiness and age-based decisions remain part of Major Plan 2.


## v0.5.10 — Shared visitor needs and happiness

`simulation/visitors/needs.js` centralizes bounded visitor needs, activity-specific rates and one-off happiness effects. Comfortable visitors gradually regain happiness. High unmet needs, boredom and time in a queue reduce happiness. A ride still gives a one-time enjoyment boost, lemonade retains its immediate relief and mood boost, and burgers improve happiness indirectly by reducing hunger. Rates use simulation time and a rest profile is ready for future benches and restaurants.

## v0.5.11 — Skyloop footprint polish

Low navy metal safety fencing with warm post caps now frames Skyloop's existing 12 × 12 footprint. The two front openings are derived from the ride's existing entrance and exit ports and rotate with the station. Fence panels use the same staggered construction mesh as the rails, and low rear planting beds are added only where clear of the track. Completed and previously saved rides render the finished fence automatically; placement, prices, ride motion, access rules and save formats are unchanged. Updated offline precache versions match the HTML. Actual browser appearance remains unverified.


## v0.5.12 — Building tags and multi-need services

Select a structure to see its category, need and ride appeal tags in the bottom inspector. The category comes from the build catalogue. Need tags are derived from `service.effects`, keyed by need. Any one matching threshold can make a guest seek the service. One purchase applies all configured relief and any one-off mood effect once. Existing food and drink stand prices and relief values stay the same.

Ride definitions declare appeal tags such as Gentle, Family, Thrill or Water. Future visitor profiles can use these as preferences. Current ride choices and accessibility checks continue to use the existing rules.


## v0.5.13 — Tags for all placeables

Build cards show category-first tag hierarchies. The inspector shows the full set for objects and paths. Buy Land shows its tags in Manage. Scenery subcategories reuse the existing catalogue groups. Benches, picnic tables and gazebos share the stable `seating` tag. Bins use `waste-disposal`. Those tags identify candidates for future visitor seating, bin use and janitor jobs.


## v0.5.14 — Move and trash placed objects

Tap or click a placed buildable with the glove to inspect it. **Move** previews a new footprint. Click to place on desktop, or tap once to preview and again on the same tile to confirm on touch. The source stays in place until the move succeeds. Cancel returns to regular selection. Moving is free. **Trash** removes the selected object without a refund.

Moving a ride removes its old custom track and associated queue, keeps public paving, and places a fresh station at the new location. Draw a new circuit where applicable and connect a new queue. Ride prices and open settings carry over. Queue endpoints can be moved, and trashing a queue tile trims that tile and the segment beyond it. Occupied rides, shops and paths needed for guest access are protected.

## v0.5.15 — Balloon gift shop

A $850, 2 × 2 walk-in Balloon gift shop uses stable ID `balloon_shop` and Shop, Gifts and Souvenirs tags. A real open doorway, decorative displays, pastel walls, teal roof, striped awning and fixed roof balloon ornaments. It snaps its door toward public paving using shared shop placement without registering a visitor service. Four park-clock minutes of shell construction followed by four minutes of roof and decoration finishing take four seconds at normal speed. The shared construction timer respects pause/speed and saves in-progress builds. No visitor shopping, interior movement, balloon purchases, prices per item, held items or happiness effects are implemented. Offline cache updated; real browser appearance remains to be verified.


## v0.5.16 — Indoor shop visits

Visitors enter a completed Balloon gift shop from connected public paving. They disappear inside and rejoin the path through the same door after browsing. The inspector shows live occupancy and saves per-shop capacity and visit duration. Defaults are four visitors and eight simulation seconds. A full shop is skipped, and a visitor already headed there changes plans at the next path tile. Existing guests finish if the capacity is lowered while the shop is occupied. Browsing is free. The same indoor service can be used by future restaurants.

## v0.5.17 — Touch queue placement

Touch users can drag anywhere except a valid blue queue handle to pan while the queue tool remains selected. Grab the ride entrance or free queue endpoint (16 CSS-pixel tolerance) to lay a straight segment, with touch-only dominant-axis snapping and a preview before release. A second finger cancels an uncommitted drag and supports pinch zoom and pan; a tap away from a handle is harmless. Mouse/keyboard queue controls and construction validation are unchanged. Mobile placement legend is shortened, error toasts move below the map controls and do not intercept touches, and visible queue handles replace corresponding entrance/queue warnings only while the tool is active. Ordinary paths and land retain drag-to-build and two-finger camera gestures. Actual phone layout and feel require browser/device verification.


## v0.5.18 — Mechanic recruitment and patrols

New parks start paused with no staff. Build the instant $900 Recruitment Centre under Staff, then select it to compare and hire mechanics. Employees emerge from the centre when the clock runs and walk public paths. Select a mechanic to inspect their hunger, happiness and pace and assign two connected path tiles as a patrol. Hires and patrol orders are saved. Staff share visitor needs and happiness rules, with staff-specific rates. Stamina, staff rest and work jobs are future phases.

## v0.5.19 — Ride access shortcuts

Click or tap a ride entrance tile or its warning to equip Queue path; click or tap the exit tile or warning to equip Plaza paving. Disconnected queue-tail warnings also select the queue tool. Shortcuts work in normal inspection and path modes, select only (no tile or cash change), and never intercept a drag, pinch, active move, removal, patrol, track editing or non-path construction. An already-selected tool retains normal tile placement. The warning overlays remain pointer-transparent. Actual browser testing remains outstanding.


## v0.5.20 — Shared ride dispatch

All operating rides launch immediately at capacity or after 10 simulation seconds without a successful boarding. Each new rider resets the timer. Empty rides stay at the station. Future ride definitions can override the shared delay with `dispatchDelay` in simulation seconds.


## v0.5.21 — Ride closures and building status

Closing a ride stops destinations and admissions immediately. Guests walk back out of the queue while an active ride finishes. Riders seated before dispatch are released and refunded. Once everyone clears, reusable orange maintenance barriers mark the building perimeter and the queue entrance. The inspector uses green for active and yellow for closing or closed, with a red state reserved for breakdowns.


## v0.5.22 — Staff Lounge and stamina

Build the $650 Staff Lounge under Staff and face it toward public paving. Staff lose stamina on foot, slow down as it falls, and seek a reachable space at 35% or below. The lounge holds four staff who rest until fully recovered, then resume their existing patrol or roaming. The inspector lists each resting worker’s stamina and happiness. Send back ends a break early, lowers happiness in proportion to missing stamina and gives the worker a short window before they can seek another break. Stamina is saved with each worker.

## v0.5.23 — Recruitment Centre office

New 5 × 3 corporate Recruitment Centre, unchanged $900 construction cost, stone/glass facade, navy flat roof and entrance canopy, geometric sign, flags and planters. Reuses staged construction (12 park minutes, six seconds at normal speed; paused builds wait). Hiring is available on completion. A layout marker distinguishes new offices from pre-existing 2 × 2 centres; legacy saves retain those exact footprints and remain operational. Move upgrades a legacy centre to the new size after normal placement validation and updates staff home references. Frontage considers the central path tile for odd-width buildings. Real browser appearance remains unverified.


## v0.5.24 — Visitor age profiles and shared stamina

Child, Teen, Adult and Older adult profiles guide walking pace, appetite, stamina use and recovery, patience, outing length and ride preferences. Guests vary within every age group. Car and coach guests use their final assigned age. Ride appeal influences choices after accessibility and ordinary ride eligibility checks. Visitors and staff use the same stamina and happiness model. Older staff saves using the original energy field are converted on load.

## v0.5.25 — Ferris wheel

The 6 × 4, $4,200 Ferris wheel (`ferris_wheel`) is a gentle family flat ride, with eight two-person gondolas and a $6 default fare. The shared queue, ticket, happiness, inspector, path ports and closure systems are reused. A full gondola dispatches immediately; otherwise a 2.5 simulation-second dwell lets a lone rider board, with a smooth 1.8-second index motion. Guests exit only when their own gondola returns after eight advances. Closing clears the queue and advances remaining riders to the platform without new boarding. No wheelchair-accessible gondola is authored in this first model. The renderer reuses the title-wheel rim geometry and cached upright cabins, with a shared seat pose. Actual browser visuals remain unverified.

## v0.5.26 — Ferris wheel cabin clearance

Raised the hub and lowered the seats into open-top gondolas, preserving platform-level boarding and leaving room for seated visitor geometry. Ride simulation and price unchanged. Actual visual confirmation remains outstanding.

### Carnival Games

Place Water Blaster Race from **Carnival** with any tile along the booth's front facing a connected plaza path. The booth defaults to four waiting slots, including visitors on their way, and four players per eight-second game. It starts a smaller group after a short wait. Guests pay when admitted to the session. The inspector controls price, waiting capacity, opening and manual servicing. Water Blaster Race runs without assigned staff. Its prize definition is available for future inventory features.

## v0.5.28 — Recruitment Centre interface

Recruitment now uses a wider responsive management dialog with six keyboard-accessible role tabs, local illustrated mechanic portraits keyed to stable candidate IDs, available applicant count and current park funds. Mechanic hiring, costs, walking pace, hunger and saved staff records are unchanged. Janitor, Security, Medic, Scientist and Entertainer tabs are previews only; no new simulation roles are enabled. The offline shell version is updated alongside the CSS and script.

## v0.5.29 — Shared perimeter hoarding

Closed attractions receive continuous 2.65-world-unit-high blue-grey construction panels within their rotated footprint, with the original striped entrance warning retained. Walls appear after the existing closure/evacuation lifecycle completes, and reopen removes them. Every already-staged construction site (Skyloop, Balloon gift shop and Recruitment Centre) immediately receives the same panels. On completion, seeded shuffled pairs sink in staggered groups over 3.2 park minutes (1.6 seconds at normal speed). Animation obeys pause/speed and decorative-motion settings. Geometry is cached per active site and closed walls are batched; no per-frame mesh rebuild for wall removal. Existing instant-build items, simulation timings, routing and saves are unchanged. Live browser testing remains outstanding.

## v0.5.30 — Independent placement motion

The existing saved `pathMotion` preference now controls path drops, staged building shell movement, track/roof settling and hoarding removal. The Settings label is Placement animations. Decorative animations remain independent (guest walking, title and UI motion); a device's reduced-motion preference still supplies the initial defaults, but no longer silently overrides an explicit placement-animation choice. No save schema, geometry, construction time or simulation changes. Live visual verification outstanding.

## v0.5.31 — Ride readiness hoarding

All operational rides keep perimeter walls while construction, required track layout or gate-connected queue/exit access is incomplete. The shared ride readiness flag drives the wall lifecycle, including instant-build attractions and disconnected rides loaded from a save. Once ready, the existing 3.2 park-minute staggered reveal starts at the current park time. If access is lost during or after removal, walls return. Closed rides retain their existing closure barriers; non-ride staged construction is unchanged. The reveal respects pause, speed and placement-motion settings, and walls are visual only. Live browser verification outstanding.

## v0.5.32 — Individual guest prices

All revenue-capable rides, carnival games and shops have a shared inspector slider ($0–$100, whole dollars), live value and reset-to-default action. Prices are per placed building and survive saves and relocation. The catalogue defaults and construction costs are unchanged. Shops now check the actual individual price when choosing or entering and retain the accepted quote through service; rides retain their existing queue quote and carnival games charge at admission. Balloon gift shop remains free by default; an optional visit fee does not implement balloon purchases. Non-commercial scenery and staff facilities have no guest price. Actual browser layout remains unverified.

## v0.5.33 — Desktop camera controls

Middle-button drag pans even with a construction tool equipped. Right-click cancels/undoes placement and right-drag no longer moves the camera. Left-drag and touch gestures keep their existing behaviour; Q/E and Alt+left-drag rotate the camera. The offline shell tracks the new app script version.

## v0.5.36 — TRACK-CORE-01

Skyloop retains its existing asset ID, footprint, station, track coordinates, train mesh, ride duration and gameplay. `ParkTrackCore.createCircuit({points, station, carSpacing, cars, width, depth, tileSize, speeds})` compiles a closed circuit once. `cubic`, `pillarSegment` and `pillarPath` generate geometry for future authored and custom tracks. Pillar data uses world x/y/z, yaw/pitch/bank in radians and an optional positive tangent handle length. Open pillar paths are draft geometry only; closed paths omit the duplicate final sample. Track core supplies shared samples and poses. As of CORE-06, Skyloop-specific geometry lives in `assets/models/rides/coaster.js`. The legacy Splash Ride planner is unchanged. No coaster builder UI, collision/clearance validator, construction pricing or draft save format is included yet. Regression: `node tests/test-gpt-theme-park-track-core.cjs`.

## v0.5.37 — Shared construction expansion

All current placeable operational buildings now have construction metadata, cached shell/finish meshes, temporary hoarding and countdowns. Food stands take 3 seconds, Staff Lounge 4, Merry-go-round/Splash/Water Blaster 5, Ferris wheel 7 at normal speed. Existing custom animations remain. Rides require connected access before wall clearance. Shops, lounges and games cannot admit visitors or staff during construction. Previously finished buildings remain finished on load; paths and scenery retain instant placement. Contributor entry point: [AGENTS.md](AGENTS.md), [building standard](docs/building-creation.md). Browser visual verification outstanding.

## v0.5.38 — Placement orientation

Middle-button horizontal drag rotates directional or non-square assets by 90 degrees during placement, including moves. Scroll always zooms, and middle-button drag never pans in placement. R and the touch rotate button still work. A high-contrast yellow arrow on the front footprint edge reflects the actual snapped or manually rotated orientation, including invalid placements. Ride access arrows remain distinct. Explicit rotation locks shop frontage orientation until changing tool; automatic positional snapping still works. Future directional props declare `facing:true`. No save schema changes. Browser visual/device verification outstanding.

## v0.5.39 — Skyloop thrills

Skyloop keeps its 12 × 12 tile footprint, station, three cars, twelve seats, $8,500 construction and $9 default fare. The authored track rises to approximately 13.1 world units (previously 8.2), with a steeper drop, 8-unit-tall inversion, widened loop separation and raised return hill. A circuit takes 22 simulation seconds instead of 24; the shared track engine uses a stronger downhill speed profile. Loop supports follow sampled inversion attachments and the selection height is updated. Existing saved Skyloops automatically use the revised preset. The shared engine, save schema and queue/exit rules are unchanged.

### Guest facilities and bench seating

`simulation/facilities/facilities.js` adapts rides, shops, carnival games and amenities to the registry in `simulation/facilities/registry.js`. Demand reporting lives in `simulation/facilities/demand.js`; bench routing, reservations and local seat poses live in `simulation/facilities/amenities.js`. Facility-specific engines continue to handle service delivery and payments. Park and ornate benches are free amenities with two local seat poses. Tired guests reserve a seat, approach from a connected path, recover stamina through the shared needs system and return to public paving. The inspector shows current occupancy and guests on their way.

## v0.5.41 — Visitor thought display

Settings offers Always show (existing default), On change (three real seconds including a 0.6-second fade), and Hidden (no bubble projection or DOM creation). The preference is device-local, uses the existing settings store, and does not affect guest thoughts, needs or inspector detail. Changed-only history survives viewport culling and is pruned when guests depart; it is reset on changing modes or maps. Reduced/decorative-motion-off uses an immediate hide at expiry. Paused parks can expire bubbles without redrawing WebGL. Browser visual testing remains outstanding.

## v0.5.42 — Right-mouse camera orbit

In normal play, hold RMB and drag horizontally to orbit the current camera centre using the existing yaw control. RMB remains reserved for cancellation/undo in placement, relocation, track editing and removal modes; patrol editing is also excluded. Middle drag pans outside placement only; during placement it rotates supported buildings. Wheel always zooms and mobile gestures are unchanged. Browser verification outstanding.

## v0.5.43 — AUDIO-01 positional audio foundation

`audio/audio.js` owns a lazy Web Audio context, master gain and compressor, category buses (construction, rides, ambience, effects, UI), stable sound definitions, prioritized voice selection and cached procedural buffers. Construction uses an original eight-second layered hammer/metal/tool/machinery sound. Active construction projects use camera projection for stereo position, viewport edge fade and zoom attenuation (silent at span 85). Four voices total including fading voices, two selected construction voices, incumbent priority bonus and shared headroom. Only active construction plays; completed closed/unconnected rides remain silent. Audio stops on pause, modals, title, hidden tab and completion; no additional polling timer. Master mute/volume persist separately from graphics settings and park saves. First click/key unlocks audio subject to browser policies. Only construction is implemented; future sound families require new definitions and integration. Browser listening remains required.

## v0.5.44 — AUDIO-02 track placement cues

Skyloop shares a `ParkTrackCore.placementTimeline` between the staggered construction mesh and positional sound events. Each of 24 track groups has one `track_land` impact at the shader's 68% contact point (0.72-unit drop), not per triangle/rail. World positions follow ride rotation and track height. Events are evaluated on simulation-time crossings before completion removes the project; paused, hidden, muted, disabled-animation and past/load events do not replay. `audio.enqueueCue(cue, now, scene, rect)` accepts stable ID, sound ID and world x/y/z for future custom track placements. The bounded queue drops stale/inaudible impacts and uses the existing four-voice budget, at most two simultaneous impacts, priority over construction ambience and brief ambience ducking. A short generated metallic impact buffer is cached and pitch-varied. No new timer or saved data. Actual browser listening remains outstanding.

## v0.5.45 — AUDIO-03 path placement foley

Garden paths (`path_garden`) use a soft earth/gravel crunch, plaza (`path_plaza`) a dense concrete thud and settling scrape, and queue (`path_queue`) a fabric roll and metallic bolt clicks. The existing path drop timeline schedules groups at 68% contact, grouped by material and 160ms wave intervals. The most audible tile represents each group. Sounds use the shared positional queue, two path voices across all three materials and existing four-voice master limit. Successful placement only; no sounds for invalid previews, hidden tabs or stale cues. Path feedback works while the park clock is paused; disabling placement animations produces an immediate grouped cue. No extra timer or save data. Browser listening is outstanding.

## v0.5.46 — Grand park perimeter

Permanent perimeter panels rise from 3.95 to 4.86 world units; ornamental teal and gold pillars reach 5.60 instead of 4.41. Warm sandstone relief panels, layered cornices and low-poly crowns match the gate palette. Existing boundary coordinates, expansion, gate opening, construction hoarding, saves and cached land mesh remain unchanged. Browser visual verification outstanding.

## v0.5.47 — Grand entrance

The permanent entrance is now a twin-tower sandstone gateway with red spires, teal/gold arch, ornamental marquee, sun crest and pennants. Two 4.05-unit wrought-metal leaves use a reusable hinge-local pose (0 closed, 1 folded open). They currently render fully open against the exterior wall, clear of the central crossing and buildable land. No closure UI, animation loop, admission or path graph changes; a future gate controller can drive the pose after adding closure/access rules and dynamic mesh handling. Static land caching is retained. Browser visual verification outstanding.

## v0.5.48 — Softer path placement audio

All three path materials retain their stable sound IDs and positional placement timing, but now use rounded 45ms attacks, filtered texture, softer low-frequency tones and long fades. Per-path gain is 0.32 (previously 0.85–0.90); material waves are grouped every 320ms rather than 160ms. Path feedback no longer ducks general construction ambience or outranks track impacts by default. The existing voice limits, animations, building and track sound samples, and save data are unchanged. Browser listening remains necessary.

## v0.5.49 — Visitor appearance

Visitors receive one immutable visual profile at spawn. Age and gender influence overlapping hair/outfit pools, shoulder/waist/head proportions and palette; children retain their shorter scale with a proportionally larger head. Eight hairstyles and ten outfit families include shorts, trousers, skirts, dresses, polos, hoodies, cardigans and jackets. Cosmetic randomness is independent of simulation randomness. The shared renderer caches standing/seated templates per live guest and continues to upload one crowd batch. Staff uniforms, wheelchair/cane equipment and ride transforms remain compatible. Visual-only, no save schema changes. Live visual/device verification outstanding.

## v0.5.50 — Staff retreat and vast grounds

New Staff Lounge is a 5 × 3 restrained staff-only clubhouse with restricted-access signage, card reader, shaded entrance, muted slate/sage finish and ten rest slots. Cost $1,250, staged construction 6+6 park minutes. Only staff use the existing recovery service; guest facilities remain separate. Saved 2 × 2 lounges retain the legacy footprint and four seats; moving them upgrades to the new layout only after normal placement validation. New layouts carry layout:2.

Purchasable expansion increases from 845 to 6,800 three-by-three parcels (8.05×); the 40 × 40 starter park and public frontage stay unchanged. Expanded bounds are x −132…171 and z −168…39 tiles; the surrounding rendered meadow, overview, zoom and depth range grow accordingly. Original numeric tile keys are preserved for saved patrols, and new routes use 32-bit arrays. Empty grass remains batched. Actual browser performance and visual verification outstanding.

## v0.5.51 — Track continuation and placement orbit

RMB drag now orbits in all active camera modes, including build and track placement. The five-pixel gesture threshold separates orbit from RMB click cancel/undo; existing middle-pan and touch controls remain. `ParkTrack.resumeTile(build,item)` is a generic unfinished custom-route adapter (last point or launch anchor). Ride warnings include a track kind with an amber rail icon at that tile, hidden while editing that same ride. Clicking/tapping the marker or the free endpoint resumes the existing route in the shared track editor; completed routes do not show it. No hardcoded Splash Ride ID or save changes. Future custom track formats can extend the endpoint adapter/editor. Browser input and appearance testing remain outstanding.

## v0.5.52 — Faster path audio

Path placement rolls start 35 ms after each grouped visual drop begins, instead of waiting 490 ms for ground contact. Groups are 120 ms apart rather than 320 ms, with at most six groups across a maximum wave per material. Samples have a short rounded 8 ms attack, 180–200 ms duration and faster rolling accents. Existing quiet gain, spatial culling, two-path/four-total voice budget, pause behavior and instant-placement feedback are unchanged. Live listening remains unverified.

## v0.5.53 — Bulldozer

Bottom toolbar Remove opens the existing placement HUD. Single safe path tiles remove immediately; other objects and every drag rectangle require confirmation. Filled tile-aligned selection includes intersecting entire objects and both paving/scenery layers. Attached ride queues are included in the confirmation; isolated queue cuts must include the suffix to the free end. Pure model planning followed by final-network visitor/ride/facility safety checks and staff lounge checks makes deletion atomic. No refund, no save changes. Inspector trash uses the same confirmation. RMB click cancels, RMB drag orbits, MMB is reserved for placement rotation (no effect in demolition), and pinch gestures cancel selection. Browser verification outstanding.

## v0.5.54 — Natural personalities

Thrill, gentle and family preferences use a bounded logit-normal distribution (Gaussian log-odds, one random draw per preference) instead of uniform ±55-point variation and clipping. Existing age baselines are medians. Teen thrill at or below 20% and older-adult thrill at or above 80% are each calibrated to approximately 0.01% of their respective age groups, with smoothly decreasing tails and no special exception roll or hard preference cutoff. Other ride preference spreads use 0.65 log-odds standard deviation. Activity, stamina, appetite, patience, visit time and ride eligibility/selection rules are unchanged. This calibrates preferences, not actual ride frequency; ride suitability is a separate future pass.

## v0.5.55 — Bulldozer cursor

The existing demolition tool pressed state drives a local 32px yellow bulldozer cursor with a blade-side hotspot. It restores the normal cursor when leaving demolition mode, and camera drags retain the existing gesture cursor. Touch input and demolition behavior are unchanged. Browser visual verification outstanding.

## v0.5.56 — Universal toilet and indoor queues

Food & shops includes a 2×2 universal toilet ($500, free by default, four indoor spaces, five-second service, six waiting slots, three-second construction). Need-driven indoor services now participate in the ordinary need search, can be revisited after the need returns, and support FIFO frontage queues and optional gender eligibility metadata. The same indoor disappearance, accepted fee, need relief, safe exit and demolition protection are reused. Browsing shops retain their previous one-visit behavior and no queue unless declared. Inspector shows occupancy and waiting count. No dedicated queue tiles needed; future separate facilities can extend the same metadata. Live visual verification outstanding.

## v0.5.57 — Meaningful ride preferences

Shared destination choice removes the guaranteed +1 attraction weight. Relative ride weight is the cube of mean declared appeal, multiplied by the existing repeat penalty. Visitors may decline all rides: cubic accept/decline odds from the best eligible appeal (`a³ / (a³ + (1−a)³)`) are independent of ride count; a zero-appeal pool cannot be selected. One random draw determines both opt-in and relative selection. A declined decision waits 15 simulated seconds before retrying, while ordinary wandering, shops, carnival and rest continue. Existing accessibility, money, queue, closure, and ride operation checks are unchanged; no new age restrictions. Guests without personality retain the legacy fallback for compatibility. Runtime/browser balancing remains to be measured.

## v0.5.58 — Compact ride queues

The shared ride queue spacing decreases from 1.55 to 0.775 world units. Lane capacity, admission spacing, forward progression and queue evacuation all use the same value; paths and ride footprints are unchanged. Food, carnival and other facility queues are unaffected. No save changes. Browser visual verification remains outstanding.

## v0.5.59 — Splash park visuals

The universal toilet has a tall four-sided navy/cream male/female pictogram sign above its roof, keeping the queue area clear. Splash Ride uses a striped aqua canopy, coral and cream accents, life rings, taller lettering and a sculpted splash crest. Existing footprints, route, boarding and construction contracts remain unchanged. One cached water highlight mesh uses the existing route arc length and a shader phase tied to park time; it follows bends and raised crossings, respects pause/decorative-motion settings, and adds no per-frame geometry uploads. The water strip is subtle, not a fluid simulation. Actual browser shader/visual verification outstanding.

## v0.5.60 — Garden Restaurant

A 9 × 6 (18 × 12 world unit) restaurant with four terrace tables, four seats each, 50 total capacity, $4,800 build cost and $12 adjustable meal price. Shared indoor service reserves capacity on arrival, assigns the first available visible seat after reaching the door, hides overflow diners and releases seats on completion before the normal exit walk. Default random visit 15–30 simulation seconds = 30–60 park minutes; existing visit-seconds override sets a fixed duration. Both hunger and thirst relieved by 100 on completion; dining continues need simulation, recovers some stamina and grants +18 mood. Shared construction, price, closure/demolition protection, route graph, and cached scene renderer. Existing active visitor cap (36 desktop/20 mobile) unchanged; 50 capacity is future-ready, not a promise of 50 simultaneous live guests on current cap. Browser checks outstanding.

## v0.5.61 — Mobile construction controls

Touch building placement and relocation use a world-tile preview, explicit Place, Rotate and Cancel. Two-finger centroid pan, pinch and shortest-angle twist work during all tools; the gesture remains camera-only until every pointer lifts. Move camera toggles one-finger panning without moving the preview. Paths, queue handles, land, demolition and custom track points retain their existing commit gestures, with camera-only multitouch interruption and the one-handed toggle. Existing mouse/keyboard behavior, saves and construction rules retained. Physical phone verification outstanding.

### v0.5.62 — Gesture polish

Defer a stationary first touch until release or movement beyond the existing 8 px touch-drag threshold, preventing accidental preview jumps before the second finger of a camera gesture lands.

## v0.5.63 — Building condition and shutdown reasons

Shared persistent condition for rides, shops, carnival games, staff buildings and usable amenities (paths and purely decorative scenery excluded). One wear pass per park minute; nominal rates 1.2 percentage points/day for rides/games, 0.6 for facilities; 0.8–1.2× persistent random multiplier with 15% of rides at 1.5–2.25×. Closed buildings wear at 25% rate. Mechanical breakdown chance begins at 40% for rides, increasing from 1% to 12% per park hour as condition approaches zero; zero is guaranteed failure. Carnival retains its existing 25% maintenance cutoff and tiny session wear. Manual open flag, breakdown and hazard independently persist and gate services. Ride evacuation uses existing closure logic; hazards are an API foundation, not simulated weather yet. Temporary paid repair restores condition and clears only breakdown, not manual/hazard closure; staff repair AI deferred. Wear preserved on save and move. Live browser and full CI verification pending.

## v0.5.64 — UI startup hotfix

Corrected a malformed repair-price expression and duplicated script tail in v0.5.63 which prevented all app.js event bindings from loading. Building condition, independent closure reasons, wear ticking and mobile canvas gestures remain intact. Added HTML-referenced script syntax and cache consistency regression. Actual phone verification outstanding.

## v0.5.65 — Relative mobile placement

New touch building previews start at the canvas center; relocations start at the original footprint center. A touch drag captures the starting tile and ground-space contact and translates the preview by the rounded ground-space delta, never jumping under the finger. Tap alone does not move the preview. Move camera and multi-touch remain camera-only; explicit Place uses the same validated tile. Existing frontage snapping, desktop mouse controls and path/track tools retained. Physical phone verification outstanding.

## v0.5.66 — Condition ratings and mechanical attributes

A single shared condition label and colour-coded meter replaces duplicate ride condition stats. Excellent ≥95%, Very good ≥85%, Good ≥70%, Fair ≥55%, Worn ≥40%, Poor ≥20%, Critical >0%, Failed at 0. Ride completion mood gain uses rating factors 1.10, 1.05, 1.00, .98, .95, .90, .80, 0 respectively; no global guest mood multiplier. Shared catalogue maintenanceStats durability/resistance use neutral 50/100; each +10 reduces corresponding wear/breakdown hazard by 10% of baseline. Optional validated per-building durabilityBonus/resistanceBonus survive save and move for future upgrades; no research UI yet. Running rides wear at 1.1×, idle at .9×, closed at .25×; old random wear variation, breakdown threshold, evacuations and repairs retained. Attributes deliberately hidden from the immediate inspector. Device verification outstanding.

## v0.5.70 — Usage-based ride wear

Ride wear now uses the existing ride registry: idle/unconnected 0.10×, boarding with passengers 0.15×, moving empty 0.25×, moving occupied 0.65× + 0.45× seat occupancy, stationary closed 0.05×. A moving ride finishing safe evacuation still incurs movement/load wear. The legacy registry-free wear call retains normal open base rate for compatibility. Non-ride wear, random variation, durability, resistance, breakdown probability, repairs and saved conditions are unchanged. Focused regression checks cover these rates; phone verification outstanding.

## v0.5.72 — Grand Ferris wheel

New Ferris wheels occupy 8 × 4 tiles (16 × 8 world units), with radius 6.25 instead of 4.5, hub height 8.20 instead of 6.45, taller braced supports, decorative rim rings, golden accents, fixed decorative bulbs, landscaped boarding plaza and trimmed open gondolas. Eight two-seat gondolas, price, timing, durability and resistance unchanged. New builds carry layout:2; previous unversioned ferris_wheel saves migrate to ferris_wheel_legacy (6 × 4) with unchanged port positions and condition. Moving an old wheel upgrades to the new footprint using existing placement checks and queue rebuilding. Both rim variants are cached; pose, preview and construction reuse the catalogue dimensions. Browser visual verification outstanding.

## v0.5.74 — Rising construction walls

Shared temporary perimeter panels reverse the cached staggered sinking timeline to rise in 1.4 park minutes (about 0.7 seconds at 1×), before the shell begins. The rise is included in existing construction time; saved deadlines and finish timing are unchanged. The same cached wall state handles incomplete ride setup, manual closure, breakdown and hazard closure after existing safe evacuation; reopening sinks the walls over the original 3.2 park minutes. Mid-transition changes reverse smoothly, placement-motion off snaps walls to their final state, and simulation pause freezes animation. Entrance safety barricades still appear immediately at safe closure. Construction work audio starts after wall rise. Permanent park perimeter unaffected. Automated and live browser checks pending.

## v0.5.75 — Single building placement

Successful new building placement closes the catalogue and placement HUD, clears the tool, preview and mobile camera toggle, and restores browsing controls. Paths and scenery retain repeat placement. Ride stations no longer automatically select queue or custom-track tools: existing access and unfinished-track markers resume those workflows. Failed placements stay active; relocation, demolition, land purchase and manual track completion retain their existing behavior. Same shared build handler serves desktop and mobile.

## v0.5.78 — Bottom-up build catalogue

Grouped build categories now show asset cards above subcategory tabs, with the tabs nearest the main build toolbar. Shared catalogue DOM, existing compact desktop/mobile card grids, scrolling, group selection and panel transitions remain unchanged.

## v0.5.80 — Return to build catalogue

Successful single-building placement uses the existing tool reset to restore the footer, keeping the active category, subgroup and catalogue DOM intact. Mobile placement preview and camera toggle reset normally; no building remains equipped. Scenery and path repeat tools, failed placements and ride access shortcuts remain unchanged.

## v0.5.81 — Two-click paths

Garden/plaza paving and queue paths use two clicks or taps: select the start, preview the end, select again to build. Same-tile selection lays one tile. Dragging pans instead; camera moves retain the start. Queue starts must be valid entrances or tails; touch endpoints snap to the dominant axis. Invalid end selections keep the start for retry. Done, cancellation or tool change clears the start. Public rectangles allow 64×64 tiles, queue segments up to 64 newly placed tiles. Land and demolition drag tools are unchanged. New scenery placement and relocation onto paths are blocked; legacy overlays remain loadable and removable. Browser verification outstanding.

## v0.5.82 — Pause menu and guide

Shared accessible tabs in Settings (Graphics, Motion & visitors, Audio) and Park Guide (Visitor icons, Buildings, Mechanics, Controls). Wider desktop dialogs, scrollable responsive content, existing settings IDs and live preference handlers preserved. Pause menu keeps the simulation paused while nested settings, guide, save and return confirmation are open; resume preserves previous speed. Guide builds actual thoughts and catalogue examples from current registries and condition ratings from model API. Offline cache includes park-guide.js. Device verification outstanding.

## v0.5.84 — Stable graphics settings

Supported lighting, reflection and contact-shading child controls remain visible and disabled when inactive, preserving their values and the layout. Sun path rotation stays usable when either directional sunlight or moving shadows is enabled. Unsupported device features retain their existing visibility filtering. No graphics rendering or preference changes.

## v0.5.85 — Build favorites

Star buildable catalogue assets using independent sibling buttons. Favorites holds up to ten stable IDs in insertion order, excludes management tools, and is saved separately in browser-local storage across parks. Open Favorites beside Remove; minus removes a shortcut, not the placed asset. Mixed categories use original artwork, tags, placement behavior and the shared catalogue. Unknown/retired and duplicate IDs are discarded on load; unavailable storage falls back to the session. Desktop/mobile placement and category restoration remain unchanged.

## v0.5.86 — Staff management

The right-side insight rail includes a shared Staff Management panel. Recruitment Centre inspector and hiring dialog open the global roster; Staff Lounge opens the scoped resting roster. Live activity, role, stamina and counts derive from real workers; filters are presentation only. Name opens the existing inspector; GPS closes the roster, selects/highlights the employee and smoothly focuses the camera (instant with motion off). Resting employees locate their lounge, unlocated staff disable GPS. Refresh uses the existing half-second UI update and keyed DOM rows only while open. No new staff gameplay or save fields. Browser verification outstanding.

## v0.5.89 — Waterfront arrivals

External terrain extends from z=160 to z=280, adding 120 world units of depth (60 tile widths). The parking lot, road, gate, vehicle routes, parking stalls, owned park coordinates and purchasable plot bounds are unchanged. ARRIVAL metadata defines a gently stepped/interpolated shoreline, future parking and coach expansion extents, and a straight dock-side land reserve. The coast uses a cached terrain mesh with a sandy bank, shallow/deeper blue water and subtle static glints; no new draw pass or water simulation. Arrival reserves are conceptual geometry only, not yet buildable or upgradeable. The existing Land overview includes the expanded terrain. Device verification outstanding.

## v0.5.99 — Building tags guide

Public tags derive from catalogue category and group independently of engine categories. Toilets show Facility / Hygiene / Toilet, bins Facility / Waste / Waste disposal, staff buildings Facility / Staff, children’s rides Ride / Children / Play Area (plus ride type and appeal). Shop product groups are included; Drink and drinks share a single tag. Rest amenities include their declared stamina effect as Rest. Legacy staff buildings retain facility classification. Shared tag definitions and examples drive the Guide, build cards and inspector. Unused tags are marked without current catalogue examples. No asset IDs, gameplay categories or save schemas changed.

## v0.5.102 — VIS-01–04 modular static models

`assets/models/geometry.js` owns shared primitives, material IDs and palette. `scenery-tools.js` supplies small shared scenery helpers. `trees.js`, `flowers.js`, `shrubs.js`, `furniture.js`, `decor.js`, `shops.js` and `facilities.js` own the extracted model builders. Factories receive the same renderer-owned vertex sink via geometry and optional model metadata. VIS-01–04 left dispatch and ride rendering in `rendering/scene.js`. CORE-06 subsequently moved them to registered model families. Models reuse the original coordinates, colors and construction delay contracts. No asset IDs, saves or gameplay changed. Baseline mesh parity covers 248 cases across 35 static assets. Browser verification outstanding.


## v0.5.104 — CORE-06 model and animation registration

The [building creation guide](docs/building-creation.md#2-model-and-art) describes model and motion hooks. The registry covers catalogue and save-only models, reports missing keys or duplicate registrations, and resolves each asset once at renderer startup. The ride modules reuse simulation poses. Scene orchestration retains the same revision-based mesh caches and staged construction, water-flow, placement and selection paths. Shader source now reads the shared material table before interpolation, fixing the initialization error on the WebGL path introduced by the static model extraction.

The mocked-WebGL regression compares packed buffers, uniforms, draw counts, reuploads and previews to v0.5.103 with the same shader initialization fix applied for the baseline. The mixed park draws 36 calls and 107,025 triangles with motion enabled, and 35 calls and 106,953 triangles on the portrait reduced-motion fixture, with identical counts before and after. An unchanged frame issues zero buffer uploads. Median warmed CPU submission with mock GL was 0.107 ms before and 0.097 ms after. This timing excludes GPU and display work. `rendering/scene.js` still owns terrain and frontage, crowd rendering, camera, shared shaders and batching. `app.js` and `model.js` remain larger orchestration modules. GFX-07/08 retain responsibility for smoothing, bevels and visual polish.

## v0.5.106 — VIS-06 environment model extraction

`assets/models/environment/` contains `terrain.js` (ground/grid/plot previews), `waterfront.js` (coast), `roads.js` (road/crossing/bus bays), `parking.js`, `entrance.js` (gate and boundary), `vehicles.js`, `paths.js` (public paving/queue chains/aprons) and `title-diorama.js`. `assets/models/rides/custom-track.js` owns channels, supports, flow-distance geometry and track previews, completing remaining VIS-05 geometry. All use the renderer's existing vertex sink. Scene retains registered placeable dispatch, shadow/contact callbacks, route/camera transforms, revision caches, GPU upload and draw scheduling. No simulation, layout, ownership, asset IDs or save changes. Direct old/new vertex comparisons passed 21 environment/track fixture cases; title and frontage isolated fixtures use shared stub decorations. Browser verification outstanding.

## v0.5.109 — VIS-07 character model extraction

`assets/models/characters/` contains `body.js` (visitor and legacy/staff body assembly), `hair.js`, `clothing.js` (garments, sleeves and lower body), `staff.js` (uniforms), `equipment.js` (mobility aids and held tools), and `templates.js` (CPU mesh scratch and per-guest normal/seated cache). The scene retains the existing visibility filter, transforms, walking animation, normal packing and single GPU crowd batch. Appearance data and selection remain in simulation/visitors/visitors.js; uniform metadata and simulation are unchanged. Shared wheelchair/cane builders preserve original mesh order. Direct before/after comparisons matched 3876 pose/cache cases across 969 deterministic synthetic fixtures; actual demographic and staff regressions remain in the existing suite. Browser verification outstanding.

## v0.5.111 — VIS-08A camera and projection

`rendering/camera.js` owns orthographic camera state, focus, navigation, picking, projection and the title/park projection uniforms. `rendering/scene.js` retains viewport resizing, WebGL resources and pass orchestration; app.js retains desktop/mobile gestures including the latest middle-drag placement rotation. The ParkScene facade and settings are unchanged. Major Plan 8 in Arcade Ideas and ROADMAP.md contains six independently copyable VIS-08 phases; manual Ideas completion remains device-local.

## v0.5.113 — VIS-08B shader, lighting and shadow extraction

`rendering/shaders.js` owns shader source and compilation, `rendering/lighting.js` owns deterministic solar/ambient math, noise, lazy ground texture and lighting uniforms, and `rendering/shadows.js` owns contact geometry and the cached stencil passes. The scene retains the WebGL context, fallback selection, buffer operations, overlay uniforms and pass scheduling. No graphics feature or preference changes. Direct old/new comparisons matched 14487 checks, including shader source, compile fallback, solar samples, noise, texture failure and stencil traces; permanent parity fixtures added. Real GPU/browser verification remains outstanding.

## v0.5.122 — VIS-08C1 GPU buffer lifecycle

`rendering/mesh-buffers.js` owns one per-context allocation/upload/release/replace lifecycle and uploaded-byte accounting. `rendering/scene.js` still owns vertex packing, octahedral normals, auxiliary attributes, draw scheduling and revision caches; VIS-08C2 moves packing separately. Crowd and shadow uploads use the same lifecycle as static meshes. No new GPU pooling, optimizations, graphics options or save changes. Exact old/new mock lifecycle trace matched 41 GL operations and 14 accounting checkpoints; packing and normal source preserved. Real GPU/browser checks remain outstanding.


### RES-01 · Park progression foundation

`assets/progression/definitions.js` registers stable research and milestone IDs. Asset definitions can declare `unlockRequirements` using references such as `research:unlock_aquarium`, or nested `all` and `any` groups. `simulation/progression/requirements.js` validates and evaluates the rules, and `simulation/progression/state.js` records achievements and permanent grants in each park save. Use `ParkModel.assetAvailability` to read availability and missing requirements, `progressionPrerequisites` to inspect project prerequisites, and `recordProgression` when the simulation confirms completion. All existing catalogue items remain available.


### RES-02 · Park milestones and statistics

Open **Park Guide → Milestones** in a loaded park. The first goals are five and ten guests inside at once, and one operating Gentle ride and one operating Thrill ride at the same time. Ten guests awards $250 once. The 100- and 1,000-guest goals are marked as future goals under the existing caps.

`assets/progression/milestones.js` declares targets, prerequisites and optional funding. `simulation/progression/statistics.js` records gate crossings, guest payments, refunds and paid repairs, and samples operating facilities from the shared facility registry on network rebuilds, operating controls and at most once per four park minutes during ordinary play. Guests count from entering until crossing back out. Occupancy restarts with new guests when a save loads. Peak occupancy, lifetime gate entries, financial totals and earned milestones persist. Older saves start tracking from their first RES-02 session. Operating profit counts guest sales minus refunds and paid repairs. One-time grants, construction, hiring and land purchases are outside this measure. The view lives in `ui/progression/milestones.js`.

## v0.5.125 — MUSIC-01–03 soundtrack foundation

`audio/soundtrack/config.js` holds device-local defaults (enabled, 25% relative volume, shuffle, 2.5-second fades). `registry.js` owns stable track IDs and named playlists; `manager.js` owns non-spatial streaming media inputs, lifecycle, shuffle and transitions. `ui/soundtrack-settings.js` binds the existing Audio tab and storage. The existing ParkAudio master mixer is shared; positional voice selection/culling is untouched. Music continues during in-game pause and suspends in hidden tabs. The registry starts empty; add MP3 files under `audio/soundtrack/tracks/` and register game-relative URLs. Menu and general are automatic; theme, seasonal and event overrides are future integration hooks. Browser listening and actual MP3 testing remain outstanding.


## v0.5.126 — Research discovery roadmap

Major Plan 3 RES-03–10 specifies category-only autonomous research, qualified scientists, recurring funding, increasing breakthrough probability with guaranteed completion, and separate one-time blueprint acquisition before construction or individual retrofit. The shared research tree and discovery inbox show discovery, acquisition and availability distinctly. RES-01 and RES-02 remain implemented and unchanged. No research gameplay or save-schema changes are introduced by this roadmap revision. See [Major Plan 3](ROADMAP.md#major-plan-3--research-upgrades--park-progression) and mirrored Arcade Ideas.

## v0.5.127 — CORE-07 save compatibility

Legacy Recruitment Centres, Staff Lounges and Ferris wheels keep their footprint, pose and stable compatibility ID. Named saves preserve other slots even if this game version cannot open them. See the [save compatibility guide](docs/save-compatibility.md) for layout markers, format revisions and rollback constraints.

## v0.5.129 — SCIENTIST-01 recruitment foundation

The existing `model.js` staff role and applicant registry now enables scientists with five stable applicant IDs spanning qualifications 1–5. Hiring uses the same Recruitment Centre, funds checks and saved worker records as mechanics and janitors. Scientists have white uniforms, dark trousers and a shared cached clipboard tool in `assets/models/characters/equipment.js`. No new staff engine or UI. They walk public paths, can patrol and rest using the shared crew system, and are ineligible for mechanic repair jobs. Research Centre, lab assignments, research output, ongoing funding and recurring wages remain future work; RES-04 stays planned.


### GFX-07 · Smooth normals and beveled models

Graphics settings offer Low, Balanced and High model detail plus a smooth-shading toggle for the updated Ferris wheel cabins and supports, railings, kiosks and trees. `assets/models/detail-primitives.js` provides bounded tapered cylinders, rods, ellipsoids and selective chamfers through the existing geometry context. Caps, bevel faces and existing sharp primitives retain separate face normals. `assets/models/model-detail.js` defines the shared profiles and zoom thresholds. Zoomed-out orthographic views use Low detail, with separate thresholds for entering and leaving that view. Park batches rebuild when the effective profile changes, Ferris cabin meshes are shared per profile, and catalogue previews use Balanced with smooth shading for stable thumbnails.


### RES-03 · Park research panel

The right-side flask opens Research Tree, Discoveries, Upgrades and Milestones. `assets/progression/research.js` defines the research fields and the shared technology registry. `simulation/progression/research-view.js` builds dependency tiers and projects progression and future lab telemetry into read-only UI data. The research field is saved per park when eligible fields exist. `ui/progression/research-panel.js` shares previews and milestone cards with the park catalogue and Guide. Existing technologies and assets remain as authored. RES-05 will supply live technologies and lab output, and RES-06 will enable blueprint purchases.

## v0.5.132 — CORE-08 map configuration

The [map configuration guide](docs/map-configuration.md) describes the shared map, layout extension points and save-key constraints. Sunshine Meadows retains its tile keys, land prices, frontage geometry and arrival routes. A two-entrance test layout exercises connectivity, save identity and memory bounds.

## v0.5.134 — NATURE-01 scenery growth pilot

Natural trees, flower beds, shrubs and ornamental grasses declare the explicit nature tag in assets/definitions.js. Shade tree additionally opts into placementEffect:'grow'. rendering/scenery-growth.js owns the transient 950 ms growth curve and bounded temporary mesh lifecycle; scene uses the existing pose transform and projected shadow pass, then returns the tree to the normal static batch. Growth honors placement animations and reduced motion; saves, prices, occupancy and previews remain unchanged. Other tagged assets do not animate until individually opted in. No standalone rock asset currently exists. Browser/device visual verification outstanding.

### v0.5.136 — VIS-08C2

Mesh buffers now own vertex packing, normal encoding and construction and water attributes.

### v0.5.137 — VIS-08D

Visitor and staff models share a dedicated renderer and the existing crowd batch.

### v0.5.138 — VIS-08E

Construction stages, placement overlays and shared model thumbnails now have dedicated renderer modules.

### v0.5.139 — VIS-08F

Scene coordination, rendering modules and the shared visual registry are integrated and covered by renderer parity tests.

## v0.5.141 — NATURE-01 growth visibility fix

The explicit Placement animations setting now controls Shade Tree growth consistently with path placement; OS reduced motion supplies the initial default, not a second veto. The first render frame starts the 1.4-second timeline at seedling size and elapsed steps are capped at 100 ms to keep delayed or interrupted frames from skipping the animation. Cached meshes, permanent placement and other asset behavior remain unchanged. Browser verification outstanding.

## v0.5.142 — Shared Nature placement defaults

`assets/registry.js` resolves placement animation once per asset at registry initialization: explicit override, then ordered tag defaults, then category defaults. Nature-tagged scenery automatically inherits `grow`; `placementEffect:'none'` opts out, and explicit `grow` can opt other lightweight scenery in. Operational construction is unaffected. All 15 existing Nature assets use the same 1.4-second cached growth effect; no per-frame tag checks, new saved fields or new animation engine. Planter/container geometry grows with the plant as a single mesh. Actual browser visual verification outstanding.


### RES-04 · Research Centre staffing

Hire scientists at the Recruitment Centre and connect a completed Research Centre entrance to the public path network. The staff dispatcher assigns reachable scientists to three posts per lab. The lab inspector lists each post, its assigned scientist and qualifications, and links to the shared Park Research panel. Scientists can leave for lounge breaks and safely exit a closed laboratory. Move or demolish it once staff are outside. Staffing is recalculated from the saved roster and layout when a park loads. `simulation/staff/research-posts.js` defines the lab job provider, and `crew.researchWorkers()` exposes physically occupied operational posts to RES-05. Research progress and recurring wages await their respective systems.

### CONSTRUCT-01 · Default construction profiles

`assets/registry.js` resolves assembly/track profiles and finite positive shell/finish timings with nonnegative lift at initialization. Public operational assets default to assembly (4+4 park minutes, 2.4 lift); authored track rides opt into track (6+10, 5.4 lift). All existing schedules and lifts are preserved, including legacy instant recruitment. `rendering/construction.js` selects staged parts by resolved profile rather than a Skyloop ID. Nature, paths, saved state and readiness remain independent. Stage geometry still belongs to the model; generic scaffolding/full-model fallback and reusable track cue wiring are later phases.

### CONSTRUCT-02 · Universal assembly

New assembly assets default to `construction.geometry:'generic'` (no special model branches needed). `rendering/construction.js` creates a footprint-aligned pad and bounded steel scaffold with cross-braces and work platforms once per active site, rises the normal cached static model during shell, then lowers scaffolding during finish. It uses the existing hoarding, timing, motion preference and cache lifecycle. Existing stage-aware assets explicitly declare `geometry:'custom'`; track uses custom stages. Height determines scaffold scale (1.8–12 world units); adjust lift for tall models. No new assets, save schema or gameplay timing changes. Generic dynamic ride finish poses and track cues remain custom. Browser appearance not yet verified.


### RES-05 · Funded discoveries

Fund Rides and staff a connected Research Centre to discover the Ferris wheel design. Cash is charged by funded working time and qualified, occupied posts contribute to the shared effort. The park saves each field's selected design, points, checkpoints and random state. `assets/progression/research.js` defines technologies and funding. `simulation/progression/research-work.js` handles discovery and funding. The Ferris wheel needs its blueprint for new construction, and existing wheels remain usable. Blueprint purchases open in RES-06.

## v0.5.150 — Asset hover labels

`ui/inspectors/asset-hover.js` owns a 500 ms mouse dwell and one non-interactive projected name bubble using the existing asset registry and shared structure picker (including path fallback). `rendering/overlays.js` shares selection footprint geometry with a quieter hover style; scene caches one independent temporary outline without rebuilding static assets. Hover cancels on placement, demolition, patrol editing, modal dialogs, camera changes, pointer leave, touch and hidden tabs; selected objects keep their existing outline. No save or simulation changes. Browser visual verification outstanding.

### CONSTRUCT-03 · Shared authored track construction

`assets/tracks/presets.js` registers named preset circuits with a single `ParkTrackCore.placementTimeline` per circuit. Assets select one with `construction:{profile:'track',trackPreset:'skyloop'}`. Renderer progress and positional `track_land` cues resolve that same timeline; no Skyloop-specific checks in either shared path. Configurable group count, stagger and duration retain the shader's fixed contact/drop timing. Skyloop geometry, 24 contact cues, 3.32 progress range, construction timing and ride operation remain unchanged. Splash Ride's player-authored track, saves, audio mixer limits and readiness are unchanged. Synthetic second preset covers distinct timeline duration, rotations, cue crossings and renderer progress. Browser/audio verification outstanding.

### CONSTRUCT-04 · Scenery placement profiles

`assets/registry.js` resolves explicit `placementEffect` (grow/drop/none) before Nature tag and scenery category defaults. Non-Nature scenery defaults to a 650 ms drop from 1.35 world units above its finished position with a subtle settle; Nature retains the existing 1.4 s growth. `rendering/scenery-growth.js` retains the existing API, real-time scheduler, 24-object limit, cached mesh and first-frame timing; both effects share row stagger and Placement animations. Temporary geometry now respects the same paved-scenery elevation as the static batch. No new audio, save fields, construction timers or gameplay changes. Desktop/mobile appearance still requires live verification.

### Kraken · Radial-wave thrill ride

A 10×10 octopus ride with eight lifting arms, two upright seats per arm, independent counter-rotating head, 24-second ride cycle and smooth return to rest. `rides.js` provides the common radial-wave pose shared by moving meshes and passengers; `assets/models/rides/spinners.js` supplies the themed platform, construction site, preview and three lazy cached moving templates. Normal queue/front entry and rear exit, maintenance and closure. Kraken costs $9,500 to build, $10 admission and $2,400 for the blueprint, with 5,400 research work after Ferris blueprint acquisition. Ages 12–64. No save schema changes; live visual and balance verification outstanding.

### Temporary desktop debug panel

`debug/debug.js` owns the left-side temporary panel and all test commands. Desktop (fine pointer/hover, width >760px) only, in an active park. Add $100,000 to current cash; queue 500 direct ordinary gate arrivals at five per 250 ms while simulation runs, waiting for connected gate access and room under 536 total guests; ordinary traffic cap is unchanged. No mass vehicle creation or special guest behavior. Unlock all grants currently locked public asset IDs using existing saved grants without changing research completions, milestone awards or blueprint purchases. Cash and grants persist if the test park is saved; guest queue is transient and clears on park changes. Disable/remove by removing debug/debug.js script from HTML and matching offline precache entry (bump cache); app hooks are optional. Browser verification outstanding.

### PERF-01 · Desktop profiler

The optional `debug/performance.js` module owns live statistics, a 10-second capture and copy report. `debug/debug.js` hosts Cheats/Profiler tabs. CPU timings separate visitor/activities, staff, research, HUD, world submission, crowd CPU geometry, crowd upload, shadows and thought/overlay UI; nested timing values are subtracted in display. Average CPU timings are per callback, FPS is rendered frames per elapsed second, frame percentiles use rendered intervals. Visible people means actually submitted characters, not camera-frustum visibility. Reports include triangle counts, draw calls, buffer MiB, upload MiB/s and settings. GPU execution time is not measured; no synchronous GPU stalls are introduced. Diagnostic switches bypass visitor+ride simulation, people meshes, walking motion, people contact shadows, thought bubbles and moving ride meshes; switches reset on park changes and do not persist. No performance improvement claimed. Browser/device verification outstanding.

### PERF-01A / PERF-02 · Frame scheduling and CPU crowd optimization

One RAF owner: in-frame invalidation cannot enqueue another callback; the end of the frame schedules once, and wake timers use the same guard. Profiler reportVersion 2 distinguishes callbacks, render submissions, unique rendered timestamps and duplicates; FPS and frame intervals use the same unique timestamps. CPU timing remains per callback. The optimized crowd path specializes the ordinary unlit walking/still loops, hoists pose and trigonometric calculations, caches Float64 walking weights by immutable template and reuses scratch arrays/sets. Hidden guests retain cached templates until departure. Original per-vertex loop remains accessible via Profiler > Optimized CPU crowd (off = original). Both use identical vertex layout, mesh counts, animation equations, buffer submission and simulation. No LOD, culling or GPU instancing yet; upload volume remains essentially unchanged per submitted frame. Focused byte-parity and duplicate-frame accounting tests; browser performance must be measured on-device.

Major Plan 9 — Large Crowds & Rendering Performance: see [the phased roadmap](ROADMAP.md#major-plan-9--large-crowds--rendering-performance) and the Arcade Developer Mode Ideas plan. PERF-01/01A/02 implemented; corrected A/B captures pending. PERF-03–07 planned. Historical captures and benchmarking protocol retained in the roadmap. Documentation/Ideas only; no game version change.

### PERF-03 · Off-screen character culling

`rendering/camera.js` snapshots the actual orthographic drawing-buffer projection and supplies a conservative sphere visibility predicate with eight-pixel padding. `rendering/crowd.js` rejects render-eligible guests/staff before template lookup, vertex transforms or uploads; a 2.5-world-unit radius scaled for larger characters encloses current bodies, walking offsets, seated poses and equipment around the live position. Orthogonal ride bases preserve the envelope. Depth is intentionally not culled; invalid positions/bounds fail open. Off-screen templates remain cached until departure, and all-culled crowds skip buffer upload. Default on, desktop Profiler > Off-screen culling compares unchanged geometry against full submission. Reports expose eligiblePeople, culledPeople and visiblePeople (submitted). Simulation, UI, contact shadows, geometry, saves and prices are unchanged. Real browser edge/performance verification pending.

### Debug crowd stress batches

Desktop Cheats supports +500, +1,000, +2,000 and +5,000 extra visitors in batches of 5/10/20/50 every 250 ms (~25 seconds at normal frame cadence). One pending request at a time; no multi-batch catch-up. The debug-only active visitor ceiling is 5,036 (ordinary desktop traffic still 36); a request is reduced to available headroom at start, and progress shows the actual requested total, spawned count and current active count. Ordinary arrivals/departures, gate connectivity, simulation pause and park reset retain their behavior. Cancel stops remaining arrivals without deleting existing guests. No new save fields, renderer changes or normal population cap changes. Browser-scale performance not yet measured.

### PERF-04 · Experimental GPU crowd foundation

`rendering/gpu-crowd.js` lazily detects ANGLE_instanced_arrays, OES_texture_float and vertex texture support. In ambient-only graphics (Performance preset), groups exact local character templates by vertex count and stores original position/color rows in 32-slot float atlas pages. Shared vertex-index streams and 32-byte instances carry position, heading and walking phase; GPU reconstructs original world vertices. No cosmetic quantization or shared clone geometry. Only pages with two or more visible compatible instances are submitted; unsupported poses, singleton groups, allocation failures, 96 MiB atlas budget overflow and perspective POV or directional/reflection/ground graphics remain on CPU. Off-screen cache retained, departed slots reclaimed, empty pages released, resources cleared on menu/toggle/context loss. Profiler experiment defaults OFF; reports CPU/GPU counts, atlas memory, batch counts and instance/template upload bandwidth. GPU execution time still unmeasured. Mock GL validation only; real shader compilation, browser visual parity and throughput pending. PERF-05 owns complex seated/ride poses and enhanced lighting parity.

### PERF-05 · GPU pose and lighting parity (experimental)

The opt-in GPU crowd backend accepts valid seated and ride-basis poses, mobility aids and staff using 64-byte instances with full basis vectors and existing exact character templates. Walking eligibility and local seat lift mirror CPU packing. Orthographic and POV camera projection share the camera APIs. Ambient graphics retain two float atlas rows; directional sunlight/reflections use a third normal/shade row and the existing world shader source with transformed eight-bit octahedral normals. Character materials bypass ground texture; CPU fallback packs normals for reflections too. Adaptive atlas pages reclaim departed slots and evict wholly cold off-screen pages under the same 96 MiB ceiling. More unique characters or enhanced lighting can still exhaust the ceiling. GPU experiment remains off by default pending browser/visual/scale tests. No geometry, saves or simulation changes.

### Natural public-path walking

`simulation/visitors/walking-waypoints.js` derives stable independent pseudo-random personal offsets plus subtle tile variation, bounded to ±0.65 world units on a 2-unit tile. Waypoints are cached per visitor/target/network; no random draws in the frame loop, new route searches or collision/density logic. Registered facility access tiles and gate roots remain centered; external arrivals, queues and service-owned movement remain unchanged. Built-in heading stages opt in, external providers retain precise centers unless explicitly opting in. Destination previews use the same waypoint calculation. Save format and navigation graph unchanged. Visual and performance verification on device outstanding.

### Varied shortest public routes and GPU default

`simulation/visitors/route-choice.js` extends the shared breadth-first gate/facility routing maps with sparse equally-short alternate hops while preserving the canonical arrays. A stable visitor-ID/node hash chooses among cached hops at waypoint decisions. No extra searches, detours, collisions or crowd awareness; service-owned motion remains unchanged. Built-in heading activities declare `publicRoute`, and other activity providers can opt in. Route previews use the same hash. Desktop Debug > Profiler > Randomized shortest routes defaults on; off restores canonical hops on subsequent decisions, preserving current segments. GPU crowd rendering now defaults on for supported devices including outside Debug, with existing fallback and an off switch in the desktop profiler. GPU performance validated on the owner's desktop, mobile and full visual parity still outstanding.


### PERF-06 · Character mesh LOD

Character templates cache high/medium/low tessellation variants per guest and pose. High detail is unchanged; medium caps curved primitives at 6 segments/3 rings and low at 4/2, retaining colours, clothing, tools and proportions. The crowd renderer selects by estimated CSS-pixel body height (32/12 pixels, 15% hysteresis), with conservative perspective sizing. Selected people, ride passengers and mobility aids stay at full detail. CPU and GPU share the same templates and walking transforms. Debug Profiler > Character LOD defaults on; disable to compare full detail. Captures include per-tier people and triangle totals. No simulation, save or global quality changes. Browser, mobile and controlled performance validation outstanding.


### PERF-07A · Construction & placement optimization (planned)

Major Plan 9 now includes four independently copyable sub-phases in Arcade Ideas and [ROADMAP.md](ROADMAP.md#perf-07a--construction--placement-optimization): scoped invalidation and placement profiling, chunk-based static mesh caching, scenery/path animation completion, and custom track/preview caching. Schedule them before final PERF-07 scale validation. Source inspection identified broad revision-driven rebuilds and repeated static-mesh updates on staggered effect completion; device timings are not yet measured. Roadmap-only update: no runtime optimization or gameplay change in this commit.


PERF-06 follow-up (v0.5.189): ordinary camera-driven LOD transitions use a circular per-render budget of 12 people, including cached variants. First appearances and protected details remain immediate; CPU fallback on the same draw does not consume a second budget. Pending work schedules presentation frames even when paused. Profiler reports total/peak transitions and remaining pending count. Existing world model detail switching and newly revealed uncached characters may still cause zoom hitches; device measurement outstanding.


PERF-07A.1 foundation: `simulation/placement/change-scope.js` owns explicit committed-placement change domains. Append-only passive scenery updates occupancy and scenery influence without resyncing navigation, facilities or staff; seating/operational scenery still syncs facilities. Queue and track edits reuse public graph arrays but refresh facility routes. Scene caches moving rides, queue links, access arrows and water separately; full/destructive operations remain conservative. Debug capture includes event/stage timings, rebuild counts/total/peak times, max frame interval and peak frame upload. Full static chunking and placement animation handoff remain planned; device measurements outstanding.


PERF-07A.2 foundation: `rendering/static-chunks.js` caches placed-object meshes by 8×8 tile anchor chunk and compares ordered object identity and visual dependency snapshots. Whole footprints are never split. Unchanged chunks retain GPU buffers during placement/selection/effect completion; queue signatures and paving dependencies invalidate affected chunks. Full layout mutations and model profile changes still conservatively regenerate all chunks. Track channels/access aprons are separately cached by layout/profile; path effects have their own key. Shadow pass draws the same chunks. Captures now distinguish chunk rebuilds, detail and path-effect rebuilds. Owner baseline: Enhanced, 911→928 objects, 14 guests, 12 full static rebuilds totaling 6167.8 ms, peak 617.1 ms, max frame 666.9 ms; no other placement mesh domains rebuilt. Post-change device benchmarks, visual parity and chunk size tuning remain outstanding.


PERF-07A.2 zoom follow-up: owner Enhanced placement capture (904→940 objects, 0 guests) reached 59.98 FPS, 18.1 ms peak static rebuild and 16.9 ms maximum frame interval. Separate zoom-in capture (1426 objects, 2035 guests) rebuilt all 56 chunks in 426.7 ms; maximum interval 466.8 ms. Profile-only static changes now use a one-chunk-per-frame budget, retaining old drawable meshes and coalescing reversals. Real content changes and full-layout invalidation remain synchronous. Profile-only channel/apron detail updates run separately after chunk transitions. Debug reports profile rebuild/peak/pending counts. GPU atlas pressure (96 MiB, 897 CPU instances) remains separate; device revalidation pending.


PERF-07A.2 optional world LOD: automatic static detail switching defaults off, including when debug is unavailable. Debug → Profiler → Automatic world LOD (buildings & scenery) enables the existing staggered transition and hysteresis. Fixed mode retains selected Low/Balanced/High and smooth shading at every zoom; toggling from distant mode restores the selected profile once. Character LOD is independent and defaults on. Restore default switches/park reset restores world LOD off. No extra meshes retained; device A/B validation pending.


Thought bubble optimization: `ui/visitors/thought-bubbles.js` owns active change events, three-second real-time expiry (2.4s hold, .6s fade), 100ms candidate scans, 24 desktop/12 portrait ordinary cap plus selected visitor, and a bounded DOM pool. Visitor observation is opt-in and catches provider writes to the existing enumerable thought field without changing decisions. Hidden/disabled/reset clears state. Camera snapshot shares canvas rect and trig per paint; visible bubbles still move each presentation frame. Profiler reports candidate/projection counts and active/visible gauges. Owner baseline at 4×, ~2000 visitors: thoughts 2.26ms/frame; device comparison pending.


Mechanics guide refresh: ui/guide/park-guide.js documents current guest needs, queue patience, walking/scenery, ride and carnival operation, automatic repairs, staff jobs, research/discovery/blueprint acquisition, Skyloop retrofit installation, milestones, calendar/lighting, POV and thought display. No gameplay or saved-state changes; existing guide layout and condition legend retained. Guide regression checks current topics and HTML/offline script alignment.


Mechanics accuracy review: cross-checked guide prose against needs, ride operation, repair/job, research, retrofit and service implementations; distinguish boredom from its mood penalty, plaza from generic frontage, simulation seconds from park minutes and real-time UI, and closure refunds from completed rides. Added indoor capacity/duration and closure/clock cards. Corrected stale scientist role description. Guide regression checks live definition prices, duration, multiplier and lab/carnival metadata. Documentation only; no rules changed.


VISITOR-01/02: `simulation/visitors/behaviour-settings.js` centralizes age profiles, arrival needs, personality variation, departure, needs/happiness, pace, queue and recreation defaults. `recreation-policy.js` exports pure distribution/selection over available channel offers. Essential services/rest stay ordered; optional shopping, carnival, rides and exploration compete once per decision with a six-simulation-second retry interval. Age-specific shopping/carnival traits use continuous personality variation. Gift-shop claims account for visitors in transit, expire after 45 simulation seconds and release on admission, interruption or lost access. Existing service ownership, ride/carnival APIs and paths retained; no saved settings or lab UI yet. Initial weights are provisional for owner tuning. Device validation pending.


VISITOR-03: desktop Debug → Visitors expands to 950px where space permits. Lazy `debug/visitor-lab.js` and scoped CSS provide test needs/budget/mobility, age profile and recreational channel sliders, exact conditional next-choice bars and four-age comparison. Uses `simulation.previewVisitor` on a fresh median-profile hypothetical visitor at the first connected gate, actual read-only service/rest/recreation offers and current capacity/price/access. Preview excludes custom providers, is event-driven, and never reserves, mutates or samples simulation RNG. Draft edits only take effect through Apply; age changes affect newly spawned visitors, channel decisions affect subsequent choices, session-local until reload/new park. Revert and load defaults into draft available; population sampling, presets and export/import remain VISITOR-04. No changes to saves or default balance.

Visitor Lab review: preview suppresses shopping after an unsuccessful essential-service attempt, matching the live shop cooldown; the destination list is labelled specifically for services and rides.


Visitor Lab review: reset debug scroll on tab changes; no layout, save or default balance change. Added focused 80-visitor mixed-arrival simulation, real Chromium saved-park/slider/apply/compact-panel/arrival/portrait checks, and explicit browsing tuning in the legacy cancellation fixture. Focused visitor tests run before global portal checks so an unrelated failure does not suppress them. Browser/device verification pending at commit time.


Shared gameplay limits: `simulation/limits.js` declares opt-in, immutable named caps with units and `maximum`, `remaining`, `check` helpers. `ParkModel.limits` exposes them to UI/docs. Each ride's owned queue chain is capped at 64 actual queue tiles including the entrance tile, regardless of the number of segments. Public paving clicked as the endpoint is not counted. The existing public path selection remains 64 × 64 tiles, not a global path cap. Preview, commit and endpoint move share queue planning. Older over-limit saves remain loadable and operable; no new extension is allowed until below the cap. No new UI panel or save migration.


Queue preview counter: authoritative queue planning supplies current/proposed/maximum/over metadata, including rejected proposals. Existing cursor hint shows the total in red over the cap; placement status also shows the count for touch. No save or public path changes.


Visitor Lab Queues tab: shared normalized queue tuning exposes tolerance multiplier, check interval and retry cooldown, plus the existing per-age patience setting. Read-only forecasts use real ride appeal and median starting patience, independent of gate connectivity. Display first abandonment-check threshold and conditional chance at test wait for all four ages. Applying changes affects new guest patience, new queue-entry tolerances, subsequent check intervals and exit cooldowns; existing stored thresholds stay intact. Defaults, saves, ride operation and other UI unchanged.


Visitor Lab copy report: explicit Copy settings / report exports a versioned JSON snapshot of all editable draft age/channel/queue fields, active balance, test scenario and read-only age-group activity and queue forecasts. Draft values may be exported without applying them. Clipboard fallback is a selectable text area. No visitor records, save data, gameplay modifications or background sampling.


VISITOR-04: debug/visitor-population.js owns seeded paired population forecasts, scenario presets, cumulative queue forecasts and validated portable settings. Debug Visitors → Population samples 100–10,000 hypothetical arrivals in cancellable batches of 25, compares active/draft expected shares and age groups; pause for stable offers. No whole visits, competing capacity, live RNG or spawning. Named browser-local presets (20 maximum), validated JSON import into draft, population report export and Info guide. Defaults and saved parks unchanged. Browser verification pending.

Major Plan 3 revised: OPS-03 now owns optional stationary ride attendants and a shared ride-local qualification modifier, initially queue tolerance only. Keep present automatic rides operable without staff, use declared post anchors and existing safe access/welfare/payroll/dispatcher, cache active coverage, and defer booth/model changes. All jobs must work with the current always-available policy. Final OPS-09 alone owns schedules, time triggers, attendance, safe checkout/return and shift coverage; job providers must remain clock-independent and resumable through the shared dispatcher. Preserve patrol/post/job intent rather than holding live overnight reservations. OPS-04/06/08 and RES-10 do not require shifts.


OPS-03A/B — v0.5.258: hire ride attendants through the existing Recruitment Centre; five qualifications use the existing payroll and welfare. Skyloop declares one optional visible exit-side station post using model-centred coordinates, standing height, facing and safe approach. `simulation/staff/ride-attendant-posts.js` registers stationary jobs with the shared dispatcher; route maps rebuild only on network sync. Workers occupy one post, leave safely when closed, unpaid, dismissed or taking a break, and are reassigned through existing logic. No queue modifier, required staffing, ride geometry, shift or save schema change. OPS-03C/D remain planned; browser/device verification pending.


OPS-03C/D — v0.5.261: `simulation/staff/ride-attendant-posts.js` owns frozen bounded qualification modifiers (1.00/1.05/1.10/1.15/1.20) and stable per-post coverage observations attached to live ride records. Shared dispatcher assignment/phase notifications refresh coverage; constant-time reads validate current worker eligibility, welfare, payroll, qualification, access and shared operational state. Queue admission snapshots the multiplier into the existing tolerance, leaving capacity, prices, cycles, retrofits and existing queue visits unchanged. The existing ride inspector shows assigned employee, stars, status and active bonus. No new save data, per-frame roster scans, shifts, required staffing or model changes. OPS-03 implemented; live browser/device verification pending.


CORE-15A/B — `simulation/visitors/recreation-policy.js` owns immutable ordered recreation definitions, weights and labels; `urgency.js` derives probabilities from the supplied recreation distribution and exports service labels. `debug/visitor-population.js` combines these labels for both population forecasts and `debug/visitor-lab.js`. `ParkRecreationPolicy.create([...ParkRecreationPolicy.channels, definition])` creates an isolated setup-time policy; the live game still uses the built-in policy. CORE-15C must wire each simulation's policy into live offers, admission and preview (and expose it as `simulation.recreationPolicy` for Lab labels). No scheduler, facility, save or tuning changes. CORE-15D full seeded gameplay and device profiling remain outstanding.

PWA-UPDATE-01 — v0.5.263: `park-install.js` owns update status and explicit reload; `park-sw.js` validates the requesting scoped window and refuses early activation while another game window is open. Installation still requires the entire shell and activation deletes only older same-scope caches. No save writes, update polling or game-loop changes. Focused lifecycle fixtures cover pending/downloaded releases, other-window refusal, first-install/other-tab controller events, offline failure and menu-only reload; installed browser/device verification remains pending.


OPS-03A–D review — v0.5.264: stationary assignments revalidate safe entry and eligibility on each active job step; closed/invalid posts cancel approaches or retrace the service corridor immediately. Attendant posts declare `usesQueue:false` so empty queue edits remain independent of the occupied exit-side post (building and connected exit protection remain). Reuse route maps across facility-only syncs with unchanged public graph arrays. Interpolate authored service waypoint heights during walking without changing ordinary flat path logic. Existing queue tolerance snapshots, optional operation, payroll, welfare and save formats remain intact. Prior GitHub CI passed the OPS-03, queue patience, inspector, job provider, payroll, welfare, research staffing, roadmap and offline asset checks; unrelated repository failures and live visual verification remain outstanding.


OPS-03E/F — v0.5.265: `simulation/staff/assignments.js` owns optional persistent provider/asset/owner assignment references, exclusive claims and validation. Permanent intent is independent of occupancy; breaks and closures retain the claim, dismissal/removal clear it, moves remap it. Old saves remain automatic. `crew.assign`, `clearAssignment`, `assignmentTargets` and `assignedAttendant` expose the UI-independent contract. All seven public operational rides and two legacy layouts declare authored exit-side posts; no new meshes. Walk-up rides accept attendants but have no queue tolerance effect. G/H remain planned; recruitment selection and nearest-job correction are not included. Visual clearance/device testing pending.


OPS-03G/H — v0.5.267: `ui/staff/assignment-selection.js` owns the temporary paused selection session; the existing placement tool registry and footprint overlay highlight only reachable vacant posts. Hiring closes recruitment, selection or skip returns to the same recruitment tab without advancing the clock. Existing staff can assign/reassign via their inspector; ride inspector assigns a hired worker to a vacant post or pins its current automatic occupant, and clears permanent intent back to automatic. Occupied posts are not forcibly replaced. `simulation/staff/dispatch-choice.js` provides worker-first nearest reachable job matching for opted-in attendants only; existing provider ordering and finite repair priorities remain. Existing assignments and occupancy rules, queue snapshots, saves and shifts remain unchanged. Desktop/mobile visual and performance verification pending.


OPS-03H.1 / walking balance — v0.5.271: `ui/staff/assignment-selection.js` owns a native hire confirmation (Yes selects the existing green-footprint mode; No/Escape retains recruitment and automatic intent; existing assignments are preserved on cancel). Already hired attendants have an Assign/Reassign action on their recruitment cards. No eligible posts disables Yes with an explanation. Opening the prompt precedes applicant repaint and the clock remains paused. Shared `behaviour-settings.js` walking stamina rates are now -0.13 visitor and -0.24 staff points per simulation second (about 75% lower); shopExit inherits walking, all other needs and stamina profiles unchanged. Existing save values, personality scaling, staggered needs scheduling, ride benefits and shift plans unchanged. Live device verification pending.


Walking balance — v0.5.272: visitor walking, shop exit and staff walking now derive their base stamina consumption from one `walkingStaminaRate` constant in `simulation/visitors/behaviour-settings.js` (-0.13 points per simulation second). Staff and visitor hunger/thirst/toilet rates, personality multipliers, pace rules, rest, queue and work profiles remain independent. No new settings, save fields or runtime processing.

OPS-04B–G (v0.5.297): Engineering uses the shared staff dispatcher and condition profiles. Mechanical rides, the Garden Restaurant and Water Blaster Race support service and repair jobs. A mechanic closes admissions only after reaching the work site. Progress and work-weighted service quality persist, while the ownership of active closures and staff routes is rebuilt on load. Qualification changes work speed and service quality. Connected depots are optional six-position standby sites. Use the existing asset configuration dropdown for per-building policy overrides and Staff Management or the Depot inspector for the park policy. The Depot displays bounded engineering history and measures ride availability over sampled scheduled ride minutes.


LITTER-01 and LITTER-02B–E: Takeaway purchases create transient waste after their authored walking-consumption timer. Visitors use bounded path-step searches and atomic bin deposits. Discarded waste is saved as sparse typed ground-mess records. Visible litter and janitor cleanup are planned.
