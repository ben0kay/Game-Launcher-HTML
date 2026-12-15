# Frostwild GPT
Desktop-only first-person WebGL open-world prototype. Arrow keys/WASD walk, Left Shift runs, Right Shift sprints, mouse looks (inverted Y default), M opens map, Escape pauses. LMB slashes, MMB performs an overhead attack, and 1–8 select equipment slots. Six sword-wielding skeleton encounters with melee damage and retry. No external dependencies, settlements, loot, quests or save system yet.

## World and performance
- 2048 × 2048 m (4.194 km²), 4096 addressable 32 m chunks. At most 121 nearby chunks resident; nearest first, distant eviction and frustum culling.
- World generation v3 retains the original noise and adds rare blended mountain regions outside the spawn valley. Terrain slope and elevation drive rock/snow blends; high and steep slopes thin trees. Surviving anchors retain their IDs. The map and collision use the same heightfield; there is no saved world to migrate.
- Deterministic global anchors; shared 2 m terrain triangles. Independent collision caches at most 16 placement chunks.
- Three tree/rock LOD profiles at nominal 48/96 m chunk-centre thresholds, 10 m hysteresis. Worker builds one chunk at a time; synchronous fallback bounded to one build per tick. One upload per tick and 64 MiB mesh budget.
- Map samples terrain at 384 × 384 once, caches base, shows position/facing, trail and future location markers. No map-driven 3D loading.
- world/locations.js is an empty authoritative registry with vegetation exclusion hook for future authored settlements.

## Equipment
- Eight slots, iron sword in slot 1, empty hand in others. Timed slash and overhead poses cannot overlap; switching or pausing cancels attacks. The long double-edged blade has a central fuller, beveled edges and a right-side resting stance. Independent pitch, yaw and roll align the cutting edge with the horizontal and overhead attack arcs. Camera-space mesh is uploaded once and rendered separately in one draw; one timed melee impact per attack; no inventory persistence. Existing movement rules are unchanged, including uphill traversal.

## Combat
- Six deterministic encounters along the trail at Z -7, -30, -53, -78, 32 and 57 m. Skeletons retain independent health and state, avoid overlapping, and prefer the nearest living enemy for the HUD. Enemy profiles and spawn records are in content/enemies.js; simulation/combat.js owns health, range, directional and vertical checks, terrain/obstacle occlusion, pursuit, cooldowns, death and body separation. Basic local steering, not full navigation.
- Player 100 HP; skeleton 65 HP; slash 24 damage, overhead 36 damage, skeleton 12 damage. Strike moments are shared with the player attack profiles. Dead skeletons detach into fourteen rigid pieces, including their sword, from the lethal pose; pieces use per-kill seeded directional impulses, fixed-step gravity, independent angular motion, damped terrain bounces and friction, then settle and dissolve over 3.2–4.5 seconds of active simulation. The cosmetic solver is bounded to 1.65 seconds with cached local terrain heights and settled transforms; no bone-to-bone or scenery collision. Fully dissolved enemies are skipped in rendering and the HUD but retain their defeated encounter state. Dead enemies cannot attack; retry restores starting player and encounter state. Pausing and map viewing freeze combat.
- Fourteen rigid joints animate the skull, torso, arms, legs, separate feet and sword. Weathered bones, cold blue eye accents, angular brows and broken armour distinguish the silhouette. Distance-driven stance/swing foot targets use two-link knee IK and ankle counter-rotation on the actor ground plane; gait blends into a guarded staggered stance and braced attack weight shifts. The feet are not individually terrain-locked on slopes. The original attack timing and damage remain unchanged. One static mesh and one draw per visible skeleton; culling never changes gameplay. Independent swing and incoming-hit shake channels are render-only. Walking head bob uses actual travel, with a smooth idle fade; both effects can be toggled independently and default off for reduced-motion preference. Left Shift runs at 6.5 m/s; Right Shift sprints at 8.6 m/s (walk 3.8 m/s).
- Enemy health, player health and hit feedback are presented by the combat HUD; no loot, respawning enemies, blocking or progression yet.

## Ownership
core/ config/platform; world/ terrain/grid/placements/collision/locations; simulation/ player; rendering/ chunks, LOD, worker, stream, shaders, WebGL; input/ desktop controls; ui/ menu/HUD/map/styles; content/ releases; app.js lifecycle.

## Checks
Run node tests/test-frostwild.cjs and node core/check.cjs. Dedicated browser workflow checks desktop and mobile rejection. Hardware FPS requires device testing.
