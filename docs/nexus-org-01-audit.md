# ORG-01 — Repository inventory & dependency audit

Pinned main revision: `ad92ca20c96a4a99f973b721ec3ad7b68b2b197d`, Git tree `c0ffc947fdc8a1d363f3e455631aa963d9236b14`. Complete, non-truncated recursive Git tree: **831 tracked blobs**, 48 root files, 344 standalone game files, 216 test files. All entries have exact Git blob SHA, mode, size, owner, provisional destination, phase and compatibility policy in [organization-inventory.json](organization-inventory.json). This is a pinned inventory, not a move script. 0 proposed case-folded target collisions; 0 unassigned paths. Review all proposed mappings in ORG-02 before approval.

## Inventory by current directory

| Location | Tracked files |
|---|---:|
| (root) | 48 |
| .github | 5 |
| arcade | 10 |
| assets | 20 |
| core | 33 |
| creation | 51 |
| docs | 14 |
| entertainment | 18 |
| games | 344 |
| gps | 3 |
| images | 3 |
| kitchen | 3 |
| markets | 5 |
| news | 37 |
| planner | 3 |
| roadmap | 2 |
| science | 3 |
| templates | 1 |
| tests | 216 |
| toolbox | 3 |
| utility | 7 |
| watchlist | 2 |

## Confirmed dependencies and migration gates

| Source / contract | Risk and disposition |
|---|---|
| core/application-registry.cjs, navigation-registry.cjs, application-renderer.cjs, sync-navigation.cjs | 38 app records including fragment entries; stable IDs and legacy URLs must map to canonical file paths, no duplicate basename identities. The registry's current parent links are preserved in the manifest. |
| nexus-history.js, nexus-dashboard.js | basename-based history; preserve nexus-recent-pages-v1 timestamps and old entries; normalize by registry before nested moves. |
| core/urls.js, site-config.json | exact /core/urls.js bootstrap; preserve it. Data branches news-data and entertainment-data unchanged. |
| core/ui-components.json, responsive-registry.json | literal binding paths; regenerate from authoritative bindings, preserve slot IDs and responsive behavior. |
| utility/module-loader.js | document-relative script.src and whitelist utility/tools/; adapt and test registered modules before relocation. |
| creation/terrain-app.js | document-relative creation/terrain-worker.js?v=10; worker fallback can conceal failure. Audit worker-relative imports and all Studio consumers. |
| recipes.html, kitchen-sw.js, kitchen.webmanifest, kitchen/app.js | current id/start_url/scope ./recipes.html, versioned URL-qualified cache, required first 18 precache assets; retain public entries by default. |
| games/gpt-theme-park/park.webmanifest | id/scope ./, start_url ./index.html; standalone packages stay where they are, including local instructions and offline caches. |
| arcade/catalog source/generated files, assets/covers | stable game IDs/order, cover paths and launch/edit URLs; generated output not authoritative. |
| nexus-data.js | consumer ownership needs manual confirmation; keep stable until ORG-05. Do not reproduce public-data record values in audit. |
| .github/workflows/news-station.yml | scheduled 15-minute collector and explicit news/core path triggers and Python/Node invocations; preserve data branch and cadence. |
| .github/workflows/entertainment.yml | six-hour collector, path triggers, Node invocation, generated branch selection; preserve credentials and data schema. |
| .github/workflows/portal-tools.yml, nexus-live-check.yml, frostwild.yml | hardcoded CLI paths, workflow filters and game-specific scope; change together with approved moves. |
| tests/browser-migration.cjs, tests/live-nexus.cjs, core/check.cjs | current root/dual-prefix assumptions and explicit validation directories. Require nested index handling and focused tests before moves. |

## Baseline CI

[Portal tools checks, run 49145794902](https://github.com/ben0kay/Nexus/actions/runs/49145794902) on the pinned revision: migration-check and migration-browser succeeded; check and browser-smoke failed. Independent Theme Park suite reported 41 failures; observed errors include RNG draw-count assertion, missing placementEvent, rapid_loading blueprint validation, duplicate openSettings, fixture require/handler errors. Static suite first stopped at tests/test-design-tokens.cjs: creation/unit-sim.css unknown token --nexus-font-size-11. Browser smoke stopped at normal HUD layout unchanged. These are observed baseline failures, not a complete causal diagnosis; compare exact test/stack and investigate touched dependencies before later moves. No baseline tests changed.

## Reproducible full scan

Run from a full checkout: `node core/audit-repository.cjs --organization > /tmp/nexus-organization-inventory.json`. Existing MIG scan remains unchanged by default. The new mode reads committed Git blobs, checks exact hashes, inventories binaries and exclusions (including the generated pinned audit manifest, which is not runtime source), resolves literal document, CSS, worker/module, Markdown and quoted data references where possible, identifies dynamic/storage/offline/workflow candidates by line, and records unresolved/ambiguous candidates without source snippets or raw secret values. It is heuristic, not exhaustive semantic resolution. The dedicated read-only CI job runs fixtures and uploads the full report independently of existing test failures.

Local checkout could not be obtained because GitHub DNS is unavailable in the execution container. The complete Git tree inventory and targeted source review are verified; full source scan execution, report review (especially dynamic, generated and standalone references), external bookmarks/consumers, storage key inventory and actual Pages configuration remain outstanding. Treat ORG-01 as partial until the CI artifact is reviewed and unresolved references are dispositioned. No moves, runtime changes, storage changes or production deployment changes are authorized by this audit.

## ORG-02 entry gate

Review the report at its exact revision, reconcile files added since the pinned inventory, identify false positives and classify unresolved references, confirm route/asset and PWA exceptions, then approve the final ownership manifest. Do not relocate files during ORG-02. No arbitrary root file count target.

## Concurrent work at delivery

Main advanced to `35d9171c7dfe15d6086c6e019d003f9700e4098b` while the audit was being prepared. The intervening Metrogrid changes added two files (`games/metrogrid-gpt/core/road-profiles.js`, `games/metrogrid-gpt/world/starter-map.js`) and modified 16 existing paths, including its catalogue, game modules, tests, README and What's New. Both new files belong to the existing standalone-game exemption and retain their paths. All concurrent changes are preserved. The committed 831-file inventory remains intentionally pinned to its original revision; the new full-checkout CI report inventories the delivered revision and captures the newer files/hashes. Reconcile that report before ORG-02; do not treat this pinned manifest as a current move authorization.

## ORG-02 follow-up: full CI artifact reviewed

[Run 49146435649](https://github.com/ben0kay/Nexus/actions/runs/49146435649), revision `efef9b5d84820cac6072e8a88b35959858828b66`: independent organization-audit job and fixtures passed; 838 tracked, 791 scanned, 46 binary and one generated-manifest exclusion, no hash mismatch, 4,057 resolved, 1,412 unresolved and three ambiguous candidates. The report was downloaded and grouped by owner/file/kind; the three ambiguous entries are retained Theme Park worker/manifest references to their own index.html. Migration-check and migration-browser passed; broader check/browser-smoke remained failed. See [ORG-02 ownership contract](nexus-org-02-ownership.md) for dispositions, cross-package links and outstanding per-reference review. Full scan execution is now verified; ORG-01 remains partial for semantic/dynamic review, storage keys and external/Pages verification.
