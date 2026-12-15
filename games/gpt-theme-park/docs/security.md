# SEC-01 security simulation

## Ownership

| Module | Responsibility |
| --- | --- |
| `simulation/security/definitions.js` | Stable incident types, behaviour profiles, weights, severity and park-time balance |
| `simulation/security/incidents.js` | Occurrences, reports, guard job targets, witness effects, warnings, expiry and statistics |
| `simulation/security/coverage.js` | Security aggregation and guard adapter for the [OPS-10B dynamic index](dynamic-influence.md) |
| `simulation/staff/requested-jobs.js` | Bounded public-path route search for the shared dispatcher |
| `simulation/visitors/visitors.js` | Spawn traits, visit-time checks, family membership and requests for safe departure |
| `assets/staff/catalogue.js` | Guard applicants, qualification levels and wages |

Pass `securityOptions` to the visitor simulation to enable SEC-01. The app registers `visitors.securityResponse` as a job provider and shares `visitors.securityIncidents.coverage.influence` with the crew. The Visitor Lab and isolated simulations can omit the option. Guards use the existing public path graph, payroll, welfare, employee saves and patrol intent. Existing saves need no migration. Occurrences, guard claims, warnings and effects are visit state and reset with the visitor population when a park is reopened. Deliberate litter persists through the existing ground-mess save path.

The default traits are weighted 75/20/4/1. Checks are staggered over 20 park minutes, with a 90-minute cooldown after an incident. Happiness, boredom, waiting frustration and physical discomfort can raise the chance. Rate calibration uses a 360-minute visit and provisional balance. Actual admissions rates vary with visit length, guest conditions, activity availability and coverage. Visitors witness events within two tiles. The incident applies a small immediate mood effect and temporary physical discomfort to at most eight witnesses, with an independent witness cooldown. Memories record the witnessed event or the guard's decision. The existing rating samples the affected mood, including completed-visit feedback.

## Add an incident type

Add a definition to the built-ins, or call `visitors.securityIncidents.registerIncident(definition)` once per park. Supply a stable lowercase ID, a label and severity from 1 to 3. A positive `weight` makes it eligible for autonomous selection. Zero weight allows explicit `report(id, guest, options)` calls through the same occurrence and deterrence rules. Optional `eligible(context)` filters the selection, `participant(context)` names a second guest, and `apply(context)` performs an action through the owning subsystem. Return false if the action failed. The context contains the guest, public tile, queue-attempt flag, nearby eligible counterpart and the shared litter callback. Keep asset-specific effects in their owner modules.

Queue jumping records a failed attempt at a busy line without changing position or admission order. Altercations identify a nearby second guest and assign responsibility to the initiating visitor. An active occurrence has a park-session ID and a fixed incident location. The provider intercepts targets on public paving, releases invalid assignments and can retry them when a guest returns from an activity. Queue occupants can be contacted near the public entry. One claim per occurrence is enforced by the staff dispatcher. The job uses the existing movement and safe-welfare interruption contract. Expulsion sets a departure reason, removes queued family members through the normal reverse queue lane and lets occupied rides finish. Car families are asked to leave together.

## Add a coverage category

Call `coverage.registerCategory({id, query, operational, capacity})` once per park. The query receives tile coordinates, a reusable output object and effective source capacity. It writes a detection boolean and the strongest eligible deterrence value for that category. Use the OPS-10B service for moving staff and the existing camera cache for CCTV. Evaluate power and office capacity in the category hooks. The shared service combines different categories multiplicatively and skips sources at zero operating capacity. The guard profile in security definitions supplies both channels. Guard bands are 80%, 50%, 20% through 5, 10, and 15 tiles using circular tile distance. Guard detection reaches five tiles. Visitor reports may detect incidents even when no staff are on duty.

`statistics()` and `coverage.query(tile)` return frozen snapshots. The Cheats debug tab refreshes incident totals once per second. At most 32 incidents and 32 historical outcomes are retained. Dispatch considers at most two requests per dispatch and stops each route search after 4,096 public nodes. It retains only the winning route. Guards update coverage as part of their existing tick. Witness lookup uses the public-tile visitor index maintained by the existing visitor traversal.

## SEC-02A office capacity and guard appearance

`assets/staff/catalogue.js` declares optional uniform details consumed by `assets/models/characters/staff.js` and `equipment.js` in cached meshes. `securityOffice:{cameraCapacity:10}` is validated asset metadata, not a save field. `simulation/security/offices.js` owns derived office membership, connected frontage, operational/power eligibility and aggregate capacity. The app calls `sync` after world rebuilds and `sample` at existing operations refreshes (including manual closure); `capacity()`, `info(build)` and `snapshot()` are read-only cached queries. `powered(build)` defaults true under current municipal supply. SEC-02B must use this service for deterministic per-office camera assignment and invalidate static coverage when capacity or operational state changes. No cameras or deterrence are registered by SEC-02A.

The current Security Office uses layout 2 (7×5 tiles). The original 4×3 office is restored as `security_office_legacy`, retaining the same capacity and utility metadata; moving it uses the shared validated relocation contract to upgrade to the larger layout.

## SEC-02B manual CCTV links

`simulation/security/cameras.js` owns camera link validation, cached camera/office observations and static coverage. `securityOfficeKey` is the explicit persisted coordinate-owner reference; the model copies it during save restoration and camera relocation, removes invalid references on load, and clears links on office demolition. The app remaps references on committed office relocation, including legacy upgrades. Closing an office preserves links but disables all affected coverage. The `targets`, `assign`, `info`, `assigned`, `active`, `camerasFor`, and `feedPose` methods support placement, inspectors and future feed UI. The camera category registers once per park with SEC-01; the tile coverage cache changes only when the active set changes. The camera model faces local +Z and has saved rotation, lens height and pitch metadata. Deterrence is radial; SEC-02B.1 detection uses a rotating horizontal sector, not a raycast or full camera frustum. Existing utilities meter completed operational cameras, including standby units without an active link; the current power supply is unlimited. The future SEC-02C feed window must only render while open.

## SEC-02B.1 shared rotating pose

The `securityCamera` descriptor owns `scanHoldSeconds`, `scanTurnSeconds`, `scanStepDegrees` (must divide 360), `viewAspect`, `viewOffset`, and optional `viewFov` in vertical degrees. If no override is supplied, `ParkPerspectiveCamera.resolveVerticalFov` uses the existing POV default. `horizontalFov` derives the horizontal angle from the same perspective projection and configured aspect. `feedPose` returns the actual lens position, pivot, heading, pitch, vertical FOV and aspect, and active status. The model's +Z faces -X at positive placed quarter-turns, matching the POV heading convention. Clock-based smoothstep turns use the same simulation time for detection and the shared moving head, with location-derived phase offsets and pause/speed support. Offline cameras return their placed heading. Candidate lists and maximum circular deterrence are cached by tile and active source membership. Detection tests only local candidates via a dot product against their current heading; each source evaluates trigonometry once per queried clock sample. No per-frame coverage rebuild or global guest-camera scans. A camera's own tile counts as detected; the horizontal cone does not simulate obstructions or vertical frustum visibility. Future feeds must use `feedPose` and its aspect rather than independent animation timers. The head uses one shared mesh with frustum culling; static pole, preview, ghost and construction retain the existing asset pipeline.


## SEC-03A management insight

`ui/hud/security-panel.js` consumes the live staff roster, `ParkSecurityCoverage.onDuty`, `incidents.statistics()`, office snapshots and camera info. The panel is sampled only when selected; its compact and maximized modes share one view. Guard rows use stable employee IDs for the existing staff focus action. Detection delay is calculated from retained detected incidents in park minutes; a park-wide security rating and arrival-to-intervention response time are not invented. SEC-03B/C retain spatial overlays, incident markers and additional response timing. No save changes.


## SEC-02C live CCTV monitor

The office inspector opens `ui/pov/cctv-panel.js`. It reads `camerasFor(office)`, `info` and `feedPose`; inactive cameras have no render work. The monitor runs on the existing park frame loop, captures at most one visible feed per scheduled interval, and gives enlarged mode the full selected budget. Low/standard/high set total 2/4/6 captures per second at bounded resolutions; this is not a per-camera frame rate. The shared scene draws into `rendering/pov/feed-target.js`'s reusable framebuffer, copies vertically corrected RGBA pixels to each feed canvas, and restores its normal camera/viewport/counters. CCTV omits selection tint and stencil shadow passes. Closing the dialog, replacing the park or returning to title releases the target. Hidden documents do not run the frame loop. The LIVE timestamp is park time; no video recordings or persistent state are produced. Actual geometry is visible but the existing directional detection approximation is unchanged. Browser/device and GPU readback cost verification remain outstanding.


CCTV artwork refinement (v0.5.453): the placeable model in `assets/models/facilities.js` uses the same catalogue lens height and offset as `feedPose`. The pole is static and the single cached camera head rotates about the existing tile pivot. Height 4.08, lens height 3.63 world units. The exterior checkpoint family is unrelated and unchanged.


CCTV assignment presentation (v0.5.458): the placement tool no longer pauses the park; manual speed and ordinary modal pause remain authoritative. `ui/placement/camera-link-overlay.js` projects the source and eligible office footprints into a viewport-clipped SVG, with an animated electric link to the pointer (or a visible office when no pointer is present). Existing green 3D outlines remain. Markers are hit-tested within the canvas placement interaction, not separate DOM buttons. Eligible target membership is refreshed on operational samples and at most every 250 ms otherwise; the camera service still validates assignment at commit. CSS effects stop and transient nodes are cleared when the tool closes; reduced motion suppresses animation. No simulation scans, timers or save fields added outside assignment mode.


v0.5.460: office markers use `securityCameras.assigned` (including assigned but inactive cameras) and `securityOffices.info.capacity` (declared slots, not active slots). The same transient SVG supports a read-only connected mode using `securityCameras.info(selectedCamera).office`. The selected connection remains green but is dashed and labelled when inactive. Selection, tool changes, modal visibility and park teardown hide or clear it; no persistent overlay or extra simulation timer.
