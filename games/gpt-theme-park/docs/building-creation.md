# Building creation standard

Applies to all GPT Theme Park placeables. Read [AGENTS.md](../AGENTS.md) first.

## 1. Define the asset once

Add one entry with a stable snake_case `id` to [assets/definitions.js](../assets/definitions.js). Declare name, a concise meaningful `description` (nonblank, at most 240 characters), category (`cat`), tile width/depth (`w`, `h`), build cost, height and any tags. Describe actual appearance and implemented functionality only. The Assets codex and selected-structure inspector display this same description automatically; no separate UI entry is needed. Height is optional, positive and finite in world units (two world units per tile); the codex omits it when not declared. Do not infer height from footprint. The registry validates supplied metadata; built-in asset regression coverage requires descriptions. Set `catalogueOrder` within the category or group (use a new order number), and set `catalogueGroup` for grouped categories. The registry builds the menu from these fields. Use `catalogueCategory` only when the menu group differs from the asset’s gameplay category, as with the Mini Swing Roundabout. Omit both catalogue fields for save-only legacy definitions. Preserve existing IDs and footprints.

Reuse the appropriate capability fields for the asset:

| Field | Existing behavior |
| --- | --- |
| `capabilities.placement` | Defaults to ordinary structure placement. `publicPath`, `queuePath`, `landPurchase` and `scenery` use the existing placement rules for those asset families. |
| `facing`, `ports`, `capabilities.access` | Directional props opt into facing. Ride ports supply entry and exit tiles. Frontage assets use `publicFrontage` or `plazaFrontage`; plaza paving declares `capabilities.paving:'plaza'`. |
| `construction`, `track` | Existing assembly timing and custom track configuration. |
| `service`, `ride`, `carnival`, `amenity`, `staffRest`, `recruitment` | Existing activity definitions supply prices, capacity, effects and related behavior. |
| `capabilities.maintenance:'condition'`, `maintenanceStats` | Shared wear and shutdown lifecycle, with optional durability and resistance. |
| `capabilities.model`, `capabilities.catalogueArt` | Select a reusable model and optional SVG symbol. Without a catalogue art symbol the menu uses its category icon. |

For example, a new drinks kiosk can start from the lemonade definition with a new ID, name, price and menu order. Keep `model:'lemonadeKiosk'`, public frontage and the service shape to reuse geometry, placement, construction and guest behavior. Add engine code only when introducing a new shared capability. The existing `ParkModel.items[id]`, `ParkModel.catalogue` and model helpers remain the runtime interfaces.

Tile size is 2 world units and +Z is front before rotation. The shared `placementFacing` and `wheelRotates` helpers drive the preview arrow and middle-button drag rotation (the latter retains its historical API name). The mouse wheel always zooms. Manual rotation overrides automatic frontage orientation. Use the shared footprint, occupancy and land rules. Keep models within their footprints. For old layout changes, migrate explicitly without destroying adjacent objects.

## 2. Model and art

Add a descriptor to the relevant family in `assets/models/`. The registry resolves `capabilities.model` first and otherwise uses the stable asset ID. A family can return several builders, including save-only variants. New entries in an existing family require no scene changes. If a family needs a new script, load it before `scene.js`, include it in the offline precache, and pass its descriptors to the registry at startup.

| Descriptor | Contract |
| --- | --- |
| `build({b,item,f,x,z,part,paving})` | Required. Emit the complete static model via the shared geometry context; custom construction builders also emit requested stage parts. Keep the existing optional per-vertex delay return. The scene handles world rotation and paving. |
| `preview(b)`, `ghost(b)` | Optional. Add moving geometry at rest to the thumbnail or placement ghost after the base model. Omit either hook for static models. |
| `motion.prepare(upload,item)` | Optional. Build reusable mesh templates once per renderer. Ferris cabins are shared by both wheel variants. |
| `motion.build(b)` | Optional. Emit instance geometry through the same context. The renderer uploads and releases it on scene revision changes, as it does for spinners. |
| `motion.draw(mesh,b,ride,tint,instance)` | Draw cached parts through the scene's existing mesh callback. Read the pose from the ride or track module so seated visitors and vehicles stay aligned. |
| `effect(game,animate)` | Optional. Emit an active carnival effect into the existing time-bucketed effects batch. Respect reduced motion while retaining gameplay feedback. |

Keep geometry within the asset footprint and preserve the park's scale, silhouette and readable entrances. Use the shared material palette, GPU buffers and legacy stage names. Validate all four rotations. Use catalogue SVG art only where it complements the actual model preview. Model IDs, geometry and effect hooks stay separate from simulation and save data. Public path and queue builders live in `assets/models/environment/paths.js`; non-placeable environment builders live alongside it. Custom track geometry and distance attributes live in `assets/models/rides/custom-track.js`, using the existing track simulation. Do not introduce a second render pipeline or new ownership coordinates.

Use the geometry context’s `taperedCylinder`, `smoothRod` and `ellipsoid` for curved parts that should respect model detail and smooth shading. Use `beveledBox`, `roundedPost` and `bevelTrim` selectively on visible edges. Ordinary `box`, `cylinder`, `sphere` and `rod` retain their existing behavior. Keep gameplay dimensions and animation poses unchanged across profiles. Geometry emitted through a profile-dependent builder must be cached by the effective profile when stored separately from the world batch.

## 3. Construction

Operational catalogue assets inherit the `assembly` construction profile (4 shell + 4 finish park minutes, 2.4 world-unit lift); preset track rides explicitly declare `construction:{profile:'track',trackPreset:'skyloop'}` (substitute the registered preset key) (6 + 10 park minutes, 5.4 lift). Two park minutes equal one real second at 1x. Explicit shell, finish and lift override the selected profile; e.g. `construction:{profile:'assembly',shell:8,finish:6,lift:4.2}`. Existing office/shop/assembly style declarations retain their legacy values and compatibility. Registry resolution occurs once, never per frame; scenery, paths and unscheduled save-only records do not acquire construction timers. CONSTRUCT-02 defaults assembly to `geometry:'generic'`: the normal null part is the entire static model, with no separately authored stages. The shared renderer sizes a temporary pad and scaffold from the rotated footprint and declared height (bounded to 12 world units and four tiers), raises the full static mesh over shell time, and lowers the scaffold over finish time. Use `construction:{profile:'assembly',geometry:'custom'}` to opt into authored site/station/track parts; all existing authored stages retain this option. The track profile requires custom site/station/track stage geometry and a registered authored circuit. CONSTRUCT-03 resolves the circuit's shared placement timeline for renderer progress and positional metallic impacts. Register the circuit and its compiled `placement` in `assets/tracks/presets.js`; use `ParkTrackCore.placementTimeline(circuit.samples,{groups,stagger,duration})` (all options optional), and `timeline.delay(sampleIndex)` for each rail/support/tie group. `timeline.appendDelays(delays,start,end,delay)` appends one delay per emitted vertex. All authored finish delays must settle within the timeline duration. The shader contact/drop constants remain fixed (.68/.72); the duration can vary per preset. Audio uses the same time crossings, rotation and mixer without asset-specific hooks. Player-built routes such as Splash Ride are not preset tracks. For custom stages, author shell and finish geometry as separate branches of the SAME model function; the normal null part always draws the complete static model. The generic option is for ordinary static structures; use custom stages for moving ride components that need an assembly preview. Set a larger lift explicitly for tall structures if necessary. For dynamic rides, the static object is the base; use the existing moving geometry for the finish preview, then shared live pose after completion. For bespoke track sections, return one delay per vertex. Keep transitions seamless and cached; never rebuild model vertices each frame. Use existing drop/settle shader and placement-motion preference. Shared hoarding rises in shuffled pairs over the first 1.4 park minutes of construction (included in shell timing), before main shell assembly. It stays until construction finishes and rides have connected queue, exit and required track, then sinks in shuffled pairs. The same cached reversible timeline handles safe building closure and reopening; placement-motion off snaps to the target. Do not add a separate wall system. Paths and small scenery use lightweight placement instead. The shared Scenery tag enables held straight-row placement (up to 24 objects); rotated footprints determine spacing, and existing placement validation and payment remain authoritative. Both growth and drop start in drag order, independent of the park clock. CONSTRUCT-04: for natural scenery, declare tags:['nature'] (alongside any other tags). The asset registry resolves explicit placementEffect first, then Nature tag ('grow', 1.4 s), then scenery category ('drop', 650 ms). Drop keeps the model at full scale, lowers it 1.35 world units into place, then gently settles; no extra gameplay or audio. Explicit placementEffect:'none' opts out; 'grow' or 'drop' may override either default on scenery only. Do not duplicate default placementEffect on each asset. Verify ground-centered growth when authoring a model. Operational buildings retain their construction system. The transient renderer uses cached geometry and the explicit placement-motion preference (reduced motion supplies its initial default), never save fields or construction timers. Start at the first presentation frame and bound elapsed steps so slow rendering cannot skip the effect. All Nature-tagged scenery inherits this default; the whole model including planters scales together.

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
- Update README, ROADMAP, the in-game release notes and AGENTS/standards if changing a shared contract.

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

### Asset Codex thumbnails

The codex generates static model thumbnails automatically through the registered visual builder and `ParkScene.preview`. Supply a reusable `preview` hook only when a static build alone omits moving or context-dependent parts; reuse the actual geometry. The session cache is shared with catalogue thumbnails. No separate image file or asset-specific codex wiring is required. Nonvisual tools or unavailable models retain their catalogue icon.

### Asset hover feedback

Placed assets automatically inherit the shared delayed name bubble and muted selection-style footprint outline from their registry name, footprint, height and existing inspector picker. Do not add asset-specific hover handlers. Touch keeps the normal tap-to-inspect behavior.
