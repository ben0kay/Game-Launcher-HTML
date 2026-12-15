# Medical incidents and first aid

MED-01 uses the visitor activity planner, ride discharge event, shared public-path job dispatcher and park-time clock. Medics are available in the Recruitment Centre at five qualifications. Their payroll, welfare, appearance and patrol configuration use the shared staff catalogue. Minor injuries can be treated on any connected public path.

| Severity | Weight | Required medics | Enabled |
| --- | ---: | ---: | --- |
| Minor | 90% | 1 | Yes |
| Major | 9% | 1 | Yes |
| Critical | 1% | 2 | Yes |

## Register an incident

Call `visitors.medical.register(guest, {source: {type, id}, severity: 'minor'})` when a visitor is stationary at a reachable public tile and has safely exited their previous activity. The return value is the active incident, or null if registration is ineligible. An existing patient cannot be registered twice. For ride incidents, the source includes the placed ride key and asset ID. Future triggers can supply their own source types and stable IDs. Providers retain responsibility for completing or cancelling bookings and safely returning guests to public paving before registration.

`definitions.js` holds category defaults: thrill 0.05%, gentle 0.005%, children 0.0025% and scenic 0.001%. A ride's validated `capabilities.injuryRisk` value overrides its default and accepts zero. One seeded risk roll runs on completed passenger discharge using the saved medical RNG state. An injury draws severity from the same independent medical stream. The optional `riskModifier({guest, ride, asset})` defaults to 1 and lets future rules combine condition, upgrades or weather without changing the discharge event. Refunded or abandoned rides skip the event.

## Patient and job lifecycle

The managed visitor activity `medicalPatient` is the admission and movement boundary. The patient receives normal waiting needs updates, including staggered needs modes. Departure intent is retained until the patient is released. The public facility facade rejects admission while the patient is being held.

`incidents.js` registers a requested job provider with stable incident keys. The dispatcher compares reachable route travel times using each available medic's current walking speed and unfinished movement segment. The shared reverse search is retained by target and paving identity, and each dispatch advances a bounded number of nodes. The job claims the incident exclusively and owns approach and treatment. `assignmentChanged` publishes the current phase. `advance` adds qualification-adjusted park minutes and `complete` releases the patient. A three-star medic needs 20 park minutes. The multipliers for one through five stars are 0.75, 0.90, 1.00, 1.20 and 1.50.

Dispatch releases claims on dismissal, loss of funding, unsafe route or critical welfare breaks. Partial treatment survives interruption. With 120 cumulative park minutes awaiting care by default, the incident records an unmet outcome and releases the visitor. Closure releases immediately with departure intent. If paving becomes inaccessible, assisted release uses a reachable gate, or records the departure directly when no gate path exists. `medical.cancel(id, reason)` provides the same durable outcome accounting and releases the patient. Recent outcomes have a bounded session history. The save retains resolved and unmet totals.

## Save and extension contract

`persistence.js` validates the optional medical section, containing active patients, their stable IDs, source, tile, elapsed and waiting time, accumulated treatment and independent RNG state. Active patients are reconstructed on the first network sync. Employee claims are reconciled by redispatch, using the original treatment progress. The remaining ordinary visitors still follow the park's existing transient visitor lifecycle. Older saves can omit the medical section.

## MED-03 transport and recovery

The existing medical facility service exposes six stable bed slots through `facilities.medical.info(build)`. Emergency dispatch prioritizes critical, major and minor calls. A critical case's first medic stabilizes the patient while a second responds. A complete team reserves a bed at the nearest reachable centre and shares one route. `medical.transportPoses()` yields the group ID, position, heading, movement flag and patient/medic offsets for presentation.

The `medical-centre` staff provider uses a single on-duty medic to cover occupied beds. Recovery is qualification-adjusted within 1–2 park hours for major cases and 3–5 hours for critical cases during uninterrupted care. Progress pauses without a medic. After three park hours without care, the centre discharges the patient with assistance. A reserved bed is released on interruption. Transport resumes through normal dispatch or uses bounded assisted departure. Critical patients leave after discharge.

Use the medic inspector to assign a centre or set a patrol. Emergency jobs can interrupt care and standby, and staff resume their duties through the normal dispatcher. A saved centre assignment and bed claim reconcile by placed building identity and slot. An interrupted or loaded transport rebuilds the team and route from the last public node, preserving the patient position and stabilization. Occupied beds restore recovery progress and require a newly dispatched medic.

Use Debug → Cheats to trigger a minor, major or critical injury on public paving.
