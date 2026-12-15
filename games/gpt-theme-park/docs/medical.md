# Medical incidents and first aid

MED-01 uses the visitor activity planner, ride discharge event, shared public-path job dispatcher and park-time clock. Medics are available in the Recruitment Centre at five qualifications. Their payroll, welfare, appearance and patrol configuration use the shared staff catalogue. Minor injuries can be treated on any connected public path.

| Severity | Weight | Required medics | Enabled |
| --- | ---: | ---: | --- |
| Minor | 90% | 1 | Yes |
| Major | 9% | 1 | MED-03 |
| Critical | 1% | 2 | MED-03 |

## Register an incident

Call `visitors.medical.register(guest, {source: {type, id}, severity: 'minor'})` when a visitor is stationary at a reachable public tile and has safely exited their previous activity. The return value is the active incident, or null if registration is ineligible. An existing patient cannot be registered twice. For ride incidents, the source includes the placed ride key and asset ID. Future triggers can supply their own source types and stable IDs. Providers retain responsibility for completing or cancelling bookings and safely returning guests to public paving before registration.

`definitions.js` holds category defaults: thrill 0.05%, gentle 0.005%, children 0.0025% and scenic 0.001%. A ride's validated `capabilities.injuryRisk` value overrides its default and accepts zero. One seeded roll runs on each completed passenger discharge using the saved medical RNG state. The optional `riskModifier({guest, ride, asset})` defaults to 1 and lets future rules combine condition, upgrades or weather without changing the discharge event. Refunded or abandoned rides skip the event. The configured severity weights are reserved for MED-03. Every generated injury in MED-01 is minor.

## Patient and job lifecycle

The managed visitor activity `medicalPatient` is the admission and movement boundary. The patient receives normal waiting needs updates, including staggered needs modes. Departure intent is retained until the patient is released. The public facility facade rejects admission while the patient is being held.

`incidents.js` registers a requested job provider with stable incident keys. The dispatcher compares reachable route travel times using each available medic's current walking speed and unfinished movement segment. The shared reverse search is retained by target and paving identity, and each dispatch advances a bounded number of nodes. The job claims the incident exclusively and owns approach and treatment. `assignmentChanged` publishes the current phase. `advance` adds qualification-adjusted park minutes and `complete` releases the patient. A three-star medic needs 20 park minutes. The multipliers for one through five stars are 0.75, 0.90, 1.00, 1.20 and 1.50.

Dispatch releases claims on dismissal, loss of funding, unsafe route or critical welfare breaks. Partial treatment survives interruption. With 120 cumulative park minutes awaiting care by default, the incident records an unmet outcome and releases the visitor. Closure releases immediately with departure intent. If paving becomes inaccessible, assisted release uses a reachable gate, or records the departure directly when no gate path exists. `medical.cancel(id, reason)` provides the same durable outcome accounting and releases the patient. Recent outcomes have a bounded session history. The save retains resolved and unmet totals.

## Save and extension contract

`persistence.js` validates the optional medical section, containing active patients, their stable IDs, source, tile, elapsed and waiting time, accumulated treatment and independent RNG state. Active patients are reconstructed on the first network sync. Employee claims are reconciled by redispatch, using the original treatment progress. The remaining ordinary visitors still follow the park's existing transient visitor lifecycle. Older saves can omit the medical section.

MED-02 building pass adds `trauma_centre` (10 × 9, six planned beds). Validated immutable `medicalFacility` metadata declares `capacity` and `severities`; shared public frontage supplies physical access. No patient admission, reservation, standby dispatch or bed occupancy is enabled yet. Use the existing facility/provider and coordinated job contracts when enabling these systems. MED-03 can extend the same incident lifecycle with explicit facility reservation, escort and admission states. The severity table already exposes priority and required staff count; coordinated assignment needs a matching shared staff reservation extension before enabling major or critical injuries. Existing active incidents and outcome IDs remain the medical record.

Use Debug → Cheats → Trigger minor injury to test a stationary visitor or the next safe public tile reached by a roaming visitor. Debug shows active cases, waiting visitors, assigned medics, ongoing treatments and cumulative outcomes. Visitor thoughts and the normal staff inspector show waiting, approach and treatment.

## MED-02B/C facility and visual preparation

`simulation/medical/facilities.js` registers the read-only `medical` provider in the existing visitor facility registry. `get(ownerKey,'medical')` exposes connected central frontage entry/exit, physical readiness, six immutable rotated bed anchors (`slots`), door position, and four rotated standby anchors. `facilities.medical.info(build)` supplies the same descriptor to the inspector. The model uses the declared standby anchors for painted forecourt marks. Beds are indoor logical positions, not rendered furnishings. The provider does not yet allocate or reserve beds, dispatch idle medics, construct route fields or admit any visitor. Occupied/reserved counts remain zero and `available:false`; MED-03 owns live claims, safe traversal and discharge. Public access comes from `ParkModel.frontageAccessTiles` (one/two central tiles for medical facilities); the existing frontage policy is unchanged for other assets. Major/critical generation remains disabled.

Medic uniforms use shared epaulettes, belt and cached `medicalKit` held-tool geometry. Waiting patients display a red cross, assigned patients an amber cross and active treatment a green cross. The normal bounded thought-bubble pool supports persistent state in change-only mode; hidden mode, decorative-motion settings and reduced-motion preference still apply. There is no new simulation scan or per-frame geometry rebuild.
