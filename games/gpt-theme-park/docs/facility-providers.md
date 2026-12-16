# Facility providers

`simulation/facilities/facilities.js` adapts the existing ride, shop, carnival and amenity engines to the common registry. Register a provider before the next network synchronization with `simulation.facilities.register(provider)`. The registry rejects duplicate or invalid provider IDs and checks its required hooks.

| Hook | Responsibility |
| --- | --- |
| `find(id)`, `records()` | Find a live record by facility ID and enumerate live records. Built-in providers use the building owner key. |
| `describe(record)` | Expose identity, entry and exit nodes, cached route, price, duration, effects, optional slots, capacity, occupancy, reservations, availability, busy state and an eligibility check. Use `waiting` only for reservations counted as waiting in Facility Demand. |
| `sync(builds, net)` | Refresh records and routes when the build network changes. Preserve live records across unrelated edits and release invalid claims safely. |
| `admit(guest, record, context)` | Validate current access, eligibility and capacity and make at most one reservation or admission. The service engine owns quote capture and the payment event. |
| `cancel(guest, record)` | Release a cancellable claim and return whether it was released. Admitted guests can finish safely when required by the existing engine. |
| `protects(build, alternateNet, context)` | Signal when deletion or changed access would strand a guest. An optional `protectsBatch(builds, removed, alternateNet)` supports providers, such as rides, that need to inspect the full proposed edit. |

Use `get(id, providerId?)` or `all()` for current descriptors. An unqualified lookup keeps registration order for compatibility. Supply a provider ID when two providers share a facility ID. Admission and cancellation resolve the current live record at the time of the call. The visitor activity planner still controls which service a visitor seeks and how stages advance. Register a visitor activity when a new service needs custom decisions or movement.

For a new reportable need, call `ParkNeeds.registerServiceNeed({id,label,direction})`. `direction` defaults to `-1` for relief that lowers a meter. Providers name that need in their descriptor's `effects` and can record misses with `simulation.facilities.reportMiss(guest, needId, reasonIndex)`. The provider or activity owns the need's trigger, guest initialization and any ongoing rate. Reporting derives rows and capacities from those registrations, and retains hourly deduplication and the 24-hour reporting window.

Accepted demand misses also record a negative visitor experience through the shared Needs API, using the same per-need 30-simulation-second deduplication. This is observational only and must not apply another mood penalty.

An explicit early-service intent on a selected visitor trip allows admission above the urgency onset instead of the legacy threshold. All access, price, capacity and eligibility checks still apply; clear intent at admission or cancellation. Legacy direct admission and demand thresholds remain intact.

ASTRA-PERF-03B: maintain ordered structural service candidates and per-need effect lists in shop synchronization, not per visitor. Do not cache live eligibility, prices, occupancy, reachability or demand outcomes. The existing Astra master switch governs reuse; OFF restores the original candidate path. Preserve provider order, first-nearest ties, family overrides, custom predicate behavior and Lab parity.

Keep provider registration, routing and descriptor data out of the rendering loop. Store live bookings with the service engine. Keep durable settings on the existing building/save records.

OPS-02: Staff Canteens serve up to 12 employees for hunger and thirst, and Staff Restrooms serve up to four employees for toilet relief. Connected lounges retain stamina recovery. All three use the `staff-only` audience, free reserved visits and the shared needs engine. `simulation/staff/welfare.js` owns temporary claims and break routing; the staff dispatcher resumes work after safe exit. Staff needs persist through existing save fields. Inspectors report need levels, destinations, access and capacity.

## CORE-13A/B operational observation

The optional `operational(record, descriptor)` hook supplies an object with cached `connected` (boolean or null), `ready` (provider setup), `checks` (named boolean specialist requirements), `closing` / `evacuating`, `broken`, optional ride queue/riders, and explicitly known `ongoingAllowed` / `exitAllowed`. Register with `Registry.create({resolveOperational: ParkModel.operationalState, eligible})`. The descriptor supplies the building via `build` (or the record's build). Do not query the path graph from this hook. Omit information not known; do not invent access or safe exit facts.

The registry attaches `operational` with legacy-style `state`, construction/down/closing flags, `downReasons`, `connected`, `ready`, candidate `available`, `blockers` (including `check:<id>`), `ongoingAllowed` and `exitAllowed`. The candidate is additionally gated by current audience and provider availability, never more permissive than the existing descriptor. It can be more conservative when a cached readiness flag has not yet been refreshed. In A/B the legacy descriptor's `available`, `busy`, `eligible` and `state` stay authoritative; no admission gate changes. Unknown ongoing and exit permissions are null, not false. This hook is optional, read-only and does not run during `admit`, `cancel` or protection checks. Providers without the hook retain their existing descriptor shape. CORE-13C/D will deliberately migrate consumers and prove the exact specialist semantics before changing that authority.



FOUND-06: `sync(builds, net, park, scope)` may receive an append-only placement scope. Preserve records and pass their current route to `ParkRouteChoice.routeMap(net, root, previous)`; reuse is allowed only for identical immutable graph arrays/neighbor function/path set and root. On actual topology changes the route is rebuilt. Fixed ride records may be retained for the explicit ordinary-building append scope; custom coaster occupancy/clearance and other provider safety checks still run. Do not mutate graph arrays in place or treat a generic rebuild as append-only.

MED-02 introduced the medical descriptor; MED-03 makes it operational. `simulation/medical/facilities.js` owns lazy route fields, exclusive bed claims, occupancy, duty staffing and removal protection. Generic visitor admission still returns false; only the medical incident lifecycle may reserve/admit/release the specialized claim. The descriptor exposes live capacity, reservations, occupancy, availability and bed status. See [medical facility contract](medical.md#trauma-centre-facility-contract). Never treat a read-only descriptor as a reservation.
