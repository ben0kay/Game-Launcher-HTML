# Staff jobs

Declare role IDs, uniforms and recruits in `model.js`. Create a provider in `simulation/staff/` and pass it through the crew's `ParkStaff.create(park, random, {jobProviders})` configuration where the game creates the crew. Built-in repair and research use the same registry. Add scripts before `simulation/staff/staff.js` in the page and offline precache.

A provider declares a stable `id`, a roster `label`, and one or more existing `roleIds`. Higher numeric `priority` gets first choice of available workers, with ties in registration order. The dispatcher picks the nearest eligible worker by travel time. Supply `eligible(worker, target)` for job-specific qualifications and `sync(builds, network, rides)` to cache sites and routes on world changes.

- `sites(builds, rides)` enumerates candidates. `target(site)` returns a target or null. A target carries its build, optional stable key within the provider, public entry, route map, and service waypoints.
- `safe()` gates entry and active work. For finite jobs, `advance(worker, parkMinutes)` updates progress and returns true when finished. `complete(worker)` runs after the worker returns to public paving. Persist progress through the owning gameplay system when needed, as repair already does.
- Set `stationary: true` for a continuously staffed post. The dispatcher handles rest breaks and departures from closed posts. Set `interiorWaypoint` if the worker should be hidden while inside.
- Removing a target cancels its assignment. Workers already on the service approach or inside retrace it before releasing the job. Optional `cancel(worker)` releases provider-specific reservations. Use existing build and access protection for edits around active workers.

`ride-repairs.js` owns the default 60 park-minute duration, skill multiplier and price-based severity. Per-crew `repairPolicy` can change `minutes`, `severityFrom`, `severityRange` or `maxExtraSeverity`. Save IDs and repair progress use the existing format.

OPS-01: simulation/staff/payroll.js owns one park-time wage ledger. Role metadata supplies five qualification rates; ParkModel.staffDailyWage is the shared quote. Whole-dollar wage credit is purchased before each funded work interval; fractional unused credit and cumulative paid wages persist. If funds cannot cover the next interval, all staff suspend new work and leave active assignments safely; partial repair/retrofit progress remains and already completed work can finish egress. Resume automatically when funded. No offline accrual, negative cash or backdated bills for old saves. Rates cover all hired staff time until shift support in OPS-03. OPS-08 should consume this ledger rather than duplicate it.

OPS-02: the crew checks staff welfare periodically. Finite jobs defer ordinary breaks. Critical needs can reserve a break and use the existing safe exit, leaving provider-owned progress intact. Stationary posts can release an employee for an ordinary break. Payroll suspension permits safe egress only.
