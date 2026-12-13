# AGENTS.md — Deadgrid GPT

Scope: this standalone game under `games/deadgrid-gpt/`, not the original DeadGrid2D export or the separate DeadGrid 3D concept. Read the [repository AGENTS.md](../../AGENTS.md) first.

Build upon the existing game rather than recreating it. The owner wants modular reusable foundations and a clean, logical folder structure, with one clear responsibility per file. Code must be easy to locate, extend, test and change without accidentally affecting unrelated core systems.

- Keep gameplay simulation, map data, input, rendering, UI and persistence separate as they grow. Prefer cohesive feature folders rather than giant catch-all scripts or excessive tiny fragments.
- Reuse shared mechanics and data-driven registries with stable IDs. Avoid hardcoded content-specific gameplay, duplicated logic, unnecessary abstractions and circular dependencies.
- Deadgrid GPT is exclusively a WebGL 3D combat game by owner request. Do not reintroduce a 2D game mode or fallback renderer. Keep world simulation, camera projection, collision and combat renderer-independent; geometry and GPU rendering belong in `rendering/3d/`, screen-space controls and HUD in `ui/`. Release GPU resources and stop frame work in the main menu; handle WebGL failure with an actionable menu message.
- Preserve desktop and touch controls, existing map and gameplay, URL, performance and working features. Make focused changes and extract existing responsibilities incrementally; do not rewrite unrelated code to meet arbitrary size targets.
- Inspect the current implementation, test affected features, review the diff and report any browser or performance checks that could not be run.

## Release discipline

For every intentional Deadgrid GPT change, prepend one entry to `content/releases.js` with the next unique version (increment the patch for ordinary fixes/features), date, short title and concise notes. Keep historical entries intact. Bump the release script's version query in `index.html` to the same version so a refreshed page identifies the current build; bump changed runtime script/style URLs as needed. The menu reads the latest entry and history automatically. Keep the repository-wide What's New entry too. Verify both the menu and release history before finishing.
