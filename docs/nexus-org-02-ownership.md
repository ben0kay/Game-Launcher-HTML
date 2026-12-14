# ORG-02 — Target hierarchy and ownership contract

Reviewed baseline `efef9b5d84820cac6072e8a88b35959858828b66`, reconciled to `ee8186636ae85f06d0871dfdc437197271606a3c` (tree `f9c64acd55c36cf1d86a58ce5c7a8bbdaee6fcc9`), 2026-12-13. The full ORG-01 artifact for the reviewed baseline is available in [workflow run 49146435649](https://github.com/ben0kay/Nexus/actions/runs/49146435649/artifacts/16689269117). [Machine-readable target manifest](organization-targets.json) covers all 843 tracked files and 38 existing app records. This is a reviewed planning contract, **pending owner approval before physical migration**. It authorizes no moves, redirects or runtime edits. The ORG-01 pinned inventory is preserved as historical evidence. Refresh/reconcile the plan against latest main before each implementation batch.

## Final proposed category boundaries

| Owner | Canonical source boundary | Batch |
|---|---|---|
| Home | home/dashboard/, home/dev-options/, home/roadmap/; root index.html remains | 05 |
| Games | games/arcade/, games/prompt-toolbox/, games/templates/; keep standalone games in place | 12, 14 |
| Creation Studio | games/creation-studio/{terrain,texture,dungeon,planet,assets,unit-simulation,fantasy-map,city,shared}/ | 13 |
| Recipes | recipes/kitchen/ and recipes/assets/; preserve existing installed PWA public entry points | 11 |
| News | news/{shared,local,space,collectors}/; science lab under space/science-lab/ | 10 |
| Entertainment | entertainment/{shared,movies,tv,charts,calendar,watchlist,collectors}/ | 09 |
| Life Planner | life-planner/calendar/ | 08A |
| GPS | gps/ | 08B |
| Utility Toolbox | utility-toolbox/ with existing tools/ | 06 |
| Stock Market | stock-market/ with existing cohesive modules; no speculative subfolders | 07 |
| Shared core | core/{navigation,ui,themes,settings,performance,roadmap,config}/; stable URL resolver | 14 |
| Contributor tooling | scripts/; compatibility CLI wrappers | 14 |
| Tests/docs/automation | tests/, docs/, .github/; preserve existing test discovery and workflow contracts | 04, 14 |
| Shared media | assets/branding/ or a genuinely shared asset path | 14 |

Use existing modules and filenames first. Do not create directories merely because they appeared in the initial target tree. Creation Studio terrain currently serves as the Studio default; retain its app ID and existing navigation hierarchy. Do not introduce a new landing page or change UI. Same-document Recipes fragments remain the same page, not duplicated apps. Public paths are a separate contract from source ownership.

## Manifest results

| Owner | Retain | Proposed relocation |
|---|---:|---:|
| automation | 5 | 0 |
| core | 1 | 28 |
| creation-studio | 0 | 67 |
| docs | 18 | 0 |
| entertainment | 0 | 23 |
| games | 1 | 35 |
| gps | 3 | 1 |
| home | 1 | 7 |
| life-planner | 0 | 4 |
| news | 0 | 45 |
| recipes | 3 | 6 |
| repository | 3 | 0 |
| shared-public-data | 1 | 0 |
| standalone-games | 346 | 0 |
| stock-market | 0 | 7 |
| tests | 219 | 0 |
| tooling | 0 | 10 |
| utility-toolbox | 0 | 9 |
| Total | 601 | 242 |

Each file record has a stable identity derived from its original source path, exact pinned blob hash, mode, size, one owner, proposed physical target, batch, reference kind, compatibility policy and status. Registry records retain existing IDs, parent IDs, old hrefs and proposed canonical hrefs including fragments. The four generated outputs have explicit generators and inputs; generated HTML/CSS/JS slots remain governed by the existing registry/generators (not new parallel source files). The map is valid for the pinned revision, not a live authoritative route registry. The second-pass manifest includes the four files introduced by the original ORG-02 commit. Its own subsequent changes remain outside the pinned baseline; reconcile them in ORG-03/04.

## Compatibility and exceptions

- Permanent root entry: index.html. Preserve recipes.html, kitchen-sw.js and kitchen.webmanifest as the default installed kitchen path. Keep recipe image and precache URLs until previous-version offline upgrade checks pass.
- Keep core/urls.js at the exact current public path. Stable bootstrap and CLI entry points must survive later moves through tested compatible wrappers or retained files.
- Keep nexus-data.js at its current path and public contract. The scan identifies index.html, planner.html and watchlist.html as consumers; no private record copying or unnecessary data split.
- All 346 standalone-game files retain their current paths, including local AGENTS and PWA files. The scan found seven existing game launchers/indexes linking to arcade.html; Theme Park's roadmap links to nexus-roadmap.html; preserve both legacy pages. The DeadGrid offline launcher also references assets/covers/deadgrid.webp, so that cover remains at its existing path rather than breaking an unchanged package.
- Maintain all 34 moved-page legacy URLs with generated aliases or compatible shells; preserve hashes/query strings, no-JS links, offline scopes and historical changelog links. No blanket base element or global redirect. Original paths may remain indefinitely.
- All game IDs, save keys, planner/grocery data, provider contracts, data branch names and snapshot schemas remain unchanged. External bookmarks, installed user profiles and actual Pages settings cannot be exhaustively verified from the repository.

## Ownership standard for contributors

Use lower-case kebab-case for new category/subcategory directories and index.html for real new category entry points. Preserve legacy filenames and IDs where compatibility requires them; never rename simply for style. Every source has a single owner. A feature owns its own HTML, data, styles, private assets, worker and engine modules. Shared code requires actual cross-category consumers and must not depend on feature-specific internals. Studio-only common utilities stay in Studio/shared, not portal core. Preserve existing generator contracts; distinguish generated assets/slots from source definitions. Keep the original command entry points until compatibility is tested. No new root files without an explicit ownership/compatibility reason.

## Audit dispositions and unresolved gates

The ORG-01 artifact was downloaded and reviewed by owner, file, kind and resolution status. It scanned 791 text files, excluded 46 binary files and one generated manifest, reported zero hash mismatches, 4,057 resolved reference candidates, 1,412 unresolved, three ambiguous and 511 external/ignored. These are heuristic candidates, not counts of broken links. The three ambiguous references are in games/gpt-theme-park/park-sw.js (two) and park.webmanifest (one); their local index.html meaning is established by worker/manifest context and those files remain unmoved.

| Unresolved candidate group | Count | Disposition |
|---|---:|---|
| Standalone games | 704 | Retain packages; no blanket source rewrites. Review dependencies crossing into moved portal assets before their owner batch. |
| Tests | 510 | Fixtures may intentionally reference missing/old paths; review when adapting test loaders, not automatic replacement. |
| Tooling | 77 | Generated paths, literals and fixture references; ORG-03/04 and 14 must review exact contexts. |
| Docs and repository metadata | 26 | Preserve historical paths; update active documentation and public links only. |
| Remaining portal/feature files | 95 | Review exact lines and contexts before relevant batch; includes generated navigation string templates, computed URL/path fragments, exports, provider endpoints and collectors. Do not assume unresolved means missing or safe. |
| Total | 1,412 | All grouped; individual semantic resolution remains outstanding. |

The scan also logged 186 computed-path, 139 path-base, 311 storage, 43 offline and 43 workflow line markers. These are review markers, not distinct keys or defects. Preserve existing local storage/IndexedDB schemas; audit keys and runtime dependencies by owning feature before moving. ORG-01 remains partial until remaining dynamic references and external/Pages constraints are dispositioned. ORG-02 provides the validated ownership contract, not permission to bypass those gates.

## Second-pass implementation review (2026-12-13)

Latest reviewed revision: `8d552cd2642fcf28bfc3474b386e3e441fff1708`, tree `41a2dd3a0b790fc02726f16ce2754efbce93d8b4`. [CI run 49147228983](https://github.com/ben0kay/Nexus/actions/runs/49147228983): organization-audit, migration-check and migration-browser all passed; broader check and browser-smoke remain failed. The independent scan verified 842 tracked files, 794 scanned, 46 binary and two generated-report exclusions, zero mismatches, 4,098 resolved, 1,441 unresolved, three ambiguous and 513 external/ignored candidates. These counts supersede the earlier scan for inventory totals but not its detailed semantic review. The remaining dependency gates stay open.

Corrections made:
- Refresh the frozen target manifest to the current Git tree and validate exact blob hashes, modes, sizes and route records against authoritative inputs. The validator now checks all ownership fields against the source classification, not merely the destination prefix. Malformed rows, incorrect status counts, tampered generator inputs and route parent cycles fail. No runtime registry is changed.
- Treat already-organized Arcade, Prompt Toolbox, Studio and other category files as portal-owned; do not accidentally exempt the new Games subcategories as standalone packages. Keep the historical ORG-01 classifier and inventory unchanged. The target mapper is a pre-move planner; stable identities across actual relocations must be reconciled from the existing plan in ORG-04 rather than rebuilt from renamed paths.
- Co-locate the portable terrain format documentation and loader in Studio/shared; move News regression fixtures into news/tests, with import/test runner changes deferred to ORG-10. Kitchen source modules join images under the explicit offline-URL compatibility rule.
- Preserve pinned snapshot checks independently of future additions to the live application registry; use validateSnapshot for comparison to the exact matching revision. It is not a substitute for working-tree preflight, external consumer review or owner approval.

All 843 source paths and 38 route records validated against the Git tree in this review, with 242 proposed relocations and 601 retained paths. No source relocations, runtime edits or automatic redirects. ORG-02 remains pending owner approval; ORG-01's unresolved semantic checks still block relevant moves.

## Preflight and rollback

The read-only validator rejects unsafe/traversal/Windows-reserved paths, case-folded source/target collisions, file-vs-directory collisions, occupied destinations, move cycles, unassigned owners, missing generator inputs, missing legacy route contracts and protected path changes. Run `node tests/test-nexus-organization-plan.cjs`. ORG-04 will add actual working-tree preflight and migration tooling; this validator does not change files. For each batch: pin fresh main and reconcile the file mapping, resolve dependency candidates, obtain owner approval of the target map before the first move, preserve compatibility paths, run independent focused/static/browser tests, review non-force diff, verify Pages, record exact rollback commit. Stop for a new failure or if a pre-existing failure blocks evidence for a touched dependency. Revert only the affected batch; never erase storage or force-push.

**Status:** planning/validation foundation delivered; no runtime changes. Owner approval and remaining ORG-01 gates are required before any file relocation.

Concurrent Theme Park work changed 15 existing paths during review. Their exact current blob hashes are reconciled in the target manifest; ownership and route counts are unchanged. Dependency scan findings remain pinned to the earlier revision; recheck affected paths before migration.

At delivery, concurrent Theme Park work advanced main to `09dac0e84080376627dcad11b5aed657b58ec50d` (tree `07ef716cc95aa7aa4fee706327af334fbe061709`), including one new test. The target manifest was rebuilt and validated against that exact tree; all concurrent work remains intact. Earlier CI figures refer to the earlier revision.

## Post-baseline addition — Deals & Savings

The new `deals/` category owns its entry point, roadmap, CSS, models, providers, storage and UI. Stable `deals` and `deals-roadmap` IDs use native nested routes from inception; no previous public route to alias. Reconcile it in the next live ORG inventory, without rewriting the pinned historical manifest or authorizing unrelated moves.

## Post-baseline addition — Global Service Monitor

`service-monitor/` is its permanent feature owner, with native nested entry and roadmap routes registered under Home. Model, adapters, provider records, transport-independent engine, UI and styles stay feature-local. Reconcile the new files in the next live ORG inventory; the pinned manifest and existing migration batches remain unchanged.
