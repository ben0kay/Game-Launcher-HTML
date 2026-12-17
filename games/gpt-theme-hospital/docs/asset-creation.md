# Hospital asset creation

**Build upon the existing game rather than recreating it.** Reuse existing recipes before adding geometry. Keep asset metadata and unique model composition separate from the renderer, placement and simulation.

## Ownership and registration

1. Find a matching recipe in assets/shared/recipes.js; primitives live in assets/shared/primitives.js. Extend a genuinely reusable recipe with its first real consumer, not a duplicate or speculative helper.
2. Put new prop sources in assets/props/<category>/<stable-id>/model.js and definition.js. The model exports a function returning local-space parts; the definition exports its metadata plus parts:model(). Copy the nearest existing asset (for example furniture/chair). Use matching unique classic-script globals and CommonJS exports. Unique geometry lives in model.js.
3. Import the definition once in assets/catalogue.js (both CommonJS and browser dependencies) and add its record to the ordered entries array. Add the model then definition scripts in index.html before catalogue.js. Shared primitives and recipes must load first, then catalogue, registry, facade, model and app. Keep cache versions current. Never duplicate a placeable record or add an asset-ID branch to scene.js or model.js.
4. The immutable registry validates and exposes HospitalAssets.types, entries and orient through assets.js. IDs are save keys; preserve them, existing catalogue order, room eligibility and footprints. All placeable definitions now live in their own folders. Rooms use assets/rooms/<stable-id>/definition.js and an optional model.js where existing geometry requires it. Folder categories group code ownership and do not change the in-game Rooms/Objects categories.

## Model example

The chair model calls the shared chair(.2,.2) recipe. Its definition supplies id chair, family prop, category Objects, w/h 1, cost 90 and the composed parts. Doctor desk uses the shared desk recipe; both bed variants use the shared bed recipe with their existing palette. No geometry is copied per asset.

For a new decorative prop, copy the plant pattern: create assets/props/decoration/<id>/model.js composing a shared recipe, then definition.js with a unique ID, name, icon, cost, dimensions, category Objects, family prop and parts:model(). Add both scripts before catalogue.js, add its definition dependency and one entry at the end of the catalogue, and verify it appears in the existing build UI without editing app.js or scene.js. For functional props use the appropriate room eligibility; new interaction contracts belong to 04.

- Add a record with id, name, icon, category (Rooms or Objects), family (room or prop), integer w/h, cost, color and parts. The generic catalogue, placement, inspector, save and renderer consume the record automatically.
- Parts use local tile x/y/w/h, pixel-like height z, color, optional base elevation and corner radius. Primitives: rounded, cylinder, ball. Parts are drawn in authored layer order; keep related furniture stacks together and arrange from back to front. Rotation transforms local coordinates and swaps footprint extents automatically.
- Keep furniture parts within footprint bounds; assets/registry.js rejects invalid definitions. Room family supplies shared floor and cutaway walls. Add a new visual primitive in scene.js only when the existing ones cannot express the asset; do not branch on asset IDs.
- `land.js` owns visible world bounds, initial owned bounds and deterministic grass noise. The 72 × 66 landscape is decorative; the current 24 × 18 floor remains the only buildable area. Future expansion must move perimeter geometry and update corridor/ownership rules together, preserving existing world coordinates.
- Renderer is dependency-free Canvas 2D with isometric projection, not a WebGL mesh engine. Background is cached per camera/grid state. Keep asset count and part complexity bounded.

## v0.2 room authoring
Room types use stable IDs, optional `limit` and `minArea`. New rooms use closed orthogonal vertices, derived cells and manual doors; built-in room parts are no longer rendered. Legacy furnished presets remain in their room model files for baseline/compatibility and are not operational equipment. Bathroom has no legacy parts and needs no model.js. Props may declare a `rooms` array of permitted room type IDs; otherwise they are shared. Instances use `roomId` for containment. Version 1 saves migrate preset footprints to empty rooms, preserving IDs, cash and standalone props; old implicit furniture is not materialized. Existing duplicate receptions are grandfathered. New rooms protect door access. Patient routing remains future work.

## v0.2.1 perimeter and doors
Open wall chains may close along the existing exterior perimeter (excluding the main entrance). If two valid perimeter closures exist, preview the smaller enclosed area. Room construction creates no doors. Manual doors are room-owned edge records in `doors`, with protected interior/exterior tiles; outer-facing and room-to-room doors are not supported yet. Version 2 saves preserve existing single doors as one-element arrays; version 1 rooms migrate without newly generated doors. Door placement/removal is free in this prototype.


## Developer visual catalogue (02)
Open Settings → Developer · Asset catalogue. The placeable list comes directly from HospitalAssets.entries; shared components are discovered from the exported recipe and primitive functions. Recipe provenance is associated with original part objects in a WeakMap, so save keys, geometry descriptors and the baseline fixture do not change. Use the shared recipe's original parts when composing (spreading the array retains provenance; cloning or transforming individual descriptors may lose it). Search includes names, IDs, room eligibility, recipes and primitive kinds. Previews use scene.preview with the world drawing primitives and HospitalAssets.orient, and show empty constructed rooms, not legacy furnishing presets. The UI displays the legacy part count explicitly. The 24-thumbnail cache is on demand and cleared on close; avoid additional per-frame drawing or persistent preview resources.

## Acceptance

Run node tests/test-gpt-theme-hospital-assets.cjs (original definitions, geometry, rotation, classic startup, placement and saves), node tests/test-gpt-theme-hospital-asset-library.cjs (discovery, preview rendering calls, modal lifecycle and cache), node tests/test-gpt-theme-hospital.cjs (construction and save migrations) and node core/check.cjs. For content additions after the migration, deliberately extend the baseline fixture or scope it to the original IDs without weakening comparisons. Verify actual desktop/mobile preview, rotation and placement in a browser; source checks are not visual tests. Functional anchors, readiness and patient behavior belong to future roadmap phases.
