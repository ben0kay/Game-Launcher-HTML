# Building creation standard

Applies to all GPT Theme Park placeables: rides, attractions, shops, facilities, scenery, paths and land tools. This is the single authoritative building/asset creation standard, including the definition reference, examples, unlocking, model registration, operations, construction and acceptance checks. Read [AGENTS.md](../AGENTS.md) first for repository-wide workflow; keep asset-specific instructions here rather than creating a competing standard. The running registry and simulation are the source of truth for implemented fields. Update this document whenever their asset contract changes.

## 0. Mandatory foundation-first authoring workflow

**Build upon the existing game rather than recreating it.** This section applies to every new or modified ride, attraction, shop, facility, scenery object, path, add-on, and immersive POV asset, whether authored by a human, Codex, ChatGPT, or another agent. A request for a new building authorizes the necessary narrowly scoped reusable foundation and its first consumer; it does not authorize an unrelated refactor, a visual redesign of existing assets, or a second engine.

### 0A. Inspect, choose, extend, then compose

Before writing a model or adding gameplay:

1. Read latest main, repository and game AGENTS, this guide, relevant lessons learned, and the actual nearest existing asset definition, model, provider and tests. Search for the capability and visual shape, not just the requested building's name.
2. Identify the requested components and behavior separately: shell/roof, doors/windows, signs, fixtures, furniture, vegetation, equipment, moving assemblies, access, construction, service, staffing, electricity/water, inspectors, research, upgrades and POV. Decide whether a person-scale walkable interior or player interaction is appropriate; this is an explicit design decision, not an automatic requirement for every placeable. Review the ownership table below for every applicable responsibility.
3. Prefer an existing complete registered model alias when its actual geometry and footprint fit. Otherwise compose a new asset-specific model using the existing shared geometry emitters, named presets, materials and renderer. Prefer an existing registered behavior/profile over a new simulation path.
4. If a required style does not exist, extend the nearest shared family first. A genuinely reusable new component may be introduced with only one real consumer when its intended reuse is clear (for example, a pointed roof, decorative spire, ticket machine or control console). Deliver a working shared helper or named preset, its focused test and the requested asset as its first consumer. Do not make a bespoke copy first and leave extraction as a future task.
5. If a new gameplay capability or motion type is needed, establish the reusable contract, validation, registry entry, lifecycle, save/default compatibility and minimal working consumer first; then register the new asset using that contract. Extend an existing registry rather than inventing a competing one. For substantial cross-system work, keep the foundation separately reviewable, follow the Codex/ChatGPT planning guidance, and do not silently change unrelated behavior.
6. Keep the asset model responsible for its unique silhouette, thematic composition, placement of components and stage/motion hooks. Keep the authoritative definition responsible for identity, dimensions and capabilities. Shared helpers own reusable geometry; simulation and UI modules own behavior and presentation lifecycle.
7. Verify the requested asset and any existing consumers changed by the foundation. Update the relevant authoring contract, source inventory, script/cache order and focused tests in the same change. Report the existing components reused, any new shared components or providers introduced, bespoke exceptions and actual verification results.

Do not create speculative empty libraries, a universal building generator, a new asset database or a giant abstraction wrapping every box and cylinder. A single unique artistic element can stay local when it has no coherent reusable shape or contract. Explain that exception briefly. A shared helper should have a recognizable responsibility and usable parameters, not simply be a relocated whole building. Existing architectural refactors require exact parity; new art may deliberately differ only where requested.

### Catalogue-aligned building folders

Start with the requested asset in `assets/buildings/<category>/<subcategory>/<asset-slug>/`.
Use its effective catalogue category (`catalogueCategory ?? cat`) and `catalogueGroup`. Omit the
subcategory for ungrouped categories. The Lemonade Stand uses
`assets/buildings/shops/drink/lemonade-stand/`. The slug is a source path; its asset ID
`lemonade` and model alias `lemonadeKiosk` are runtime contracts. Burger Stand follows the same two-file pattern in `assets/buildings/shops/food/burger-stand/` (`burger` ID/model alias). Keep shared kiosk geometry helpers and preview/service callbacks in the existing kiosk aggregator; each model consumes those helpers and the shared cached attendant builder rather than duplicating them. For subsequent shops preserve the original aggregator slot and compare definitions, construction stages, immersive layers, poses and price variants before moving on.

1. Confirm the catalogue keys and find the asset's definition and visual descriptors through the existing aggregators. Capture definition, construction mesh, immersive layer and pose parity before moving code.
2. Move only asset-specific code. The pilot uses `definition.js` and `model.js`, with its immersive details and serving pose kept with the model. Keep shared components and simulation with their current owners. Compose the new exports through the existing aggregators in their original slots.
3. Match the existing classic-script and CommonJS conventions. Load each asset module after its dependencies and before its aggregator. Mirror the versioned script URLs in `park-sw.js` and check standalone export.
4. Run focused catalogue, save, startup, offline and affected visual tests. Compare against the baseline and record any live checks still outstanding. The authoring-only `tools/audit-asset-heights.cjs` reads the real HTML script order, including `assets/buildings/**/model.js`; keep any future visual script dependencies discoverable by its filter. All five shops now use local `definition.js` and `model.js`; Garden Restaurant retains its authored table/seat layout in its definition and the separate terrace interaction module. `tests/test-gpt-theme-park-shop-organization.cjs` retains the pre-move fingerprints and exercises the CPU audit loader.

All six public attractions now use the same catalogue-aligned layout. Keep both Open-air Stage definitions in `shows/open-air-stage/definition.js` and their single model/pose bank together. The carnival definitions consume the shared maintenance settings supplied by the category aggregator; both carnival interactions are local, and the former Water Blaster interaction path remains a compatibility facade. The carnival visual aggregator supplies existing shared libraries to the local builders. Tennis retains its local ball mesh cache; shared simulation remains in its existing owner. See `tests/test-gpt-theme-park-attraction-organization.cjs` for migration checks.

All fifteen public facilities now use building-local definition/model modules. Keep saved variants beside their owning building (Staff Lounge, Recruitment Centre and Security Office) and the linked Recreation Add-on with Staff Lounge. Shared welfare shell/sign helpers stay in the staff model aggregator and are supplied to local consumers; the carried medical stretcher stays in the civic aggregator. The Park Bin is a waste facility despite its underlying scenery placement capability; its local model uses the existing decor palette and adapter. Keep camera optics authoritative in its definition and preserve the single cached head mesh. See `tests/test-gpt-theme-park-facility-organization.cjs` for parity checks.

Gentle and Children's ride folders own the authored definitions and visual providers for Merry-go-round, Ferris Wheel (including the saved legacy variant), Mini Swing Roundabout and Little Meadow Railway. Keep shared spinner descriptors and ride motion/track engines in their existing owners. The railway's local `track.js` contains only its authored circuit and is consumed through the existing track preset facade; load it after Track Core and before the facade and preset registry. Existing `assets/models/rides/` entry points remain thin compatibility adapters. See `tests/test-gpt-theme-park-gentle-ride-organization.cjs` for focused checks.

Skyloop owns `definition.js`, `model.js` and `track.js` under `assets/buildings/rides/thrill/skyloop/`. Its fixed circuit and fence layout are unique authored content; keep the existing `ParkCoaster` and `ParkCoasterModels` facades, preset registry, track core and shared ride motion. Load the local track after Track Core and before its facade, and the local model after its shared geometry libraries and before the model facade. Custom-track engines remain shared.

Splash Ride owns `definition.js` and `model.js` under `assets/buildings/rides/thrill/splash-ride/`. Keep the existing `ParkSplashModels` compatibility facade and shared custom channel, water flow, track editing, route persistence and fleet simulation. Utility rates and fleet configuration remain declarative in the local definition; no asset-local track engine or preset is required for player-built circuits.

Steel Viper owns `definition.js`, `model.js` (station) and `train-model.js` (car art) under `assets/buildings/rides/thrill/steel-viper/`. Keep `ParkCustomCoasterStation` and `ParkSteelViperCar` compatibility facades and load the local train art before its facade and the station model. Shared track profiles, procedural section art, clearance, circuit compilation, fleet operation and rider poses stay with their existing owners. All ten public rides now follow the catalogue-aligned layout.

Water scenery uses `assets/buildings/scenery/water/<asset-slug>/definition.js` and `model.js`. The Stone Fountain, Grand Fountain and Lily Pond builders receive the existing decor geometry and scenery palette; the Lily Pond uses shared vegetation. Keep `ParkDecorModels` as the dispatch facade, keep definition registration in its original order, and preserve unlock, utility and placement data.

All five Trees catalogue assets use `assets/buildings/scenery/trees/<asset-slug>/definition.js` and `model.js`. Preserve the `ParkTreeModels` facade, the `shadeTree` model alias and generic `tree(x,z,scale)` environment helper. Shared geometry recipes remain in `assets/models/library/vegetation.js`; growth, randomization and placement stay in the existing engines.

All five Flowers catalogue assets use `assets/buildings/scenery/flowers/<asset-slug>/definition.js` and `model.js`. Keep the `ParkFlowerModels` facade, environment flower helper and `flowerBed` model alias. The rose, tulip and sunflower local builders reuse `assets/models/library/flower-planter.js` for the original seven-stem arrangement; species blooms are local. Other vegetation and planter primitives remain shared.

All five Shrubs catalogue assets use `assets/buildings/scenery/shrubs/<asset-slug>/definition.js` and `model.js`. Keep the `ParkShrubModels` facade and shared scenery palette; both hedge builders reuse the existing vegetation foliage-row helper. Existing growth, randomization and placement remain in their engines.

All seven remaining scenery assets now use catalogue-aligned definition/model modules under `furniture/`, `lighting/`, `structures/` and `decor/`. The two benches share `assets/definitions/scenery-seating.js`; the picnic seat anchors stay local. Furniture geometry remains in the existing furniture library and both catalogue lamps reuse `assets/models/library/park-lamp.js` for their original common pole, with local head art. Preserve `ParkFurnitureModels`, `ParkDecorModels`, `parkBench` and the environment bench/lamp helpers. All 25 public scenery assets are migrated.

### 0B. Authoritative ownership and reuse map

Paths in this table are relative to the game directory. These are existing sources, not proposed parallel catalogues. Consult actual exported signatures before use; this guide describes the ownership contract rather than overriding current code.

| Responsibility | Authoritative source / extension point | Authoring rule |
| --- | --- | --- |
| Public asset identity, tags, price, footprint, height, menu order, capabilities | [assets/definitions.js](../assets/definitions.js), [assets/registry.js](../assets/registry.js), [model.js](../model.js) | Define once with stable ID. Reuse capability resolution, catalogue, generated Codex, thumbnails and inspector metadata. Do not duplicate lists in UI. |
| Model alias and visual descriptor | [assets/models/registry.js](../assets/models/registry.js), appropriate model family | Reuse registered build/preview/ghost/motion/effect/immersive hooks. Do not add a second visual registry. |
| Primitives, surfaces, detail profiles | [geometry.js](../assets/models/geometry.js), [detail-primitives.js](../assets/models/detail-primitives.js), [model-detail.js](../assets/models/model-detail.js) | Use the existing geometry sink and material metadata, detail-aware primitives where appropriate, existing normals/shading conventions and cache ownership. |
| Walls, shells, roofs, trim assemblies | [library/architecture/shells.js](../assets/models/library/architecture/shells.js) | Reuse solid wall/plinth, flat roofs and eaved gables. Extend with reusable new shapes or a focused architecture module when needed. Keep bespoke facade layouts local. |
| Windows and glazing | [library/architecture/windows.js](../assets/models/library/architecture/windows.js) | Select a fixed named style, repeat bays, use explicit anchors. New recurring shapes belong here, not in every building. |
| Doors, shutters, handles | [library/architecture/doors.js](../assets/models/library/architecture/doors.js) | Reuse named leaf/glazed styles or shutter assemblies. Access sockets, opening lifecycle and animation remain separate. |
| Building fixtures | [library/architecture/fixtures.js](../assets/models/library/architecture/fixtures.js) | Reuse vents, pergolas, counters and lamps; extend with coherent recurring architectural fixtures. |
| Chairs, seats, benches, tables, sofas | [library/furniture.js](../assets/models/library/furniture.js) | Use existing furniture families or named new styles; keep functional seat slots and orientation authoritative in their owning definition/pose provider. |
| Signs, lettering, symbols, panels | [library/signage.js](../assets/models/library/signage.js) | Use shared pictograms, fonts, framed and mounted panels. Add missing reusable symbols/lettering here, not in per-building copies. |
| Fence posts, rails, balustrades | [library/railings.js](../assets/models/library/railings.js) | Reuse span/post recipes and explicit endpoints. Preserve access gaps; visual fencing does not itself change navigation. |
| Trees, foliage, planters and flowers | [library/vegetation.js](../assets/models/library/vegetation.js), existing scenery families | Reuse species-appropriate recipes, seeded variation and growth lifecycle. Do not stretch unrelated species into one style. |
| Stock, equipment, retail props | [library/props.js](../assets/models/library/props.js) | Reuse fixed-size cash registers, dispensers, cups, bottles, shelves, crates and future reusable equipment in both normal and immersive models. |
| Cosmetic people, uniforms, tools | [assets/models/characters/](../assets/models/characters/), [assets/staff/catalogue.js](../assets/staff/catalogue.js) | Reuse body/equipment/templates and actual role definitions where appropriate. Keep cosmetic attendants distinct from simulated staff; preserve poses and crowd batching. |
| Ride motion and passenger poses | [simulation/rides/motion.js](../simulation/rides/motion.js), [ride motion contract](ride-motion.md), existing ride/track model families | Reuse registered motion and seat providers; new provider for genuinely new motion. One pose source drives carrier, riders and ride POV. No second boarding/dispatch loop. |
| Access, placement, construction, condition | model.js, [simulation/construction/lifecycle.js](../simulation/construction/lifecycle.js), [placement tools](placement-tools.md), existing condition/maintenance engine | Use shared placement/ports, occupancy, construction profiles, closure and maintenance. Do not create asset-specific timers or collision rules for art. |
| Electricity, water and metering | [utility authoring contract](utilities.md), [simulation/utilities/manager.js](../simulation/utilities/manager.js), local asset definition | Consider utility demand for every placeable. Author immutable rates/quantities once, reuse committed lifecycle hooks and the shared inspector; no independent timers, billing or supply engine. |
| Player walking and interactions | [ui/pov/visitor-play.js](../ui/pov/visitor-play.js), local `interior.js` / `interactions.js`, existing walking controller | Reuse frontage and shared walkable/fixed/moving space contract. One local layout owns visual anchors and collision; register the provider explicitly. |
| Services, visitor needs, activities and queues | [facility provider contract](facility-providers.md), [visitor activity contract](visitor-activities.md), [simulation/facilities/registry.js](../simulation/facilities/registry.js) | Reuse registered activity, admission, capacity, pricing, queue and needs logic. New reusable providers belong to the owning simulation module. |
| Staff jobs and role behavior | [staff job contract](staff-jobs.md), [simulation/staff/job-registry.js](../simulation/staff/job-registry.js), staff catalogue | Register role/job capability instead of writing per-building dispatch, pathfinding or staff timers. |
| Research, upgrades and linked add-ons | [assets/progression/upgrades.js](../assets/progression/upgrades.js), [simulation/progression/upgrade-registry.js](../simulation/progression/upgrade-registry.js), existing research/blueprint contracts below | Use registered unlock and modifier mechanisms; preserve authoritative pricing, applied state and save compatibility. Check current roadmap status; planned capabilities are not implemented APIs. |
| Inspectors and asset presentation | [building inspector contract](building-inspectors.md), [ui/inspectors/structure-inspector.js](../ui/inspectors/structure-inspector.js) | Register reusable capability-based sections, reuse shared controls, thumbnails, tooltip, tags and description. No bespoke replacement inspector for an ordinary asset. |
| Immersive POV, visual effects, lighting | [rendering/pov/immersive-detail.js](../rendering/pov/immersive-detail.js), visual descriptor, shared model library, existing lighting/motion systems | Reuse additive detail attachments, cache/quality/visibility contracts and actual service state; no second prop library, renderer or simulation. See section 2. |

### 0C. New shared component contract

A reusable visual component is a pure geometry emitter operating on the existing geo context. It accepts explicit local position/anchors, fixed world-unit dimensions or a named preset, material selections and relevant detail/shape parameters. It must not read live park state, allocate persistent meshes or GPU buffers, add a frame loop, write saves, decide gameplay, create a public catalogue entry or manage the building's stage lifecycle. The asset-specific builder decides where and when to call it, including construction/preview parts. Reuse the existing material/shading API; do not add a parallel mesh format.

Use stable descriptive style names (for example a privacy window or a gothic spire) and keep canonical human-scale dimensions in the shared family. Variations may select colors, materials, style and explicitly authored sizes. Larger buildings should normally use more component instances rather than arbitrarily growing doors, chairs, windows, signs or registers. Architecture may have intentionally different spans/rises; size structural elements to the footprint while maintaining human-scale fixtures. Keep component placement, orientation, count and thematic composition with the caller. Validate new options where appropriate: finite coordinates, positive dimensions, bounded segment/repetition counts, sensible materials and no invalid preset fallback. Do not rewrite existing legacy arithmetic merely to normalize the API.

If an existing module can own the new responsibility, extend it; otherwise create a focused file under the appropriate shared family. Give it a documented public API, classic browser export and CommonJS compatibility consistent with its neighbors. Register/load it before consumers in index.html and the service-worker precache, and ensure standalone export/test loaders include it. No independent registry is needed for ordinary geometry functions: the shared library modules are the component catalogue; only complete placeables belong in assets/definitions.js. Shared gameplay systems, by contrast, need their existing engine-specific registry/provider contracts.

### 0D. Worked example — a new ride with dramatic spiky roofs

Suppose a request calls for a gothic thrill ride with unusual pointed roofs. This is an illustrative authoring decision, not a currently implemented roof API or new approved asset.

- Inspect geometry.js (existing gable primitive and tapered/curved geometry), architecture/shells.js (flat and eaved gable assemblies) and nearby themed model builders for existing matching roofs, cones, spires or finials. Reuse an existing suitable shape if available; do not assume all pointed shapes are missing.
- If the requested shape is truly new, add a reusable roof/spire emitter to architecture/shells.js or a focused architecture/roofs.js if multiple distinct roof recipes justify it. A suggested future signature could be pointedRoof(geo, x, y, z, {width, depth, rise, material, trimMaterial}); this is a design example, not an exported function today. A separate decorative spire preset may compose the existing tapered primitives. Keep peak height, eaves, taper and segment count explicit. Provide fixed-size named decorative variants where useful.
- The requested ride calls that helper for each roof/turret with its own anchors and colors. A future haunted house, castle entrance, kiosk or themed station can call the identical helper without copying the ride's geometry. A different roof shape gets a distinct named style, not an asset-ID branch.
- Keep structural and decorative geometry inside the approved footprint and height envelope; account for moving-carrier clearance, construction stage, orientation, thumbnails, shadows, materials and POV detail budget. The roof itself does not create an interior, change collision or require a new ride motion system.
- Test the new helper's geometry and at least the first real registered consumer; ensure any pre-existing roof consumers remain unchanged. Document the actual API and style names in section 2 and the source inventory. No future AI should need to reproduce the roof's primitive sequence inside another ride.

## Map-owned exterior transport assets

These are not ordinary placeables. See [map configuration](map-configuration.md) and the `assets/models/environment/transport/` family definitions. Use `maps/sunshine-meadows.js` for instance placement and prices, the family definition for layout/capacity/connection dimensions, and the mesh builder for cosmetic changes. Parking and roads retain the existing shared `environment/parking.js` and `roads.js` entry points; coach, port and pedestrian bridge art lives in its own family `mesh.js`. Use the same compiled asset for previews and future built sites. Never duplicate stall locations or physical sockets in gameplay or art. GATE-06B.3B uses optional family-local part indices in existing mesh builders (0 foundation/supports, 1 markings/deck, 2 finish/terminal; main-bay-stop only 1/2). Keep the no-part path exactly equivalent to the full asset, with every primitive emitted by exactly one staged part. `rendering/transport-construction.js` owns timing profiles and cached temporary meshes; do not add asset-specific simulation timers or persist presentation state. Keep the static terrain/shadow batching, stable IDs and existing placement validation. Cosmetic changes need no save migration; physical changes must be checked for clearance and route compatibility.

The security checkpoint family lives in `assets/models/environment/transport/security/definition.js` and `mesh.js`. Edit cosmetic models independently from the lane envelope, passage clearance and sockets. The map owns plaza placement. The reusable virtual waiting zone is transient simulation state, not mesh or save metadata. Controlled plazas compile security wall bounds and an exit portal from the same lane and bypass metadata; the wall mesh is static, and uninstalled slots have no standalone artwork. Do not add cosmetic blockers across live passage sockets.

## 1. Define the asset once

For fixed ride operating-box development verification, run `node games/gpt-theme-park/tools/audit-ride-boxes.cjs --asset ASSET_ID --json`. Report actual mesh escapes separately from conservative envelope review. Do not load the audit in gameplay or modify dimensions automatically. Custom-track stations are checked separately from route-section clearance.

For development-time geometry checks, run `node games/gpt-theme-park/tools/audit-asset-heights.cjs --asset ASSET_ID` from the repository root (omit the filter for all assets; add `--json` for detailed results). This read-only utility compares static mesh heights with authoritative definitions. Never load it during gameplay or treat static measurements as full moving-ride clearance; review discrepancies before editing metadata.

Author one entry with a stable snake_case `id` in the appropriate catalogue-aligned `assets/buildings/.../definition.js` for a building or scenery asset; register it through the existing category aggregator consumed by [assets/definitions.js](../assets/definitions.js). For nonbuilding tools or infrastructure use the current owning definition module. Do not append a duplicate definition to the aggregator. Declare name, a concise meaningful `description` (nonblank, at most 240 characters), category (`cat`), tile width/depth (`w`, `h`), build cost, height and any tags. Describe actual appearance and implemented functionality only. The Assets codex and selected-structure inspector display this same description automatically; no separate UI entry is needed. Height is optional, positive and finite in world units (two world units per tile); the codex omits it when not declared. Do not infer height from footprint. The registry validates supplied metadata; built-in asset regression coverage requires descriptions. Set `catalogueOrder` within the category or group (use a new order number), and set `catalogueGroup` for grouped categories. The registry builds the menu from these fields. Use `catalogueCategory` only when the menu group differs from the asset’s gameplay category, as with the Mini Swing Roundabout. Omit both catalogue fields for save-only legacy definitions. Preserve existing IDs and footprints.

Reuse the appropriate capability fields for the asset:

| Field | Existing behavior |
| --- | --- |
| `capabilities.placement` | Defaults to ordinary structure placement. `publicPath`, `queuePath`, `landPurchase` and `scenery` use the existing placement rules for those asset families. |
| `facing`, `ports`, `capabilities.access` | Directional props opt into facing. Ride ports supply entry and exit tiles. Frontage assets use `publicFrontage` or `plazaFrontage`; plaza paving declares `capabilities.paving:'plaza'`. |
| `sceneryInfluence` | Optional scenery-only `{radius, strength}`: radius 1–16 tiles, strength greater than 0 and at most 1. Shared local falloff and overlap cap reduce walking boredom-related happiness loss according to the visitor age profile. Omit for objects that should not contribute. |
| `construction`, `track` | Existing assembly timing and custom track configuration. |
| `utilities` | Validated continuous electricity/water, optional ride modes, committed service/dispatch quantities and night schedule. See [utility authoring](#utility-consumption-and-power-readiness). |
| `service`, `ride`, `carnival`, `amenity`, `staffRest`, `recruitment` | Existing activity definitions supply prices, capacity, effects and related behavior. |
| `capabilities.maintenance:'condition'`, `maintenanceStats` | Shared wear and shutdown lifecycle, with optional durability and resistance. |
| `capabilities.model`, `capabilities.catalogueArt` | Select a reusable model and optional SVG symbol. Without a catalogue art symbol the menu uses its category icon. |

For example, a new drinks kiosk can start from the lemonade definition with a new ID, name, price and menu order. Keep `model:'lemonadeKiosk'`, public frontage and the service shape to reuse geometry, placement, construction and guest behavior. Add engine code only when introducing a new shared capability. The existing `ParkModel.items[id]`, `ParkModel.catalogue` and model helpers remain the runtime interfaces.

Tile size is 2 world units and +Z is front before rotation. The shared `placementFacing` and `wheelRotates` helpers drive the preview arrow and middle-button drag rotation (the latter retains its historical API name). The mouse wheel always zooms. Manual rotation overrides automatic frontage orientation. Use the shared footprint, occupancy and land rules. Square Scenery-tagged models without ports or tracks automatically support the optional Randomize placement mode. Author geometry around its footprint center; the shared renderer applies a saved cosmetic yaw and height multiplier, while `rot` remains the cardinal grid rotation. Avoid custom per-asset transforms. Functional seating must use the shared amenity seat pose. Keep models within their footprints. For old layout changes, migrate explicitly without destroying adjacent objects.


### 1A. Master definition reference

Before authoring a placeable, decide its identity, physical dimensions, menu location, price, gameplay role, availability, tags, access, model and animation. Review every row below; declare only fields that apply. "Required" means required by this authoring standard for a new public asset, even if the runtime does not reject every omission. Optional fields should be omitted rather than filled with fake values, empty objects or speculative features.

| Field | Requirement | Meaning / accepted values |
| --- | --- | --- |
| `id` | Required | Unique stable lowercase snake_case, starting with a letter. Never recycle a saved ID. |
| `name` | Required | Short human-readable display name. Shared by menu, inspector, hover and Codex. |
| `description` | Required | Meaningful nonblank text, at most 240 characters; actual appearance and implemented functionality only. |
| `cat` | Required | Gameplay category: `paths`, `rides`, `play`, `carnival`, `attractions`, `shops`, `staff`, `scenery`, `manage`. Facilities is a menu category, not a gameplay cat. |
| `w`, `h` | Required | Positive safe integers in tiles, unrotated width/depth. One tile = two world units. |
| `height` | Recommended | Actual maximum model height, positive finite world units; omit if not known. No conversion from footprint. |
| `cost` | Required | Nonnegative finite build/purchase price in park dollars; use integer dollars for new assets. Not the guest charge or blueprint fee. |
| `catalogueOrder` | Required for public assets | Nonnegative safe integer, choose unused order within intended group. |
| `catalogueGroup` | Required for grouped menus | Registered group key; omit for ungrouped Paths/Manage. |
| `catalogueCategory` | Conditional | Menu category override when different from gameplay cat (e.g. staff to facilities). |
| `tier` | Optional | Integer 1–5; omit for unranked. Any category may opt in. Independent of tags, condition and research. Resolve through `ParkModel.assetTier(assetId)`; profiles are immutable; rides consume attraction, queue patience and completion happiness. Unranked and T1 are neutral; other categories have no tier effects until expressly integrated. Player-facing wording is Prestige I–V, resolved with `ParkModel.assetPrestige(assetId, detailed)`. Unranked assets display no Prestige label. Prestige is separate from park stars, condition and future per-instance ranks; never store tier on a placed instance. |
| `tags` | Optional | Array of recognized tag IDs, not display labels. Include `nature` deliberately for natural scenery; avoid duplicating automatically derived tags. |
| `capabilities` | Conditional | Declare only implemented placement/access/maintenance/model/art keys; see 1B. Omit for no special capability. |
| `facing` | Optional | `true` for directional props, using shared placement orientation. |
| `ports` | Conditional | Explicit ride entry/exit locations in local tiles; see 4. Frontage services generally use access capability instead. |
| `construction` | Optional / conditional | Operational assembly defaults automatically; preset track requires profile and preset key. See 3. |
| `placementEffect` | Optional | `grow`, `drop`, `none`; scenery only for animated effects. Default resolved by tag/category. |
| `utilities` | Conditional; review for every asset | Finite nonnegative `electricityKw`, `waterLitresPerHour`, optional `idle`, `active`, `standby`, `perService`, `perDispatch`, `schedule:'night'`. Declare powered/water-using assets, or explicitly document why no profile is appropriate. Omit for genuinely passive objects. See [utility consumption](#utility-consumption-and-power-readiness). |
| `maintenanceStats` | Optional | `{durability,resistance}` with ratings on the shared 0–100 scale; both default to 50 before modifiers. Only relevant to maintainable assets. |
| `unlockRequirements` | Optional | Omit for available-from-start assets. Registered research, blueprint or milestone references, or ALL/ANY tree. See 1D. |
| `service` | Conditional | Visitor service/retail behavior, needs, price, duration and capacity. |
| `ride` | Conditional | Ride lifecycle, seat poses, appeal, admission price and applicable ride parameters. |
| `track` | Conditional | Player-built track configuration, not a preset-track animation selector. |
| `carnival` | Conditional | Walk-up game session, waiting capacity, prizes and wear configuration. Optional `scoreTarget` in (0,1] selects a single-player score challenge; omit for competitive race. |
| `amenity` | Conditional | Shared scenery activity, e.g. bench stamina recovery and seat slots. |
| `wasteDisposal` | Optional for `waste-disposal`-tagged assets | Defaults to {capacity:100,emptyingThreshold:0.85}; capacity is a positive safe integer in waste units, threshold is a fraction (0,1]. All connected cardinal perimeter path tiles provide access, independent of facing. Runtime `wasteFill` is not asset metadata. |
| `staffRest` | Conditional | Staff lounge behavior, e.g. `{capacity:10}`. |
| `recruitment` | Conditional | `true` for existing recruitment facility capability. Keep recruitment available at start. |
| `researchPosts` | Conditional | Integer 1–8 scientist posts; requires `capabilities.access:'publicFrontage'`. Keep the starter Research Centre available. |

Do not store runtime state in definitions (condition, construction deadline, current guest price, visitors, assigned employees, research progress, acquired blueprints, routes, occupancy). Runtime state belongs to the existing simulation/save systems. Do not invent keys such as `locked:true`, `animationStyle`, `capacity` at the top level, or `requiresResearch` as substitutes for the actual contract.

### Utility consumption and power readiness

**UTIL-01 / UTIL-02A authoring gate.** For every new or modified asset, consider electricity and water together with its operation, service and construction. Select a comparable registered asset; author provisional gameplay values in the local `definition.js`, then tune through a later measured balance pass. See [utility authoring and metering contract](utilities.md) for exact fields, current pilot values, lifecycle APIs and verification history. The existing manager and inspector own all runtime interpretation; do not add another per-building utility widget or engine.

| Asset behavior | Appropriate profile |
| --- | --- |
| Powered ride or seated show | Preserve a sensible running rating; declare idle/active/standby rates. Existing ride phase and drain hooks drive the changes. |
| Public shop, toilet or exhibition | Continuous equipment load where justified plus optional electricity/water per successful service. No charge for mere queueing, browsing, price quotes or failed visits. |
| Staff facilities, research, security, carnival or pumps | Use a fixed available-state load until a real compatible activity hook exists. Do not declare unused event/mode fields just because the art looks active. |
| Park lighting | Use `schedule:'night'` for lamps that draw power only during 21:00–05:30 park time; the gradual visual glow is separate. |
| Passive bench, tree, path or monument | Normally omit utilities. Decorative lighting or stock does not create an automatic meter; review intentional exceptions. |

Example using the existing ride contract (provisional values, not a balance target):

```js
utilities: {
 electricityKw: 8,
 idle: {electricityKw: 1},
 active: {electricityKw: 8},
 standby: {electricityKw: 0.2},
 perDispatch: {electricityKwh: 0.05}
}
```

For a public restroom, `utilities:{electricityKw:1.5,perService:{waterLitres:6}}` is the existing Universal Toilet example. Continuous rates are kW and L/h; incremental quantities are kWh and L, not guest prices. Nested mode records replace the entire continuous rate (omitted fields mean zero); keep intentional fixed water or power in each applicable mode. Splash Ride and fountains model makeup losses, not the full recirculating flow. Avoid counting the same load both continuously and per event.

- Construction draws zero; active occupied rides keep necessary draw during safe drain, then fall back to standby/idle according to existing availability. A closed park gate alone is not a universal power-off signal.
- Use existing ride dispatch/active and public completed-service events. Do not meter visual animations, cosmetic attendants, player walking, a read-only counter prompt or failed admission. New staff/carnival/player purchase hooks must be integrated with their actual committed transactions before authoring event profiles; do not create a second service or dispatch path. Keep event timestamps chronological through the manager's existing clock boundary.
- The shared building inspector automatically shows continuous draw, mode rates, night schedules and event quantities for applicable resources. No separate per-asset UI or duplicated hardcoded numbers. `ParkModel.utilities` remains authoritative. Current supply is unlimited; physical connections, shortages, storage and generation are future UTIL-03–06 work. Do not make new buildings depend on unimplemented power/water networks or treat decorative solar panels or emissive art as generation/lighting simulation.
- Test the selected card, construction/closure, idle/running/standby or successful/failed services, applicable night boundaries and actual billing. Keep cached aggregate accounting, no new scans or timers, and v1 meter compatibility. Preserve historical nonutility/geometry fingerprints when changing intentional balance metadata. See `tests/test-gpt-theme-park-utilities.cjs`, `tests/test-gpt-theme-park-utility-billing.cjs` and `tests/test-gpt-theme-park-inspectors.cjs`.

Existing exception: Umbrella Shop still has no utility profile despite its newer cosmetic interior; its values can be assigned in a later balance/content pass. This standard records the omission rather than silently changing its gameplay.

### 1B. Capability and catalogue keys

| Capability | Accepted values / default |
| --- | --- |
| `placement` | `publicPath`, `queuePath`, `landPurchase`, `scenery`; omit for ordinary operational structures. |
| `paving` | `plaza` only, where appropriate for public paving. |
| `access` | `publicFrontage` or `plazaFrontage`; omit if neither applies (e.g. ride with explicit ports). |
| `maintenance` | `condition`; omit for no shared condition/repair lifecycle. |
| `model` | Registered builder key matching `[a-zA-Z][a-zA-Z0-9_]*` (excluding `constructor` and `prototype`). Existing examples: `parkBench`, `shadeTree`, `flowerBed`, `lemonadeKiosk`, `universalToilet`. Omit for a model registered under the asset ID. The asset registry validates syntax; the existing visual registry validates actual builder availability at startup. No separate alias whitelist. |
| `catalogueArt` | Registered SVG symbol matching `art-[a-z][a-z0-9_]*`; omit for shared category icon. Model thumbnails are automatic. |

| Menu category | Registered groups (use exact keys) |
| --- | --- |
| `paths` | Ungrouped |
| `rides` | `scenic`, `thrill`, `gentle`, `children` |
| `attractions` | `carnival`, `shows`, `exhibitions`, `experiences`, `events`, `sports` |
| `shops` | `food`, `drink`, `sweet`, `clothing`, `gifts`, `photoshops`, `premium_luxury` |
| `scenery` | `trees`, `flowers`, `shrubs`, `furniture`, `lighting`, `water`, `fences`, `structures`, `decor`, `theming` |
| `facilities` | `staff`, `hygiene`, `medical`, `waste`, `utilities`, `security` |
| `manage` | Ungrouped |

For example, a children's walk-up ride uses `cat:'play',catalogueCategory:'rides',catalogueGroup:'children'`; a toilet uses `cat:'shops',catalogueCategory:'facilities',catalogueGroup:'hygiene'`; a waste bin uses `cat:'scenery',catalogueCategory:'facilities',catalogueGroup:'waste'`. Menu grouping alone does not implement gameplay.

Tags are resolved by `ParkModel.buildingTagIds` from the menu category, group, ride subtype, explicit tags, service/amenity effects and ride/carnival appeal. Read the shared tag definitions and aliases in [model.js](../model.js). Common authored tags include `nature`, `seating`, `food`, `drinks`, `toilet`, `staff-only`, `rest`, `recruitment`, `waste-disposal`, `gifts` and `souvenirs`. Unknown display tags are filtered out. A tag describes an asset; it only enables gameplay where a shared system expressly recognizes it. Do not promise a new function solely by adding a tag. Nature placement inheritance specifically reads explicit `tags:['nature']` on the raw definition.

### 1C. Animation and automatic behavior decision table

| Desired animation | Declaration | Result |
| --- | --- | --- |
| Ordinary structure assembly | Omit construction or `construction:{profile:'assembly'}` | Generic pad, scaffolding, walls, model rise; 4+4 park minutes, lift 2.4. |
| Bespoke structure assembly | `construction:{profile:'assembly',geometry:'custom'}` | Author site/station/track parts, shared staged renderer. |
| Preset track assembly | `construction:{profile:'track',trackPreset:'registered_key'}` | Custom stages, shared stagger/impact timeline; 6+10 park minutes, lift 5.4. |
| Natural growth | `cat:'scenery',tags:['nature']` | 1.4 real seconds growth. |
| Scenery drop | `cat:'scenery'`, no Nature tag | 650 ms drop/settle; no construction timer. |
| Explicit scenery override | `placementEffect:'grow'` or `'drop'` | Overrides the tag/category effect. |
| Instant scenery | `placementEffect:'none'` | No cosmetic animation; not an operational-building bypass. |
| Paths/queues | Existing placement capability | Existing path placement, not a scenery effect. |

Assembly optional keys: `shell` and `finish` positive finite park minutes; `lift` finite nonnegative world units; `geometry:'generic'|'custom'`. Track requires custom geometry and a registered preset key, and cannot coexist with the player-built `track` object. Preserve historical `style:'office'|'shop'|'assembly'` on existing authored models; prefer the profile/geometry fields for new models. Save-only records without a construction schedule retain legacy instant behavior. There is no general operational `instant` construction profile. Do not add timers or animation hooks for each individual asset.

Shared systems automatically provide catalogue membership, favorites, Codex thumbnails, hover/selection, placement validation, cost, rotation, save/load and the relevant construction/placement effect once the definition and visual descriptor are registered. Gameplay admission, needs, staff jobs, prices and maintenance require the corresponding actual capabilities/behavior data.

### 1D. Research, blueprints and milestones

Decide whether the asset is available at the start or needs a permanent park unlock. The **only** asset unlock field is `unlockRequirements`. Omit it for ordinary available assets. Do not introduce a separate locked flag, modify menu buttons by ID or add another unlock store.

| Requirement | Actual declaration |
| --- | --- |
| Available from start | Omit `unlockRequirements`. |
| Research discovery | `unlockRequirements:'research:unlock_ferris_wheel'` (syntax example; use an appropriate technology). |
| Purchased blueprint | `unlockRequirements:'blueprint:unlock_ferris_wheel'` (actual Ferris wheel). |
| Achieved milestone | `unlockRequirements:'milestone:peak_visitors_10'` |
| All conditions | `unlockRequirements:{all:['blueprint:unlock_ferris_wheel','milestone:peak_visitors_10']}` |
| Any condition | `unlockRequirements:{any:['milestone:gentle_and_thrill','milestone:peak_visitors_10']}` |

An array of references is shorthand for ALL. Nested `all`/`any` objects support mixed requirements; each object must have exactly one operator with an array. Prefer nonempty groups, known references and simple reachable dependencies. Unknown IDs and cyclic prerequisites fail validation. Blueprint references use a research technology ID that has an actual acquisition fee. Keep Recruitment Centre and Research Centre permanently available to avoid locking the research system behind itself.

**Discovery secrecy (RES-HIDE-01):** An unavailable asset with a research or blueprint reference is anonymous until at least one linked design is discovered. The catalogue, favourites and Asset Codex display only the shared dark padlock; no names, models, silhouettes, costs, footprint or tags. The main-menu codex has no active park and conceals all research-linked assets. Milestone-only locks remain known. A discovered design reveals its details; existing gates still govern construction. No per-asset secrecy flag is required. Use the shared `ParkResearchView.assetHidden` and park-aware dependency labels in player-facing UI.

**Research definition** — add a stable technology key in [assets/progression/research.js](../assets/progression/research.js), separate from the asset ID:

```js
unlock_example_ride: {
  title: 'Example ride design',
  field: 'rides',
  description: 'Discover the design for the example ride.',
  work: 3600,
  weight: 1,
  acquisitionFee: 1200,
  // Optional, if appropriate:
  purchaseRequirements: 'milestone:peak_visitors_10'
}
```

This is a template, not a new live technology. Supported fields are `rides`, `attractions`, `commercial`, `scenery`, `facilities`, `engineering`. `work` and `weight` must be finite positive numbers; weight affects candidate selection, not build cost. Optional `prerequisites` controls discovery eligibility using the same requirement syntax; optional `purchaseRequirements` controls blueprint acquisition after discovery. A purchasable blueprint needs an explicit nonnegative safe-integer `acquisitionFee` (zero is supported). For discovery-only unlocks omit the fee and purchase requirements and use a research reference. Choose costs/work from appropriate existing designs and gameplay balance rather than blindly copying this sample.

**Milestone definition** — use [assets/progression/milestones.js](../assets/progression/milestones.js). Declare title, `targets` against the shared statistics metrics, optional `prerequisites` and `funding`. Current metric keys include `visitorsInside`, `peakVisitors`, `lifetimeAdmissions`, `operatingAssets`, `gentleRides`, `thrillRides`, `grossSales`, `operatingProfit`; use the existing statistics and milestone evaluator contract, not a new polling loop. For a concurrent visitor milestone, use `peakVisitors` rather than lifetime admissions. Planned 100/1,000 visitor milestones currently have `future:true`; do not depend on planned milestones for a live unlock until enabled and achievable.

Research discovery, one-time blueprint purchase, and per-instance construction cost are three distinct steps. For example, the Ferris wheel costs $1,200 once to acquire its discovered blueprint and $4,200 each time it is built. Research funding and qualified occupied scientist posts use the existing research engine. Unlocks are permanent per saved park via shared progression normalization, and locked cards/requirements tooltips are generated from these rules. Preserve existing buildings and old saves; locks govern new placement rather than removing existing assets. Test a fresh park, unmet requirements, discovery, purchase with sufficient/insufficient funds, repeated purchase, permanent grant after save/load, and already-placed buildings. Use `ParkModel.assetAvailability`, `placementLock`, `blueprintAvailability` and `acquireBlueprint` rather than duplicating checks.

### 1E. Copy-ready definition examples

These examples illustrate metadata only: the named new models must be registered, prices are illustrative, and unused catalogue orders must be checked against current definitions. Do not paste placeholders into the live registry. For a new gameplay family, extend the shared engine only if existing providers cannot implement it.

**Natural scenery** — ordinary full static model, automatic growth:

```js
{
  id:'example_rock', name:'Garden rock',
  description:'A natural stone formation for landscaped gardens.',
  cat:'scenery', catalogueGroup:'decor', catalogueOrder:90,
  w:2, h:1, height:1.8, cost:150,
  tags:['nature'], capabilities:{placement:'scenery'}
}
```

**Decorative scenery / waste facility** — auto drop, no new disposal mechanic implied:

```js
{
  id:'example_bin', name:'Decorative bin',
  description:'A decorative waste bin for park walkways.',
  cat:'scenery', catalogueCategory:'facilities', catalogueGroup:'waste',
  catalogueOrder:90, w:1, h:1, height:.82, cost:45, facing:true,
  tags:['waste-disposal'], capabilities:{placement:'scenery'}
}
```

**Service kiosk** — shared public frontage, visitor needs, price and automatic assembly:

```js
{
  id:'example_drinks', name:'Drinks kiosk',
  description:'A small kiosk serving refreshing drinks.',
  cat:'shops', catalogueGroup:'drink', catalogueOrder:90,
  w:2, h:2, cost:550, tags:['drinks'],
  capabilities:{model:'lemonadeKiosk',access:'publicFrontage',maintenance:'condition'},
  construction:{profile:'assembly',geometry:'custom',style:'assembly',shell:3,finish:3,lift:2},
  service:{effects:{thirst:{threshold:60,relief:50}},
    price:3, seconds:1.5, capacity:2, unit:'drink', servedThought:'refreshed'}
}
```

Here the reused model already has custom stage geometry; a newly authored ordinary static kiosk can omit the model alias and construction field to use generic assembly. If the model depends on a legacy style branch, retain that style; see the source asset's construction metadata before cloning. For an exact existing model clone use its original construction object, including any legacy style.

**Gentle ride** — copy the existing carousel definition and model/pose contract; illustrative metadata for a new compatible spinner:

```js
{
  id:'example_spinner', name:'Garden spinner',
  description:'A gentle rotating ride with eight seats.',
  cat:'rides', catalogueGroup:'gentle', catalogueOrder:90,
  w:4, h:4, height:5.5, cost:2500,
  capabilities:{maintenance:'condition'},
  maintenanceStats:{durability:50,resistance:60},
  construction:{profile:'assembly',geometry:'custom',style:'assembly',shell:4,finish:6,lift:.5},
  ride:{appeal:['gentle','family'],price:5,duration:12,spinRate:.68,
    slots:Array.from({length:8},(_,i)=>({
      x:Math.cos(i*Math.PI/4)*2.5,z:Math.sin(i*Math.PI/4)*2.5,y:1.36
    }))},
  ports:[{role:'entrance',x:0,z:4,dx:0,dz:1,apron:2},
         {role:'exit',x:3,z:4,dx:0,dz:1,apron:2}]
}
```

The ride still needs matching model and motion descriptor, appropriate seat accessibility and admission tests. Do not infer these from the animation profile. For a preset track ride, use Skyloop as the existing full reference and register a new circuit and timeline as described in section 3; for a custom route ride use Splash Ride. Neither profile alone implements a new ride's passenger movement.

**Staff facility** — standard menu mapping, existing staff rest capability:

```js
{
  id:'example_staff_lounge', name:'Staff retreat',
  description:'A staff facility where employees recover stamina.',
  cat:'staff', catalogueCategory:'facilities', catalogueGroup:'staff',
  catalogueOrder:90, w:3, h:3, height:3.5, cost:1000,
  tags:['staff-only','rest','seating'],
  capabilities:{access:'publicFrontage',maintenance:'condition'},
  staffRest:{capacity:6}
}
```

Use the existing `staff_lounge`, `recruitment` and `research_centre` definitions for their distinct capabilities; a generic staff tag does not create a new job. If the user asks for a locked building, add the appropriate gate from 1D, not a separate lock implementation.


### 1E. Building upgrade definitions (RES-07A)

Author upgrade data separately in [assets/progression/upgrades.js](../assets/progression/upgrades.js). The shared registry is exposed as `ParkModel.upgrades`. Do not duplicate the building asset or research system. Live upgrades require validated effect handlers and a supported mechanic work site.

Working research-only pilot (RES-09E; author the discovery and registered effects before activation):

```js
expanded_staff_seating: {
  name: 'Expanded staff seating',
  description: 'Increases staff lounge capacity by 25% (rounded to a whole space).',
  research: 'engineering_expanded_staff_seating',
  compatibility: {traits: {'staffRest.capacity': true, 'staffWelfare.leisure': true}},
  installation: {cost: 300, duration: 45},
  effects: {stats: {staffWelfareCapacityMultiplier: 1.25}}
}
```

- Stable snake_case upgrade ID; nonblank name and description. New retrofits use `research` referencing a discovery in `assets/progression/research.js` with no `acquisitionFee` or `purchaseRequirements`. Exactly one of `research` and `blueprint` is accepted. `blueprint` remains supported by the generic registry for compatibility fixtures; all six production engineering retrofits now use `research`. Do not author new blueprint-backed upgrades. Public catalogue asset designs still use their existing blueprint purchase gates. Never add a zero-cost blueprint as a discovery substitute.
- Compatibility: `assets` is an optional list of existing asset IDs; `traits` is an optional object of own-property paths such as `ride: true`, `track: true`, or `'capabilities.maintenance': 'condition'`. All traits must match; explicit IDs are additional alternatives. True means present and not false/null; other scalar values compare exactly. Empty or unmatched selectors are rejected. Prefer traits for reusable upgrades.
- `requirements` optionally uses the existing research/blueprint/milestone ALL/ANY contract. `requiresInstalled` is a list of upgrade IDs that must already be installed on this same building. Unknown IDs, cycles and incompatible prerequisite chains are rejected.
- Optional `family` and positive integer `level` are additive tiers with unique family/level pairs; level 2+ must directly require the previous level. Optional `exclusiveGroup` prevents installing alternatives together. Levels do not replace earlier upgrades; RES-07B must define stacking for the selected effects.
- `installation.cost` is a nonnegative safe integer; `installation.duration` is positive finite game minutes. Installation scheduling and mechanic work come later.
- `effects.stats` maps named effect keys to finite numbers; `effects.capabilities` and `effects.visuals` are arrays of unique registered-style IDs. RES-07B validates stat/capability handler existence, numeric ranges and all compatible assets. RES-07C validates visual IDs and resolves supported visual extras separately from gameplay compatibility. New track pieces, actual gameplay handlers and visual attachments need their respective feature implementations.
- `all`, `get(id)` and `forAsset(assetId)` expose immutable definition metadata for engine use. `status(assetId,id,progress,installedIds)` checks compatible asset, discovery, legacy acquisition where applicable, park requirements, installed prerequisites and exclusivity. `unlockBlocker(id,progress)` is the shared discovery/acquisition check also used in saved installed-upgrade validation. It is not a purchase or installation transaction and does not check cash or active work. The UI must conceal undiscovered designs; no raw registry data should be exposed directly to the player. Save schema is unchanged in RES-07A.


**RES-07B effect contract** — register new stat/capability consumers in [upgrade-effects.js](../simulation/progression/upgrade-effects.js) rather than writing asset-specific checks.

| Key | Compatible assets | Meaning |
| --- | --- | --- |
| `conditionDecayMultiplier` | Condition-maintained buildings | Multiplies existing condition loss; 0.8 means 20% slower wear. |
| `breakdownRiskMultiplier` | Maintained rides/carnival | Multiplies the hourly hazard rate, not forced failure at zero condition. |
| `boardingSpeedMultiplier` | Operational rides | Divides the normal loading/dispatch wait or wheel dwell; 1.2 means 20% faster timing, not faster walking or ride motion. |
| `serviceSpeedMultiplier` | Services with positive duration | Divides counter/indoor duration, including indoor manual time and random range. |
| `ride.dispatch_when_queue_empty` | Queued non-wheel, non-walk-up rides | Allows early dispatch after boarding if nobody remains in the queue; existing closure/safety logic remains authoritative. |

Factors multiply in sorted upgrade-ID order and are clamped once: 0.1–4 for wear/risk, 0.25–4 for loading/service. Capabilities are unique grants. Unknown keys or mismatched assets fail validation. New custom-track options need a real registered capability and track implementation. `ParkModel.upgradeEffects.resolve(build)` reads only completed `build.installedUpgrades`; unknown/duplicate IDs cannot multiply effects twice, conflicting alternatives are suppressed and missing dependencies disable dependants. `factor`, `hasCapability` and non-mutating `preview` share the resolver. RES-07D normalizes saved upgrade records; RES-08 supplies paid installation execution.


**RES-07C visual contract** — visual upgrades are optional; ordinary assets need no upgrade-specific code. Author new reusable geometry/finish/motion handlers in [assets/models/upgrade-visuals.js](../assets/models/upgrade-visuals.js). The existing model stays authoritative. Optional asset metadata:

```js
visualAttachments: {
  machinery: {x: -0.8, y: 0.2, z: 0.6, yaw: 0},
  roof: {x: 0, y: 3.2, z: 0}
},
upgradeMaterialGroups: {trim: ['paintedMetal']}
```

Coordinates are local world units relative to the unrotated footprint centre; yaw is radians. Provide safe positions/clearance for the actual model, not guessed roof height. Anchors rotate with the building. Material groups opt in to changing all matching static material classes (paintedMetal, polishedMetal, plastic, wood); they are not per-face labels. Keep occupied space inside the original footprint. No footprint, seat, path, access or physics changes are permitted via cosmetic effects.

| Registered visual ID | Support / behavior |
| --- | --- |
| `perimeter_lighting` | Condition-maintained structures, no metadata; four small inset emissive markers. |
| `reinforced_supports` | Optional machinery attachment; adds equipment and braces. |
| `premium_metal_finish` | Optional trim material group; gold finish on matching static vertices only. |
| `roof_beacon` | Optional roof attachment; static housing and rotating emissive attachment, reduced motion rests. |

Unknown visual IDs fail definition validation. Mixed gameplay/visual upgrades retain gameplay eligibility even if an optional visual is unsupported; a visual-only purchase must have at least one applicable effect on each eligible asset. Visual IDs are deduplicated and sourced only from completed installed upgrades. Static additions and finishes run before normal model transforms, in world/selected meshes and inspector previews, never in custom construction stages. Motion geometry is uploaded once per effect and released when unused; the renderer uses the existing pose uniform and scene revision. Future installation/removal must advance that revision through app rebuild/invalidate; the inspector refreshes when visual IDs change. Custom geometry or genuine structural/track changes still need their own appropriate handlers. No automatic inference of attachment points or arbitrary model recoloring, while keeping visual effects opt-in.

**RES-07D state and inspector** — `ParkModel.upgradeState.rows(park,build)` provides discovery-safe compatible rows, current/proposed effect factors and installation fees. All production retrofit rows have `research` and no `blueprintFee`; the compatibility path for blueprint-backed fixtures retains `blueprint`, `blueprintFee` and `acquired`. Use the shared autonomous research system, never targeted research. `installedUpgrades` is an optional array of completed stable IDs. `upgradeWork` is an optional `{id,paidCost,duration,elapsed}` object in game minutes; cost and original duration survive balance changes. `upgradeState.copy(target,source,progress)` validates known compatible unlocked IDs, dependency chains, exclusivity and work bounds without mutating the source. Invalid paid state rejects save load or relocation. RES-08 owns payment, safe shutdown, worker scheduling and completion and uses existing render invalidation. Do not grant effects from active work. No upgrade-specific fields are required in ordinary asset definitions.

### 1F. Shared ground lighting (LIGHT-01)

Use `surface(hex,'emissive')` on the visible bulb, sign or window in the model. It brightens with the existing nighttime shader but does not cast light onto the ground. Separately declare optional `lights` in the asset definition to paint ground illumination:

```js
lights:[
  {x:-3,z:2,height:3,radius:4,strength:.25,color:'#ffdf95'},
  {x: 3,z:2,height:3,spread:1.2,strength:.22,color:'#8beaff'}
]
```

- Coordinates x/z are local world units from the unrotated footprint centre (+Z is front, 2 units per tile); omitted offsets default to zero. Put sources at actual fixtures, or shift the pool toward a counter/path. Rotation and saved scenery yaw follow the same transform as the model.
- Provide a positive radius (at most 64 world units), or a positive source height and optional spread multiplier (default 1.2). Derived radius is height × spread, also affected by saved scenery height variation. Explicit radius remains fixed, even if height is declared. Source height is metadata for coverage, not the Y position of the ground decal.
- Strength is in (0,1], default .30. Optional color is a six-digit #RRGGBB string; omission preserves the historical amber (1,.72,.36). Different colours in the same chunk are batched. Maximum 128 sources per asset; omit lights entirely for unlit assets. Legacy single centred `groundLight:{radius,strength}` is normalized by the registry; do not declare both fields.
- Add as many authored fixture positions as needed within the limit (e.g. perimeter lamps or station lights); no asset-specific renderer. Existing lamps use explicit radii. The lemonade stand uses one offset pool toward its serving path. Decorative mesh geometry and ground-light data are intentionally independent; this does not create lamp geometry automatically.
- Lights fade with park time, skip timed construction, use revision-cached chunks and cull by radius. They are flat additive pools, not true point lights, occluded light volumes or shadows; no effect on gameplay, energy cost or saves. Validate all rotations, palette, culling, removal and both shader variants. Do not implement dynamic lighting in a model builder.

## Visitor merchandise

Indoor shops with empty `effects` can declare `service.merchandise` as a stable item ID from `assets/visitor-items.js`, e.g. `merchandise:'balloon',price:3`. Use existing guest price settings and accepted service quote; acquire exactly once when service completes, never at browse reservation or failed admission. A visitor has one `carry` and one `top` slot; occupied slots are not repurchased. Items last for the live visit only. Cosmetic colour uses a deterministic ID hash, not gameplay RNG. New carry shapes belong in the shared character equipment model table; wearable top definitions supply the garment type and colour. Keep new meshes within the crowd culling bound; carried items render only in supported public travel and queue stages, not in shop doors, ride or seated/indoor poses. Keep valid unadorned pose templates on carry acquisition; retire only obsolete GPU entries on appearance changes. Reuse existing CPU/GPU templates and LODs. Do not create per-shop rendering branches or separate payment ledgers.

## 2. Model and art

### Shared model components

**Mandatory for new art:** perform section 0's reuse inventory first. The following library APIs are the established catalogue, not optional historical examples. Read the actual module for complete exported functions, named styles and current parameter shapes. When adding a genuinely reusable new visual recipe, implement it in the appropriate shared family before composing the first new asset. Keep the model's unique layout and renderer hooks local.

Pass the existing geometry sink to a focused library emitter. Keep the named style and the sign's mounting coordinates with the building model.

```js
const outhouseWC = {scale: .40, radius: .023 * .40, color: '#4c513e'};
ParkModelSignage.wcLetters(geo, x, 1.73, z + .766, outhouseWC);
```

VAL-01C: `ParkModelFurniture` in `assets/models/library/furniture.js` emits the established furniture recipes through the existing geo sink. The owning building keeps layout, material selections and dimensions for distinct styles. For example, a two-layer bench uses:

```js
ParkModelFurniture.blockBench(geo, x, z, {
  base: [.19, .50, .46, 2.24], seat: [.65, .45, .08, 2.15],
  baseColor: stone, seatColor: wood
});
```

The tuples are absolute bottom-Y, width, height and depth; x/z are the center. Pedestal tables likewise take explicit stem and top dimensions/segment counts. Upholstered chairs retain ordered leg/armrest/back/cushion presets, including existing stage-local pose scaling; do not stretch a new chair with its building. Dining chairs use the existing slot delta to orient the backrest. The terrace sofa preserves the authored base origin and center offset, and is not a layout allocator. Keep any plate/props, accessible platforms, slot/pose transforms, construction branches and navigation outside the emitters. Scenery furniture models still own their registration and title bench alias. The focused test `tests/test-gpt-theme-park-furniture-library.cjs` fingerprints exact ordered Float64 streams from original builders.

VAL-01D: the signage library now also exposes `restroomPictograms(geo,x,y,z,dx,dz,{offset,scale,spacing,kind,color,divider})` for the Universal Toilet's existing pair of icons. Pass a cardinal face direction, local origin and intentional sign scale; the existing four-sided pylon calls this same emitter on each face. Historical parity migrations preserved WC. The owner-approved v0.5.520 public restroom art follow-up uses the same icon emitter for Premium restroom (scale .54, spacing .75, cream and gold) and Outhouse (scale .20, spacing .60, dark olive and brown-gold); Universal Toilet retains its existing pylon and front WC and staff WC remains unchanged. Spacing is the pre-scale distance from sign center to each figure, default .42. Mount symbols just outside the existing sign face, within its bounds. Prefer the pictogram family for new public toilets unless explicitly asked for different signage. v0.5.523 adds the `kind:'pair'|'male'|'female'` option (default pair); single and paired variants use identical figure geometry. The premium twin-pavilion model uses single vertical signs on each wing and a paired sign on the taller recessed central lobby, retaining the shared actual entrance and 12 waiting places. The visual division is not gender-specific visitor admission. This approved redesign supersedes its earlier v0.5.520 sign placement and scale. Do not change existing signs without an approved visual change. `welfareText` and `shopText` share 3×5 glyph data but retain their different supported character sets, spacing and primitive order. `strokePaths` and `strokeSegments` accept the caller's original font and point mapping (including pen lifts), radius, color and rod sides. `framedPanel(geo,x,frame,inset)` takes two ordered [bottomY,z,width,height,depth,material] tuples; unique caps, poles, emblems and mounts may remain local. The lemonade price variant, its key formatting, provider and visibility/pose contracts remain in shops.js. Load the signage library before all consumers in classic HTML, offline manifest and standalone export. Focused exact stream fixtures: `tests/test-gpt-theme-park-signage-library.cjs`.

VAL-01E: `ParkModelRailings` in `assets/models/library/railings.js` provides static fence spans through the existing geometry sink. Choose an existing construction family, not a new collision system. For example:

```js
ParkModelRailings.postAndRodRails(geo,x,z,ax,az,bx,bz,{
  spacing:2,post:[.12,.12,.83,.12],postColor:steel,
  heights:[.35,.88],radius:.035,railColor:steel,sides:4
});
```

Endpoints are local to x/z; spacing is the maximum distance used by ceil subdivision; post tuple is bottom Y, width, height, depth. The optional worldFirst preserves railway legacy arithmetic; keep default for new art. `boxPickets` emits internal bars only; optional origin preserves local-addition order. `rodRails`, `bracedSpan`, `krakenPost`, `cappedPost`, `boxRailPanel` and `crossBracedFence` retain specific existing profiles and primitive order. Keep perimeter traversal, entrance/exit gaps, layout-derived light positions, deduplication, stage/track branching and delay marks in the owning model. Do not use these helpers to alter access, fencing collision, moving ride rails, queue centerlines or contact shadows. Existing roundedPost/bevelTrim remain the underlying detail primitives. Load the library before its consumers in HTML and offline manifest. See `tests/test-gpt-theme-park-railings-library.cjs` for focused direct component parity.

VAL-01F: `ParkModelVegetation` in `assets/models/library/vegetation.js` emits existing static art recipes. `taperedTree(geo,x,z,trunk,crowns,scale)` takes a trunk [bottomY,bottomRadius,topRadius,height,material,sides] and ordered crowns [dx,Y,dz,rx,ry,rz,material,n,m]. The original title-tree scale leaves trunk bottomY unchanged; crown heights and radii scale as previously authored. Keep fixed authored scale for normal new assets. `rectangularPlanter` and `roundPlanter` accept explicit base/soil primitive dimensions (bottomY first, then dimensions, material and optional segment count). `foliageRow` uses ordered horizontal offsets, fixed radii and material or color callback. `stemAndLeaf` accepts [bottomY,topY,radius,material,sides] with optional [dx,Y,rx,ry,rz,material,n,m]; `stemmedBloom` adds an ordered sphere head, and `floweringShrub` emits foliage before its blossom. Do not substitute detail-aware ellipsoids for fixed legacy spheres or silently change segment counts. Callers own species, plant positions, track clearance, construction branches and delay ranges. Scenery tools retain their palette/ball/planter compatibility. The existing placed-model variation, growth, shadows and cache remain authoritative. See `tests/test-gpt-theme-park-vegetation-library.cjs`.

VAL-01G architecture: load `assets/models/library/architecture/{windows,doors,shells,fixtures}.js` before model consumers. `ParkModelWindows.framed(geo,style,anchors,materials)` selects a fixed world-unit preset with ordered [bottomY,width,height,depth] for frame, pane, mullions and optional sill. Each [x,z] anchor and material corresponds to one ordered part; the caller retains exact original offsets, facade orientation, material class, window bay count and placement. For example:

```js
ParkModelWindows.framed(geo,'staffOffice',
  [[X,frontZ],[X,frontZ+.07],[X,frontZ+.11]],
  [frame,glass,metal]);
```

This 1.00 × 1.22 outer frame is independent of building size; repeat it rather than scaling it. Existing privacy, corporate, laboratory, workshop, ward, monitoring and dining presets keep their own sizes. Use a deliberate style for a different window type rather than rescaling all windows automatically. `picture` and `stationPanel` handle the actual multi-pane/station recipes. `ParkModelDoors.glazed/leaf` use fixed ordered door styles with explicit anchors and colors; `shutter` takes ordered frame/panel tuples [bottomY,width,height,depth,material], rib tuple [firstY,pitch,width,height,depth,material], count, and original Z positions. Handles, access ports and gameplay remain independent; these helpers do not create transparent interior openings or animate doors. `ParkModelShells.solidWall/flatRoof` accept two [bottomY,width,height,depth,material] tuples sharing x/z; `eavedGable` takes the eave tuple and existing roof [bottomY,width,depth,rise,material]. Preserve original shell topology and use geo.roof rather than a new gable primitive. `ParkModelFixtures` owns repeated pergola slats, vent units, kiosk counters and lamps. `ventUnit(geo,x,z,front,{body,cap,slat,count})` accepts an optional ordered cap tuple; `roofVentUnit(geo,x,z,{body,slat,slatXs})` emits top grilles using explicit anchors. `solarPanel(geo,x,y,z,{frame,cells,mount}={})` emits one fixed 1.10 × 1.80 world-unit module with six blue cells, a tilted frame and mounts; +Z lower edge and maximum height .503 above the roof anchor. Repeat modules rather than scaling them. Future solar upgrades should use existing upgrade visual attachment and pose/cache contracts, with authored roof clearance. No placeable catalogue entry, live attachment or electricity effect is registered yet. Keep the layout and genuinely unique trim or equipment with the owner; for newly requested reusable roof shapes, shelving or service equipment, extend the shared family first as described in section 0. Existing unique models need not be migrated merely to satisfy a new asset request. No new per-frame work; preserve stage ordering and returned delays. Regression: `tests/test-gpt-theme-park-architecture-library.cjs`.

VAL-01H retail props and mounted signs: `ParkModelProps` in `assets/models/library/props.js` provides `drinkDispenser`, `cupStack`, `strawHolder`, `cashRegister`, `wallShelves`, `fruitCrate`, `sleevedCup` and `labelledBottle`. All use the existing geometry sink and fixed recipe dimensions; choose explicit local positions and material/color options. Most take `(geo,[x,y,z],options)`; stock cups and bottles take `(geo,x,y,z,options)`. Example:

```js
ParkModelProps.cashRegister(geo, [x, counterY, z], {
  dark: '#264b49', cream: '#fff0ce'
});
ParkModelProps.labelledBottle(geo, x, shelfY, z, {
  color: '#f1cf64', cap: '#286e68', label: '#fff0ce'
});
```

`ParkModelSignage.mountedShopPanel(geo,x,{frame,inset,accent,text,mounts})` emits the ordered frame/inset, optional accent, text and rod mounts. The `frame`, `inset` and optional `accent` use [bottomY,z,width,height,depth,material] tuples; text is [label,y,z,width,height,color]; each optional mount is [pointA,pointB,radius,color,sides]. Reuse the existing shop glyph coverage; if a new sign needs additional characters, extend and test the shared glyph/style contract without altering existing lettering. Keep per-building price format/key, visibility and pose hooks in the visual descriptor. Use these same helpers in regular building art and POV without duplicating prop geometry or introducing a second rendering system. Test: `tests/test-gpt-theme-park-props-library.cjs`.

Give future windows, doors and furniture fixed dimensions in world units. Repeat window modules as frontage grows. For visual-only migrations, capture ordered vertex and construction-delay fingerprints before moving the geometry. Load shared model modules before their consumers in the HTML and offline manifest.


### Immersive POV detail

### Building-local visitor interactions

#### Walkable-interior readiness and reusable recipe

**Decision at design time:** If an enclosed shop, restaurant, exhibition or other suitable public building may become walkable, author at human scale with a real opening, floor, clear approach and a viable visitor area. A nonwalkable asset can still remain solid if this feature is not appropriate; record the decision, and do not register a fake interaction merely to satisfy the checklist. Staff-only buildings and ride passenger access need their own real eligibility and lifecycle; public retail access is not a universal substitute.

Use the Garden Restaurant, [Umbrella Shop](../assets/buildings/shops/clothing/umbrella-shop/interactions.js) and [Balloon Gift Shop](../assets/buildings/shops/gifts/balloon-shop/interactions.js) as live examples.

1. `definition.js`: keep the authoritative footprint, public frontage, construction, service price/capacity, utility metadata and saved ID. Ordinary NPC routing stays unchanged.
2. `interior.js`: one local layout shared by art and collision. Define floor, `entranceHalfWidth`, `bounds`, `entry`, counter/worker/stock anchors, `obstacles()` and `points`; derive fixture rectangles from the same coordinates as visible meshes. +Z points toward frontage before rotation. Keep openings, floor and mandatory collision-relevant fixtures consistent at every detail setting.
3. `model.js`: reuse the hollow shell, open double doors (including optional fold-back leaves), furniture, signage and shared props. Build essential visible walls, floor, doors and collision-relevant furniture into the normal model. Add dense decorative stock and cosmetic cashier through bounded cached immersive attachments; keep essential walkability independent of optional details. Use deterministic stock variants, not live merchandise entities. Emissive fittings and reflective glass are art, not dynamic lighting or transparent glass.
4. `interactions.js`: use the existing helper for compatible public retail. The first point in the layout is the price/menu action, not a transaction; pass the existing service table layout to obstacles when relevant.

```js
const create = context => ParkVisitorPlay.walkableShop(context, {
 id: 'umbrella_shop',
 L: ParkUmbrellaShopInterior,
 halfWidth: ParkUmbrellaShopInterior.entranceHalfWidth,
 placeName: 'umbrella shop',
 product: 'umbrella',
 action: 'price',
 obstacles: () => ParkUmbrellaShopInterior.obstacles()
});
```

5. Register the local provider once in the existing `ParkVisitorPlay.create({providers:...})` assembly in `app.js`, using the existing model, shop map and park-open access callbacks. Load the layout before its dependent model/provider and the provider before app.js; keep CommonJS, HTML, offline and standalone paths aligned. Do not add a new registry, global input handler or per-frame building scan.
6. Verify free entry and exit from connected paving, all cardinal rotations, doorway clearance, obstacles, counter aiming, closure/rebuild/removal invalidation, ordinary NPC service behavior and Low/Off versus high-quality art. Desktop mouse-look and phone walking must remain compatible. Reading prices is free and does not grant products, change needs, occupy an NPC service slot or trigger utility consumption. Real purchases, staff services, ride boarding or additional rooms require separately implemented authoritative hooks.

The currently supported walking space is a single flat rectangular local area with optional rectangular obstacles and a bounded entrance bridge, not a multi-floor navigation mesh. See the shared contract below for provider modes and validation. Use `tests/test-gpt-theme-park-visitor-play.cjs`, `tests/test-gpt-theme-park-umbrella-interior.cjs` and `tests/test-gpt-theme-park-balloon-interior.cjs` as focused examples; no claim of live/device verification is implied.

IMP-05D (v0.5.597): Travelling visitors no longer block empty carnival stations. Arrived visitors retain priority; Water Blaster Race shares up to four slots with NPCs before the round starts. Busy messages identify occupancy, queue or result state. The white hammer outline also appears on unavailable targets. Capacity-aware `walkUpSlot` chooses a preferred free station or the first free station. All physically arrived guests must fit before the human can join. Travelling reservations remain intact. No join once the shared clock starts. The human stays first in the transient player array; mixed rounds charge each participant once, retain one timer and award the human the win if they fill the meter before expiry, otherwise the fastest NPC wins. Cancelling the human leaves paid NPCs in play. Existing NPC-only timing and strength scoring preserved. White silhouette identifies the target; green reticle means available. Full CI and browser verification pending.

IMP-05C (v0.5.590): Aim at the real hammer handle or head. Hold left mouse to start and charge, then release to strike; E also starts an available round. A white mesh silhouette identifies the targeted hammer, including unavailable targets (IMP-05D); the reticle conveys availability. Desktop POV focuses the canvas instead of Exit POV. Shared `rayHit` accepts bounded authored world-space capsules, with existing point targeting as fallback. The strength provider uses its existing mallet grip and head anchors, plus head width/radius; direct-pointer admission retains ordinary availability, pricing and capacity checks, and keeps the player's current pose. Shared optional `highlight:{build,part}` selects one existing cached motion mesh for four white screen-space silhouette draws; no mesh upload, no outline in overhead/CCTV, no NPC changes. No full-scene occlusion raycast. Browser/WebGL appearance, full CI and FPS pending.

IMP-05B (v0.5.589): One Play as a Visitor button on desktop and phone. Mouse-look captures on entry or click, Escape exits to management, and the center crosshair highlights valid interactions. Aim and press E to play; hold and release the left mouse button over the hammer without leaving mouse-look. Phone walking remains available; mini-games retain desktop input. Existing NPC/staff follow POV, building walking surfaces, payment, and saves are unchanged. Player interaction uses the existing projected authored target within 24 CSS pixels of the viewport center, subject to existing range and facing tests; no mesh raycast. The original projected handle/head segment is the historical fallback; IMP-05C adds authored capsule ray hits and cached motion-mesh outlines. Browser pointer-lock loss exits POV; mouse-look remains locked throughout the hammer game. Live browser/device and full CI verification pending.

IMP-05A (v0.5.588): optional continuous building access extends the existing POV surface and registered NPC frontage index. Garden Restaurant and Test Your Strength opt in; shared player collision bridges only an authored opening to connected paving. Existing fixed attraction payment/session remains separate from walking; restaurant counter shows the existing meal price without purchase. Return to the prior public position on invalidation, or leave POV if paving is gone. Full A–Z shop signage is opt-in via `fullAlphabet` to preserve legacy art. No NPC navigation, simulation or save changes. Focused isolated movement and glyph checks passed; live browser/device and full CI verification pending.

For walkable retail interiors, reuse `ParkVisitorPlay.walkableShop(context,{id,L,halfWidth,placeName,product,action,obstacles})`. The layout owns entry, bounds and points; the obstacle callback supplies local rectangles, and the first point is the read-only price target. Reuse `ParkModelDoors.openDouble`, `ParkModelProps.umbrellaRack` and `umbrellaShowcase` for these visual components. Their reflective glazing is not alpha-transparent. `ParkModelDoors.openDouble` supports opt-in `foldBack` leaves; align collision to the chosen position. `ParkModelProps.openUmbrella`, `umbrellaRackStock` and `umbrellaStand` provide reusable stock shapes and optional cached close-up rows. Keep each attachment within the existing vertex budget; do not create individual merchandise simulation objects. Balloon Gift Shop uses shared `ParkModelProps.displayBalloon` (round, foil heart or star, optional tether and cardinal side), `balloonDisplayRack`, `balloonBouquet` (base/extra deterministic stock) and `heliumFillingStation`. These are static retail art, not visitor-held items. Maintain the local fixture rectangles and preserve construction part separation/delay coverage.

For optional continuous access, a registered provider implements `walkable(candidate)` returning `{space,valid}`. Use `ParkVisitorPlay.space` with `mode:'walkable'`, existing cardinal frontage frame including finite `edge`, and `entrance:{halfWidth}`. The gap between `bounds.maxZ` and `frame.edge` must be 0–1 world units; the opening must overlap the registered path and the player radius must fit. The shared walker selects only nearby frontage candidates and checks the actual public surface at the outer threshold. `walkTarget(candidate)` returns a world-space action point inside the area; `walkAction` may implement a non-session action such as reading a menu. Fixed or moving sessions retain normal `space/start` and admission; exiting returns to the original standing point. The area is transient, invalidated by closure/access/identity/rotation changes. Do not add NPC path nodes or make arbitrary footprint tiles walkable.

Register the building's provider with the existing Play as a Visitor setup. Offer eligible candidates through the existing frontage or ride access index. Each candidate can choose its own `space(candidate)`, so one building can expose multiple interaction modes. Keep dimensions and unique anchors with the building's provider. Use `ParkVisitorPlay.space(...)` with a frame `{x,z,y,dx,dz}` at the footprint center. Take `dx,dz` from the building's cardinal outward direction, use `y` for base elevation, and author X/Y/Z in world units relative to that frame, with +Z toward the frontage. Angles are radians.

- Use `mode:'fixed'`, an `entry:{x,y,z,heading,pitch}`, and optional `look:{yaw,minPitch,maxPitch}`. Reuse the existing simulation admission and session controls. Water Blaster Race is the live example.
- Use `mode:'walkable'` with an entry, rectangular `bounds:{minX,maxX,minZ,maxZ}` and optional rectangular `obstacles`. Add `points` with local `anchor` and `instructions`, plus either an `action` passed to the session's `input` or `exit:true`. Mark internal prompts near player eye level. Keep the floor and obstacles aligned with the building's visible art at every quality tier.
- Use `mode:'moving'` with `seat:()=>ParkRideMotion.seat(ride,slot,carrier)` for a currently valid attachment. The camera follows world XYZ and heading with an upright horizon. Return null when the pose is unavailable. The provider owns admission, slot reservation and egress. IMP-04 leaves public boarding to the ride integration phase.

Supply an optional local `exit` on public paving. Entry validates the return before `start`; without an authored exit the original path position is used. The walking controller revalidates the exit, falls back to the original position and ends POV if neither remains usable. In `valid()` or `result()`, recheck the original building identity, position, rotation and operation, and release any reservation in `cancel()`. Keep gameplay and payment in the existing provider/session. See the visitor-play regression fixture for a minimal counter and an actual moving seat sample.

#### IMP-04 authoring and review guardrails (v0.5.574)

- Ownership: `ui/pov/visitor-play.js` owns the shared space/session contract, `free-walk.js` the bounded movement routine, `walking-view.js` the camera and safe public-path return. Water Blaster Race's asset-local `interactions.js` is a live provider example; the old `water-blaster-play.js` path is a compatibility facade. The existing `ParkVisitorPlay.create({providers,paint})` call in `app.js` explicitly registers providers; a building folder or immersive visual descriptor does not auto-register gameplay. Keep unique anchors, interaction layouts and actions in the owning asset folder when migrated, with thin registration and shared logic in existing owners. Do not create a parallel interaction registry or move unrelated files.
- Author a complete finite cardinal frame (unit direction, exactly one nonzero axis), finite local poses/angles and ordered rectangular bounds/obstacles. Walkable areas currently have one flat floor elevation and one axis-aligned local rectangle with optional rectangular obstacles, not arbitrary polygons, stairs, multiple floors or navigation meshes. Entry must be clear of the 0.16-world-unit player radius. Place interaction anchors at usable eye level in accessible space, with a clear line of sight; targeting uses a 4-world-unit range and facing cone, not occlusion raycasts. Look yaw is a nonnegative half-angle in radians; pitch bounds must be ordered and finite. Test four rotations and applicable elevations. The shared space() validator rejects missing or malformed frames, local poses, look limits, rectangles, obstacle lists and interaction points before admission. Invalid authored spaces return null and show an unavailable message without payment or repositioning. Moving samples and prompt points also require finite coordinates. Keep authoring tests for visual alignment and reachable exits; validation does not certify art or real ride admission.
- Provider recipe: `nearby(pose)` returns bounded indexed candidates with a world-space prompt point; `quote(candidate,wallet)` reports name, price and reason; `space(candidate)` returns a fresh placement using the common helper; `start(candidate,wallet)` rechecks eligibility, performs any real admission/payment atomically, and returns a single session with `view()`, `input(action)`, `result()`, `cancel()` and preferably `valid()`. Verify identity, layout revision/position/rotation, access and operational availability before effects or inputs; cancellation releases reservations once. Do not cache mutable session positions globally or use cosmetic preview state for gameplay. Interior points invoke the current session's input or cancel/exit; nested fixed-position sessions are not implemented. A counter purchase can be an action within the active walkable session. Keep actual service pricing/payment and reward rules authoritative. An exit must be a valid public walking surface at entry; on return the controller rechecks it and falls back to the original path or ends POV.
- Moving mode is a camera pose adapter, not passenger boarding. Do not create a live public provider until capacity/seat reservation, payment, ride completion and safe unloading are integrated. The test reads real Ferris Wheel seat poses; camera horizon remains upright. Water Blaster was the original live provider. v0.5.579 adds Test Your Strength (fixed) and Garden Restaurant (walkable open terrace only). Their asset-local interaction modules are explicitly registered in app.js. v0.5.586 supersedes the terrace-only pilot: the dining hall is hollow, the doorway is open, and the same flat walkable area spans both the terrace and hall. The bar menu action displays the authoritative price without purchasing a meal.
- Rendering remains additive and uses the existing `free-walking` intent for playable sessions. No explicit distinct interior/moving render intent or base-mesh replacement/split-shell implementation was added. Before opening an interior, ensure its normal shell is already open/compatible and required floor/walls are visible even with immersive detail Off; do not rely on optional detail or collision alone to hide solid geometry. If an existing solid shell obstructs the interior, use the existing hollow-wall recipe when suitable. The Garden Restaurant pilot uses real static hollow walls rather than replacement meshes; maintain exterior silhouette, door clearance and matching collision. Do not treat solid wall collision as an invisible substitute for geometry. No change to ordinary walking, management/CCTV exclusion, GPU budgets, NPC pathing or saves. Live desktop appearance, dense-cache behavior and device performance are unverified; do not assert zero overhead or 60 FPS.
- Verification: `tests/test-gpt-theme-park-visitor-play.cjs` and `tests/test-gpt-theme-park-startup.cjs` passed in [CI run 49686202941](https://github.com/ben0kay/Nexus/actions/runs/49686202941) for commit 69482ba. The review additionally executed the real space/free-walk sources in an isolated JS harness: 24 assertions across four rotations (elevation, entry, obstacles, edge and bounded movement). Full CI failed; Pages deployment succeeded. This is not live gameplay verification.

Historical pointer pilot (v0.5.581; desktop input superseded by IMP-05B/C above): a session may expose `pointerTarget()` returning world-space handle/head endpoints `{a,b}` and `pointer(action,hit)` for down/up/cancel. The shared walking controller uses existing perspective projection, pointer capture and cursor mode; only a projected hit starts a hold, release goes to the captured session, lost capture/blur cancels. Ordinary drag-look and other providers retain existing controls. Strength uses `ParkCarnival.strengthHammer`, `strikeInput` and `strikePower`; the asset-local provider and existing renderer consume the shared authoritative state. Do not add global mouse loops or per-asset render/input controllers.

Garden Restaurant interior (v0.5.586): `interior.js` owns layout coordinates, doorway, furniture, player boundaries, obstacles, worker and prompts; `model.js` and `interactions.js` consume the same layout. `ParkModelShells.hollowWall(geo,x,z,body,plinth,{thickness,doorWidth,doorHeight})` preserves the rectangular outer bounds and opens a centered +Z doorway. `ParkModelFurniture.barStool(geo,x,y,z,{frame,seat})` emits a fixed human-scale stool. The existing vegetation library now exposes `indoorPlants` (stable `leafyFloor`, `tabletop`, `floweringPot` IDs, conservative radius/height) and `indoorPlant(geo,id,x,y,z,colors)` for reusable fixed-scale potted plants; use catalogue radius for floor collision. Shared cached worker body plus separate uniform/idle arm attachments are static and require immersive detail enabled. Essential geometry stays in the ordinary cached model at every quality; no room renderer, real staff, service changes or animation. Interior art is a deliberate model change, not a migration parity claim; keep unrelated fingerprints fixed and test all rotations.

First content pilot: `assets/buildings/attractions/carnival/test-your-strength/interactions.js` uses the existing carnival `startWalkUp` / `playWalkUp` / `leaveWalkUp` lifecycle; individual-score rounds use the existing `scoreTarget` and visual score fields. `assets/buildings/shops/food/garden-restaurant/interactions.js` now uses the same `walkableShop` helper as Umbrella and Balloon; the helper lazily indexes connected shop access nodes only during player targeting, and the restaurant derives table obstacles from its existing service table layout. It does not grant NPC service rewards or charge for the menu. Keep subsequent assets similarly local, and add actual purchase/boarding integrations only with authoritative capacity, accounting and lifecycle.

**Mandatory immersive reuse gate (all new or modified POV assets).** Before authoring an immersive employee, prop, held object or effect, inspect the existing registered immersive descriptors and shared model library. Reuse actual cached geometry wherever the shape is identical; sharing a helper alone does not guarantee shared GPU buffers.

- **Employees:** Default to `ParkModelProps.attendantBodyBuilder(geo)` with `sharedMesh:true`. Use the same stable builder identity for every compatible cosmetic attendant, including future shops, restaurants and carnival booths. Do not make a new body for each building. Change the uniform, cap, apron, badge, held object, local anchor or animation independently. Extend the common foundation only for a genuinely different required silhouette or articulation; document the exception.
- **Clothes and animation:** Compose `attendantUniform`, `attendantShoulder`, the reusable arm/held-item helpers and `attendantServingPose` as appropriate. Keep the body mesh independent of per-building state; use existing service/carnival events and rigid poses. Do not create real staff entities solely for decoration.
- **Props and effects:** Reuse fixed-scale library models and stable local mesh builders. For repeated identical effects, prefer a single cached mesh placed/animated at each relevant anchor rather than a mesh per building, frame or combination of active stations. Keep distinct shapes or material variants separately keyed where necessary. Never mark different geometry with a common cache identity. This is the target for future water-effect work, not a claim that all legacy effects have been migrated.
- **Performance and verification:** Respect existing tier caps, culling, upload and eviction budgets; no extra simulation loop or per-frame geometry regeneration for rigid cosmetics. Check that multiple compatible assets share one live cache upload, that separate uniforms and poses work, and that standard models remain unchanged. The Park Guide uses the same registered art and demo hooks in its own graphics context; preserve touch controls, opt-in animation and disposal.

IPD-04 asset viewer: registered `immersive` descriptors are discoverable automatically in the full-screen Park Guide preview. Optional `demo(building)` returns read-only preview `services`, bounded `samples` (seconds, at most eight) and `seek(seconds)` (null = rest). The viewer captures actual layer meshes only on explicit Immersive selection; local rigid transforms update with the existing pose callbacks and cached GPU buffers. Demo state is isolated from the park; no purchases, rewards, audio or simulation. Play is opt-in on desktop and mobile; Standard mode, close, and document hiding stop drawing animation. Thumbnail/triangle count remain standard. Future models use the same descriptor; no asset-ID switch in the viewer.

IPD-05 shared cosmetic attendants: `ParkModelProps.attendantBodyBuilder(geo)` returns a stable, neutral body builder for that geometry sink. Set `sharedMesh:true` to cache by builder identity (and scalar variant when present) rather than attachment identity; only opt in for pure, identical local geometry. Compose the separate `attendantUniform`, shoulder-origin arm/held-item and `attendantServingPose` helpers with local placement anchors. Lemonade, Burger and Water Blaster share one actual body buffer per live POV cache, not merely a function; uniforms and held equipment retain role-specific buffers. The independent guide viewer uses the same art and poses in its own WebGL context. Up to ten attachments are allowed for modular composition; tier vertex caps and upload limits remain unchanged. Low retains up to 24 meshes instead of 16 to accommodate nearby modular outfits without immediate cache churn. This deliberately standardizes the Lemonade employee silhouette; normal building and simulated staff meshes remain unchanged.

IPD-03C Burger Stand: shared `flatGriddle`, `burgerFood`, `condimentBottle`, `burgerTray` and `burgerServingArm` recipes furnish the kitchen. Historical IPD-03C attendant composition is superseded by the IPD-05 shared body/uniform/arm contract above. Uses the existing `serviceAge` and actual `guestPrice` variant, no new service events. Base burger shell unchanged.

IPD-03B Water Blaster Race: shared `hangingTeddy`, `ticketDispenser` and `boothAttendant` are fixed-size cosmetic prop recipes. Walking POV callbacks may read `services.carnivalFor(building)` (identity-checked live record) alongside `serviceAge`; never mutate these. Splash variants use a bounded four-bit active-lane mask (1–15); normal animation range and cache limits apply. Winner marker uses actual winner/flash. The base bear cannot move independently in additive-only POV, so the emissive hit accent moves instead. Existing 100 ms audio scan supplies at most two nearby water loops and session-crossing winner cues in eligible POV only. No reward issuance, simulated staff, player interaction or save changes.

IPD-03A Water Blaster Race: `ParkModelProps.waterBlasterFittings(geo,[x,y,z],{color,metal,dark})` adds fixed-size swivel fittings, handle, trigger guard and hose around an existing barrel; `drainTray(geo,[x,y,z],{metal,water,dark})` adds a shallow drained collection tray. `ParkModelSignage.shopText` accepts an optional explicit glyph alphabet for new sign styles; existing callers keep their legacy alphabet. The carnival model registers five static local layers, one fascia and four individually authored lane attachments; preserve the existing gun, target, progress, stream and access anchors. These are additive walking POV art only, not player interaction or gameplay state.

VAL-01H: Reuse `assets/models/library/props.js` for retail equipment and stock and `library/signage.js` for framed/mounted signs and lettering. Props accept explicit local anchor positions and authored colours; dimensions are fixed independently of footprint. For example, `ParkModelProps.cashRegister(geo,[x,y,z],{dark,cream})` emits the existing register style. The building owns layout, visibility, price variants, animation and attachment descriptors; shared prop helpers only emit geometry. Do not move per-instance state into the library or add another POV renderer.

**Visual refinement (v0.5.489):** The lemonade pilot adds a fifth shared static fit-out layer (fascia, jambs and stocked shelves) and improves geometric lettering with joined strokes. It extends the provider sphere to 2.55 world units to contain the fascia. Keep new art inside the footprint and per-layer vertex cap. The original kiosk meshes remain unchanged. Front and angled previews used actual mesh vertices and the perspective camera projection with an independent software depth buffer; live WebGL lighting, animation and device performance remain unverified.

**IPD-02 update (v0.5.487):** The lemonade pilot uses `attachments` (originally up to eight registered layers; now ten). Each layer can optionally declare `visible(building, park, services)`, `variant(building, park, services)` returning a finite number or string for a bounded shared cache key, and `build(value)`; do not bake per-building mutable state into an unkeyed mesh. A `pose(out, building, park, minutes, services)` callback can set local `pitch` and `yaw`; an `anchor: {x,y,z}` locates the pivot and `rest: true` keeps the rest pose visible on Low and with motion disabled. `services.serviceAge(building)` returns seconds since a real completed service (Infinity before first sale, null when unavailable). Read only; no independent service events. Draws share existing bounds, culling and tier budgets. The pilot's static equipment, attendant body, arm and price layers each fit 3,000 vertices. Low renders rest detail; Medium/High animate the arm. Actual PC appearance and FPS are pending owner trial. Older IPD-01 notes below are historical where they describe the original single animated layer or deferred transaction hooks.

Add an optional `immersive` descriptor alongside `build` in the existing model family. The [Lemonade Stand](../assets/models/shops.js) is the static example.

```js
immersive: {
 bounds: {height: 1.4, radius: 2},
 static: {build() { box(0, 1.1, 1.2, .3, .4, .25, '#f5cb53'); }}
}
```

Use world units relative to the footprint center with +Z facing the frontage. The renderer applies cardinal rotation and the optional `elevation(building, park)` offset. The sphere is centered at local `(0, height, 0)`. Cover the whole layer and any animated travel so props remain visible at the edge of the screen. The shared renderer waits for construction to finish. Use `visible(building, park)` for any further state gating.

An optional `animated` layer follows the same `build()` contract and accepts read-only `visible(building, park)` and `pose(out, building, park, minutes)` hooks. Write local offsets `x`, `y`, `z` and `yaw` in radians to the reusable pose. Future shop effects can read existing service state through the park/building context. Keep mesh builders instance-independent, and reserve per-instance differences for visibility, elevation and pose. Animation follows park time and the existing motion preference, including reduced motion.

| Setting | Static range | Animated range | Visible buildings | Builds per frame | Cached meshes | Vertices per layer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Off | 0 | 0 | 0 | 0 | 0 | 0 |
| Low (default) | 12 tiles | 0 | 8 | 1 | 16 | 3,000 |
| Medium | 24 tiles | 12 tiles | 16 | 2 | 32 | 6,000 |
| High | 24 tiles | 12 tiles | 24 | 3 | 48 | 12,000 |

Ranges use horizontal distance from the building center with one tile of exit hysteresis. The [detail pass](../rendering/pov/immersive-detail.js) refreshes nearby candidates at a 150 ms movement cadence, with immediate refresh on layout changes or large camera jumps. It frustum-checks on each eligible draw, uses the scene's depth test and evicts cold meshes under cache pressure. Exiting POV, changing quality or losing the WebGL context releases detail resources. IPD-01 uses additive layers. Alternate base meshes are deferred until a pass can suppress individual buildings safely inside shared static batches.

**Implementation limits and pilot handoff (v0.5.484).** Current implementation: Low is the default (12-tile static range, no animation); Medium/High use 24 static and 12 animated tiles. The renderer shares one local mesh per layer descriptor, with one-tile exit hysteresis, frustum rejection before lazy upload, tier budgets and eviction. Candidate refresh scans the building array on layout/source changes, camera travel of two tiles, or movement of at least one world unit after 150 ms; it is not a spatial index. Per-frame traversal of the nearby candidate list is not itself capped by the visible-object budget. No object-level occlusion; ordinary depth testing hides overlapping surfaces. IPD-02 authoring: use the existing immersive descriptor on the Lemonade Stand model family (assets/models/shops.js); use local world coordinates about the footprint center, +Z frontage, conservative bounds enclosing animated travel, instance-independent mesh builders and read-only visibility/elevation/pose hooks. The current animated contract supports one rigid layer and local x/y/z/yaw offset, not skeletal or articulated worker motion or transaction-event dispatch. Add a small reusable extension only if the pilot needs it; never read per-building price/state inside a shared static mesh builder. Oversized/empty layers are cached as non-drawable until eviction or reset; keep mandatory props within Low's 3,000-vertex per-layer budget or design an explicit quality fallback. Test animation on Medium/High; no simulated staff.

The animated layer's pose is evaluated on eligible draws when motion is enabled; park minutes stop advancing while paused, but a forced paused redraw can still evaluate the pose. A mesh rejected for its vertex limit does not automatically simplify. Static layers remain visible for completed closed/broken buildings unless the provider's optional `visible` hook excludes them; animate only while the intended real service state permits. The existing dispenser/cups fixture has no animated layer. Use existing profiler report `immersiveDetail` (objects, layers, cachedMeshes, builds) and CPU timing. Review of v0.5.484 (08db4388): the dedicated immersive detail and startup/script-cache tests passed in CI run 49579910507. The independent Theme Park suite still reports the same 95 failing test files as the preceding commit (run 49577307215); full CI is not green. Actual WebGL appearance, simultaneous live CCTV, device FPS and dense-park resource measurements remain unverified.


Add a descriptor to the relevant family in `assets/models/`. The registry resolves `capabilities.model` first and otherwise uses the stable asset ID. A family can return several builders, including save-only variants. New entries in an existing family require no scene changes. Missing builders and duplicate builder keys fail registration; only an unaliased land-purchase tool is exempt from a physical model. Asset metadata can be validated before model scripts are initialized. If a family needs a new script, load it before `rendering/scene.js`, include it in the offline precache, and pass its descriptors to the registry at startup.

| Descriptor | Contract |
| --- | --- |
| `build({b,item,f,x,z,part,paving})` | Required. Emit the complete static model via the shared geometry context; custom construction builders also emit requested stage parts. Keep the existing optional per-vertex delay return. The scene handles world rotation and paving. |
| `preview(b)`, `ghost(b)` | Optional. Add moving geometry at rest to the thumbnail or placement ghost after the base model. Omit either hook for static models. |
| `motion.prepare(upload,item)` | Optional. Build reusable mesh templates once per renderer. Ferris cabins are shared by both wheel variants. |
| `motion.build(b)` | Optional. Emit instance geometry through the same context. The renderer uploads and releases it on scene revision changes, as it does for spinners. |
| `motion.draw(mesh,b,ride,tint,instance)` | Draw cached parts through the scene's existing mesh callback. Read the pose from the ride or track module so seated visitors and vehicles stay aligned. |
| `effect(game,animate)` | Optional. Emit an active carnival effect into the existing time-bucketed effects batch. Respect reduced motion while retaining gameplay feedback. |

Individual carnival challenges opt into `carnival.scoreTarget` with `capacity:1`. The existing round roll supplies a normalized score (0.25–1); only a score at or above the target earns the winner bonus. `player.rate` holds the score during play; transient `game.resultScore` retains it during the existing two-second flash. `ParkModelProps.mallet(geo,grip,head,side,colors)` emits reusable equipment; `ParkModelSignage.segmentedMeter(geo,point,{count,width,height,progress,active})` emits a static track or emissive fill at common anchors. Use `ParkCarnival.local` for rotations. Test Your Strength is the first consumer. For rigid carnival equipment, a registered visual motion may opt into `source:'carnival'` to receive the existing live game record in the shared draw callback. Cache the rigid local mesh, derive its pose from existing session time and authored contact anchors, bake the same rest pose into preview/construction, and do not also emit it in the active effect batch. `ParkModelSignage.marqueeBulbs(geo,a,b,{count,radius,colors})` emits reusable fixed emissive bulbs along explicit endpoints; use shared rail spans and preserve frontage openings.

Author each new complex ride in its own `assets/models/rides/<ride-name>.js` visual module, registered through the shared visual registry; keep genuinely shared geometry helpers separate. Add scripts before the scene in `index.html` and mirror their exact versions in `park-sw.js`. Reuse the existing motion provider and lifecycle instead of duplicating simulation logic. Preserve legacy asset IDs and model variants. Keep geometry within the asset footprint and preserve the park's scale, silhouette and readable entrances. Use the shared material palette, GPU buffers and legacy stage names. Validate all four rotations. Use catalogue SVG art only where it complements the actual model preview. Model IDs, geometry and effect hooks stay separate from simulation and save data. Public path and queue builders live in `assets/models/environment/paths.js`; non-placeable environment builders live alongside it. Custom track geometry and distance attributes live in `assets/models/rides/custom-track.js`, using the existing track simulation. Do not introduce a second render pipeline or new ownership coordinates.

Use the geometry context’s `taperedCylinder`, `smoothRod` and `ellipsoid` for curved parts that should respect model detail and smooth shading. Use `beveledBox`, `roundedPost` and `bevelTrim` selectively on visible edges. Ordinary `box`, `cylinder`, `sphere` and `rod` retain their existing behavior. Keep gameplay dimensions and animation poses unchanged across profiles. Geometry emitted through a profile-dependent builder must be cached by the effective profile when stored separately from the world batch.

## 3. Construction

Operational catalogue assets inherit the `assembly` construction profile (4 shell + 4 finish park minutes, 2.4 world-unit lift); preset track rides explicitly declare `construction:{profile:'track',trackPreset:'skyloop'}` (substitute the registered preset key) (6 + 10 park minutes, 5.4 lift). One park minute equals one simulation second (one real second at 1x), through `ParkCalendar.toParkMinutes`; never hardcode a competing conversion. Explicit shell, finish and lift override the selected profile; e.g. `construction:{profile:'assembly',shell:8,finish:6,lift:4.2}`. Existing office/shop/assembly style declarations retain their legacy values and compatibility. Registry resolution occurs once, never per frame; scenery, paths and unscheduled save-only records do not acquire construction timers. CONSTRUCT-02 defaults assembly to `geometry:'generic'`: the normal null part is the entire static model, with no separately authored stages. The shared renderer sizes a temporary pad and scaffold from the rotated footprint and declared height (bounded to 12 world units and four tiers), raises the full static mesh over shell time, and lowers the scaffold over finish time. Use `construction:{profile:'assembly',geometry:'custom'}` to opt into authored site/station/track parts; all existing authored stages retain this option. The track profile requires custom site/station/track stage geometry and a registered authored circuit. CONSTRUCT-03 resolves the circuit's shared placement timeline for renderer progress and positional metallic impacts. Register the circuit and its compiled `placement` in `assets/tracks/presets.js`; use `ParkTrackCore.placementTimeline(circuit.samples,{groups,stagger,duration})` (all options optional), and `timeline.delay(sampleIndex)` for each rail/support/tie group. `timeline.appendDelays(delays,start,end,delay)` appends one delay per emitted vertex. All authored finish delays must settle within the timeline duration. The shader contact/drop constants remain fixed (.68/.72); the duration can vary per preset. Audio uses the same time crossings, rotation and mixer without asset-specific hooks. Player-built routes such as Splash Ride are not preset tracks. For custom stages, author shell and finish geometry as separate branches of the SAME model function; the normal null part always draws the complete static model. The generic option is for ordinary static structures; use custom stages for moving ride components that need an assembly preview. Set a larger lift explicitly for tall structures if necessary. For dynamic rides, the static object is the base; use the existing moving geometry for the finish preview, then shared live pose after completion. For bespoke track sections, return one delay per vertex. Keep transitions seamless and cached; never rebuild model vertices each frame. Use existing drop/settle shader and placement-motion preference. Shared hoarding rises in shuffled pairs over the first 1.4 park minutes of construction (included in shell timing), before main shell assembly. It stays until construction finishes and rides have connected queue, exit and required track, then sinks in shuffled pairs. The same cached reversible timeline handles safe building closure and reopening; placement-motion off snaps to the target. Do not add a separate wall system. Paths and small scenery use lightweight placement instead. The shared Scenery tag enables held straight-row placement (up to 24 objects); rotated footprints determine spacing, and existing placement validation and payment remain authoritative. Both growth and drop start in drag order, independent of the park clock. CONSTRUCT-04: for natural scenery, declare tags:['nature'] (alongside any other tags). The asset registry resolves explicit placementEffect first, then Nature tag ('grow', 1.4 s), then scenery category ('drop', 650 ms). Drop keeps the model at full scale, lowers it 1.35 world units into place, then gently settles; no extra gameplay or audio. Explicit placementEffect:'none' opts out; 'grow' or 'drop' may override either default on scenery only. Do not duplicate default placementEffect on each asset. Verify ground-centered growth when authoring a model. Operational buildings retain their construction system. The transient renderer uses cached geometry and the explicit placement-motion preference (reduced motion supplies its initial default), never save fields or construction timers. Start at the first presentation frame and bound elapsed steps so slow rendering cannot skip the effect. All Nature-tagged scenery inherits this default; the whole model including planters scales together.

## 4. Operations and access

Passenger POV reads the same live pose as the crowd renderer. A ride supplies passenger world `x,y,z` and `heading` in its normal seat provider. For a tilted or banked seat, also supply `rideBasis:{right,up,forward}` with orthonormal world-space axes. POV offsets eye height along seat up and uses the horizontal direction of seat forward for a level horizon. Heading-only seats use world up. Boarding and unloading use the shared lifecycle and require no camera callbacks.

Radial-wave rides (Kraken) declare `ride.radialWave:{arms,hub,root,length,maxPitch,turns,waves,headTurns}` with positive arm count, dimensions, finite pitch in radians, integer revolutions and wave count. `slots` declare `arm` (zero-based) plus local `x,y,z` within the upright pod. Use `ParkRides.radialWavePose` for both arm/pod/head geometry and passenger seat basis; the shared ride lifecycle runs the normalized time curve and returns all arms to boarding height at completion. Author fixed base, site and rest-pose finish geometry with custom assembly. Reuse cached moving templates and ordinary queue, exit, closure and maintenance; verify full swept envelope and every rotated port. Do not add a separate ride scheduler.

Use model.js buildingState, constructing, constructionStatus, buildingPorts / shopFront, and existing readiness checks. Rides use the shared queue and gate-connected exit in simulation/rides/rides.js. Set an optional inclusive ride.minAge in years for attractions that need an age restriction, and use the shared rides.canRide check; shops use simulation/facilities/shops.js public access, capacity, effects and accepted price quote; walk-up games use simulation/facilities/carnival.js; staff use simulation/staff/staff.js. Never admit guests, sell products or provide rest/hiring services during construction. Preserve safe evacuation, closure and access protection. Keep guest-facing fees separate from purchase cost, using guestPrice/setGuestPrice and the shared inspector slider. Reuse simulation/visitors/needs.js and preferences rather than bespoke hunger/happiness/stamina calculations.

Walk-up attractions can set `ride.walkUp` and declare a single public-path port with role `exit`. The same port handles boarding and disembarking. Use `ride.maxAge` for an inclusive upper age bound and `ride.adjustableMaxAge` to allow a per-building slider capped at the asset maximum. Guests board directly into an available seat while loading.

## 5. UI, persistence and performance

Use existing inspector, placement preview, tags, move/trash and construction countdown. No bespoke full-screen panel for an ordinary building. Preserve desktop mouse and mobile touch gestures. Store only validated per-building settings and existing completesAt timestamp; old completed saves stay completed. Reuse normalization, relocation and payment handlers. Cache static geometry, delay buffers and path maps; batch static meshes and release obsolete GPU buffers. Avoid pathfinding or mesh creation per frame. Keep animation preferences independent of decorative motion.

ASTRA-PERF-02C: register moving art through the existing visual registry's `motion` descriptor and corresponding ride/service/carnival/security-camera provider. `rendering/static-chunks.js` owns an ordered animation candidate index; membership includes constructing records and registered motion providers, refreshed on published scene/layout revisions or build-array replacement/length changes. Publish the existing change scope/revision when construction starts or layout changes. Keep live activity, operation, completion, highlight and visibility eligibility in the draw body, not cached membership. Static scenery/retail detail does not need a dummy motion descriptor. Use the existing master Astra Optimization switch, not a new per-asset toggle. Check On/Off parity, construction completion, reordering, selection/POV/CCTV and unchanged-scene membership reuse; `tests/test-gpt-theme-park-astra-animation.cjs` is the reference. Do not claim FPS improvement without measurement.

## 6. Acceptance checklist

- **Reuse-first gate:** identify the nearest existing model, shared component families, capability/provider registries and profiles before adding code. List reused helpers and why any requested component cannot use an existing recipe. New reusable shapes/styles or systems must have a shared implementation and actual first consumer; justify any genuinely bespoke exception. No per-building copies of generic behavior or model components.
- **Shared contract gate:** fixed human-scale component dimensions, stable named styles and explicit anchors/materials; new helper/provider exports, validation, documentation, classic/CommonJS load order, offline cache and standalone support where applicable. Check bounded geometry and no new per-frame work. Verify all changed existing consumers with exact mesh/delay parity for refactors; test new geometry for finite values, normals, bounds, rotations, stages and relevant detail profiles. For a new gameplay provider, test its lifecycle, actual use, save/load, closure and interaction with existing providers. Do not claim full verification if CI or device tests were not run.
- Catalogue, footprint, rotation, preview, placement, cost, move/trash and old saves.
- Construction rising walls before shell/finish stages, pause/speed, reduced motion, saved in-progress state, correct final model, readiness wall removal.
- Access/occupancy, no service before completion, pricing, safe closure and reconnect.
- **Utilities:** decide passive versus powered/water-consuming; validate authored rates and supported activity hooks, confirm the existing inspector displays correct units and conditions, test committed events and no double billing. No fictional network requirements.
- **Interior readiness:** decide whether walkable access is appropriate now or later. If enabled, share layout between meshes and collision, use the existing frontage/provider registry, verify entry/exit and invalidation in all four rotations and ensure free browsing does not create a service transaction. Check essential geometry with immersive detail Off and cached dressing at higher quality.
- **Motion and source ownership:** keep new assets in catalogue-aligned folders, register only real motion providers, preserve published revisions and existing cache/standalone dependencies; verify Astra On/Off parity for motion changes.
- Explicitly consider every definition field in section 1A, including whether the asset starts unlocked; test actual research/blueprint/milestone gates if declared. Verify appropriate tags, category/group, inherited animation and reusable model registration.
- For new public assets, verify the name, actual height if declared, meaningful description, generated Codex/thumbnail, hover and inspector, with no redundant asset-specific UI or engine logic.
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

Use `conditionRating(build)` for shared display and `rideHappinessMultiplier(build)` only for ride completion mood gain. Optional catalogue `maintenanceStats:{durability,resistance}` defaults to 50 for each attribute. `durabilityBonus` and `resistanceBonus` are bounded optional per-building modifiers preserved by lifecycle copying; use the shared attribute accessors rather than duplicating wear/hazard formulas. Runtime passes the existing ride registry to `tickWear` for running/idle distinction. Keep these attributes hidden in the compact inspector until a dedicated statistics UI is introduced.

Ride wear is usage-sensitive: `tickWear` reads phase and rider count from the existing ride registry. Idle, boarding, empty motion, occupied motion and stationary closure use distinct rates; do not add a second occupancy tracker or age counter. Durability still scales the resulting wear.

### Path and scenery placement

Public paths use two selected corners (up to PATH_LIMIT × PATH_LIMIT); queues use a valid entrance or tail and straight end (PATH_LIMIT new tiles). Do not reintroduce drag-to-build for paths. Existing scenery overlays on public paving are legacy save-compatible; new scenery placements and moves must use unoccupied ground.


### Staff service jobs

A staff job provider supplies a worker role, an approach route from public paving, optional service waypoints, a safe-to-start check, a work duration and a completion callback. Ride repairs use the existing ride lane and wait for riders and queue occupants to clear. Keep job progress with the building and clear only the specific shutdown reason the job addresses. Preserve access until the worker returns to public paving.

### Planned catalogue items

Use a catalogue category or group `future: ['Display name', ...]` list for unimplemented content. The shared `makePlaceholder` renderer creates a disabled Coming later card with one generic icon, no asset ID, price, footprint, favorite or placement handler. Never add placeholders to `items` or `ids`. When implementing an asset, remove the planned name and register its real asset definition with the appropriate catalogue fields; the registry generates the group and flattened IDs automatically. Catalogue membership is presentation metadata; keep existing internal asset types and save IDs when moving an asset between categories.

### Asset Codex thumbnails

The codex generates static model thumbnails automatically through the registered visual builder and `ParkScene.preview`. Supply a reusable `preview` hook only when a static build alone omits moving or context-dependent parts; reuse the actual geometry. The session cache is shared with catalogue thumbnails. No separate image file or asset-specific codex wiring is required. Nonvisual tools or unavailable models retain their catalogue icon.

### Asset hover feedback

Placed assets automatically inherit the shared delayed name bubble and existing selection highlight from their registry name, footprint and shared inspector picker. Ordinary cursor/touch picking uses the rotated ground footprint only; verified physical height is reserved for clearance, visual bounds and tooltip positioning, not the clickable volume. The permanent map entrance retains its separate authored selection envelope. Do not add asset-specific hover handlers. Touch keeps the normal tap-to-inspect behavior.

**RES-08 installation contract** — compatible rides use the shared passenger operation, queue approach and mechanic exit. A new operating family can register a retrofit site adapter through `ParkStaff.create` using `get`, `access` and `safe`. It resolves the live building, supplies an entry node, route and service waypoints, and reports when the building is drained and safe. The lifecycle must honor `ParkModel.isDown` for admissions. Payment, progress, completion and saved records all use the same retrofit handler. Installation duration is in park minutes.

**CONSTRUCT-05:** Every timed construction profile gets a shared low foundation spanning the authoritative rotated footprint from placement through finishing. Authored site stages should supply detail/scaffolding above it. The foundation is removed with the construction mesh cache on completion or demolition. Player-built track routes retain their own geometry; only the declared station footprint gets a pad. Finished models and normal green/red placement overlays are unchanged.

OPS-02: Staff Canteens serve up to 12 employees for hunger and thirst, and Staff Restrooms serve up to four employees for toilet relief. Connected lounges retain stamina recovery. All three use the `staff-only` audience, free reserved visits and the shared needs engine. `simulation/staff/welfare.js` owns temporary claims and break routing; the staff dispatcher resumes work after safe exit. Staff needs persist through existing save fields. Inspectors report need levels, destinations, access and capacity.

CORE-13A/B — implemented foundation: `simulation/facilities/operational-state.js` owns shared shutdown flags and status precedence. `ParkModel.operationalState(build, inputs)` resolves construction, down reasons, cached connectivity, readiness, closing, boolean specialist checks and admission blockers. Unknown connectivity, ongoing work and exit permissions remain null; closure never implies unsafe exit. Facility providers may opt into `operational(record, descriptor)`; the registry adds a fresh `operational` observation for the four existing provider families without changing legacy `available`, busy, eligible, state, admit, cancel or protection behavior. CORE-12 is not yet delivered at this baseline: consume its cached access facts later, never add another path search. CORE-13C remains migration of live consumers and specialist admission/evacuation checks, including staff welfare/research/repair/retrofit; CORE-13D remains inspector consolidation and full decision/closure/refund/device parity. Do not replace provider-owned admissions or exits with one boolean, change saved fields, or mark CORE-13 complete on A/B alone.


### Optional ride attendant posts (OPS-03A/B)
Declare `attendantPost:{access:'exit',x,y,z,facing,approach:[{x,y,z}]}` only for an operational ride with an exit port. Coordinates are local world units from the unrotated footprint centre, Y is standing height, facing is radians from +Z; approach points are ordered from the public exit toward the post and retraced on egress. Keep the entire authored service corridor clear of fences, supports, boarding and moving geometry. The registry validates bounds and types; the provider rotates position and facing with the building and caches a route to the existing connected exit. Skyloop is the initial authored pilot; do not infer locations or add asset-ID branches. A future booth can replace its anchor without changing job logic. The post is optional and does not gate ride operation or grant a bonus until OPS-03C/D.

### Maintenance profiles

Maintainable assets default to the ordinary profile. Declare `maintenanceProfile:{profile:'mechanical'}` for mechanical wear and breakdown risk, or `{profile:'ride'}` for activity-based wear and eligibility for the existing ride repair provider. Profiles may override `threshold` (greater than zero through 100), `fixedRepairCost` (nonnegative whole dollars), and `closeBelowThreshold` (boolean, requires a threshold). Closure below the threshold and the chance of breakdown at or below it are separate rules. Staff providers still own job access, safety and progress.


OPS-03E/F — v0.5.265: `simulation/staff/assignments.js` owns optional persistent provider/asset/owner assignment references, exclusive claims and validation. Permanent intent is independent of occupancy; breaks and closures retain the claim, dismissal/removal clear it, moves remap it. Old saves remain automatic. `crew.assign`, `clearAssignment`, `assignmentTargets` and `assignedAttendant` expose the UI-independent contract. All seven public operational rides and two legacy layouts declare authored exit-side posts; no new meshes. Walk-up rides accept attendants but have no queue tolerance effect. G/H remain planned; recruitment selection and nearest-job correction are not included. Visual clearance/device testing pending.


### Stationary seated attractions (SHOW-01)

A queued show can declare `cat:'attractions', catalogueGroup:'shows', ride:{motion:'stationary', appeal:['family','gentle'], price:4, duration:60, dispatchDelay:30, slots:[...]}` with one separate entrance port and one exit port. Catalogue grouping is independent of the shared ride engine. Supply 1–512 distinct local seats `{x,y,z,heading?,accessible?}` in world units, within the unrotated footprint and declared height; `heading` is radians following existing local seat convention. Generate the array once from the same layout as the physical chairs, including wheelchair spaces. The asset registry validates and freezes seats. No wheel, track, spinner rate or walk-up configuration for this profile. The existing queue and exit readiness, fare quotes, shared enjoyment/memory, closure and refunds apply. A nonempty audience starts when all seats are occupied or the declared inactivity timeout expires (default 10 simulation seconds); each successful boarding resets it. No boarding during a show. Existing ride upgrades may adjust the wait multiplier; queue-empty early dispatch is not used for stationary shows. Seat poses and indexed allocation are cached per placed ride, reset after the cycle or refunded pre-dispatch evacuation. Do not add a separate show scheduler or tick stationary seat poses. SHOW-02 owns actual geometry, SHOW-03 actors, SHOW-04 adjustable timing, SHOW-05 aisle movement; no public stage in SHOW-01.


SHOW-02/03 pilot: `open_air_stage` uses 80 positions from the definition (78 physical chairs plus two level rear-aisle accessible spaces). Static model uses these exact seat offsets and separate front ports. `assets/models/rides/stage.js` uses shared clothing, hair and geometry; three cosmetic performers share a renderer-local pre-baked four-second dance and end bow, with one mesh draw per visible stage. `motion.cosmetic` opts into existing camera sphere culling and receives the decorative-motion flag; no worker or guest registration. Keep SHOW-04 timing controls, SHOW-05 aisle movement and SHOW-06 real staff separate.


SHOW review: use ordinary structural condition maintenance on the stage so the shared shutdown API can close/reopen it. Stationary accessible slots are wheelchair-only, ordinary chairs serve other guests; the original timeout still dispatches a partial audience. Cache each requested visible cosmetic pose once, rather than uploading an entire animation bank at first dispatch.

### Physical clearance

Every physical definition, including legacy layouts and paths, requires a positive finite `height` in world units. Two world units equal one tile. Land purchase is exempt. Measure finished CPU geometry with `tools/audit-asset-heights.cjs` across rotations, detail levels and applicable variants. Use `tools/audit-ride-boxes.cjs --strict` to verify fixed ride motion and passenger envelopes. Include permanent accessories. Treat temporary construction effects, visual glow and nonphysical particles separately.

The fixed box uses the rotated footprint and declared height. Add `clearancePadding` in world units on each horizontal side for measured overhang on ordinary assets. Preserve the tile footprint and verify padding against model vertices. The model resolver applies saved scenery yaw and height scale, paved elevation and optional pedestrian headroom and protected access. A custom-track station uses its own footprint. Its route uses individual section envelopes with separate support footprints and height intervals. See [the audit inventory](coaster-height-inventory.md) for measurements and exceptions.


### OPS-04A — Reliability and future environment modifiers

Maintainable mechanical ride profiles (`maintenanceProfile.profile:'ride'`) use the shared condition-dependent operating hazard. Optional `failure:{healthyPerHour,thresholdPerHour,zeroPerHour,exponent}` overrides validated default rates; require 0 < healthy <= threshold < zero <= 1, exponent 1–6, and a condition threshold below 100. Rates are hourly hazards, not percentages or per-frame probabilities. Ordinary profiles remain wear-only; legacy mechanical threshold closures are unchanged. `ParkModel.tickWear(builds,minutes,random,rideOperations,environment)` accepts an optional `(build,resolvedProfile)=>({wearMultiplier,breakdownRiskMultiplier})` provider, defaulting to neutral. Weather should use that boundary and independent hazard closures, not duplicate condition or failure logic.

A custom coaster asset declares `coasterStation` and a compatible registered `coasterProfile`. The asset's footprint, height and access ports must match its design. Registration checks rail dimensions, socket compatibility and the station loading lane against the profile. Register station art through the existing visual model registry. Use `ParkModel.coaster` for rotated sockets, preview, payment, undo and save reconstruction. Certify production track and train geometry before enabling guest operation.

Mechanical ride profiles and facility mechanical profiles with `mechanic:true` participate in engineering. Facility runtime adapters provide access and occupancy checks. An optional depot uses validated `mechanicBase.positions` offsets, in world units across and inward from the model frontage. Positions define capacity and rotate with the asset.


### Custom track construction groups (COASTER-03)

Custom section builders emit static geometry through the shared geometry context and optionally return an array of `{order,from,to,point}`. `from` and `to` are half-open triangle-aligned vertex indices relative to the section capture; every vertex must belong to exactly one range. `order` is a nonnegative integer, repeated for rails, ties and spine that should drop together; `point` is a representative world-space position. Groups are ordered by `order`, not by mesh emission order. The shared `ParkTrackCore.meshPlacement` compiles per-vertex delays with the existing 0.72 s drop shader and 0.13 s stagger. No ranges means the whole span is one group. Steel Viper's `visual.assemblyLength` defaults to 2.4 wu; set it to 0 for a single rail group or use a different group length for other designs. Supports may precede rails. Keep group membership independent of graphics detail, preserve physical geometry and occupancy, and do not add animation data to saves. The editor only requests animation on successful placement/edit/closure. Sound integration is separate.


### Elevated custom-track clearance (COASTER-04)

Opt in by declaring validated `constructionClearance:{staticRadius,margin,minRadius,maxGrade,maxBankRate}` on a registered pillar profile. Distances are world units, maxGrade is rise/run, maxBankRate is radians per world unit. Steel Viper reserves a 2.70 wu provisional carrier envelope plus 0.15 wu margin and uses a 0.60 wu ground bound for static track, 1.50 wu minimum bend radius, tan(60°) maximum grade and 30°/wu bank transition. These conservative construction values are not certified moving-train bounds. Use the shared fixed resolver and the authoritative section samples/deviation, not mesh triangles or cosmetic LOD, for vertical occupancy. Include path/queue 2.5 wu pedestrian headroom, scenery scale/paving, registered rotated building height and all supported physical attachment volumes from placement onward; protect access ports and legacy flat channels conservatively. Supports own ground independently; only compatible endpoint joins may overlap. Keep vertical opt-in out of unrelated profiles. Existing paid route warnings are repairable rather than silently deleting construction. Test both placement directions, overlaps, moves, support bases, legacy saves and curve limits. Actual train/passenger and station sweep certification is a COASTER-05 prerequisite; no per-frame or per-guest clearance work.

Takeaway counters may declare `service.takeaway:{minutes,units}`. The existing purchase completion grants relief once and starts the walking timer. Indoor service creates no takeaway obligation.


### Custom coaster carriers (COASTER-05A)

Declare train dimensions, slots, car spacing and optional validated `trainMotion` on the pillar profile. Train model origin is rail centre, local +Z forward, +X side, +Y up. The compiler consumes paid world-coordinate samples and rotated station sockets, includes the station lane once, and centres all parked cars. Motion uses one precompiled circuit per route revision; share `ParkRideMotion` car poses with rendering, seated guests and POV. A compiler result is not proof of readiness or certified clearance. Do not activate until actual carrier/passenger swept geometry, low ground clearance and station portals are verified in COASTER-05B. Existing shared guest and operational logic must be reused.


### Operational pillar coasters (COASTER-05B)

Operational pillar profiles declare validated `trainClearance` and station `runningLane`. Compile and certify the paid circuit before admission; use the shared ride lifecycle and cached carrier poses. Steel Viper's registered combined car/passenger bounds are halfWidth 0.84, halfLength 1.13, below 0.19, above 2.02 and supportGap 0.32 wu. The station lane uses halfWidth 1.12, floor 0.31 and ceiling 3.38 wu. Verify real geometry whenever assets or character envelopes change. Failed certification blocks operation but preserves paid routes. Do not duplicate boarding, exit, dispatch or maintenance. See root lessons learned for classic-script initialization order.


### FURN-01: functional dining furniture

An `amenity` with a positive finite `diningPreference` opts into takeaway dining (1 for ordinary benches, 1.5 for picnic tables). Existing `seconds`, `effects` and `slots` remain the rest contract; optional finite per-slot `heading` is relative to the building yaw. `allSides:true` allows the shared access resolver to consider other cardinal sides. Use actual geometry-aligned slots, stable IDs, and the existing seat reservations; do not add furniture-ID decision branches or separate dining seats.


## Linked modular add-ons

Define the child as an ordinary building asset with its own ID, dimensions, cost, construction profile, description and mesh. Keep it out of the public catalogue and omit access, independent facilities and ride metadata. Declare compatible parent IDs and the maximum count of this add-on per parent.

```js
linkedAddon: {
  parents: ['staff_lounge'],
  limit: 1,
  stats: {staffLeisureReliefMultiplier: 1.25}
}
```

Use existing registered multiplier keys in `simulation/progression/upgrade-effects.js`. Staff welfare accepts `staffWelfareCapacityMultiplier` and `staffLeisureMoodMultiplier` alongside `staffLeisureReliefMultiplier`. The existing welfare provider reads the effects from the parent, including relief during occupied leisure. The values above illustrate authoring. OPS-06D.2 registers `staff_recreation_addon` (3 × 3, $900, one per modern Staff Lounge, 12 park-minute generic assembly) with 1.5× boredom relief and 1.5× happiness recovery, neutral capacity and stamina effects. Its original mesh lives in `assets/models/facilities.js`; it has no standalone service or public catalogue card. The Upgrades inspector provides placement and removal from the parent. Placement requires edge contact, valid tiles and cash. Construction and demolition use ordinary building state and selection. One level of attachments is supported.

The save keeps `addonGroup` on the parent and `addonParent` on each child. IDs survive group moves and are independent of tile keys. Keep parent compatibility and the limit backward compatible after release. Linked effects are derived from completed children. When integrating a model-only demolition or relocation through its plan, assign the returned `builds` and call `M.linked.sync(builds)` before refreshing facility providers, as the app rebuild does. Run `node tests/test-gpt-theme-park-linked-buildings.cjs` and the startup fixture when adding content.


### ATTR-01 — Indoor exhibitions and experiences

Declare `cat:'attractions'`, `catalogueGroup:'exhibitions'` or `'experiences'`, `capabilities.access:'publicFrontage'`, `service:{indoor:true,recreation:'exhibition' /* or 'experience' */,attractiveness:.85,activity:'indoorAttraction',capacity:80,maxCapacity:120,seconds:60,durationRange:[45,75],centerAccess:true,price:8,effects:{},seekingThought:'attractionVisit',servedThought:'attractionEnjoyed',moodBonus:10,visitRelief:15,unit:'visit'}`. Use the existing visitCapacity/visitSeconds settings and generic construction profile. No slots means guests are hidden while inside. Declare tier when appropriate: the shared tier attraction and happiness multipliers apply. Create a footprint-contained model with centered +Z entrance, register it in the static model family and add artwork. No new visitor behavior or separate provider is required. The shared browse claims prevent overbooking and retain safe exit. Events with schedules are not this contract.


### Visible walk-through experiences

Register a recreation service with `indoor:true` (managed visit lifecycle, not visual concealment), `centerAccess:true`, `doorInset:1` and `walkthrough:{layout,pace}`. Use odd width, at most 400 cells, one open boundary cell at the centre of the front (last row), `.` for corridors and `#` for obstacles. All corridors must connect. Registry compiles immutable local centres, cardinal neighbours and shortest exit pointers. Mesh builders must use that same layout and leave the entry/corridors clear; the existing placed-model renderer rotates the mesh. Use shared visit settings and services, not bespoke navigation or saves.


### Paired sports experiences

Declare `cat:'attractions',catalogueGroup:'sports'`, `service.recreation:'experience'`, `indoor:true`, fixed capacity/maxCapacity 2, `centerAccess:true`, positive `doorInset`, and `pairedPlay:{routes,waitSeconds,lateral,rallySeconds}`. Routes are two bounded lists of local `[x,z]` waypoints from the common front door to opposing baselines; keep both routes physically clear of fences/net. The first player waits for the other, and a match closes to all further reservations until both exit. Use existing visitSeconds/price settings, never adjustable capacity. The paired module handles local motion only. `motion.source:'service'` gives a registered visual the existing service record; reuse a cached ball mesh and cosmetic culling. Sports use existing experience preference pending separate balancing.

Outdoor frontage-connected visuals may declare `ground:'authored'` in the registered visual descriptor when their mesh supplies its own grass, court or landscape base. The placed-model renderer then omits the automatic footprint-wide copy of public frontage paving. Access and placement still use the actual connected public path. Omitted or `ground:'frontage'` preserves the legacy paving behaviour. Keep authored ground within the footprint and any entrance apron clear. Tennis Court is the reference.

### Security office capacity (SEC-02A)

Staff facilities with public frontage can declare `securityOffice:{cameraCapacity:10}` (positive safe integer, at most 1,000). The shared office service derives capacity from completed, connected, operational and powered buildings. Use ordinary assembly, existing utility metadata, and a static registered model. Camera assignments and coverage belong to SEC-02B; never persist derived capacity or add per-frame office scans.

### Security camera capability (SEC-02B)

Declare `securityCamera:{radius:12,deterrence:.35,viewHeight:3.025,viewPitch:-.28,viewOffset:.84,viewAspect:16/9,scanHoldSeconds:5,scanTurnSeconds:1,scanStepDegrees:90}` on a directional staff-category facility with an authored static model facing local +Z. The registry validates radius (1–32 tiles), deterrence (0–1 exclusive), lens height within the declared asset height and finite pitch within ±π/2. `securityOfficeKey` is runtime link intent, never asset metadata. Use the shared placement and manual office-selection flow, not an automatic allocator or separate visitor scan. Feed rendering remains separate.

SEC-02B.1: Optional `viewFov` (35–95 vertical degrees) overrides the shared POV default; `viewAspect` controls the derived horizontal detection sector. `scanStepDegrees` must divide 360; hold and turn durations are positive simulation seconds. Keep the lens offset and mesh facing aligned. Use the registered motion source `security-camera` and the shared `feedPose` for the moving head; full geometry is authored for previews, ghosts and construction, while static completed models omit the animated head.

MED-02 medical facility metadata: `medicalFacility:{capacity,severities,door,beds,standby}` declares planned capacity, supported severity IDs and validated local world-unit `{x,y,z}` anchors within the footprint (door toward +Z; beds length equals capacity). All metadata is frozen. Medical frontage uses the central one/two public tiles. The shared medical provider rotates anchors and reports readiness. MED-03 implements exclusive claims, admission and staffed recovery through these anchors; indoor beds remain logical positions, not a navigable rendered ward. See [medical contract](medical.md#trauma-centre-facility-contract).

### RES-09E — Research-gated linked add-ons

For new researched extensions, set `linkedAddon.research` to a stable research-only technology ID registered in `assets/progression/research.js` (no `acquisitionFee` or `purchaseRequirements`). The shared linked engine validates this reference on creation and checks `completedResearch` through the existing requirements engine when authorizing new placements. `M.linked.researchStatus(park,id)` is the inspector/action query; `M.checkAddon` and `M.placeAddon` enforce the same gate. Never apply this gate to existing attached buildings during load, relocation or completion: legacy investments retain their benefits. Discovery does not grant the effects; completed construction still does. Staff recreation facilities is the working pilot. No independent blueprint or add-on currency. Internal retrofit foundation and all six production migrations are implemented. Expanded staff seating remains the reference pilot. For internal migrations retain both stable technology and upgrade IDs; replace `blueprint` with `research` and remove the technology acquisition fee. Change obsolete blueprint prerequisites on migrated technologies to completed research. Do not change existing installation costs, effects, work timing or historical `acquiredBlueprints` records.


BREAK-VIS-01: Temporary safety geometry is reusable: `ParkModelProps.trafficCone(geo,x,y,z)`, `ParkModelRailings.warningTapeCross(geo,length,options)` and `ParkModelSignage.doNotCross(geo,x,y,z)` use fixed world units in the caller's local orientation. `rendering/construction.js` owns breakdown gating, barrier caching and bounded smoke poses; `rendering/scene.js` owns the depth-tested transparent pass. These are cosmetic effects, not placeable assets, collision or job providers. Smoke is active only while the authoritative ride breakdown flag is set.
