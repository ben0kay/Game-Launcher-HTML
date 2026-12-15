# AGENTS.md — Ben's Nexus contributor guide

Repository: `ben0kay/Nexus` · default branch: `main` · scope: entire repository.

Read this file first, then [lessons learned.md](lessons%20learned.md) for previously resolved regressions and preventive checks, then only the relevant standards below and the current source. README.md is the inventory, not a second workflow. The goal is one consistent, compact portal with independent application engines.

## Choose the relevant standard

| Task | Required reading |
| --- | --- |
| Add a page, main tab, submenu, tool or shortcut | [Navigation & application registry](docs/standards/navigation.md) |
| Add or change a Creation Studio tool | [Studio workspace standard](docs/standards/studio.md), [navigation](docs/standards/navigation.md) |
| Change UI, tabs, themes or responsive layout | [UI & appearance](docs/standards/ui.md) |
| Change engines, storage, settings, caching or performance | [Runtime & settings](docs/standards/runtime.md) |
| Add or edit a dedicated roadmap | [Roadmaps](docs/standards/roadmaps.md) |
| Integrate or update a game, Perchance link, Info, cover or Ideas | [Arcade](docs/standards/arcade.md) |
| Any commit, testing, release or rollback | [Delivery & verification](docs/standards/delivery.md) |

## Non-negotiable standards

- **Reuse before creating.** Use registered app metadata, generated navigation, shared design tokens, UI components, responsive profiles and the nearest existing template. Do not duplicate portal menus or hand-edit generated slots. Keep standalone games independent.
- **Compact UI by default.** Use horizontal categories/tabs and grouped controls, not long vertical settings lists. Studio tools follow Terrain Generator / Dungeon Generator / Asset Tools: large preview, compact right settings panel with icon tabs (hover title and accessible name), independently scrolling settings and visible primary action. Keep the mobile layout usable; preserve intentional differences only where the tool needs them.
- **Arcade catalogue.** Edit platform records under `arcade/catalog/`, update the stable order for new IDs, and run `node arcade/sync-catalog.cjs`; never hand-edit the generated `arcade/catalog.js`.
- **Repository URLs.** Use `core/site-config.json` and `core/urls.js` for repository-specific URLs; regenerate checked-in config and static anchors with `node core/sync-config.cjs`. Keep internal routes relative and retain historical migration fixtures.
- **Stable data and compatibility.** Preserve URLs, IDs, local storage, IndexedDB, game saves, local history, existing features, offline kitchen, and user-approved appearance. Device preferences remain local. Public repository files never contain new private records or secrets.
- **Independent feature modules.** Thin HTML shells; feature-local CSS, data, engine and UI scripts; shared foundation loaded in the established order. No mandatory bundler or backend. Do not change unrelated pages or introduce a fresh framework.
- **Document and verify.** Update README, roadmap status and a single What's New entry in the same intentional main commit. For GPT Theme Park-only changes, use the in-game release notes. Run `node core/check.cjs`; inspect browser behavior when possible. Report actual results and outstanding checks, not assumed success.
- **Safe delivery.** Read latest main, preserve concurrent work, use non-force pushes, verify the commit and CI. Revert only the affected change if needed.

## Foundation-first development plans — Codex and ChatGPT

When Ben requests a plan or subphases, inspect the current implementation first and organize work by dependency and reusable responsibility, not by an arbitrary number of phases. Default to the smallest practical set of independently deliverable phases.

- **Codex foundation first:** group tightly coupled architecture into one coherent initial implementation wherever practical. Reuse existing engines; establish stable data contracts, registries, validated extension hooks, shared lifecycle/state and persistence boundaries, performance/caching rules and integration points. Deliver a minimal working end-to-end example using existing assets or a small fixture, not just unused stubs. Document the authoring recipe, file ownership, APIs, invariants and focused regression checks so another assistant can extend it without re-reading or rewriting the whole system.
- **ChatGPT follow-ups:** after the foundation is verified, separate smaller independently testable consumers, content modules, new meshes/assets, animations, inspector/UI polish and balancing. Prefer data/registry additions and localized changes through the established hooks. Do not make every small feature a separate Codex assignment or bundle unrelated large work into the foundation.
- Assign each phase a recommended implementation owner (Codex or regular ChatGPT), prerequisites and concise acceptance checks. Use Codex again only for substantial cross-system changes or unresolved architecture; do not force the split if the feature is already small. Avoid speculative frameworks, repeated broad audits and redundant prompts. Keep focused correctness/startup/save checks with each change; reserve expensive integrated/device/scale testing for an explicit follow-up, without claiming untested completion.
- Preserve stable existing phase IDs and completion history where possible. If combining planned phases, document which IDs were merged or retired and keep the roadmap and generated Ideas mirror aligned. The allocation is a planning recommendation, not permission to execute future phases without Ben's request.

## Repository organization — ORG transition

Before proposing file moves, read [ORG-02 ownership contract](docs/nexus-org-02-ownership.md) and the pinned [target manifest](docs/organization-targets.json). The manifest is a planning contract, not current runtime paths or authorization to relocate. Preserve standalone game paths, old public routes, kitchen PWA entries and existing shared bootstrap/CLI contracts. Give new source files a category owner; avoid new root files without an explicit compatibility reason. Until the applicable ORG phase is approved and implemented, use current actual paths and generators. Reconcile concurrent additions with the latest main before each batch; no runtime move during ORG-01/02.

## New application in six steps

1. Classify the route, local control, same-page fragment or standalone game. Read the relevant standard.
2. Use [portal page starter](docs/templates/portal-page.html) or [Studio workspace starter](docs/templates/studio-page.html). These are contributor templates, not public routes. Copy into a real page and replace all placeholders.
3. Register app metadata and menu membership in `core/application-registry.cjs`; register the route and active parents in `core/navigation-registry.cjs`. Studio routes derive from membership and optional roadmap. Run `node core/sync-navigation.cjs`.
4. Reuse shared styles and native controls; implement only the feature's own mechanics, preserving data and accessibility. New Studio tools must use the compact icon-panel contract; don't copy the older long-form settings layouts.
5. Add focused tests and use shared roadmap components if needed. Run all generators/checks and review offline cache impact.
6. Update docs, roadmap and What's New, run `node core/check.cjs`, test desktop/mobile and relevant offline behavior, then commit and verify.

For exact file paths, schema, examples and test instructions, use the linked standards. If the owner says "do the necessary" after uploading a game, follow the complete Arcade integration workflow (not just a playable link).


### Specialized Asset Tools families

Register new asset families and type-specific parameter descriptors in `creation/asset-registry.js` and the relevant generator module; use `asset-designer-ui.js` for shared native controls and icon tooltips. Keep metric Y-up ground-centred meshes, finite normals/UVs, bounded Uint16 indices, deterministic recipes and existing versioned local drafts. Reuse shared lighting and GLB/OBJ exporters; use named groups and family-specific metadata rather than mislabeling props as architecture. Update the shared roadmap, changelog, script order/cache versions and asset regression tests. Do not hardcode a parallel designer interface or change existing recipes unnecessarily.

### GPT Theme Park

For changes under `games/gpt-theme-park/`, read its [local AGENTS.md](games/gpt-theme-park/AGENTS.md) and the linked [building creation standard](games/gpt-theme-park/docs/building-creation.md) before adding or modifying placeables. Reuse the game engine, construction, access, pricing, needs and inspection foundations; avoid duplicated mechanics and keep CPU/GPU work bounded. The [mandatory foundation-first authoring workflow](games/gpt-theme-park/docs/building-creation.md#0-mandatory-foundation-first-authoring-workflow) requires reuse of the visual component library and registered gameplay systems; when a genuinely reusable new shape/style or capability is required, extend its shared owner first and make the requested asset its first consumer. Do not add a parallel asset catalogue or copy generic model/engine logic.

### DeadGrid2D

For the original DeadGrid2D export under `games/deadgrid-v42/` or its launcher `games/deadgrid-offline.html`, read the [local AGENTS.md](games/deadgrid-v42/AGENTS.md). Keep gameplay foundations modular and source organized by responsibility; preserve the packaged export and soundtrack integrity.

### Deadgrid GPT

For the standalone prototype under `games/deadgrid-gpt/`, read its [local AGENTS.md](games/deadgrid-gpt/AGENTS.md). Preserve its shared simulation and isolated renderer architecture.

### GPT Starfall

For the standalone planetary-conquest prototype under `games/gpt-starfall/`, read its [local AGENTS.md](games/gpt-starfall/AGENTS.md). Preserve deterministic world data, stable territory IDs, modular campaign rules and the independent rendering/input/UI foundations. The original Perchance Starfall is a separate game.


### Frostwild GPT

For changes under `games/frostwild-gpt/`, read its [local AGENTS.md](games/frostwild-gpt/AGENTS.md). Keep first-person simulation, deterministic world data, chunked WebGL rendering and input/UI separate; preserve controls and measure actual performance before asserting FPS.

### Metrogrid GPT

For changes under `games/metrogrid-gpt/`, read its [local AGENTS.md](games/metrogrid-gpt/AGENTS.md). Preserve data-driven road definitions, authoritative topology, independent rendering/input, and the road-first performance contract.

### Railfront GPT

For changes under `games/railfront-gpt/`, read its [local AGENTS.md](games/railfront-gpt/AGENTS.md). Preserve metric route data, independent train state, bounded streamed WebGL geometry and camera modes; measure actual hardware FPS before claiming performance.
