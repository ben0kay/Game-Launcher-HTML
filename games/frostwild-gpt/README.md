# Frostwild GPT
Desktop-only first-person WebGL open-world prototype. Arrow keys/WASD walk, Shift runs, mouse looks (inverted Y default), M opens map, Escape pauses. LMB slashes, MMB performs an overhead attack, and 1–8 select equipment slots. No external dependencies, enemies, damage system, settlements or save system yet.

## World and performance
- 2048 × 2048 m (4.194 km²), 4096 addressable 32 m chunks. At most 121 nearby chunks resident; nearest first, distant eviction and frustum culling.
- World generation v3 retains the original noise and adds rare blended mountain regions outside the spawn valley. Terrain slope and elevation drive rock/snow blends; high and steep slopes thin trees. Surviving anchors retain their IDs. The map and collision use the same heightfield; there is no saved world to migrate.
- Deterministic global anchors; shared 2 m terrain triangles. Independent collision caches at most 16 placement chunks.
- Three tree/rock LOD profiles at nominal 48/96 m chunk-centre thresholds, 10 m hysteresis. Worker builds one chunk at a time; synchronous fallback bounded to one build per tick. One upload per tick and 64 MiB mesh budget.
- Map samples terrain at 384 × 384 once, caches base, shows position/facing, trail and future location markers. No map-driven 3D loading.
- world/locations.js is an empty authoritative registry with vegetation exclusion hook for future authored settlements.

## Equipment
- Eight slots, iron sword in slot 1, empty hand in others. Timed slash and overhead poses cannot overlap; switching or pausing cancels attacks. The long double-edged blade has a central fuller, beveled edges and a right-side resting stance. Independent pitch, yaw and roll align the cutting edge with the horizontal and overhead attack arcs. Camera-space mesh is uploaded once and rendered separately in one draw; no enemies, hit detection or inventory persistence. Existing movement rules are unchanged, including uphill traversal.

## Ownership
core/ config/platform; world/ terrain/grid/placements/collision/locations; simulation/ player; rendering/ chunks, LOD, worker, stream, shaders, WebGL; input/ desktop controls; ui/ menu/HUD/map/styles; content/ releases; app.js lifecycle.

## Checks
Run node tests/test-frostwild.cjs and node core/check.cjs. Dedicated browser workflow checks desktop and mobile rejection. Hardware FPS requires device testing.
