# Ride motion

Declare a `ride.motion` ID in the asset definition. Reuse `spinner`, `wheel`, `radial-wave`, `coaster` or `custom-track` where the ride fits. IDs refer to the entries in `simulation/rides/motion.js` and are validated when the game loads.

For a new kind of movement, add one provider. Its `pose(build, ride, part, index)` computes a world transform for the requested moving part, using the current ride state. If the ride state is absent, return the loading pose for preview. The matching `seat(motion, build, ride, slot)` resolves the carrier pose through that same provider and applies the local seat offset.

The model renderer requests part transforms through `ParkRides.partPose`. The ride runtime updates seated guests through `ParkRides.seat`, and the guest camera follows that pose. Keep boarding, dispatch, pricing, and save data in the existing simulation. Keep pose sampling independent of frame rate and cosmetic settings so CPU and GPU guest renderers agree.

## Vertical drop (DROP-01)

`ride.motion:'vertical-drop'` uses `verticalDrop:{load,peak,ascent,hold,fall,brake,settle,brakeHeight}` in world units and simulation seconds. Ascent eases into the hold; descent accelerates and brakes with matching boundary velocity, then settles at load height for the remainder of `ride.duration`. All fields are finite, travel/times positive (hold can be zero), and stage times fit the duration. Slots declare carriage-local `x,y,z,yaw` (radians, +Z forward). `partPose(b,r,'carriage')` supplies the single cached carrier transform; the same transform and slot yaw give the guest/POV pose. With no active ride or at completion, return the loading height. Reuse normal dispatch, admission, closure and unload. Custom assembly uses the shared rest pose for the finish mesh. No tracks or separate timers.

## FLEET-01

Add `ride.fleet` to a ride using the existing `custom-track` motion and a closed channel. Declare `count:1`, `maxCount:2`, default `passengers`, `dispatch` and `spacing`. Define immutable physical slots in `ride.slots` using the existing carrier-local `forward`, `lateral`, `y` and optional `accessible` fields. The passenger limit enables a prefix of the authored slots and preserves their indices. Author accessible slots within that prefix if the reduced configuration should support them. The current pilot covers Splash's four physical seats and a minimum spacing of four world units. Its default is one boat with a ten-second idle dispatch timeout.

Opt into `fleetCount`, `fleetPassengers`, `fleetDispatch` and `fleetSpacing` through the asset's `settings` list. The shared inspector passes edits to `ParkModel.configuration` with the visitor runtime adapter. A pending edit blocks admissions, lets dispatched passengers complete the trip and refunds seated guests whose boat has yet to launch. Manual closure and other shutdown conditions retain their own state. A valid saved edit resumes after load under the existing transient visitor policy. The runtime restores approved scalar overrides and derives fleet state on load. A previously saved two-boat setting falls back to one effective boat if the rebuilt channel lacks a valid launch window.

`simulation/rides/fleet.js` indexes swept horizontal spans once per route and spacing. It merges conflicting launch offsets for nearby spans, crossings and the dock, then checks active departures by interval lookup. Ignoring height in the reservation bounds is conservative for pedestrian bridges and vertically separated spans. Boats wait off the active route for a dock reservation. The station holds one boarding boat for a bounded window, and a departing boat already has an exclusive safe route schedule. The two-boat pilot uses a deadline from reservation time. Full boats can depart earlier within the same reserved window. Fares, queue progression, guests, ride enjoyment and exit placement remain owned by ParkRides. Render each boarding or travelling carrier with `partPose(build,ride,'boat',carrier)`; seats and guest POV reuse the cached carrier pose.

For connected cars, pass `{cars,passengersPerCar}` to `ParkRideMotion.compileCustomCoaster(build, composition)`. Certified results are cached by route, sockets, profile and composition. The compiler repeats the authored first-car layout, returns separate `physicalSlots` and enabled `slots`, and uses the existing station fit and route clearance checks for the resulting train. The authored production coaster remains on its registered composition. The compiler hook supports authoring and certification independently of a player-facing control.

Run `node tests/test-gpt-theme-park-fleet.cjs`, `node tests/test-gpt-theme-park-configuration.cjs`, `node tests/test-gpt-theme-park-coaster-operation.cjs` and `node tests/test-gpt-theme-park-startup.cjs` from the repository root. The fleet fixture uses the regular Splash placement, channel, queue and visitor runtime. The coaster fixture checks certified one-, two- and four-car compositions and rejects an overlong train.

## FLEET-03 — Splash and certified connected trains

For independent carriers, `ride.fleet.maxCount` supports 1–4. The shared compiler intersects safe launch headway intervals for every carrier pair, including complete boarding windows and dock conflicts. A short or conflicting route falls back to a smaller effective fleet; each actual launch still checks every active departure. Parked boats remain abstract off-route; no live collisions or per-tick geometry scans. Existing one-boat defaults remain unchanged.

For a registered pillar coaster, declare `ride.trainConfiguration:{cars,maxCars,passengers,maxPassengers,dispatch}` with authored default train and car layout. Opt into `trainCars`, `trainPassengers`, `fleetDispatch`; shared close-drain-apply validates the composed circuit before committing. Steel Viper allows 1–4 cars only if certified, 1–4 riders per car, and 5–30-second dispatch. Default three cars, 12 seats. On a changed route an invalid saved train request falls back to the certified default, or remains unavailable if no default is certified. The actual circuit drives car art, enabled seats, POV and capacity. Skyloop and multi-train operation remain deferred.


## TRACK-EDIT-01 — Custom track editing

The live ride adapter is `visitors.rides.coasterEditing` (returned by `ParkRides.create`). Use this rather than calling the low-level construction transaction directly from the UI, because it checks the synchronized ride, occupancy and configured train. The existing `beginTrackEdit(build)` / `endTrackEdit(build)` lock prevents new admissions across the session; finish or drain guests before editing. The existing browser editor has not yet been switched to these hooks.

```js
const editor = visitors.rides.coasterEditing;
const target = editor.select(build, 'pillar', pillarId);
const world = ParkModel.coaster.environment(park);
const preview = editor.preview(park, build, target, { y: 6, yaw: 0.5 }, world);
if (preview.ok) {
  const result = editor.commit(park, build, target, { y: 6, yaw: 0.5 });
  // UI owns mesh/placement revision invalidation and animation of result.sections.
}
// Re-select against the new immutable route after a successful paid edit.
```

- Pillar patches are absolute `{x,y,z,yaw,pitch,bank}`; distances in world units, angles in radians. Section selection uses `editor.select(build, 'section', sectionId)` and returns current effective `handles.start/end`. Patch `{start,end}` to change tangent lengths along the existing endpoint directions; `null` restores an endpoint's legacy or automatic handle. These are not unrestricted intermediate control-point coordinates. Use profile span and pose limits. The optional route `sectionHandles` map is keyed by stable `a:b` IDs (`@exit` and `@entry` for station joins); older version-1 routes and pillar handles remain compatible.
- `preview` returns the existing plan shape (`ok`, `reason`, `change`, `route`, affected `sections`/`tiles`, optional `diagnostics`). The preview world is valid only until the layout changes. `commit` revalidates live geometry and affordability; rejected edits preserve paid state/cash. `undo(park,build)` uses the existing last-edit history and synchronizes the ride. Refresh scene revisions and select again after commit or undo. Do not hold stale selections.
- Diagnostics contain `code`, `reason`, and where available `sectionId`, `pillarIds`, `interval:[t0,t1]` normalized to the cubic sample parameter. `other` identifies the second interval for section collisions or adjacent car overlap. Optional `tile`, `support`, `supportPillarId` add context. A null section ID refers to the fixed station lane. Some general errors (occupancy, cash, unavailable train) have no specific location. Use actual section samples for mapping, not the station's bounding rectangle.
- Construction validation reuses unchanged section records, cached tile/vertical intervals and affected-span checks. `ParkRideMotion.checkCustomCoaster(build,route,composition)` performs a clearance-only sweep of open drafts or closed proposals using the configured train; this is not an operational speed compile. `compileCustomCoaster` retains the existing `clearanceIssue` string and adds `diagnostic` for the first issue. The train sweep still covers the proposed route; do not run it every frame or claim incremental train certification. Preserve the existing admission gate.
- **Handoff limitation:** certification stops at the first blocking issue. A failed preview cannot prove unreported spans green, and a pre-existing defect elsewhere can block a local adjustment. For TRACK-EDIT-02, use neutral unchecked intervals, cache validation by route/configuration/layout revisions and consider a diagnostic collection/repair-only policy before promising full-circuit coloring or incremental repair of multiple defects. Never permit invalid train operation. Existing dropdown editor still uses the legacy `coaster.preview/edit` path until wired to the live adapter.

Verification: `node tests/test-gpt-theme-park-track-edit.cjs` passed in [CI run 49399946833](https://github.com/ben0kay/Nexus/actions/runs/49399946833), as did focused coaster operation, integration, construction, clearance, Track Core and startup. Fixtures cover open/closed train overlap, support/land/structure rejection, stale selection/world, occupancy guard, cash, unchanged section identity, undo and curvature save round-trip. Full CI reports 67 failing regression groups and browser jobs failed; live drag performance and device validation remain unverified.


## TRACK-EDIT-02 — Interactive editor

TRACK-EDIT-02 — v0.5.377: select paid pillar heads or spans directly; compact pose/tangent controls and projected diamond drag edit a draft, then Apply commits through rides.coasterEditing. Overlay uses authoritative samples; green certified, red first fault (including second overlap location), grey unchecked. Explicit repair draft is available on previously train-invalid routes; geometry, costs, occupancy and operational certification remain enforced. Desktop/touch gesture integration and focused fixtures added; live browser/device and drag performance verification pending.

The overlay is passive SVG above the existing canvas; the placement tool handles hit testing and direct drag with the shared pointer gesture owner. Two-finger input cancels the uncommitted drag, and pointer release never pays for an edit. Use the Move pillar action to preview a ground position, or select a span and drag its diamond to adjust both existing cubic tangent lengths. Sliders allow independent lengths and Reset curve clears the override. Apply changes reselects the immutable route. The `inspect` hook performs full paid construction readiness plus configured train diagnostics on route/layout/composition changes. `repair` is explicitly available only for already uncertified train routes, uses ordinary geometry/cash validation and refreshes the operational admission certificate; a remaining train diagnostic does not make that train operational. First-error reporting is intentional, and unchecked spans remain neutral.

TRACK-EDIT-02 integration detail: unchanged selections retain the paid first-fault diagnostic, repeated drags retain the draft, and selecting a curve never persists implicit handle defaults. Touch add mode still requires Place Pillar; no tap-to-pay.


Coaster clearance playtest relaxation — v0.5.383: per owner request, Steel Viper temporarily sets its existing train clearance profile's station and adjacent-car checks to nonblocking (`checkStation:false`, `checkAdjacentCars:false`). Both editor and operating compiler use the same policy. No new phase, UI, geometry, save fields or simulation loops. Visual clipping is acceptable for this playtest; green means valid under the relaxed policy, not physically collision-free. Ground, support, abrupt tangent, station fit/length, construction and ownership checks remain. Other profiles default to strict checks; restore the two flags to true (or remove them) to re-enable.


RAILWAY-01: fixed preset rides using `ride.motion:'coaster'` resolve their circuit from `construction.trackPreset`. Little Meadow Railway registers its level circuit alongside Skyloop; locomotive and carriage builders use the same shared part poses as passengers. Car zero is the locomotive; seats belong to cars 1 and 2. Use the preset's placement.delay and appendDelays for track stage geometry. No separate ride clock or pathfinding.


Coaster support playtest — v0.5.395: Steel Viper now also sets `trainClearance.checkSupports:false`, temporarily ignoring the moving train's swept envelope against its own support pillars. Station and adjacent-car checks remain disabled from v0.5.383. Support placement, track/structure collision, ground, land, tangent and train length checks remain unchanged. Visual clipping is accepted for playtesting, not a physical clearance certification. Restore all three profile flags to true (or remove them) to reinstate strict checking. No new phase, UI or save changes.


## Tilt spinner (CYCLONE-01)

Use `ride.motion:'tilt-spinner'` and `tiltSpinner:{load,lift,radius,maxTilt,turns,tiltStart,tiltRamp}`. `load` is loading height; lift multiplies sin(tilt), at least the ring radius; tilt radians stay below 90 degrees. Integer turns and smooth normalized ramp/hold/return ensure the ring stops at its original pose. Seat slots are `{x,y,z,yaw,accessible}` in ring-local coordinates. The cached shared pose rotates and tilts the seat basis and ring mesh together; no new lifecycle or save state. Cyclone uses a narrow telescoping ram and independent cached ring mesh. Authoring must check the full swept envelope and boarding access; this motion validation is not collision certification.


Steel Viper magnetic-coaster playtest — v0.5.400: existing profile limits relaxed: minimum bend radius 1.5 → 0.5 world units, pitch and continuous curve gradient limit 60° → 80°, maximum 3D pillar span 18 → 26 units. Height cap 36, minimum span 3, bank limits/rate, reversal and degenerate tangent checks, ground, land and structural construction clearance remain unchanged. Existing station/car/support sweep opt-outs remain. Motion speeds unchanged: uphill 2.3, flat 5.6, downhill 7.5, station cap 1.8 wu/s, minimum 0.85; the lead-car tangent selects the speed band and a precompiled time/distance table drives the fixed-spacing train. No gravity/energy solver, new loop, UI, phase or save fields. Focused synthetic hill checks passed; live gameplay and full CI pending.


Steel Viper slope momentum — v0.5.402: opt-in shared Track Core speed-table compilation uses continuous slope targets (2.3 uphill at 60°, 5.6 flat, 22 downhill at 80° wu/s), forward acceleration 9 and gradual deceleration 3 wu/s², backward station braking 12 wu/s², station cap 1.8 and minimum 0.85. Actual drop speed depends on length, entering speed and station proximity. Fixed car spacing, powered climbs, old speed mode for other profiles, existing clearance policy and saved track data remain. Two bounded compile-time passes and temporary arrays; existing runtime progress lookup unchanged. Focused momentum and clearance fixtures passed in isolated JS; full CI and live device testing pending.

The opt-in `trainMotion.momentum` profile requires positive acceleration, deceleration, stationBrake and slope reference angles (degrees, <=90); uphill <= flat <= downhill. The lead car's tangent selects a continuous target. The forward pass bounds velocity changes by distance, and the backward pass anticipates the station cap. Each interval's time uses average endpoint speed; all cars and riders continue to use the same existing time-to-distance lookup. No runtime gravity or separate physics clock.
