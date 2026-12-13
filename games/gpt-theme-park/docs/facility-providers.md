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

Keep provider registration, routing and descriptor data out of the rendering loop. Store live bookings with the service engine. Keep durable settings on the existing building/save records.

OPS-02 asset foundation: Staff Canteen (`staff_canteen`, 4×3, $950) and Staff Restroom (`staff_restroom`, 2×2, $450) are buildable staff-only shells in Facilities → Staff, using shared frontage, generic construction, model previews and saves. Both have descriptive need tags but no visitor `service`, `amenity`, staff rest or welfare activity definitions. Existing public toilets remain guest services. OPS-02 still owns functional staff-only occupancy, relief, routing and safe breaks. Do not use menu category Facility as an audience filter: the existing `staff-only` tag identifies employee-only assets; future shared eligibility must enforce it before destination selection and admission.
