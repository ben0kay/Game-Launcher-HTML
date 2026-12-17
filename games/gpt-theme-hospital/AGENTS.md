# GPT Theme Hospital — contributor guide

**Build upon the existing game rather than recreating it.**

Read the root [AGENTS.md](../../AGENTS.md), relevant [lessons learned](../../lessons%20learned.md), [roadmap](ROADMAP.md) and only the relevant sections of [asset creation](docs/asset-creation.md). Keep Canvas 2D, classic scripts and CommonJS; no mandatory bundler. Preserve save versions 1–3, stable IDs, catalogue order, appearance and construction rules.

- Asset changes: read the asset guide, nearest prop definition/model and relevant shared recipe. Extend the shared owner first if a genuinely reusable new shape is needed. Unique composition belongs in the asset folder. Never add asset-specific branches to the renderer or placement logic.
- Developer asset catalogue: asset-library.js reads the live registry and shared exports; asset-library-ui.js owns the modal and its bounded preview cache. Reuse scene.preview; do not create a second renderer or manually maintain a second placeable list.
- Construction/save changes: read model.js and its focused tests; app.js owns input and UI, scene.js owns Canvas drawing, land.js owns world bounds.
- Keep the registry authoritative; no parallel list of placeables. Register each asset once; update the classic script order and CommonJS imports together. Never recycle IDs.
- Follow ROADMAP.md dependency order. All existing placeables are migrated; functional anchors and patient/staff behavior are separate future phases.
- Run the hospital asset and construction tests and node core/check.cjs. Report browser/CI results separately. Update roadmap/Ideas and the Nexus changelog for intentional commits.
