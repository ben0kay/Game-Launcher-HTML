# Tank Warfare contributor guide
Build upon the existing game rather than recreating it. Read root AGENTS.md.
- Keep DOM-free deterministic world data and vehicle state separate from Three.js presentation.
- World units are metres, Y up, +Z vehicle forward. Simulation fixed step 60 Hz; renderer frame rate independent. Keep collision probes and world bounds authoritative.
- Use original or properly licensed assets. Batch repeated scenery; avoid per-frame world scans, unbounded particles and per-object foliage updates.
- Pin Three.js imports; preserve WebGPU initialization and WebGL 2 fallback. Keep quality options and error screen functional. Network needed for CDN dependency; no offline promise.
- No combat in initial free roam. Future gameplay must use separate modules, not landscape or renderer code.
- Run node tests/test-tank-warfare.cjs and node core/check.cjs; manually smoke-test both renderers, keyboard/touch, reset, pause, camera and collision. Measure FPS on actual hardware.
