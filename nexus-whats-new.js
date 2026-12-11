'use strict';
// Public, curated changelog. Prepend an entry for every intentional main-branch commit.
// Keep dates in America/Toronto (YYYY-MM-DD); use concise, non-sensitive wording.
const NexusUpdates = [
  {"id":"2026-12-11-gpt-theme-park-balloon-gift-shop","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.15 adds a buildable balloon gift shop with a walk-in model, staged construction and gift tags; visitor shopping is deferred.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-move-trash","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.14 adds glove selection, move previews and direct trash actions for placed objects while preserving public paths when relocating rides.","href":"games/gpt-theme-park/index.html"},
  {"id":"2026-12-11-gpt-theme-park-placeable-tags","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.13 adds category-first tags to every placeable, including seating and waste-disposal tags and path inspection.","href":"games/gpt-theme-park/index.html"},
  {"id":"2026-12-11-gpt-theme-park-building-tags","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.12 shows building tags in the inspector and lets shop services relieve multiple needs through one purchase.","href":"games/gpt-theme-park/index.html"},
  {"id":"2026-12-11-gpt-theme-park-staff-roles","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Ideas details janitor cleaning jobs, mechanic construction and breakdown repairs, and scientists staffing the Research Lab.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-skyloop-perimeter","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.11 adds staged Skyloop safety fencing, port-aligned openings and additional low landscaping within the existing footprint.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-staff-roadmap","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Ideas adds an eight-phase staff plan covering the Staff Lodge, recruitment, staff facilities, shifts, maintenance and happiness.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-visitor-happiness","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.10 implements Major Plan 2 Phase 1 with shared visitor needs, happiness, wait discomfort and facility effects.","href":"games/gpt-theme-park/index.html"},
  {"id":"2026-12-11-gpt-theme-park-research-roadmap","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Ideas adds a six-phase plan for attraction research, ride refits and park progression.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-burgers","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.9 adds a burger stand that serves hungry visitors through the existing walk-up shop system.","href":"games/gpt-theme-park/index.html"},
  {"id":"2026-12-11-gpt-theme-park-visitor-life-roadmap","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Ideas adds a 14-phase Visitor Life, Families & All-Ages Park plan covering happiness, age profiles, rest, restaurants, family outings, guest demand and performance.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phone-offline","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.8 adds Android home-screen installation, offline play and a compact phone HUD.","href":"games/gpt-theme-park/index.html"},
  {"id":"2026-12-11-gpt-theme-park-focused-placement","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.7 hides the bottom menu while placing buildings and paths, expanding the phone view and retaining compact floating placement controls.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-construction-warnings","date":"2026-12-11","area":"Arcade","summary":"Theme Park marks disconnected ride access with red warnings and builds new Skyloops in timed station and track phases.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-live-visitor-inspector","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.6: live bottom-left visitor card without pausing, with pulsing destination routes and moving directional arrows.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-hospital-custom-rooms","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Hospital v0.2: custom closed tile-snapped room outlines, empty rooms, one reception, repeatable bathrooms, contextual furniture and accessible doorways.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-named-saves","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park starts new parks with $100,000 and supports named map saves with a main-menu Load picker.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-land-shapes","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.5: large rectangular land purchases and freehand plot painting, with connected ownership, total cost preview and expanding walls.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-land-expansion","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park adds purchasable 3 × 3 land plots under Manage, with moving perimeter walls and full construction and guest routing on the new land.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-grand-scenery","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.3: grand tiered fountain, flower island, gazebo, long hedge and lily pond, with reusable multi-tile scenery placement.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-scenery-collection","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.2: 18 new scenery assets, compact trees/flowers/shrubs/furniture/decor subcategories, and cached 3D model thumbnails.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-scenery-overlay","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.5.1: place trees, flower beds and benches on public paving, retaining the path underneath and separate scenery demolition.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-lemonade-service","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park lemonade stands snap to paving and serve thirsty guests, who look for another stand if the line is busy.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-road-arrivals","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.8: cleaner coach lay-by and road-to-parking entrances, cars with families, coach drop-offs, shared parking reservations and pedestrian arrival routes.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-path-gap-fill","date":"2026-12-11","area":"Arcade","summary":"Theme Park path drags fill open gaps around existing paving and objects, and guests briefly wait at full queues before moving on.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-ui-personality","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.7: colourful tactile navy controls, illustrated build catalogue, responsive HUD feedback, sun/moon clock and collapsible park guide.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-splash-bridges","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.6 replaces Splash Ride pedestrian tunnels with raised water-channel bridges and boats that tilt on the climb and descent.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-splash-crossings","date":"2026-12-11","area":"Arcade","summary":"Splash Ride tracks can cross themselves at water level, with open channel banks and boats following the drawn circuit.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-044","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.4: refined Skyloop visuals and subtle clock-driven dawn, sunset and night atmosphere, with reusable night strength for future local lighting.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-044","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.5 adds player-built Splash Ride circuits, four-seat boats and pedestrian underpasses beneath completed water channels.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-hospital-phase-011","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Hospital v0.1.1: rounded cartoon furnishings, vibrant expanded grass grounds, clinic/land views and reusable stable-ID asset recipes; existing hospital saves retained.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-043","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.3: Skyloop themed station and working 12-seat train, extended connected queues, visual attraction previews and live ride inspector.","href":"arcade.html"},
  {"id":"2026-12-11-unit-simulation-07","date":"2026-12-11","area":"Creation Studio","summary":"SIM-07: budgeted A*, shared routes and flow fields, portal crossing routes, ranged firing goals and navigation queue diagnostics.","href":"creation-units.html"},
  {"id":"2026-12-11-gpt-theme-hospital-phase-01","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Hospital v0.1: isometric hospital sandbox, six build items, compact navy interface, camera, construction validation and local save/continue. Patient simulation is planned.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-042","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.2: preset 12 × 12 looping coaster with station and supports, right-click construction cancel, cyan structure selection and flush ride access paving.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-041","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4.1: sleek compact navy UI, ninefold surrounding landscape, tall starter park walls, extended road, coach drop-off bay, pedestrian crossing, parking and land overview camera.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-04","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.4: visible placement animation for every path type, working merry-go-round with eight seats, visitor destinations and spaced queues, ticket pricing, structure inspector and FPS/triangle diagnostics.","href":"arcade.html"},
  {"id":"2026-12-11-unit-simulation-06","date":"2026-12-11","area":"Creation Studio","summary":"SIM-06: terrain presets, per-army slope and clearance regions, unreachable-target rejection, swept movement and separation legality, and terrain diagnostics.","href":"creation-units.html"},
  {"id":"2026-12-11-fantasy-map-04","date":"2026-12-11","area":"Creation Studio","summary":"Fantasy Map Studio FMS-04 adds an interactive WebGL miniature world with raised terrain, biome colours, water, orbit controls and zoom-based mesh detail.","href":"creation-fantasy.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-031","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.3.1: rotated merry-go-round previews, entrance and exit markers, automatic queue tool and single-line ride-owned queues with curved corners and public paving connections.","href":"arcade.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-03","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park v0.3: gate-connected visitors, individual needs and boredom, accessible character variants, thought bubbles, guest inspection and main-menu update history.","href":"arcade.html"},
  {"id":"2026-12-11-assets-modular-04","date":"2026-12-11","area":"Creation Studio","summary":"Asset Tools Phase 04: enabled 14 modular building and corridor pieces, metric snap sockets, style controls, two-piece preview and complete GLB kit ZIP export.","href":"creation-assets.html"},
  {"id":"2026-12-11-fantasy-map-02-03","date":"2026-12-11","area":"Creation Studio","summary":"Expanded Fantasy Map Studio with mountain ranges, valley relief, ocean-draining rivers, lakes, climate fields, biome maps and compact geography controls.","href":"creation-fantasy.html"},
  {"id":"2026-12-11-unit-simulation-05","date":"2026-12-11","area":"Creation Studio","summary":"SIM-05: melee and ranged army profiles, preferred-range holding and backsteps, closure policies, movement-stage metrics and engagement overlays.","href":"creation-units.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-021","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Phase 2.1: drag rectangular paths with live costs, edit grid and cascading placement effects; compact portrait phone layout, touch pan and pinch, plus a flexible development roadmap.","href":"arcade.html"},
  {"id":"2026-12-11-fantasy-map-01","date":"2026-12-11","area":"Creation Studio","summary":"Launched Fantasy Map Studio FMS-01 with seeded continents, islands, oceans, interactive atlas views and a 15-phase world-design roadmap.","href":"creation-fantasy.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-02","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Phase 2: dedicated game folder, eightfold empty park, cartoon entrance and road, camera controls, eight build items, construction costs and layout saves.","href":"arcade.html"},
  {"id":"2026-12-11-unit-simulation-04","date":"2026-12-11","area":"Creation Studio","summary":"SIM-04: seven separation modes, ordered crowd stress scenarios, correction caps and independent congestion metrics, plus overlap, low-progress and correction overlays.","href":"creation-units.html"},
  {"id":"2026-12-11-assets-props-05","date":"2026-12-11","area":"Creation Studio","summary":"Asset Tools Phase 05: activated Props with 19 customizable park, furniture and industrial assets, grouped controls, material slots and portable recipes.","href":"creation-assets.html"},
  {"id":"2026-12-11-dungeon-04","date":"2026-12-11","area":"Creation Studio","summary":"Added interactive WebGL dungeon previews with theme-specific walls, floors, open doorway frames, optional ceilings and pillars, cutaway controls and 2D fallback.","href":"creation-dungeon.html"},
  {"id":"2026-12-11-gpt-theme-park-phase-01","date":"2026-12-11","area":"Arcade","summary":"GPT Theme Park Phase 1: launched a standalone 3D preview, main menu, park HUD, catalogue tabs, preview time controls, settings and local save/continue.","href":"arcade.html"},
  {"id":"2026-12-11-unit-simulation-02-03","date":"2026-12-11","area":"Creation Studio","summary":"SIM-02/03: added matched worker benchmarks, independent movement quality metrics, detailed phase timing, four targeting strategies and adjustable search budgets, retention and refresh cadence.","href":"creation-units.html"},
  {"id":"2026-12-11-gpt-theme-park-concept","date":"2026-12-11","area":"Arcade","summary":"Added GPT Theme Park as an independent planned tycoon concept with temporary artwork and a three-pass prototype plan alongside Wobble Park.","href":"arcade.html"},
  {"id":"2026-12-11-core-10-asset-icon-wrap","date":"2026-12-11","area":"Creation Studio","summary":"Wrapped Asset Tools setting icons into compact rows without horizontal scrolling, updated the Studio standard, and recorded Core 10's successful local browser and offline verification.","href":"creation-assets.html"},
  {"id":"2026-12-11-core-10-browser-runner","date":"2026-12-11","area":"Nexus Core","summary":"Pinned the browser smoke-test runner to Ubuntu 24.04 for compatibility with its test-only Playwright version.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-core-10-contributor-foundation","date":"2026-12-11","area":"Nexus Core","summary":"CORE-10: modular contributor standards, reusable compact Studio and portal templates, and consolidated regression checks with browser smoke coverage.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-assets-designer-depth-03b567","date":"2026-12-11","area":"Creation Studio","summary":"Asset Tools 03B.5–7: expanded natural scenery and architectural geometry controls, plus remembered per-asset drafts and family selections.","href":"creation-assets.html"},
  {"id":"2026-12-11-unit-simulation-01","date":"2026-12-11","area":"Creation Studio","summary":"SIM-01: launched Unit Simulation Studio with seeded SIM60, targeting and separation controls, headless benchmark and JSON report; linked the existing C# lab and added an 11-phase roadmap.","href":"creation-units.html"},
  {"id":"2026-12-11-core-09-app-registry","date":"2026-12-11","area":"Nexus Core","summary":"CORE-09: centralized application metadata, generated dashboard shortcuts and roadmap links, and extended local recent-page history to Creation Studio tools and GPS.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-assets-designer-framework-03b","date":"2026-12-11","area":"Creation Studio","summary":"Asset Tools 03B.1–4: added horizontal family navigation, data-driven type-specific controls and migrated primitives, scenery and architecture into specialized designers.","href":"creation-assets.html"},
  {"id":"2026-12-11-recipes-shared-navigation","date":"2026-12-11","area":"Recipes","summary":"Integrated the recipe catalog and grocery list into the shared Recipes submenu, including the desktop hierarchy bubble, in-page switching and offline assets; standardized navigation startup across Creation Studio.","href":"recipes.html"},
  {"id":"2026-12-11-dungeon-02-03","date":"2026-12-11","area":"Creation Studio","summary":"Expanded Dungeon Generator with irregular room shapes, branching and extra corridor links, narrow passages, six environment presets and semantic room-type visualization.","href":"creation-dungeon.html"},
  {"id":"2026-12-11-dungeon-01","date":"2026-12-11","area":"Creation Studio","summary":"Launched Dungeon Generator DUN-01 with seeded connected room and corridor plans, compact settings, interactive 2D preview and a fourteen-phase interior environment roadmap.","href":"creation-dungeon.html"},
  {"id":"2026-12-11-nav-path-token-defaults","date":"2026-12-11","area":"Nexus Core","summary":"Aligned desktop navigation pointer defaults with the shared design-token validation rules.","href":"creation-assets.html"},
  {"id":"2026-12-11-desktop-navigation-path","date":"2026-12-11","area":"Nexus Core","summary":"Added desktop submenu bubbles with parent-aligned pointers to show the active navigation hierarchy; mobile navigation remains unchanged.","href":"creation-assets.html"},
  {"id":"2026-12-11-dev-options-tabs","date":"2026-12-11","area":"Nexus Core","summary":"Reorganized Dev Options into compact horizontal tabs for appearance, homepage layout, preview, backup and performance, retaining unsaved edits between panels.","href":"dev-options.html"},
  {"id":"2026-12-11-core-08-gps-test","date":"2026-12-11","area":"Nexus Core","summary":"Updated the modular application regression check to recognize the latest GPS route-matching dependency order.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-core-08-performance","date":"2026-12-11","area":"Nexus Core","summary":"CORE-08: added local performance diagnostics, suspended hidden-tab refresh timers, reduced unnecessary dashboard and Arcade work, and made paused Science Lab rendering demand-driven.","href":"dev-options.html"},
  {"id":"2026-12-11-assets-architecture-03","date":"2026-12-11","area":"Creation Studio","summary":"Added 13 parametric architecture assets including theme park shops, kiosks, pavilions and entrance arches, with facade controls, five roofs and GLB material slots.","href":"creation-assets.html"},
  {"id":"2026-12-11-gps-route-matching","date":"2026-12-11","area":"GPS","summary":"Improved route matching with heading, movement continuity and confidence checks; added road-aligned smooth GPS, cautious off-route confirmation and match diagnostics.","href":"gps.html"},
  {"id":"2026-12-11-core-07-settings","date":"2026-12-11","area":"Nexus Core","summary":"CORE-07: introduced shared browser-local preference schemas and selective settings backups, validation, restore and reset in Dev Options, preserving existing game and application data.","href":"dev-options.html"},
  {"id":"2026-12-11-gps-lod-throttle","date":"2026-12-11","area":"GPS","summary":"Throttled dynamic detail checks during continuous camera zoom so the LOD system avoids per-frame polling.","href":"gps.html"},
  {"id":"2026-12-11-gps-dynamic-detail","date":"2026-12-11","area":"GPS","summary":"Added optional speed- and zoom-aware dynamic map detail, with hysteresis, building-range adjustment and reversible scenery-layer reduction.","href":"gps.html"},
  {"id":"2026-12-11-asset-lighting-02b","date":"2026-12-11","area":"Creation Studio","summary":"Added Asset Tools lighting studio with nine environment presets, adjustable key/fill/rim lights, exposure, projected ground shadows and shared Phase 02B roadmap.","href":"creation-assets.html"},
  {"id":"2026-12-11-gps-detail-zoom-compat","date":"2026-12-11","area":"GPS","summary":"Preserved provider zoom-dependent colour expressions in enhanced geography and road styling.","href":"gps.html"},
  {"id":"2026-12-11-gps-geography-roads","date":"2026-12-11","area":"GPS","summary":"Added optional enhanced natural geography and road hierarchy to Nexus Dark, with reversible vector-layer styling and Battery Saver integration.","href":"gps.html"},
  {"id":"2026-12-11-core-06-modular-apps","date":"2026-12-11","area":"Nexus Core","summary":"CORE-06: separated five portal applications into feature styles, scripts and data, retained shared registries, updated kitchen offline caching and documented the standard workflow for new pages and modules.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-gps-buildings-terrain","date":"2026-12-11","area":"GPS","summary":"Added optional 3D buildings and real terrain elevation with relief controls, Battery Saver integration and flat-map fallback.","href":"gps.html"},
  {"id":"2026-12-11-gps-render-settling","date":"2026-12-11","area":"GPS","summary":"Refined tiny animation corrections and empty route-layer caching so the new rendering loop can settle without redundant updates.","href":"gps.html"},
  {"id":"2026-12-11-gps-render-performance","date":"2026-12-11","area":"GPS","summary":"Added selectable rendering profiles, idle and hidden-tab rendering suspension, cached map geometry updates and live app-work counters while preserving actual GPS guidance.","href":"gps.html"},
  {"id":"2026-12-11-core-05-themes","date":"2026-12-11","area":"Nexus Core","summary":"CORE-05: added four optional portal themes and a browser-local Dev Options page with independent homepage theme, density, width, widget visibility and reset controls.","href":"dev-options.html"},
  {"id":"2026-12-11-core-04-responsive","date":"2026-12-11","area":"Nexus Core","summary":"CORE-04: centralized responsive breakpoints, common and fluid grid layouts, and linked width checks while preserving existing desktop, mobile and specialized layouts.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-core-03-components","date":"2026-12-11","area":"Nexus Core","summary":"CORE-03: centralized recurring UI style recipes and native-control helpers while preserving existing component styles, page variants and application behavior.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-core-02-design","date":"2026-12-11","area":"Nexus Core","summary":"CORE-02: added shared design tokens and page-specific style overrides across the portal, retaining the existing visual values and updating the kitchen offline stylesheet cache.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-core-01-navigation","date":"2026-12-11","area":"Nexus Core","summary":"CORE-01: centralized all portal navigation definitions and added static generation and drift checks, preserving existing tab appearance, links and offline navigation.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-nexus-core-roadmap","date":"2026-12-11","area":"Nexus Core","summary":"Added the ten-phase Core Framework roadmap and a shared roadmap UI across News and Creation Studio, with expandable phases, automatic indexes and progress counts.","href":"nexus-roadmap.html"},
  {"id":"2026-12-11-gps-driving-camera","date":"2026-12-11","area":"GPS","summary":"Added adaptive driving camera, speed and turn-aware zoom, selectable tilt, compass, route progress highlighting and automatic compact driving HUD.","href":"gps.html"},
  {"id":"2026-12-11-terrain-climate-ecology","date":"2026-12-11","area":"Creation Studio","summary":"Added climate maps, seasons, wetlands, tundra, forest coverage and species controls, independent scenery and custom biome colours.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-natural-wonders","date":"2026-12-11","area":"Creation Studio","summary":"Added ten configurable natural wonder POIs, including volcanoes, crystal regions, ravines, craters, dunes and rock arches.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-poi-interface","date":"2026-12-11","area":"Creation Studio","summary":"Added the POI icon tab, manual and seeded automatic placement controls, footprint previews and portable feature data.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-poi-core","date":"2026-12-11","area":"Creation Studio","summary":"Added the underlying reusable POI registry, seeded placement rules and local terrain/surface stamps.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-geography-finish","date":"2026-12-11","area":"Creation Studio","summary":"Expanded geography with hydraulic sediment transport, connected lake outlets, continuous inland water and cliff/terrace controls.","href":"creation-studio.html"},
  {"id":"2026-12-11-gps-nexus-dark","date":"2026-12-11","area":"GPS","summary":"Added optional Nexus Dark GPS skin with dark vector streets, cyan route styling, compact map controls, saved skin preference and original map fallback.","href":"gps.html"},
  {"id":"2026-12-11-terrain-close-camera","date":"2026-12-11","area":"Creation Studio","summary":"Extended terrain zoom to close-range inspection, added panning, distance readout and optional visual relief exaggeration without increasing mesh resolution.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-size-library-export","date":"2026-12-11","area":"Creation Studio","summary":"Added adjustable world size, local preset and terrain libraries, exact snapshot JSON import/export, heightmaps, masks, OBJ and a Perchance integration kit.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-icon-controls","date":"2026-12-11","area":"Creation Studio","summary":"Replaced terrain settings tabs with compact icons, reduced slider spacing and condensed generation controls to show more settings at once.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-phase45","date":"2026-12-11","area":"Creation Studio","summary":"Compact terrain settings tabs and persistent preview; added erosion, river and basin geography, manual brushes, landmarks, undo/redo and local drafts.","href":"creation-studio.html"},
  {"id":"2026-12-11-terrain-phase3","date":"2026-12-11","area":"Creation Studio","summary":"Added terrain water, biome maps, procedural surface detail, clustered vegetation and extensible POI hooks; expanded the terrain roadmap through phase 15.","href":"creation-studio.html"},
  {
    "id": "2026-12-11-whats-new",
    "date": "2026-12-11",
    "area": "Nexus",
    "summary": "Added this What's New panel and a repository-wide rule to record future changes.",
    "href": "index.html#whats-new"
  },
  {
    "id": "2026-12-11-creation-studio",
    "date": "2026-12-11",
    "area": "Creation Studio",
    "summary": "New 3D terrain generator, adjustable seeds and elevation, four future tool tabs and dedicated roadmaps.",
    "href": "creation-studio.html"
  },
  {
    "id": "2026-12-11-watchlist",
    "date": "2026-12-11",
    "area": "Watchlist",
    "summary": "Added The Guest (2014) to the shared watchlist.",
    "href": "watchlist.html"
  },
  {
    "id": "2026-12-10-gps-smoothing",
    "date": "2026-12-10",
    "area": "GPS",
    "summary": "Improved GPS display smoothness, bounded position prediction and live fix diagnostics.",
    "href": "gps.html"
  },
  {
    "id": "2026-12-10-gps-navigation",
    "date": "2026-12-10",
    "area": "GPS",
    "summary": "Added live trip tracking, place search, route guidance and fullscreen map controls without a paid API key.",
    "href": "gps.html"
  },
  {
    "id": "2026-12-10-ai-news",
    "date": "2026-12-10",
    "area": "News Station",
    "summary": "Expanded AI news sources, added topic filters and a dedicated AI headlines widget on the dashboard.",
    "href": "news.html?category=AI"
  },
  {
    "id": "2026-12-10-nexus",
    "date": "2026-12-10",
    "area": "Nexus",
    "summary": "Introduced Ben's Nexus dashboard, shared navigation, quick launch and personal overview widgets.",
    "href": "index.html"
  },
  {
    "id": "2026-12-10-planner-science",
    "date": "2026-12-10",
    "area": "Planner & Science",
    "summary": "Added a calendar with device-local saving and backup tools, plus three interactive science experiments.",
    "href": "science-lab.html"
  },
  {
    "id": "2026-12-10-map-heat",
    "date": "2026-12-10",
    "area": "World Monitor",
    "summary": "Added weather heat overlays, fire detection density, country shading and marker/overlay display options.",
    "href": "news.html"
  },
  {
    "id": "2026-12-10-space-weather",
    "date": "2026-12-10",
    "area": "Space & Weather",
    "summary": "Added Space & Technology monitor, launch countdowns, ISS tracking, asteroid approaches and environmental map modes.",
    "href": "news-space.html"
  },
  {
    "id": "2026-12-10-disaster-layers",
    "date": "2026-12-10",
    "area": "World Monitor",
    "summary": "Expanded disaster layers and global satellite fire detections; upgraded map detail, labels and source health.",
    "href": "news.html"
  }
];
if(typeof module!=='undefined')module.exports=NexusUpdates;
if(typeof document!=='undefined')(()=>{
 const root=document.getElementById('whats-new');if(!root)return;
 const latest=root.querySelector('#updates-latest'),older=root.querySelector('#updates-older'),archive=root.querySelector('#updates-archive'),count=root.querySelector('#updates-count');
 function entry(e){const li=document.createElement('li'),time=document.createElement('time'),body=document.createElement('div'),title=document.createElement('strong'),text=document.createElement('span');time.dateTime=e.date;time.textContent=new Date(e.date+'T12:00:00Z').toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});title.textContent=e.area;text.textContent=' — '+e.summary;body.append(title,text);
 if(typeof e.href==='string'&&/^[a-z0-9][a-z0-9-]*\.html(?:[?#][a-z0-9_=&%-]+)?$/i.test(e.href)){const a=document.createElement('a');a.href=e.href;a.textContent='Open ↗';a.className='update-link';a.setAttribute('aria-label','Open '+e.area);body.append(' ',a)}
 li.append(time,body);return li}
 const entries=NexusUpdates.slice().sort((a,b)=>b.date.localeCompare(a.date));latest.replaceChildren(...entries.slice(0,5).map(entry));older.replaceChildren(...entries.slice(5).map(entry));archive.hidden=entries.length<=5;count.textContent=entries.length>5?'Show '+(entries.length-5)+' earlier updates':'Earlier updates';
})();
