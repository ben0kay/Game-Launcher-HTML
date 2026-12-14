# Major Plan 3 — Nexus Repository Architecture & Folder Organization

**Planning baseline:** `2af4328336f894ba95e3d3f8f137c00b9699b6c8` (main), 2026-12-13. This is a preliminary, read-only Git tree and targeted source audit, not the exhaustive ORG-01 dependency inventory. No source files have moved. ORG-01 has a verified full-checkout scan and partial dependency review; ORG-02 has a validated target ownership contract pending owner approval. See [ORG-01 audit](nexus-org-01-audit.md), [ORG-02 ownership contract](nexus-org-02-ownership.md) and [target manifest](organization-targets.json). No relocations authorized. [Home development roadmap](../nexus-roadmap.html#org-01).

## Confirmed current structure

At the baseline, the root contains 48 tracked files (36 HTML pages) and 21 directories including .github. Creation has 51 direct children; core 33; news 37; entertainment 18. Utility has a catalogue, loader, preferences, tools and UI, and Markets has five files. These counts come from Git tree entries, not recursive file counts. The existing CORE and MIG plans remain intact.

| Current location | Preliminary finding / intended owner |
|---|---|
| index.html, nexus-dashboard.js/css, nexus-whats-new.js, dev-options.html, nexus-roadmap.html | Home owns dashboard and developer pages; root index stays public. |
| nexus-data.js | Shared public planner/watchlist records; audit consumers before separating ownership. |
| portal-header.css, nexus-history.js, roadmap/, nexus-icon.svg, core/ | Existing shared portal systems, grouped by actual responsibility; branding under shared assets if safe. |
| arcade.html, arcade/, prompt-toolbox.html, toolbox/, assets/covers/ | Games launcher, development prompts, game-specific covers. |
| creation*.html, creation/ | Games / Creation Studio; eight tool families plus common code. |
| recipes.html, kitchen/, kitchen-sw.js, kitchen.webmanifest, images/kitchen/, images/recipes/ | Recipes owns kitchen, grocery/cooking features, recipe assets and offline lifecycle. PWA migration requires special care. |
| news*.html, news/, science-lab.html, science/ | News owns local, space, science lab and collectors. |
| entertainment*.html, entertainment/, watchlist.html, watchlist/ | Entertainment owns discovery, calendar, charts and watchlist. |
| planner.html, planner/ | Life Planner. |
| gps.html, gps/ | GPS. |
| utility-toolbox*.html, utility/ | Utility Toolbox; keep separate from Games / Prompt Toolbox. |
| stock-market*.html, markets/ | Stock Market; preserve display-only provider contract. |
| templates/imperium-terrain-prompt-kit.md | Game-development template; determine actual owner and references. |
| games/, tests/, docs/, .github/ | Preserve standalone projects, test coverage, contributor guides and workflow semantics. |

## Proposed target tree (not yet implemented)

```text
Nexus/
  index.html                  # permanent public homepage entry
  home/
    dashboard/
    dev-options/
    roadmap/
  games/
    arcade/
    prompt-toolbox/
    creation-studio/
      shared/
      terrain/
      texture/
      dungeon/
      planet/
      assets/
      unit-simulation/
      fantasy-map/
      city/
    library/                  # outside required ORG scope; separately approved follow-up
    [existing game folders and exports retained until approved]
  recipes/
    index.html
    catalogue/
    grocery-list/
    cooking/
    assets/
    offline/                  # source ownership only; stable installed PWA entry points may remain at root
  news/
    index.html
    world/
    local/
    space/
      science-lab/
    shared/
    collectors/
  entertainment/
    index.html
    movies/
    tv/
    charts/
    calendar/
    watchlist/
    collectors/
  life-planner/
    index.html
    calendar/
    notes/                    # future, only when needed
  gps/
    index.html
  utility-toolbox/
    index.html
    tools/
    shared/
  stock-market/
    index.html
    data/
    charts/
    education/
    portfolio/
    providers/
  core/
    navigation/
    ui/
    themes/
    settings/
    performance/
    roadmap/
    config/
  assets/                     # truly shared media
  scripts/                    # contributor tools, generators, audits
  tests/
  docs/
  .github/
  AGENTS.md
  README.md
  .gitattributes
  [generated legacy route aliases and required compatibility entries]
```

This hierarchy is provisional until ORG-01/02 produce a complete ownership map. Keep directory depth sensible; do not create empty folders or arbitrarily split modules. Each major category owns its HTML, feature logic, data and private assets. Shared code has explicit consumers and no reverse dependency on feature-specific internals. Maintain static GitHub Pages and vanilla HTML/CSS/JS; no compulsory backend or bundler.

## Key technical risks identified

- The navigation registry currently assumes root-relative paths in the sense of site-root file names. The generator scans only root HTML for unregistered portal pages. The renderer inserts root-relative-to-document asset references. Nested pages need route-aware relative rendering, recursive discovery and generated output parity before relocation.
- The application renderer special-cases index.html and nexus-roadmap.html, inserts nexus-history.js and core/applications.js, and builds Quick Launch and roadmap links. The existing history and application IDs must survive nested routes and aliases; do not introduce a competing registry.
- core/check.cjs explicitly lists feature directories and root JavaScript files. The existing migration scanner audits many URL/storage/offline patterns but is not a comprehensive file dependency scanner. Extend it in ORG-01 and update tests/generators/workflows together with moves.
- GitHub Pages does not automatically redirect removed paths. Keep old routes via a reviewed compatibility mechanism with query/hash retention, no-JS links where practical, and old shells when redirect semantics would break offline/game access. Root cleanliness must not override compatibility.
- Preserve old PWA start URLs, manifest identity, scopes, cache namespaces, saved games, browser storage keys and schema versions, even though source locations change. Never clear data to make a migration pass. Keep service workers in compatible locations if moving them risks existing installs.
- Scheduled collectors publish to separate data branches; keep branch names, schema, provider credentials and workflows stable. Do not fetch or print secret values.
- The root page and games are actively developed concurrently. Re-read main and local AGENTS files for each phase, use non-force commits, preserve unrelated work and record rollback points.

## Two-pass roadmap review — 2026-12-13

Reviewed against main `46e632985c3f38f41321dfde1a6147c3d77818e9`. Pass 1 checked order, ownership, scope, rollback and approval gates. Pass 2 inspected current navigation/application generators, history/dashboard consumers, core/urls.js, UI/responsive registry bindings, core/check.cjs, portal-tools workflow, utility module loader, kitchen worker/manifest and registration, Arcade catalogue/compiler, terrain worker creation and migration/browser/live test entry points. This is a targeted architecture review, not the full ORG-01 reference audit.

| Confirmed snag | Roadmap correction |
|---|---|
| nexus-history.js uses location.pathname.split('/').pop(); multiple nested index.html paths collide. Dashboard history links use the stored path directly. | ORG-03B: registry resolution and legacy-history normalization. |
| core/urls.js requires /core/urls.js and derives site root one directory up. | ORG-03A and 14A: preserve bootstrap path or validated compatible replacement; postpone core relocation. |
| Navigation discovery and application tests assume root HTML; test-app-registry validates basename-only hrefs. | ORG-03C/04B: recursive ownership-aware discovery, nested fixture, generated output parity, test update. |
| UI/responsive registries bind literal files; core/check.cjs lists root feature dirs; URL guard excludes all games/. | ORG-03C/04B/12: adapt bindings, validation and standalone-package exclusions before moves. |
| Portal tools workflow runs on main and has specific path filters/direct CLI invocations. | ORG-04B: pre-merge branch verification and workflow path updates before relocation. |
| utility/module-loader.js restricts utility/tools/... and assigns document-relative script.src. | ORG-06: validate nested same-site registered modules, test actual fixture loading/retry. |
| recipes registration and manifest scope are ./recipes.html; worker cache namespace is URL-qualified. | ORG-11: stable old install shell by default, previous-version upgrade test, optional separately approved scope migration. |
| Terrain worker URL is document-relative; fallback can conceal broken workers. | ORG-13: per-tool batches, worker/worker-relative dependency checks, deterministic and performance parity. |
| Moving core early would affect every category before the first pilot. | ORG-05 now home-only; core physical moves deferred to ORG-14. |
| Existing CI includes failures; broad final checks alone are too late. | ORG-04 and all phases require per-batch baseline, targeted validation, deployment and rollback gates; ORG-15 is final consolidation. |
| Old bookmarks, installed PWAs and cached shells may require stable paths indefinitely. | ORG-02/04/11/16: separate source ownership from public route migration; retain explicit exceptions. |

No runtime source was changed and no ORG phase has been implemented. The proposed folder names remain provisional; ORG-01/02 will verify complete mappings and the actual deployment configuration. The existing 16 stable phase IDs are retained. CI at the reviewed revision was not green; ORG-01/04 must capture the exact failures and their causes before implementation. No full browser or device migration test has been performed.

## ORG-03 structural review

Reviewed against main `239652c7a2f59122d262df660a91cd14533c6c13` on 2026-12-13. ORG-02's target manifest remains a planning artifact; no production path or runtime implementation is changed by this review. The following findings refine ORG-03A–D before implementation.

| Confirmed source-level issue | Implementation decision |
|---|---|
| navigation-registry.cjs uses literal root hrefs in active paths, with route-specific aria-current and parent group behavior. | Derive physical routing from stable app identity while retaining exported compatibility and exact current hierarchy. |
| navigation-renderer.cjs and application-renderer.cjs use literal root hrefs and regex-based exact root script tags. | One relative-link contract; managed slots by identity, nested-safe matching, deterministic idempotence. Do not rewrite feature content. |
| application-renderer.cjs identifies Home and Nexus roadmap by literal filenames. | Use registry identity and explicit slots, preserve curated Quick Launch and roadmap ordering. |
| core/urls.js captures its own currentScript and requires /core/urls.js; not every portal page loads it. | Keep existing public resolver contract; generated registry resolves its own script anchor using same policy, no global site-config boot dependency. |
| nexus-history.js uses basename; dashboard directly uses saved href; performance.js also uses basename and root-only sample validation. | Preserve storage formats and stable history identity, use validated nested route lookup and early-bootstrap-safe diagnostics identity. Test cached old/new combinations. |
| Shared performance script runs before registry consumers, including on non-recent pages. | Do not make early performance capture depend on a later optional browser registry. Use generated identity metadata when necessary; no extra global script fetch. |
| sync-navigation.cjs scans root only; other validation excludes all games/; templates assume root. | Ownership-aware discovery and nested fixture, explicit standalone exclusions, existing generators retained. |
| Kitchen precache stores exact versioned shared scripts and first 18 required entries. | Atomic version/cache updates only if shared code changes; test actual previous install and offline upgrade while keeping existing scope. |
| General CI already has unrelated failures and core/check.cjs stops early. | Independent focused ORG-03 gate with actual browser coverage before marking complete. |

The refined phase has four subphases: A route/renderer contract; B runtime identity/history/diagnostics; C discovery/bindings/cache integration; D isolated verification. These are implementation requirements, not completed work. Prefer a small contributor-side helper and extension of the existing generated registry, not a second router, new framework or mandatory deployment build. Production URLs and file locations remain unchanged through ORG-03 and ORG-04. ORG-04 owns real compatibility entries, actual move preflight and approval. Outstanding ORG-01 semantic reference review is still required before related moves.

## Execution sequence

### ORG-01 — Full repository inventory & dependency audit
Establish an authoritative map before any moves.

- Reuse core/audit-repository.cjs and the MIG-01 inventory; extend the read-only scanner for relative HTML/CSS/JS references, fetch/worker/import paths, generated assets, manifests, workflows, test fixtures, docs, game catalogue and dynamic paths. Inventory tracked files, binary assets, owners and cross-category dependencies; distinguish generated, legacy, external and standalone content.
- Produce a machine-readable source-to-target manifest and human-readable exceptions/risk register. Include root inventory, route/fragment aliases, storage keys, PWA scopes, data branches and workflow paths. Scan full checkout and review dynamic references manually; record exclusions and baseline failures. No file moves.
- ORG-01A — Inventory current Git HEAD, not just the original planning snapshot. Reconcile concurrent feature additions, map all tracked paths (including binary and case-sensitive names), record exact source hashes and separate first-party portal content from standalone game packages, generated files and compatibility artifacts.
- ORG-01B — Extend the existing audit to resolve references in their actual contexts: document-relative href/src/fetch/Worker paths, stylesheet-relative url(), script-relative currentScript/importScripts, Node/Python imports, data-driven paths in JSON, manifests, workflow commands and path filters. Inventory public historical changelog links, README anchors, game catalogue cover/play/edit paths, templates, downloads, external consumers and indirect dependencies; report unresolved candidates rather than guessing. Record current CI results and failures without changing tests.

### ORG-02 — Target hierarchy & ownership rules
Agree the canonical directory layout and migration contracts.

- Define home, games, recipes, news, entertainment, life-planner, gps, utility-toolbox and stock-market as category ownership boundaries, with subcategories nested under their actual parent. Map each existing file to exactly one canonical owner; use shared core only for cross-category systems.
- Define kebab-case names, index.html entry points, per-feature modules, shared assets, scripts/tests/docs boundaries and generated compatibility files. No speculative empty folders or unnecessary file splitting. Approve the mapping, exception policy and phased rollback plan before relocating code.
- Define an explicit migration manifest with stable file/route identity, source path, target path, owner, reference kind, compatibility policy, migration batch and status. Require unique case-folded targets, collision/cycle detection, safe path validation, no path traversal and no orphaned owners. Keep generated source and output relationships separate. Use existing files as the basis; future folders are illustrative, not mandatory.
- Separate public URL from repository ownership: prefer canonical nested entry points, but retain proven stable legacy paths indefinitely when required. Do not assume every old URL should redirect. Decide file by file whether to move source, keep a stable entry shell, generate a compatibility alias or leave an exempt standalone package. Add a source-to-target table and owner approval checkpoint before moves.

### ORG-03 — Path-safe navigation & registries
Make existing shared foundations work at any directory depth, without changing current production routes.

**ORG-03A — Route identity and relative link contract**

- Extend the live CORE-09 application registry, not the frozen ORG-02 target manifest. Keep every existing app ID, parent, menu order, public href, roadmap relationship and fragment record. Define one physical page identity, a site-relative canonical file path and optional explicit aliases. Derive navigation group links and active paths by app ID from the existing registry, preserving the exported href-based groups/routes compatibility contract for current callers. No actual canonical path changes or redirects in ORG-03; nested and alias records exist only in test fixtures.
- Define a single contributor-side relative-link helper for trusted, decoded, repository-relative file paths. Calculate links from the physical source document directory; prefer explicit index.html links for static HTTP/file compatibility, recognize registered directory/index spellings only for route lookup. Preserve queries/fragments separately, escape HTML attributes exactly once, reject traversal, encoded separators, external schemes, ambiguous case and aliases that collide or chain. Never use filesystem Windows separators or a site-root slash in public links. Keep NexusURLs runtime/canonical/raw/data URL behavior and exact core/urls.js bootstrap path unchanged; do not add a global base element or a second independent route registry.
- Extend existing navigation/application renderers to use the helper for brand image/home, main and nested menu anchors, Quick Launch, roadmap directory and managed script/style tags. Identify home/roadmap slots by stable app identity rather than hardcoded filenames. Preserve recipe fragment hrefs, control IDs, aria-current semantics, parent bubble metadata, order and no-JS links. Recognize root and nested managed asset tags by resolved identity or explicit slot markers; replace exactly once and prove repeated generation is byte-idempotent. Keep settings/appearance before CSS, performance before dependent scripts, registry before history/dashboard, path stylesheet last. Do not rewrite arbitrary feature HTML or worker URLs during this phase.

**ORG-03B — Runtime identity, history and diagnostics**

- Extend generated core/applications.js with ID and registered-path lookup while preserving existing entries/get/recentLabel callers. Resolve runtime location against the actual loaded registry script's stable site-base anchor (capture document.currentScript at evaluation), not a guessed repository name, basename or arbitrary suffix match. Match only same-site registered paths and explicit aliases, including /folder/ and /folder/index.html equivalence. Reject malformed/foreign paths, preserve case, ignore URL query/fragment for page identity, fail closed for unknown paths. Reuse the existing URL policy where applicable without adding a global config dependency or requiring a network lookup.
- Update nexus-history.js and nexus-dashboard.js together. Keep nexus-recent-pages-v1 and the existing {path,time} record format; use one stable registered history path per app (retain current legacy history keys until migration explicitly maps them). Resolve old paths and aliases to stable IDs for deduplication and canonical links; keep most recent valid timestamps and limits of 12 stored/5 displayed, reject invalid/unregistered entries, never persist queries, hashes or arbitrary URLs. Preserve bfcache/pageshow behavior, exclude current non-recent entries and recipe subviews as before; do not clear unrelated storage. Handle an old cached registry with a new consumer, or vice versa, safely without dropping valid history.
- Update performance.js pageName/read/capture/store and Dev Options diagnostics: basename-only logic and root-only regex currently merge nested index.html samples. Use validated page identity from the existing route foundation, with early bootstrap-safe identity metadata generated from the same registry if needed (performance currently loads before applications.js, and non-recent pages may not load it). Preserve nexus-performance-session-v1 schema, 24-page cap, local-only data, no private queries and visibility scheduler behavior. No extra per-frame work, new polling, global network requests or broad script-loading changes.

**ORG-03C — Discovery, generator bindings and safe integration**

- Update sync-navigation discovery to walk registered portal ownership directories, validate every registered physical file and detect unregistered portal shells recursively. Explicitly distinguish games/arcade and games/creation-studio (and Prompt Toolbox) from retained standalone packages; skip docs templates, test fixtures, generated compatibility shells and non-portal exports by documented rule, not by excluding all games/. Reject duplicate or missing slots/files, malformed route records, ambiguous aliases and unresolved generated link targets. Keep test fixture data injectable without modifying production registry or creating published fake pages.
- Adapt sync-config static anchors, UI/responsive binding validation and contributor templates for nested physical paths. Preserve existing binding IDs, source paths until their migration batches, root command entry points and generated output contracts; no physical relocation, source-path remapping from the pinned manifest, global regex rewrite or unnecessary split of shared modules. Update existing validators rather than introducing competing generators. Leave feature-specific CSS url(), script imports, workers, provider URLs, collector paths and PWA scope relocation to their owner batches; record each as a dependency gate.
- Version changed shared browser assets and update actual Kitchen precache required entries, cache generation and all consumers atomically if runtime bytes change. Preserve recipes.html, kitchen-sw.js, kitchen.webmanifest and current scope, cache namespace and 18-required-asset contract unless an independently tested compatible change requires a different count. Check old installed cache upgrade and old/new asset mixtures; no broad cache deletion or game worker changes. Do not claim root-byte parity where intentional version/managed metadata changes are needed; restrict differences to reviewed generated slots and version wiring.

**ORG-03D — Isolated fixtures and acceptance gates**

- Before implementation, capture exact main revision, existing CI failures, current generated outputs and route/ID/active-state baselines. Test a temporary isolated nested portal with at least two unrelated index.html pages, an actual three-level Studio hierarchy, roadmap child, legacy alias, same-document fragment and home link. Test both /folder/ and /folder/index.html, root, /Nexus/, historical /Game-Launcher-HTML/, arbitrary deeper HTTP prefix and file:// where already supported. Assert exact resolved destinations, asset response bodies and MIME, no cross-prefix navigation, no duplicate managed tags, no unexpected 404s, and generation idempotence. Test query/hash preservation, unsafe path rejection, case, alias collision/cycle rejection, and root legacy output parity.
- Run focused registry/navigation, URL, history, performance, roadmap, UI/responsive and offline tests independently of core/check.cjs fail-fast behavior. Exercise real Chromium desktop/mobile, static no-JS links, parent indicators, keyboard navigation, back/forward cache, populated legacy history/diagnostic fixtures, mixed old/new scripts and previously installed Kitchen offline reload. Use disposable profiles, no real user data; no fixture deployed to GitHub Pages. Compare old/new generated nav and screenshot layout without changing styles or behavior.
- Add a focused ORG-03 CI gate to the existing migration-check/browser workflow or reuse its existing independent jobs; do not let unrelated Theme Park/design-token failures mask this work. Mark ORG-03 implemented only after focused real Node and browser verification, generator drift checks and no new regressions. If verification is unavailable or a baseline issue blocks relevant evidence, mark partial and record the exact blocker. ORG-04 still owns actual relocation tooling/alias generation, owner approval and pre-move/rollback gates. No file moves or real public URL changes in ORG-03.


#### ORG-03 implementation record

The initial baseline was `e60f7fc53abe8abd99969f6ce3e4e345e6df71d7`. The working branch fast-forwarded to `c3723fa886752e96b2af1908e3afb16547b6a54f` to incorporate concurrent Theme Park updates. The ORG-03 requirements, source routes and repository contributor guide were identical across those revisions.

| Subphase | Implementation |
| --- | --- |
| A | The live application registry yields canonical files and stable page identities. Navigation active paths derive their hrefs from app IDs. Shared rendering resolves links from the containing document, including local fragment links, Home Quick Launch and the roadmap directory. The 36 existing route objects and generated navigation slots match the baseline. |
| B | The generated browser registry anchors URL lookup to its own script. History deduplicates on app ID and writes the existing records using stable paths. Diagnostic identity is generated on the existing performance bootstrap so Dev Options can show distinct nested pages without waiting for the application registry. |
| C | Navigation discovers owned portal directories recursively and checks files and generated destinations. Config anchors follow Home and the Core roadmap identities. Existing UI and responsive bindings validate repo-relative paths. Kitchen v16 precaches the versioned shared scripts and supports v15 shared asset requests during an upgrade. |
| D | Isolated Node and Chromium fixture suites are wired into the existing migration jobs. These use temporary shells and a pinned Kitchen v15 baseline. |

Production routes, application files, storage keys, the Kitchen manifest and worker scope stay at their existing locations. Follow-up dependency gates include feature CSS `url()`, feature script imports and lazy loaders, workers and worker-relative assets, external providers, collectors, and installed PWA behavior for any later scope change. ORG-04 owns migration tooling and real alias generation.


Local focused checks cover generator drift, path and route lookup, navigation, UI and responsive bindings, URL consumers, diagnostic samples, history, roadmaps, and offline scope. Chromium exercised all four HTTP prefixes, explicit and directory index URLs, file links, no-JS navigation, desktop and mobile layouts, keyboard focus, old data, mixed scripts, and an installed Kitchen v15 worker upgraded to v16 with an offline reload and matching header screenshot. The existing dual-prefix migration browser suite passed its registered routes, six URL consumers, representative games, and offline reloads with both Kitchen and Theme Park workers. The roadmap remains partial because local Chromium Headless Shell reports `BackForwardCacheDisabledForDelegate` and full Chromium is blocked during startup by the local socket sandbox. Back navigation passed and a Node fixture exercised the persisted `pageshow` handler. The CI job uses full Chromium and requires an actual cache restore.

Baseline [Portal tools checks](https://github.com/ben0kay/Nexus/actions/runs/49150071173) already failed the design-token check on `creation/unit-sim.css` (`--nexus-font-size-11`), 41 independent Theme Park cases, and the browser-smoke normal HUD layout assertion. The local before-and-after Theme Park suites reproduced the same 41 failing test files out of 149. `test-modular-apps.cjs` also fails on the baseline Arcade catalogue script-order assertion when run independently. The independent What's New test also fails on existing nested game links because its href check accepts only a root HTML filename. The previously stale v13 cache expectation in `test-performance.cjs` now checks v16 and the required versioned asset.

**Changed files** (69)

```text
.github/workflows/portal-tools.yml
README.md
arcade.html
core/application-registry.cjs
core/application-renderer.cjs
core/applications.js
core/navigation-registry.cjs
core/navigation-renderer.cjs
core/performance.js
core/portal-paths.cjs
core/responsive-renderer.cjs
core/sync-config.cjs
core/sync-navigation.cjs
core/ui-renderer.cjs
creation-assets-roadmap.html
creation-assets.html
creation-city-roadmap.html
creation-city.html
creation-dungeon-roadmap.html
creation-dungeon.html
creation-fantasy-roadmap.html
creation-fantasy.html
creation-planet-roadmap.html
creation-planet.html
creation-studio.html
creation-terrain-roadmap.html
creation-texture-roadmap.html
creation-texture.html
creation-units-roadmap.html
creation-units.html
dev-options.html
docs/nexus-repository-organization.md
docs/standards/navigation.md
docs/standards/runtime.md
docs/templates/portal-page.html
docs/templates/studio-page.html
entertainment-roadmap.html
entertainment.html
gps.html
index.html
kitchen-sw.js
news-local.html
news-roadmap.html
news-space.html
news.html
nexus-dashboard.js
nexus-history.js
nexus-roadmap.html
nexus-whats-new.js
planner.html
prompt-toolbox.html
recipes.html
science-lab.html
stock-market-roadmap.html
stock-market.html
tests/browser-nexus-org-03.cjs
tests/helpers/org-03-fixture.cjs
tests/test-app-registry.cjs
tests/test-design-tokens.cjs
tests/test-modular-apps.cjs
tests/test-navigation.cjs
tests/test-nexus-org-03.cjs
tests/test-nexus-url-consumers.cjs
tests/test-performance.cjs
tests/test-themes.cjs
tests/test-utility-toolbox.cjs
utility-toolbox-roadmap.html
utility-toolbox.html
watchlist.html
```


#### ORG-03 independent implementation review — 2026-12-13

Reviewed implementation commit `16f8d4a3730744d9bfb5bd17d87341a3faaa8414` against main `31237ee400023f0073f8a1536b00f768876ccdb2`. No production application path was relocated. The existing ID-based registry, relative renderer, generated history identity and early diagnostic metadata are appropriate shared foundations. [Implementation CI](https://github.com/ben0kay/Nexus/actions/runs/49151693631) passed the independent migration-check and organization-audit jobs. Its existing dual-prefix browser suite passed all registered routes, six URL consumers, representative game paths and both offline workers. The new ORG-03 browser step failed at `page.goBack` waiting for a fresh load event after navigating to the expected nested page; [main CI](https://github.com/ben0kay/Nexus/actions/runs/49152605364) reproduced that timeout. The test now waits for navigation commit plus a newly observed pageshow result. The strict persisted-restoration assertion remains required at both desktop and phone widths; this is a test synchronization correction, not a waiver of browser verification.

Review corrections:
- Resolve the shared portal-header stylesheet and favicon through the managed asset pipeline. The nested fixture uses actual source tags rather than manually pre-resolving the stylesheet. Existing root markup is preserved.
- Reject Windows-reserved and nonportable paths, non-normalized Unicode and control characters in link targets; detect duplicate managed assets even with alternate quote styles and fail on unsupported markup rather than leaving stale tags.
- Add focused fixtures and browser assertions for these cases. Four existing pages, nested rendering, idempotence and path checks passed in an isolated JS harness with path/URL shims; real Node and Chromium CI for the correction remain unverified.
- Before ORG-04 generates real aliases, extend mixed-version coverage to relocated routes: old history clients use recentLabel on stored paths, so future canonical/alias changes must retain lookup compatibility with old history keys. Existing v2/v3 root-shell mixed tests remain relevant; this review does not change shipped registry bytes or cache versions before a real relocation.
- ORG-04 still owns actual alias creation and occupied-path preflight, and must update ownership-aware URL/check discovery; the existing broad hardcode guard excludes games/ and must narrow that exclusion before Arcade/Studio move. Feature assets, workers, data links and PWA scope changes remain owner-batch gates.

ORG-03 remains partial until corrected independent browser verification passes. No gameplay edits, application moves or storage changes were made in this review.

#### ORG-03D closeout — 2026-12-14

2026-12-14 ORG-03D closeout: [baseline CI](https://github.com/ben0kay/Nexus/actions/runs/49368249396) passed focused Node generator/registry checks, strict desktop/mobile Chromium back-forward restoration and dual-prefix offline checks, but failed the Kitchen v15-to-v18 header screenshot after the approved Deals menu addition and the URL guard on a historical Arcade commit citation. The closeout isolates the approved menu addition for strict historical screenshot parity, compares fresh/upgraded/offline current headers, and permits only matching full-SHA Markdown citations in catalogue phase items; generated catalogue parity remains required. No production code, data, routes or storage changed. Corrected CI and remaining assertions must pass before ORG-03 is marked implemented.

### ORG-04 — Compatibility, baseline & migration tooling
Establish safe relocation machinery before moving features.

- Create a reviewed path map and deterministic compatibility-entry generator; keep legacy public URLs, bookmark fragments and query parameters usable. Prefer canonical nested pages with minimal generated old-route entry points, retaining original shells where offline or game semantics require them; do not rely on GitHub Pages redirects or a global base tag.
- Record known baseline CI failures, test legacy/new URL equivalence and storage continuity, create a recovery reference, test migration in a branch and compare build artifacts. Keep current Pages source unless a separately justified deployment change is approved; no new mandatory runtime framework.
- ORG-04A — Introduce a dry-run migration manifest validator and reproducible relocation procedure; preflight old/new existence, hashes, collisions, case-only rename handling on Windows, references and generated outputs. Use explicit compatibility allowlists and fail on unresolved internal references. Keep full game exports out of blanket rewriting.
- ORG-04B — Prepare CI before any directory move: remove stale root-only discovery assumptions in core/check.cjs and sync-navigation, and use explicit registered portal ownership instead of excluding the whole games/ tree (future Arcade/Studio will live there). Adapt workflows, path triggers, direct CLI invocations and test fixtures to run against old and new paths during transition. Ensure tests run on migration branches/PRs or manually pinned revisions, not only main; independently run focused checks even when baseline tests fail.
- ORG-04C — Establish baseline and rollback gates per batch: fresh main SHA, clean reviewed move manifest, rollback reference, legacy/new route and resource tests, prior-version cached/open-tab fixtures, actual CI and Pages verification. Test old bookmarks with query/hash preservation and back/forward behavior; aliases must not loop, duplicate history or execute two app instances. No-JS fallback link where a client redirect cannot preserve dynamic state. Do not redirect PWA entries until ORG-11 validates installed offline behavior.
- Stop a batch on any newly introduced regression or missing asset/route. Compare known failures by identity and cause, not just count. If a baseline failure prevents proving a touched dependency, fix it in a separately reviewed change or keep the batch blocked; never weaken tests to obtain green CI.

### ORG-05 — Home & shared foundation organization
Separate dashboard ownership from shared runtime.

- Move dashboard scripts/styles and homepage What's New into home-owned modules; keep root index.html as the permanent public entry. Move Dev Options and the Nexus roadmap into home-owned subfolders only with compatible entry points. Classify nexus-data.js by consumers before splitting calendar/watchlist records; preserve their public format and use shared adapters if needed.
- Inventory and assign shared core navigation/UI/themes/settings/performance/roadmap/config modules and root portal-header.css, nexus-history.js and branding to proposed owners. Defer their physical relocation and contributor generators to ORG-14; keep existing bootstrap paths and script ordering stable while category moves proceed.
- Keep this phase deliberately small: relocate home-owned dashboard modules with index.html remaining the stable shell; verify homepage links, public What's New hrefs and Dev Options. Move the roadmap and Dev Options pages only after the nested fixture/alias contract passes. Keep shared runtime asset URLs, core/urls.js, generated registries and generator entry points physically stable in this phase; defer shared-core relocation to ORG-14 after the category migrations. This avoids combining global changes with the first real category pilot.

### ORG-06 — Utility Toolbox relocation
Pilot a smaller category with a self-contained module tree.

- Relocate utility-toolbox.html, its roadmap and utility/ into utility-toolbox/ with existing tools, catalogue, loader and preferences. Preserve utility IDs, lazy module paths, local preferences and current behaviour. Do not move Prompt Toolbox here.
- Verify nested and legacy URLs, tool selection, favourites/recent state, themes, footer, mobile layout, static navigation and roadmap links. Use this as a low-risk migration checkpoint before larger categories.
- Prove the utility lazy loader independently: utility/module-loader.js currently accepts only utility/tools/... and inserts script.src relative to the document. Adapt the existing validated loader to resolve only registered same-site tool paths from the new category, preserve URL/version handling and reject traversal, absolute external URLs and unexpected modules. Test one registered fixture module, duplicate requests, load failures and retry even when current tools remain planned. Verify old preferences and roadmap links. Do not advance to ORG-07 until this pilot is verified.

### ORG-07 — Stock Market relocation
Group market pages and provider/data modules.

- Move stock-market pages and markets/ into stock-market/ with data/provider/UI ownership, keeping the educational example, provider branding and safe display-only sandbox. Preserve current instrument IDs, quote contract and roadmap phases; do not enable a new market feed.
- Verify chart selection, blocked/offline fallback, script order, responsive layout, old links and MARKET-02 partial status. Check no private keys or quote redistribution introduced.
- Test provider frame source, attribution, sandbox, blocked third-party requests and no-JS fallback at both old and canonical routes; keep external TradingView URLs unchanged. Verify quote-model module loading and instrument registry identity; retain explicit fictional/live distinction and existing data licensing limitations.

### ORG-08 — Life Planner & GPS relocation
Consolidate everyday personal tools.

- Move planner.html and planner/ into life-planner/; place calendar and future notes by ownership without changing existing data. Move gps.html into gps/ alongside its own styles, route matcher and application.
- Preserve calendar backups, appointments, saved routes, tracking, GPS permissions and device settings. Verify existing keys, deep links, map assets, export/import and both desktop/mobile operation.
- Treat Planner and GPS as separate independently revertible batches (08A/08B). Check GPS permissions under secure same-origin hosting, external map URLs, workers and track exports. Test populated synthetic storage before migration and after rollback; preserve keys and schema, no private records in fixtures.

### ORG-09 — Entertainment & Watchlist consolidation
Nest the existing watchlist and entertainment modules.

- Move entertainment.html, roadmap and watchlist.html/watchlist/ under entertainment/. Group shared discovery, movie, TV, chart/calendar and collector modules by responsibility where useful; preserve catalogue IDs, data formats and existing public watchlist records.
- Update collector workflow entry points, provider modules and tests without changing data branch names, secret names, licensing or collection cadence. Verify all current filters, charts, release calendar, watchlist and snapshot fallback.
- Separate front-end and collector moves (09A/09B). Before moving collector paths, update workflow triggers, invocation paths and script-relative configuration lookup; dry-run with sanitized fixtures and verify the actual snapshot contract and consumer compatibility. Avoid duplicate schedules, changes to secret names or live provider requests merely to validate a move. Preserve existing stale snapshot behavior.

### ORG-10 — News & Space Science hierarchy
Group news, local, space and Science Lab together.

- Move news pages and roadmap under news/, local/ and space/; nest science/ under news/space/science-lab/. Assign common maps, source registries and data to news-owned shared modules; group Python collectors and tests without changing parsing logic.
- Check raw snapshot URLs, relative JSON/GeoJSON assets, map layers, weather and space sources, science simulations, scheduled workflows and cached snapshot fallback. Preserve news-data branch, regional selection and source attribution.
- Split News overview/shared maps, local, space/science and collectors into separate 10A–10D batches. Audit document-relative map JSON fetches, CSS URLs, Python __file__ paths, worker assets, generated snapshot schemas and all workflow path filters. Verify both the homepage and News consumers of the same data branches; keep external API endpoints unchanged.

### ORG-11 — Recipes, kitchen assets & offline migration
Unify kitchen content without losing offline access.

- Consolidate kitchen/ and recipe-specific assets under recipes/ behind the stable existing public shell first; keep manifest and service worker paths until an independently approved offline migration is proven safe. Keep catalog/grocery/cooking logic independent only where real ownership warrants it; preserve existing recipe IDs and timers.
- Explicitly test existing installed PWA identity/start URL/scope and old worker/cache coexistence. Preserve grocery lists, recipes, timers, saved data and existing offline launch; retain root worker/manifest or compatibility shell if required. No blanket service-worker unregister, cache deletion or storage reset.
- Default safe architecture: retain recipes.html, kitchen-sw.js and kitchen.webmanifest as stable public compatibility entry points unless evidence supports a scope migration. The current worker is scoped to ./recipes.html and uses a URL-derived cache namespace; a redirect alone cannot preserve its offline launch. Move feature source and recipe assets behind the existing shell first (11A). Only consider a canonical nested install/worker as a separate optional 11B with explicit owner approval.
- Test actual upgrade from a previously installed worker/cache, not just two fresh installations. Seed an old-version disposable profile, exercise offline launch and cooking timers, upgrade with old tabs open, verify complete required precache before activation, offline reload, manifest id/start_url/scope, old/new cache coexistence and rollback. Keep legacy cached asset URLs or a version-compatible shell where necessary. Never automatically uninstall, unregister or delete unrelated caches.

### ORG-12 — Games & Arcade ownership
Place launcher and Prompt Toolbox inside Games.

- Move arcade.html and arcade/ into games/arcade/; nest prompt-toolbox.html and toolbox/ under games/prompt-toolbox/. Assign covers and game-development templates to their real owners. Keep game catalogue source, generated outputs and stable order; update generators and edit/play links together.
- Inventory standalone game exports and their local AGENTS files. Keep existing game entry points, saves, IDs and packaged assets unchanged at this stage; do not bulk move or rewrite playable games. A games/library/ move is outside the required ORG scope; consider it only as a separately approved per-game follow-up.
- Keep actual game folders and playable exports at their existing paths by default, including any local PWA scope and external launchers. Treat games/library/ as a separate optional future proposal requiring per-game approval, not a success criterion. Move only Arcade/Prompt Toolbox ownership in this phase; audit cover art, screenshots, play/edit links, historical release links and local game AGENTS. Narrow existing games/ exclusions so new portal subdirectories are scanned and tested but packaged games remain isolated.
- Distinguish portal tooling from standalone game tooling: preserve existing game workflow filters, local instructions, generated catalogue IDs/order and direct URLs. Test representative GPT, Perchance/external and offline entries and legacy edit links; no gameplay source changes.

### ORG-13 — Creation Studio subcategory structure
Split the flat generator folder into coherent tools.

- Move Creation Studio and all its root pages/roadmaps under games/creation-studio/. Organize terrain, texture, dungeon, planet, assets, unit simulation, fantasy map and city into individual folders; preserve shared Studio lighting, geometry, terrain format/loader and UI foundations in a shared/ folder.
- Migrate one tool at a time with worker/import/export paths, asset families, project drafts and inter-tool handoffs tested. Preserve deterministic seeds, output formats, WebGL performance, mobile workspaces and stable roadmap links. No algorithm or visual redesign.
- Execute separately for each existing tool (13A–13H), with common Studio modules remaining stable until all consumers are mapped. Workers such as creation/terrain-worker.js are created relative to the document, while importScripts resolves relative to the worker; resolve both, plus transferables, export/import handoffs and cached versions. Preserve generated UI/responsive binding IDs and existing data formats. Verify actual workers are used, not silent slower main-thread fallback; compare fixed-seed output and baseline performance.

### ORG-14 — Assets, tooling & contributor documentation
Finish ownership cleanup and prevent reaccumulation.

- Classify assets/covers, images/, templates/ and root files by actual consumers; move category-specific content locally and reserve assets/ for genuinely shared media. Remove duplicates only after reference and byte-level verification; retain attribution and historical migration fixtures.
- Organize contributor-only generators, validators and audits under scripts/, with docs/tests/workflows aligned to canonical paths; preserve existing CLI commands via thin wrappers where useful. Update AGENTS.md, page templates, README inventory and local guides. Add ownership/path guardrails and explicit exceptions for generated aliases.
- ORG-14A — Relocate shared core/runtime assets only after category migration and dependency mapping, one cohesive subsystem at a time. Keep stable bootstrap wrappers or canonical paths for core/urls.js, early settings/theme scripts, history, roadmap and navigation assets when necessary. Update all HTML, registry bindings, offline precaches, versioned script URLs, tests and old cached shell references in the same compatible batch; avoid a big-bang core move.
- ORG-14B — Move contributor-only scripts and inventory files, maintaining CLI wrappers for documented commands (including core/check.cjs and audit-repository.cjs) and workflow artifact paths. Update AGENTS.md and standards in each earlier migration batch as well, not only here; final pass reconciles documentation and templates, with path guards and explicit permanent compatibility exceptions.

### ORG-15 — Full regression & phased deployment verification
Validate all categories and backwards compatibility.

- Run node core/check.cjs or its documented compatible entry point, every generator drift check, Python collector tests, link/asset/path-case checks, browser desktop/mobile and dual-prefix suites. Compare with baseline; distinguish pre-existing failures and newly introduced failures. Do not accept new regressions.
- Test every registered canonical route and legacy alias, deep-link fragments, game launches, worker requests, saved data, installed recipe/game offline flows, collectors and Pages publishing. Deploy by verified category batches with rollback references; inspect published endpoints and real device limitations.
- Run the full suite here as final consolidation, not as the first deployment gate. Every earlier batch must already pass applicable focused/static/browser checks and post-deploy verification. Use the existing browser-migration and live-nexus suites but extend HTTP servers to handle directory index URLs, asset links resolved against actual requesting pages, correct MIME types, old aliases, arbitrary project prefix and non-200/error pages. Verify resource bodies, not only HTTP status.
- Compare pre/post screenshots and key user flows on desktop/mobile with disposable populated storage. Check no added network requests, duplicate initialization, service-worker scope changes, cache misses or hidden worker fallbacks; quantify comparable load/worker performance where relevant. Verify latest Pages commit and scheduled data outputs separately. Document external provider and real-owner-device limitations.

### ORG-16 — Root cleanup, governance & completion
Close the plan only when safe and maintainable.

- Review final tracked-file inventory against the ownership map; keep root index.html, repository metadata and required GitHub files plus documented compatibility artifacts. Remove abandoned source files only after proof no references remain; never delete active aliases merely to reduce file count.
- Finalize architecture diagram, canonical paths, contributor standards, exception register and before/after root counts. Keep migration history and rollback instructions; mark implementation complete only after required checks. No behaviour, visuals, saves or hosting changes beyond approved path migration.
- Track two success metrics separately: canonical source ownership and public compatibility entries. A root alias, stable worker, manifest or bootstrap may legitimately remain indefinitely; do not set an arbitrary zero-root-file target. Require all moved source paths to have one authoritative owner and each remaining alias/exemption to have a documented reason and test. Re-run the read-only inventory and keep a maintained migration map.
- Keep the contributor ownership guard active for new features from ORG-04 onward. Require each phase to re-read latest main, reconcile concurrent additions, update the migration manifest and docs, and record exact commits, tested results and rollback instructions. Do not mark complete simply because files moved or a root directory disappeared.

## Acceptance and rollback

For each migration batch, record the source-to-target manifest, compatibility aliases, unchanged stable IDs, baseline comparison and actual test evidence. Verify local and deployed URLs, desktop/mobile, saved data and relevant offline paths. Use the existing shared generators; preserve static/no-JS functionality and do not redesign gameplay or interfaces during file moves. Revert only the affected batch against current main if it regresses, retain prior compatibility paths and do not reset or force-push. Root exceptions may remain permanently if required by public compatibility. No live tests or full recursive dependency scan have been performed by this planning commit.
