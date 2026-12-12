# GPT Theme Hospital — asset authoring (v0.1.1)

- `assets.js` is the single catalogue. Keep each existing ID forever; the save field `key` is the asset ID, while numeric `id` identifies a placed instance. Never rename or reuse an ID without an explicit migration.
- Add a record with id, name, icon, category (Rooms or Objects), family (room or prop), integer w/h, cost, color and parts. The generic catalogue, placement, inspector, save and renderer consume the record automatically.
- Parts use local tile x/y/w/h, pixel-like height z, color, optional base elevation and corner radius. Primitives: rounded, cylinder, ball. Parts are drawn in authored layer order; keep related furniture stacks together and arrange from back to front. Rotation transforms local coordinates and swaps footprint extents automatically.
- Keep furniture parts within footprint bounds; the registry rejects invalid definitions. Room family supplies shared floor and cutaway walls. Add a new visual primitive in scene.js only when the existing ones cannot express the asset; do not branch on asset IDs.
- `land.js` owns visible world bounds, initial owned bounds and deterministic grass noise. The 72 × 66 landscape is decorative; the current 24 × 18 floor remains the only buildable area. Future expansion must move perimeter geometry and update corridor/ownership rules together, preserving existing world coordinates.
- Renderer is dependency-free Canvas 2D with isometric projection, not a WebGL mesh engine. Background is cached per camera/grid state. Keep asset count and part complexity bounded.
- Run `node tests/test-gpt-theme-hospital.cjs` and `node core/check.cjs`; verify actual rendering and input in a browser.

## v0.2 room authoring
Room types use stable IDs, optional `limit` and `minArea`. New rooms use closed orthogonal vertices, derived cells and an automatic doorway; built-in room parts are no longer rendered. Props may declare a `rooms` array of permitted room type IDs; otherwise they are shared. Instances use `roomId` for containment. Version 1 saves migrate preset footprints to empty rooms, preserving IDs, cash and standalone props; old implicit furniture is not materialized. Existing duplicate receptions are grandfathered. New rooms protect door access. Patient routing remains future work.

## v0.2.1 perimeter and doors
Open wall chains may close along the existing exterior perimeter (excluding the main entrance). If two valid perimeter closures exist, preview the smaller enclosed area. Room construction creates no doors. Manual doors are room-owned edge records in `doors`, with protected interior/exterior tiles; outer-facing and room-to-room doors are not supported yet. Version 2 saves preserve existing single doors as one-element arrays; version 1 rooms migrate without newly generated doors. Door placement/removal is free in this prototype.
