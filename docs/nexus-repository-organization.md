# Major Plan 3 — Nexus Repository Architecture & Folder Organization

**Planning baseline:** `2af4328336f894ba95e3d3f8f137c00b9699b6c8` (main), 2026-12-13. This is a preliminary, read-only Git tree and targeted source audit, not the exhaustive ORG-01 dependency inventory. No source files have moved. All ORG phases are planned. [Home development roadmap](../nexus-roadmap.html#org-01).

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
    library/                  # optional later, only after per-game compatibility review
    [existing game folders and exports retained until approved]
  recipes/
    index.html
    catalogue/
    grocery-list/
    cooking/
    assets/
    offline/                  # conditional on PWA compatibility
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

## Execution sequence

### ORG-01 — Full repository inventory & dependency audit
Establish an authoritative map before any moves.

- Reuse core/audit-repository.cjs and the MIG-01 inventory; extend the read-only scanner for relative HTML/CSS/JS references, fetch/worker/import paths, generated assets, manifests, workflows, test fixtures, docs, game catalogue and dynamic paths. Inventory tracked files, binary assets, owners and cross-category dependencies; distinguish generated, legacy, external and standalone content.
- Produce a machine-readable source-to-target manifest and human-readable exceptions/risk register. Include root inventory, route/fragment aliases, storage keys, PWA scopes, data branches and workflow paths. Scan full checkout and review dynamic references manually; record exclusions and baseline failures. No file moves.

### ORG-02 — Target hierarchy & ownership rules
Agree the canonical directory layout and migration contracts.

- Define home, games, recipes, news, entertainment, life-planner, gps, utility-toolbox and stock-market as category ownership boundaries, with subcategories nested under their actual parent. Map each existing file to exactly one canonical owner; use shared core only for cross-category systems.
- Define kebab-case names, index.html entry points, per-feature modules, shared assets, scripts/tests/docs boundaries and generated compatibility files. No speculative empty folders or unnecessary file splitting. Approve the mapping, exception policy and phased rollback plan before relocating code.

### ORG-03 — Path-safe navigation & registries
Make existing shared foundations work at any directory depth.

- Extend CORE-01/09 registry and renderers rather than adding a second route system. Separate stable application identity, canonical route, physical file and legacy aliases; make link/asset generation relative to the source page and repository base, including fragments, query strings and case.
- Update recursive route discovery, shared bootstrap/brand assets, recent history normalization, Quick Launch, roadmap directory and tests. Preserve stable application IDs, existing history storage and static no-JS navigation. Test root, nested, file:// where supported and project-prefix deployments.

### ORG-04 — Compatibility, baseline & migration tooling
Establish safe relocation machinery before moving features.

- Create a reviewed path map and deterministic compatibility-entry generator; keep legacy public URLs, bookmark fragments and query parameters usable. Prefer canonical nested pages with minimal generated old-route entry points, retaining original shells where offline or game semantics require them; do not rely on GitHub Pages redirects or a global base tag.
- Record known baseline CI failures, test legacy/new URL equivalence and storage continuity, create a recovery reference, test migration in a branch and compare build artifacts. Keep current Pages source unless a separately justified deployment change is approved; no new mandatory runtime framework.

### ORG-05 — Home & shared foundation organization
Separate dashboard ownership from shared runtime.

- Move dashboard scripts/styles and homepage What's New into home-owned modules; keep root index.html as the permanent public entry. Move Dev Options and the Nexus roadmap into home-owned subfolders only with compatible entry points. Classify nexus-data.js by consumers before splitting calendar/watchlist records; preserve their public format and use shared adapters if needed.
- Group existing core navigation/UI/themes/settings/performance/roadmap/config modules and move root portal-header.css, nexus-history.js and shared branding to their correct owners. Separate contributor generators into scripts/ only after path-safe tooling; preserve current command entry points as needed and all script ordering.

### ORG-06 — Utility Toolbox relocation
Pilot a smaller category with a self-contained module tree.

- Relocate utility-toolbox.html, its roadmap and utility/ into utility-toolbox/ with existing tools, catalogue, loader and preferences. Preserve utility IDs, lazy module paths, local preferences and current behaviour. Do not move Prompt Toolbox here.
- Verify nested and legacy URLs, tool selection, favourites/recent state, themes, footer, mobile layout, static navigation and roadmap links. Use this as a low-risk migration checkpoint before larger categories.

### ORG-07 — Stock Market relocation
Group market pages and provider/data modules.

- Move stock-market pages and markets/ into stock-market/ with data/provider/UI ownership, keeping the educational example, provider branding and safe display-only sandbox. Preserve current instrument IDs, quote contract and roadmap phases; do not enable a new market feed.
- Verify chart selection, blocked/offline fallback, script order, responsive layout, old links and MARKET-02 partial status. Check no private keys or quote redistribution introduced.

### ORG-08 — Life Planner & GPS relocation
Consolidate everyday personal tools.

- Move planner.html and planner/ into life-planner/; place calendar and future notes by ownership without changing existing data. Move gps.html into gps/ alongside its own styles, route matcher and application.
- Preserve calendar backups, appointments, saved routes, tracking, GPS permissions and device settings. Verify existing keys, deep links, map assets, export/import and both desktop/mobile operation.

### ORG-09 — Entertainment & Watchlist consolidation
Nest the existing watchlist and entertainment modules.

- Move entertainment.html, roadmap and watchlist.html/watchlist/ under entertainment/. Group shared discovery, movie, TV, chart/calendar and collector modules by responsibility where useful; preserve catalogue IDs, data formats and existing public watchlist records.
- Update collector workflow entry points, provider modules and tests without changing data branch names, secret names, licensing or collection cadence. Verify all current filters, charts, release calendar, watchlist and snapshot fallback.

### ORG-10 — News & Space Science hierarchy
Group news, local, space and Science Lab together.

- Move news pages and roadmap under news/, local/ and space/; nest science/ under news/space/science-lab/. Assign common maps, source registries and data to news-owned shared modules; group Python collectors and tests without changing parsing logic.
- Check raw snapshot URLs, relative JSON/GeoJSON assets, map layers, weather and space sources, science simulations, scheduled workflows and cached snapshot fallback. Preserve news-data branch, regional selection and source attribution.

### ORG-11 — Recipes, kitchen assets & offline migration
Unify kitchen content without losing offline access.

- Consolidate recipes.html, kitchen/, recipe-specific images, kitchen manifest and service worker under recipes/ where safe. Keep catalog/grocery/cooking logic independent only where real ownership warrants it; preserve existing recipe IDs and timers.
- Explicitly test existing installed PWA identity/start URL/scope and old worker/cache coexistence. Preserve grocery lists, recipes, timers, saved data and existing offline launch; retain root worker/manifest or compatibility shell if required. No blanket service-worker unregister, cache deletion or storage reset.

### ORG-12 — Games & Arcade ownership
Place launcher and Prompt Toolbox inside Games.

- Move arcade.html and arcade/ into games/arcade/; nest prompt-toolbox.html and toolbox/ under games/prompt-toolbox/. Assign covers and game-development templates to their real owners. Keep game catalogue source, generated outputs and stable order; update generators and edit/play links together.
- Inventory standalone game exports and their local AGENTS files. Keep existing game entry points, saves, IDs and packaged assets unchanged at this stage; do not bulk move or rewrite playable games. A games/library/ move is optional and gated by per-game compatibility tests.

### ORG-13 — Creation Studio subcategory structure
Split the flat generator folder into coherent tools.

- Move Creation Studio and all its root pages/roadmaps under games/creation-studio/. Organize terrain, texture, dungeon, planet, assets, unit simulation, fantasy map and city into individual folders; preserve shared Studio lighting, geometry, terrain format/loader and UI foundations in a shared/ folder.
- Migrate one tool at a time with worker/import/export paths, asset families, project drafts and inter-tool handoffs tested. Preserve deterministic seeds, output formats, WebGL performance, mobile workspaces and stable roadmap links. No algorithm or visual redesign.

### ORG-14 — Assets, tooling & contributor documentation
Finish ownership cleanup and prevent reaccumulation.

- Classify assets/covers, images/, templates/ and root files by actual consumers; move category-specific content locally and reserve assets/ for genuinely shared media. Remove duplicates only after reference and byte-level verification; retain attribution and historical migration fixtures.
- Organize contributor-only generators, validators and audits under scripts/, with docs/tests/workflows aligned to canonical paths; preserve existing CLI commands via thin wrappers where useful. Update AGENTS.md, page templates, README inventory and local guides. Add ownership/path guardrails and explicit exceptions for generated aliases.

### ORG-15 — Full regression & phased deployment verification
Validate all categories and backwards compatibility.

- Run node core/check.cjs or its documented compatible entry point, every generator drift check, Python collector tests, link/asset/path-case checks, browser desktop/mobile and dual-prefix suites. Compare with baseline; distinguish pre-existing failures and newly introduced failures. Do not accept new regressions.
- Test every registered canonical route and legacy alias, deep-link fragments, game launches, worker requests, saved data, installed recipe/game offline flows, collectors and Pages publishing. Deploy by verified category batches with rollback references; inspect published endpoints and real device limitations.

### ORG-16 — Root cleanup, governance & completion
Close the plan only when safe and maintainable.

- Review final tracked-file inventory against the ownership map; keep root index.html, repository metadata and required GitHub files plus documented compatibility artifacts. Remove abandoned source files only after proof no references remain; never delete active aliases merely to reduce file count.
- Finalize architecture diagram, canonical paths, contributor standards, exception register and before/after root counts. Keep migration history and rollback instructions; mark implementation complete only after required checks. No behaviour, visuals, saves or hosting changes beyond approved path migration.

## Acceptance and rollback

For each migration batch, record the source-to-target manifest, compatibility aliases, unchanged stable IDs, baseline comparison and actual test evidence. Verify local and deployed URLs, desktop/mobile, saved data and relevant offline paths. Use the existing shared generators; preserve static/no-JS functionality and do not redesign gameplay or interfaces during file moves. Revert only the affected batch against current main if it regresses, retain prior compatibility paths and do not reset or force-push. Root exceptions may remain permanently if required by public compatibility. No live tests or full recursive dependency scan have been performed by this planning commit.
