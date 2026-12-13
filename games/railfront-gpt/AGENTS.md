# AGENTS.md — Railfront GPT
Read the root AGENTS.md and Arcade, runtime and delivery standards before changing this game. Build upon the existing game rather than recreating it. Preserve stable game/route IDs and desktop controls, default inverted Y and current cab.
- Keep world route and terrain data independent of rendering and simulation. Metres, Y-up; forward is negative Z on the initial route. Add route sampling/curves before train movement; do not derive physics from rendered meshes.
- Use core/ for config, world/ for deterministic terrain/route, train/ for train state and cab geometry, rendering/ for GPU buffers, shaders, streaming and camera modes, input/ and ui/ for controls and presentation. Keep app.js a composition root. Reuse before adding layers. No runtime CDN or bundler.
- Stream bounded chunks, batch static geometry, preserve tree anchors across LODs, use conservative culling, one worker request/upload per frame, bounded GPU memory and pixel counts. Render on invalidation while stationary; stop when hidden. Measure actual GPU/frame performance before asserting FPS.
- Keep cab camera modes extensible, simulation authoritative, and input independent. Future train controls should operate on train state, not draw geometry.
- Test node tests/test-railfront.cjs and node core/check.cjs; check desktop hardware WebGL, pointer lock, context restoration and performance. Prepend a release record in content/releases.js, keep the latest version synchronized with core/config.js, update roadmap, README, Arcade source catalogue via generator, and one Nexus What's New entry. No force pushes.

- The menu must not initialize WebGL or chunks. Start Game owns loading, cancellation and disposal. Worker waits must not spin the animation loop.

- Visual foundations: preserve smooth terrain normals across chunk seams, material IDs, deterministic organic vegetation profiles and texture mipmaps. Reuse metric beveled panels and tapered primitives for cab detail. Keep visual-only changes out of train simulation; check screenshots and measure frame times rather than assuming realism or FPS from geometry counts.
