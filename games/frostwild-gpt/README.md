# Frostwild GPT
Standalone first-person WebGL exploration prototype. No dependencies, bundler, backend, combat or save system. Open index.html through Nexus Arcade or a local static server. Arrow keys/WASD walk, Shift runs, mouse looks (inverted Y default), Escape pauses; touch uses direction buttons and drag look.

## Ownership
| Folder | Responsibility |
|---|---|
| core/ | Shared configuration and limits |
| world/ | Terrain, deterministic placements, spatial collision |
| simulation/ | Player movement and camera pose |
| rendering/ | Geometry, scenery, chunks, shaders, projection and GPU lifecycle |
| input/ | Keyboard, pointer lock and touch |
| ui/ | Menu, HUD and styles |
| content/ | Versioned release history |
| app.js | Composition and frame scheduling |

## Rendering
100 terrain/scenery chunks share a single static GPU buffer. Each chunk has conservative wind-expanded bounds; only intersecting frustum chunks are submitted. Terrain contact samples the actual mesh triangles. CPU geometry is released after upload. Resolution is capped at 2.304 million pixels; quality changes do not rebuild geometry. The menu draws only when invalidated, and hidden pages stop drawing. Context restoration rebuilds GPU resources. Actual hardware FPS remains unmeasured.

## Checks
Run node tests/test-frostwild.cjs and node core/check.cjs from the Nexus root. The dedicated Frostwild browser workflow checks shader compilation, menu, rendering, controls and pause lifecycle with Chromium software WebGL. It is not a replacement for visual or real hardware testing.
