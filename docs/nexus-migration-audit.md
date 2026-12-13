# MIG-01 — Repository audit and compatibility inventory

Baseline: `bd366c50ef1224f388ea7b6c6ea4d99028495788` (main), 2026-12-13. Target repository: `ben0kay/Nexus`, site `https://ben0kay.github.io/Nexus/`. No rename or runtime changes performed. Status: partial — targeted source inspection complete; full tracked-file scan and settings verification outstanding.

## Evidence and scope
The complete non-truncated Git tree listed 661 tracked blobs, including 609 files matching common source/document/config extensions. Branches at inspection: main, news-data, entertainment-data, verify/org-01-baseline. Direct checkout was unavailable (DNS); connector code search returned no matches even for confirmed literals. Targeted file reads therefore underpin the inventory below, not a claim of exhaustive grep. The connector denied Pages settings, Actions permissions and secret-name endpoints. No private values requested or recorded. GitHub Actions can run the read-only scanner in core/audit-repository.cjs against a full checkout; its JSON artifact lists paths, line numbers, counts, binary/non-UTF8 exclusions, revision and heuristic categories. Inspect every candidate and separately review computed/obfuscated references. The scanner is not a migration validator or proof of no remaining references.

## Confirmed references and disposition
| File | Finding | Disposition |
| --- | --- | --- |
| nexus-dashboard.js:16 | raw news snapshot latest.json | Shared news data resolver |
| news/station.js:3 | same snapshot | Shared news data resolver |
| news/map-layers.js:3 | raw news-data branch base | Shared data resolver preserving suffixes |
| entertainment/hub.js:4 | raw entertainment-data/latest.json | Shared data resolver; preserve cache |
| arcade/app.js:330 | constructed GitHub blob/tree developer links | Shared repository URL helper; preserve path segments |
| index.html:9 | absolute commit history link | Generate canonical static link or resolve from config without losing no-JS behavior |
| README.md; AGENTS.md | old canonical identity and Pages links | Update at cutover; distinguish historical references |
| nexus-roadmap.html | contributor guide and old-name migration instructions | Update active link only; retain historical old name and migration fixtures |
| tests/test-app-registry.cjs:15 | simulated old pathname | Keep old-path regression, add new-path case |
| core/application-registry.cjs, core/navigation-registry.cjs, core/applications.js | relative route metadata | Preserve; no new navigation foundation |
| nexus-history.js | extracts final pathname segment and stores filename | Preserve history key and format |
| arcade/catalog/gpt-games.json, perchance-games.json, unclassified-games.json | no literal old name or repository URL found in inspected records | Preserve external Perchance links, stable IDs, generated catalogue; review scanner output and relative paths |
| games/deadgrid-offline.html, games/gpt-theme-park.html, games/gpt-theme-hospital.html | inspected relative launchers | Preserve |
| .github/workflows/news-station.yml, entertainment.yml | checkout origin, fixed data branch names, git push origin | Already repo-name independent; preserve branch names and credentials |
| .github/workflows/portal-tools.yml | checkout-based static/browser tests | Use full checkout for inventory; add dual-prefix smoke in MIG-04 |

## Browser storage and offline risks
- Same HTTPS origin, different path: ordinary localStorage/IndexedDB are origin-scoped, not path-scoped. Preserve actual keys, schemas and game IDs. No blanket migration, clear(), or deletion.
- Reviewed stable keys: nexus-recent-pages-v1, news-station-snapshot-v1, news-station-prefs-v1, news-map-display-v1, news-local-prefs-v1, nexus-entertainment-snapshot-v1, bens-life-planner-v1, nexus-gps-favorites-v1, bens-kitchen-groceries-v1, bens-kitchen-timers-v1, nexus-terrain-draft-v1, gpt-theme-hospital-save-v1. Arcade has stable preferences, last-played, ideas-progress, card customization and session-history keys; settings registry includes nexus-appearance-v1 and GPS preferences. Keep all existing keys, including ones not listed. Theme Park map slot service uses injected legacy/maps keys; inspect owning definitions and other game persistence before claiming complete compatibility. Packaged games and IndexedDB usage require full scan and representative browser tests.
- Kitchen: kitchen.webmanifest uses relative id/start_url/scope ./recipes.html; kitchen/app.js registers ./kitchen-sw.js with scope ./recipes.html. SW resolves assets relative to script URL and uses origin-wide cache name bens-kitchen-offline-v12; activation deletes other caches with same prefix.
- Theme Park: park.webmanifest relative id/scope ./ and start_url ./index.html; park-sw.js uses registration.scope for assets, origin-wide cache prefix gpt-theme-park-offline- and version v0.5.222; activation removes other versions with same prefix. Both apps can install with new scope/identity. Old and new workers may share cache names or remove each other's caches. MIG-03/04 must isolate scope-specific cache cleanup or explicitly manage coexistence, test fresh installation/offline reload and preserve saves. Do not unregister or clear existing user data automatically.
- Browser smoke currently uses local server; verify path-prefixed deployments, not just root. Test new/old PWA start URLs and recovery; expect old installed shortcuts may need reinstall.

## Cutover gates
1. Finish full scanner artifact review, including large exported games, encoded/constructed references, external URLs, storage and cache candidates. Review omissions and false positives manually; binary assets are excluded intentionally.
2. MIG-02 config stays Game-Launcher-HTML while preparing Nexus; derive runtime relative base safely, keep raw branch URLs explicit, validate config and encode paths, add generator drift checks.
3. MIG-03 migrate confirmed runtime endpoints and static canonical links, adopt resolver in affected pages without breaking deferred script order or offline precache. Keep third-party URLs, stable route IDs, storage keys and historical docs. Add hardcode guard with explicit exceptions.
4. MIG-04 record branch heads, pre-migration tag, actual Pages publishing source, workflow permissions and secret names (not values); run all regressions, dual-prefix Chromium and same-origin save/offline tests. Verify fresh news and entertainment snapshots. TMDB_READ_TOKEN is referenced by the collector; whether it is configured cannot be confirmed from the settings API. Verify from source health.
5. MIG-05 only after explicit readiness: rename existing repository, update config, regenerate, verify Pages and collectors, update local remotes and TMDB application. GitHub Pages old project address is not assumed to redirect.
6. MIG-06 verify every portal and representative games; preserve save data. Rollback: stop changes, revert affected config/code against current main, consider renaming back only if necessary and name available, verify Pages/branch access again. Never force-push or erase caches/storage indiscriminately. Record observed results and limitations.

## Running the inventory
From a full Git checkout: `node core/audit-repository.cjs > /tmp/nexus-migration-inventory.json`. The Portal tools checks workflow also publishes the JSON artifact independently of unrelated test failures. Inspect report revision and skipped files before accepting the audit as complete. Run `node tests/test-nexus-migration-audit.cjs` for scanner fixtures.

## First-pass review and MIG-03 follow-up (2026-12-13)
Retrieved the complete inventory artifact from [MIG-02 workflow 49116724726](https://github.com/ben0kay/Game-Launcher-HTML/actions/runs/49116724726) (revision `a3d6d616ea09bd9d31172880ee3ce922efc6104a`): 669 tracked files, 623 text files scanned, 46 binary files, zero skipped. Literal old-name, own GitHub/Pages and raw URL candidates matched the inventory above; no additional runtime literal locations were reported. Historical roadmap/documentation and old-prefix regression fixtures are intentional. Heuristics cannot prove absence of dynamically constructed paths. Pages publishing source, permissions and secret metadata remain unverified; do not mark MIG-01 fully verified.

MIG-03 migrated the five JS consumers and six page shells, generated the two canonical HTML links (no-JS compatible), and made data branch targets derive from shared JSON config. Site name, repository, schemas, relative routes, storage keys, standalone games and PWA registrations remain unchanged. The scoped guard rejects literal own-repository URLs in portal source; documents, tests and standalone packaged game exports are outside the blocking guard and remain subject to the read-only inventory. Cache scope coexistence remains a MIG-04 gate: old workers can delete caches sharing their prefixes; use an independent scope-specific namespace or a verified coexistence procedure before actual rename. Do not delete user saves or automatically unregister old workers.

## MIG-04 readiness
See [readiness report](nexus-migration-readiness.md) for observed baseline CI, backup branch, live snapshot reads, cache scope isolation, dual-prefix tests and remaining cutover gates. No rename performed.

## MIG-05 cutover

Owner confirmed the pre-cutover Pages and Actions settings and renamed the original repository to Nexus. Canonical configuration now identifies Nexus, and five branches were verified under the new name. See [readiness record](nexus-migration-readiness.md) for remaining limitations. References to the former repository name in the historical inventory and test fixtures are intentional.

## Audit closure

The full tracked-file inventory, confirmed administrative Pages/Actions settings and verified migration-specific checks support closing the audit implementation. Tag and secret-list access limits, dynamic-reference limitations and remaining direct public/device verification are recorded in [MIG-06](nexus-migration-verification.md).
