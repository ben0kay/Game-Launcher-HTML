# Medical response and Trauma Centre care

MED-01 through MED-03 are implemented. Recruit medics at the Recruitment Centre; all five qualifications share payroll, welfare, patrol, staff assignment and ordinary public-path movement. Medical incidents are nonfatal. MED-04A provides lightweight transport artwork; remaining MED-04 work owns management presentation; MED-05 owns additional risk/experience balance and scale verification.

## Injury and treatment balance

Only visitors assigned the independent 5% `injury-prone` lifetime spawn trait receive a seeded medical risk roll per completed passenger discharge, never per simulation tick. Conditional defaults for marked passengers are thrill 0.5%, gentle 0.05%, children 0.025%, scenic 0.01%. Validated `capabilities.injuryRisk` overrides the conditional default, including zero. The optional `riskModifier({guest, ride, asset})` defaults to 1. Ordinary visitors skip the roll and RNG advance; refunded or abandoned rides skip the event. An injury draws severity from the same separate saved RNG stream. Explicit registration and debug injuries remain independent of the trait. Trait distribution is provisional balance; the nominal aggregate default risk is half the old risk if riders have the same trait distribution.

| Severity | Weight | Medics | On-site baseline (park min) | Transport pace (world units/simulation second) | Staffed recovery (park min) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Minor | 90% | 1 | 20 | — | — |
| Major | 9% | 1 | 12 | 1.5 | 60–120 |
| Critical | 1% | 2 | 18 | 1.15 | 180–300 |

Qualification multipliers are 0.75, 0.90, 1, 1.20 and 1.50. Stabilization and first aid accumulate qualification-adjusted park minutes. Recovery draws a base duration on admission and adjusts its effective duration by the duty medic's qualification, clamped to the severity's range. Unstaffed time extends elapsed recovery. Up to 64 active cases and 64 recent session outcomes are retained; cumulative resolved and unmet counts are saved.

## Incident lifecycle and public API

`visitors.medical.register(guest, {source:{type,id}, severity:'minor'|'major'|'critical'})` registers a stationary visitor on reachable public paving after safe completion/cancellation of the previous activity. Returns the incident or null when ineligible. Ride sources also include asset ID. The managed `medicalPatient` activity prevents ordinary visitor decisions and facility admission while held, and uses the dedicated medical needs profile. Do not register someone still in a ride, queue, shop or other owned activity. `medical.cancel(id,reason)` resolves an ordinary waiting case or begins safe assistance/discharge for a transported/admitted case.

- Minor: exclusive requested job, stationary treatment, ordinary visit resumes.
- Major: one medic stabilizes, a reachable bed is reserved, the pair follows a shared path to the centre, and the patient is admitted to the bed. Discharge after recovery permits the normal visit or departure.
- Critical: first medic stabilizes and the second request is exposed when the lead reaches work phase; reserve a bed only when the team is assembled and stabilization is complete. The group follows one route. After admission both transport claims are released; successful discharge requests park departure.
- Requests are ordered critical > major > minor, with partially assembled teams preferred within severity and a rotating cursor. Dispatch can interrupt care/standby jobs, not other active response jobs. Existing work availability, payroll and welfare rules remain authoritative.

`incidents.js` owns incident creation, outcomes, statistics, requested-job hooks, thought IDs and the activity tick. `advanced-response.js` owns the advanced response, stabilization, transport, recovery, discharge and assisted-exit state machine. `definitions.js` owns risk, severity, pace and timeout settings. Normal response waiting is bounded to 120 cumulative park minutes; the advanced waiting counter excludes active lead stabilization. Once a bed is occupied, a separate 180 consecutive park-minute care timeout applies when no eligible duty medic is on post. Assisted movement has its own 180 park-minute timeout.

## Trauma Centre facility contract

The 10 × 9 `trauma_centre` uses frozen `medicalFacility:{capacity,severities,door,beds,standby}` metadata. Six logical beds and four painted standby anchors rotate with the building. Public access is through the central one/two frontage tiles. Interior beds are logical positions; patients are hidden from the crowd renderer during recovery.

`simulation/medical/facilities.js` owns the registered medical facility and staff providers. On network sync it caches sites and rotated poses. Route fields are lazy, reused while the public graph identity and entry are unchanged, and invalidated when access changes.

- `facilities.medical.info(build)` / `facilities.get(ownerKey,'medical')`: identity, public entry/exit, connectivity, physical readiness, capacity, occupancy, reservations, available/busy, severity eligibility, bedStatus, duty medic and rotated anchors.
- `reserve(incident,entry[,saved])`: nearest reachable suitable site by route length; one exclusive slot claim. `valid(claim)` checks retained identity and readiness; `retained(claim)` checks identity only. `admit(claim)` transitions the same claim to occupied; `release(claim)` clears it. `restore` reconciles saved identity/rotation/slot.
- Generic visitor facility admission remains forbidden (`eligible:()=>false`, provider `admit:()=>false`); medical claims use the specialized medical lifecycle. Do not use ordinary shop/amenity reservations for patients.
- Occupied sites protect removal and disconnected alternate path graphs. Reserved claims can be released and reallocated following an interruption. Closure blocks new claims; a retained occupied patient can wait for care or be discharged under the recovery timeout or park closure.

One on-duty medic at the doorway supervises all occupied beds at that site. Recovery advances only when `careReady(site)` returns the eligible worker on post; otherwise progress pauses. Centre care/standby provider priority is 65, emergency response is 90. Assign medics through the existing staff inspector to a reachable centre with a vacant standby post, or use patrol/automatic deployment. Standby uses up to four authored anchors; emergency work overrides those assignments and normal dispatch restores duties. Manual centre assignment is saved; duty jobs are transient.

## Coordinated jobs and rendering

`simulation/staff/coordinated-job.js` groups independently claimed requested-job slots. `create(id,requiredStaff)` exposes `key(slot)`, `attach(slot,job)`, `ready()`, `start(person,next,destination,offsets)`, `step(dt,speed,finalPoint)`, `position(person,side,forward)`, `stop()` and `motion`. Only the ordinary dispatcher owns exclusive worker claims. The group moves with one route, node, target, heading, walk phase and position; callers position participants using offsets rather than independent path searches. The optional requested target `controlled()` suppresses independent movement while a group owns it. Generation checks invalidate obsolete claims when transport stops.

`medical.hasTransport()` and `medical.transportPoses()` expose only active, fully staffed transport poses: group ID, x/y/z, heading, moving, offsets and critical flag. Major offsets are ±0.4 sideways. Critical patient is centered and medics are ±1.20 longitudinally. The crowd renderer uses `medicalBasis` for a face-up lying patient; the scene lazily uploads the shared framed stretcher and culls it by view. Cached character templates use transient `medicalCarry` front/rear/escort variants and suppress the handheld kit while hands are occupied. Lying templates omit mobility equipment without changing the visitor's mobility. Group motion sets presentation immediately on transport start; stop clears carrier markers and patient basis. No new save fields or movement controller. Since v0.5.488, assisted departure never exposes a transport pose or lying patient basis; an unserved patient leaves upright along the existing public exit route.

## Interruption, save and debug

Dismissal, welfare, payroll suspension and route/bed invalidation release worker claims through the ordinary job lifecycle. An interrupted group releases its reservation and reassembles from the last public node, preserving stabilization. Park closure sends nonadmitted patients to assisted exit; admitted patients leave through the centre exit. With no reachable route or after assistance timeout, the legacy nonfatal gate fallback can reposition the visitor to a reachable gate or record departure.

`persistence.js` normalizes the optional medical section: stable IDs, source, severity, public node, independent RNG, waiting and treatment progress, response phase, bed owner/asset/rotation/index, transport position, recovery time/progress and care wait. On first network sync, reconstruct only active medical patients (ordinary visitors remain transient). Saved worker claims are not reinstated; dispatch reconciles them. Saved transporting cases reassemble and revalidate their bed/route. Admitted cases restore occupancy and need a newly dispatched care medic. Older saves may omit medical state.

Debug → Cheats provides minor, major and critical test-injury triggers. The Trauma Centre inspector displays occupied/reserved counts, access, care duty and bed statuses. Use the existing staff/visitor inspectors and medical indicators.

## Review of v0.5.485

GitHub Actions run 49583217997: dedicated MED-01, MED-02, MED-03, Trauma Centre geometry and startup/script-cache checks passed. MED-03 tests cover a staffed major recovery, synchronized critical transport, distinct bed/worker claims, save during transport and recovery, dismissal, closure, missing second medic and unserved fallback. The full Theme Park suite reports 95 failing tests, the same total as the preceding IPD-01 run 49579910507; this is not a clean integration pass.

Review dispositions and remaining checks:
- P1 addressed in v0.5.488: unstaffed assisted exits are upright departures, not carrier-less stretcher movement. Transport pose publication requires an assembled team in the transporting phase. All medical thought states use the same bandaged-leg artwork, independent of severity; status colors and motion settings remain unchanged. Added focused regression coverage; CI pending.
- P2 accepted by owner: recovery/discharge uses logical indoor positions and the doorway. Interior traversal is intentionally outside the current scope, not a defect.
- Medium: dedicated tests do not yet cover six-bed saturation with a seventh patient, multiple reachable centres, explicit higher-severity contention, care interrupted by payroll/welfare, or actual topology edits during transport. Expand focused coverage before asserting full resilience.
- Live browser/phone appearance, matched large-park FPS/CPU measurements and comprehensive cross-system regression testing remain outstanding. No performance improvement is claimed.

## MED-04B — medical dashboard

The registered `ParkInspectorMedical` section matches the medical capability. Its read-only view uses the selected facility's bed status (severity, phase, elapsed/total recovery and name), current duty medic and bounded park-wide incident inspection. It distinguishes occupied, reserved, available, unavailable and paused care. The medical incident `inspection()` projection returns only active case fields and assigned worker names; no persistence snapshot or visitor scan. Outcome totals are cumulative; daily counts and response-time tracking are not yet implemented. CSS motion is gated by inspector visibility, simulation speed and existing game/OS motion settings. Individual medic presentation and map/notifications remain future work.


STAFF-UI-01C: medic emergency status uses the existing requested-job assignment and controlled transport state, with priority over routine icons. A Trauma Centre icon indicates a care or standby assignment, not guaranteed bed coverage; actual care readiness remains owned by the facility. Minor treatment completion uses the ordinary successful job event. Advanced admission releases transport jobs via the existing lifecycle and does not show a false treatment completion.

MED-04B.2: `medical.medicInfo(worker)` exposes the selected medic's current exclusive claim, severity, stabilization/first-aid percent, team and centre duty, plus session-only daily counters from `metrics.js`. Arrival means first work phase, first aid/stabilization counts completion by the treating worker, transport counts successful admission for each carrier, and ward recovery credits the duty medic who completes recovery. Average response is injury-to-first-arrival for that medic, including waiting. Each incident/medic/event counts once, even if reassigned; day rollover clears counters, reload starts a fresh session. No history-buffer aggregation or save fields. Park-wide daily figures and overlays remain open.


MED-04D — v0.5.506: while held by the medical activity (waiting, treatment, transport, recovery and assisted departure), the shared `medical` needs profile freezes hunger, thirst, toilet and boredom/elapsed, uses ordinary walking stamina drain (-0.065 points per simulation second before personality), and replaces normal comfort, boredom and queue mood calculations with -0.35 mood points per park minute. Existing environmental mood effects remain additive. Routine needs are settled at entry/release and the batched path uses the same profile. The medical requested-job provider declares a 1.5× approach pace, applied to shared travel estimates and actual public-path response travel only. Coordinated transport, patrols, welfare, staffing, qualifications, treatment and 120-minute waiting limit are unchanged. No new save fields or movement frequency changes.


MED-04D follow-up (v0.5.517): incident registration/restoration, lost response claims, critical lead arrival exposing a second slot and interrupted transport wake the shared requested-job dispatcher. It processes medical requests on the next funded simulation tick, with no idle medical polling; unresolved assignments retry on the existing bounded half-second cadence. Fastest reachable eligible medic selection and severity priority remain unchanged. Approach pace increased from 1.5× to 2×; ordinary patrol, welfare and coordinated transport speeds are unchanged. No save changes.
