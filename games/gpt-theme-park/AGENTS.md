# GPT Theme Park — contributor instructions

Scope: this directory. Also follow [repository AGENTS.md](../../AGENTS.md).

## Read the relevant standards first

- New or changed buildings, rides, shops, staff facilities or scenery: [Building creation standard](docs/building-creation.md).
- Existing plans and stable phase IDs: [ROADMAP.md](ROADMAP.md).
- Source inventory and release history: [README.md](README.md).
- UI and responsive changes: [UI standard](../../docs/standards/ui.md).
- Runtime, storage and optimization: [runtime standard](../../docs/standards/runtime.md).
- Testing and commits: [delivery standard](../../docs/standards/delivery.md).

## Owner preferences

Ben prefers clean, modular, data-driven code; reuse existing systems before writing new ones. Avoid hardcoded per-building gameplay, duplicate interfaces and special-case loops. Asset-specific geometry and declared capabilities belong in the catalogue/model builders; reusable logic belongs in the appropriate engine module. Keep UI compact, with consistent controls, helpful tooltips and desktop/mobile input preserved.

Performance matters: cache meshes and routes, rebuild on relevant revisions, avoid per-frame allocation, avoid per-guest searches or per-building draw calls where batching is feasible, and measure before claiming an optimization. Prefer staged work and lightweight mobile quality options. No unnecessary dependency or framework.

Keep stable IDs, save compatibility, construction/closure safety and independent guest prices. Add focused regressions and update the game README, roadmap and in-game release notes. Use the game’s release notes for Theme Park-only updates. Keep script and CSS query versions aligned with the service-worker cache. Read current main before committing; preserve concurrent updates. Run node core/check.cjs and browser/device checks when possible; report actual checks and blockers.

## Visitor appearance

Extend `appearancePools`, `outfits` and `appearanceFor` in visitors.js for cosmetic variants; author shared hair/garment geometry in scene.js. Use a separate cosmetic random stream, assign once at spawn, preserve scale/seat transforms and accessibility equipment. Cache templates per guest/pose and keep the single crowd batch. Do not add cosmetic decisions to per-tick simulation.

## Staff roles

Declare stable role metadata and applicants in `model.js` (`staffRoles`, `staffCandidates`); recruitment, saves and worker creation use the same catalogue. Use role IDs for job eligibility, display names only for UI. Declare shared uniform colours, hat style and optional held tool on the role; author reusable tool geometry in `scene.js` and reuse cached crowd templates. Do not duplicate pathing, patrol, needs, lounge or roster logic for new roles. Preserve legacy candidate IDs and role-less mechanic records.
