# Building creation standard

Applies to all GPT Theme Park placeables. Read [AGENTS.md](../AGENTS.md) first.

## 1. Define the asset once

Register a stable snake_case ID in model.js items and the appropriate catalogue group; never rename an existing ID or silently enlarge a legacy footprint. Declare name, category, tile width/depth, build cost, height, tags and capabilities (ride, service, carnival, staffRest, recruitment). Tile size is 2 world units; +Z is front before rotation. Declare `facing:true` for directional props (benches, bins, cameras); ride ports and shop/staff frontage infer facing automatically. Shared `placementFacing` supplies the yellow front arrow and `wheelRotates` enables wheel rotation for directional/non-square assets. Manual rotation overrides automatic frontage orientation; do not add asset-specific rotation controls. Use the shared footprint/occupancy/placement/rotation/land rules. Keep models within the footprint. For old layout changes, migrate explicitly without destroying adjacent objects.

## 2. Model and art

Use scene.js geometry helpers and object dispatch; match the stylized park aesthetic, visible silhouette, readable entrances, modest integrated decor, bounded triangle counts. Model in ground-relative coordinates. Reuse geometry for world, ghost and inspector preview; add catalogue SVG art and register it in app.js illustrated IDs. Avoid new textures, per-instance render loops or duplicate models unless justified. Ride moving parts share a pose with seated guests (rides.js); keep local/world transforms consistent at all four rotations.

## 3. Construction

Every operational building declares construction metadata: shell and finish in park minutes (2 park minutes per real second at 1x). Example: construction:{shell:4,finish:4,style:'assembly',lift:2.4}. Use existing assembly renderer: site pad, station/shell, track/finish (historical part names, not limited to tracks). Author shell and finish geometry as separate branches of the SAME model function. The normal null part draws the complete static model. For dynamic rides, the static object is the base; use the existing moving geometry for the finish preview, then shared live pose after completion. For bespoke track sections, return one delay per vertex. Keep transitions seamless and cached; never rebuild model vertices each frame. Use existing drop/settle shader and placement-motion preference. Shared hoarding rises in shuffled pairs over the first 1.4 park minutes of construction (included in shell timing), before main shell assembly. It stays until construction finishes and rides have connected queue, exit and required track, then sinks in shuffled pairs. The same cached reversible timeline handles safe building closure and reopening; placement-motion off snaps to the target. Do not add a separate wall system. Paths and small scenery use lightweight placement instead.

## 4. Operations and access

Use model.js buildingState, constructing, constructionStatus, buildingPorts / shopFront, and existing readiness checks. Rides use the shared queue and gate-connected exit in rides.js. Set an optional inclusive ride.minAge in years for attractions that need an age restriction, and use the shared rides.canRide check; shops use shops.js public access, capacity, effects and accepted price quote; walk-up games use carnival.js; staff use staff.js. Never admit guests, sell products or provide rest/hiring services during construction. Preserve safe evacuation, closure and access protection. Keep guest-facing fees separate from purchase cost, using guestPrice/setGuestPrice and the shared inspector slider. Reuse needs.js and preferences rather than bespoke hunger/happiness/stamina calculations.

Walk-up attractions can set `ride.walkUp` and declare a single public-path port with role `exit`. The same port handles boarding and disembarking. Use `ride.maxAge` for an inclusive upper age bound and `ride.adjustableMaxAge` to allow a per-building slider capped at the asset maximum. Guests board directly into an available seat while loading.

## 5. UI, persistence and performance

Use existing inspector, placement preview, tags, move/trash and construction countdown. No bespoke full-screen panel for an ordinary building. Preserve desktop mouse and mobile touch gestures. Store only validated per-building settings and existing completesAt timestamp; old completed saves stay completed. Reuse normalization, relocation and payment handlers. Cache static geometry, delay buffers and path maps; batch static meshes and release obsolete GPU buffers. Avoid pathfinding or mesh creation per frame. Keep animation preferences independent of decorative motion.

## 6. Acceptance checklist

- Catalogue, footprint, rotation, preview, placement, cost, move/trash and old saves.
- Construction rising walls before shell/finish stages, pause/speed, reduced motion, saved in-progress state, correct final model, readiness wall removal.
- Access/occupancy, no service before completion, pricing, safe closure and reconnect.
- Mesh cache reuse, no non-finite vertices, no duplicate IDs, offline cache/script version parity.
- Test actual PC and mobile appearance and controls where possible. Add focused regression under tests/test-gpt-theme-park-*.cjs; advance the construction clock explicitly in fixtures that need completed buildings.
- Update README, ROADMAP, Nexus What's New and AGENTS/standards if changing a shared contract.

### Indoor need-driven facilities

Declare `service.indoor:true`, a nonempty `effects` object for need-driven repeat visits, optional `queueCapacity` (zero by default), `doorInset`, and `seekingThought`/`waitingThought`/`servedThought`. Browsing-only services use empty effects and retain one-visit behavior. Shared FIFO queue uses a recessed front apron with two columns; fit declared queue capacity to physical space (current six slots on a 2×2 asset). Optional `service.gender` is an eligibility filter for future facilities; omit for universal access. Use shared price quotes, indoor occupancy and exit protection; never create a separate toilet AI or renderer.

### Water ride visuals

Reuse `channelSections` and ordered track arc length for channel highlights. The cached shared water mesh carries arc length in its auxiliary vertex buffer; `uWaterTime` advances downstream with park time. Respect decorative motion and pause; never rebuild geometry per frame or run a fluid simulation for decorative flow. Keep decorative signs out of access lanes and update asset height for selection/preview.

### Indoor facilities with visible seating

Optional `service.slots` declares building-centred world-unit offsets `x,z,y,heading` shared by geometry and the indoor seat allocator. Assign free seats only on arrival, keep overflow guests hidden, retain the common indoor capacity and fee, clear the seat on exit and use the normal door/approach path. `durationRange` gives simulation-second dwell bounds; a per-building visitSeconds override replaces that range with a baseline. Optional dwellVariation scales how far guest preferences can move visit time around that baseline. Slots can declare a table index to allow members of the same family to sit together when space permits. `maxCapacity` declares the allowed capacity override, `centerAccess` prefers the middle front path and `activity` can opt into a shared needs activity. Keep visible seated diners in the existing crowd batch, no separate per-table animation loop.

### Condition and shutdown lifecycle

Use `ParkModel.maintainable`, `condition`, `isDown`, `downReasons`, `setDownReason(build, reason, active)` and `repairBuilding`. Reasons are `manual`, `breakdown`, `hazard`; never clear unrelated reasons. Admission checks must use isDown, not the manual open flag. Rides finish/evacuate through their shared closure loop. Weather should set/clear hazard only. Mechanic jobs should use the shared repair foundation. Condition and multiplier survive save/relocation. Wear is advanced once per elapsed park minute, not per frame. Avoid a parallel building condition counter.

### Condition ratings and maintenance attributes

Use `conditionRating(build)` for shared display and `rideHappinessMultiplier(build)` only for ride completion mood gain. Optional catalogue `maintenanceStats:{durability,resistance}` defaults to 50/100. `durabilityBonus` and `resistanceBonus` are bounded optional per-building modifiers preserved by lifecycle copying; use the shared attribute accessors rather than duplicating wear/hazard formulas. Runtime passes the existing ride registry to `tickWear` for running/idle distinction. Keep these attributes hidden in the compact inspector until a dedicated statistics UI is introduced.

Ride wear is usage-sensitive: `tickWear` reads phase and rider count from the existing ride registry. Idle, boarding, empty motion, occupied motion and stationary closure use distinct rates; do not add a second occupancy tracker or age counter. Durability still scales the resulting wear.

### Path and scenery placement

Public paths use two selected corners (up to PATH_LIMIT × PATH_LIMIT); queues use a valid entrance or tail and straight end (PATH_LIMIT new tiles). Do not reintroduce drag-to-build for paths. Existing scenery overlays on public paving are legacy save-compatible; new scenery placements and moves must use unoccupied ground.


### Staff service jobs

A staff job provider supplies a worker role, an approach route from public paving, optional service waypoints, a safe-to-start check, a work duration and a completion callback. Ride repairs use the existing ride lane and wait for riders and queue occupants to clear. Keep job progress with the building and clear only the specific shutdown reason the job addresses. Preserve access until the worker returns to public paving.

### Planned catalogue items

Use a catalogue category or group `future: ['Display name', ...]` list for unimplemented content. The shared `makePlaceholder` renderer creates a disabled Coming later card with one generic icon, no asset ID, price, footprint, favorite or placement handler. Never add placeholders to `items` or `ids`. When implementing an asset, remove the planned name and add its stable real ID to the group's `ids`; the category's flattened IDs and existing build interface handle the rest. Catalogue membership is presentation metadata; keep existing internal asset types and save IDs when moving an asset between categories.
