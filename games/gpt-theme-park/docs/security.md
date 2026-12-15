# SEC-01 security simulation

## Ownership

| Module | Responsibility |
| --- | --- |
| `simulation/security/definitions.js` | Stable incident types, behaviour profiles, weights, severity and park-time balance |
| `simulation/security/incidents.js` | Occurrences, reports, guard job targets, witness effects, warnings, expiry and statistics |
| `simulation/security/coverage.js` | Moving guard index and extensible detection and deterrence categories |
| `simulation/staff/requested-jobs.js` | Bounded public-path route search for the shared dispatcher |
| `simulation/visitors/visitors.js` | Spawn traits, visit-time checks, family membership and requests for safe departure |
| `assets/staff/catalogue.js` | Guard applicants, qualification levels and wages |

Pass `securityOptions` to the visitor simulation to enable SEC-01. The app registers `visitors.securityResponse` as a job provider and shares `visitors.securityIncidents.coverage` with the crew. The Visitor Lab and isolated simulations can omit the option. Guards use the existing public path graph, payroll, welfare, employee saves and patrol intent. Existing saves need no migration. Occurrences, guard claims, warnings and effects are visit state and reset with the visitor population when a park is reopened. Deliberate litter persists through the existing ground-mess save path.

The default traits are weighted 75/20/4/1. Checks are staggered over 20 park minutes, with a 90-minute cooldown after an incident. Happiness, boredom, waiting frustration and physical discomfort can raise the chance. Rate calibration uses a 360-minute visit and provisional balance. Actual admissions rates vary with visit length, guest conditions, activity availability and coverage. Visitors witness events within two tiles. The incident applies a small immediate mood effect and temporary physical discomfort to at most eight witnesses, with an independent witness cooldown. Memories record the witnessed event or the guard's decision. The existing rating samples the affected mood, including completed-visit feedback.

## Add an incident type

Add a definition to the built-ins, or call `visitors.securityIncidents.registerIncident(definition)` once per park. Supply a stable lowercase ID, a label and severity from 1 to 3. A positive `weight` makes it eligible for autonomous selection. Zero weight allows explicit `report(id, guest, options)` calls through the same occurrence and deterrence rules. Optional `eligible(context)` filters the selection, `participant(context)` names a second guest, and `apply(context)` performs an action through the owning subsystem. Return false if the action failed. The context contains the guest, public tile, queue-attempt flag, nearby eligible counterpart and the shared litter callback. Keep asset-specific effects in their owner modules.

Queue jumping records a failed attempt at a busy line without changing position or admission order. Altercations identify a nearby second guest and assign responsibility to the initiating visitor. An active occurrence has a park-session ID and a fixed incident location. The provider intercepts targets on public paving, releases invalid assignments and can retry them when a guest returns from an activity. Queue occupants can be contacted near the public entry. One claim per occurrence is enforced by the staff dispatcher. The job uses the existing movement and safe-welfare interruption contract. Expulsion sets a departure reason, removes queued family members through the normal reverse queue lane and lets occupied rides finish. Car families are asked to leave together.

## Add a coverage category

Call `coverage.registerCategory({id, query, operational, capacity})` once per park. The query receives tile coordinates, a reusable output object and effective source capacity. It writes a detection boolean and the strongest eligible deterrence value for that category. Store source positions in a spatial index and evaluate power, office capacity and other constraints in the category hooks. The shared service combines different categories multiplicatively and skips sources at zero operating capacity. Guard bands are 80%, 50%, 20% through 5, 10, and 15 tiles using circular tile distance. Guard detection reaches five tiles. Visitor reports may detect incidents even when no staff are on duty.

`statistics()` and `coverage.query(tile)` return frozen snapshots. The Cheats debug tab refreshes incident totals once per second. At most 32 incidents and 32 historical outcomes are retained. Dispatch considers at most two requests per dispatch and stops each route search after 4,096 public nodes. It retains only the winning route. Guards update coverage as part of their existing tick. Witness lookup uses the public-tile visitor index maintained by the existing visitor traversal.

## SEC-02A office capacity and guard appearance

`assets/staff/catalogue.js` declares optional uniform details consumed by `assets/models/characters/staff.js` and `equipment.js` in cached meshes. `securityOffice:{cameraCapacity:10}` is validated asset metadata, not a save field. `simulation/security/offices.js` owns derived office membership, connected frontage, operational/power eligibility and aggregate capacity. The app calls `sync` after world rebuilds and `sample` at existing operations refreshes (including manual closure); `capacity()`, `info(build)` and `snapshot()` are read-only cached queries. `powered(build)` defaults true under current municipal supply. SEC-02B must use this service for deterministic per-office camera assignment and invalidate static coverage when capacity or operational state changes. No cameras or deterrence are registered by SEC-02A.

The current Security Office uses layout 2 (7×5 tiles). The original 4×3 office is restored as `security_office_legacy`, retaining the same capacity and utility metadata; moving it uses the shared validated relocation contract to upgrade to the larger layout.

## SEC-02B manual CCTV links

`simulation/security/cameras.js` owns camera link validation, cached camera/office observations and static coverage. `securityOfficeKey` is the explicit persisted coordinate-owner reference; the model copies it during save restoration and camera relocation, removes invalid references on load, and clears links on office demolition. The app remaps references on committed office relocation, including legacy upgrades. Closing an office preserves links but disables all affected coverage. The `targets`, `assign`, `info`, `assigned`, `active`, `camerasFor`, and `feedPose` methods support placement, inspectors and future feed UI. The camera category registers once per park with SEC-01; the tile coverage cache changes only when the active set changes. The camera model faces local +Z and has saved rotation, lens height and pitch metadata. Coverage is radial gameplay abstraction, not a raycast or camera frustum. Existing utilities meter completed operational cameras, including standby units without an active link; the current power supply is unlimited. The future SEC-02C feed window must only render while open.
