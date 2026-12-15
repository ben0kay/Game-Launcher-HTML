# VAL-01A — Shared Visual Asset Library: first-pass source audit

**Status: first- and second-pass source audits delivered; executable baseline capture and remaining verification outstanding.**  
Source inspected: `main` at `9f49b60677fde9a2e93d14233b538c5a135fb4bf` (2026-12-15).  
Scope: architecture-only, no production model or gameplay changes. Major Plan 11 in [ROADMAP.md](../ROADMAP.md#major-plan-11--shared-visual-asset-library--refactor) is authoritative. This report is an input to VAL-01B, not authorization to implement subsequent phases.

## 1. Findings and boundaries

The park already has the correct lower-level model architecture. The gap is **reusable submodels**, not another renderer or primitive API. Keep the existing `ParkGeometry.create(getVertices,vertexStride)` sink; its ten-number world vertex format contains XYZ, shaded RGB, XYZ normal and a shade/material channel. Material IDs are encoded into the last channel; no separate UV stream exists in this format. `ParkDetailPrimitives` already supplies taperedCylinder, smoothRod, ellipsoid, beveledBox, roundedPost and bevelTrim. `ParkModelDetail.profile(level,smooth)` supplies six immutable combinations. Old sphere/rod/cylinder and detail-aware alternatives deliberately emit different streams; replacing one with another is NOT a parity refactor. World sphere retains degenerate polar triangles; character code can omit them. `appendPose` transforms positions and optionally normals after emission. Preserve exact operation order, even where two expressions are mathematically equivalent.

`rendering/scene.js:71–119` is the composition root. Family factories receive the same geo; scenery variants are wrapped as registered visual builders. `assets/models/registry.js` maps authoritative item IDs to visual keys through capabilities.model, rejects duplicate keys, and validates motion/preview/ghost/effect/immersive contracts. `rendering/placed-models.js:6–29` owns paving, assembly site pads, per-building upgrade art, scenery height/yaw, inverse-transpose normal correction, elevated scenery and rotation. Generic and custom stage delay behavior must remain intact. `rendering/preview.js` captures the same registered object/rest pose, temporarily switches to the default detail profile and restores it; thumbnails/asset orbit inspection must not create parallel art. `rendering/static-chunks.js` owns mesh lifecycle and geometry revisions; construction, shadows and GPU upload remain in their current owners. Do not put prop registrations, cache ownership or simulation inside a library helper.

Existing reuse to retain:
- `ParkSceneryTools.create`: small-model palette, fixed sphere 10×6 and round/rectangular planter recipes used in flower, shrub, furniture and decor families.
- Scene injects existing lamp and flower builders into entrance; lamp into parking/transport; tree, flower, bench, lamp, kiosk and wheelRim into title diorama. Avoid copying these assets into a new library.
- `shops.js`: servingShell, counter and kioskLamp already shared by burger and lemonade; `facilities.js`: staffWelfareShell and welfareSign already shared by canteen/restroom and other staff assets; wcLetters already shared by outhouse/premium.
- `rides/spinners.js` is a shared rotating ride visual adapter; ferris variant uses shared wheel/cabin art; custom track geometry shares sampled cross-sections. These are not general-purpose prop candidates merely because they contain rods or boxes.
- `characters/templates.js` owns cached character assemblies and character-specific detail; equipment/staff/clothing/hair/body are already separated. No cross-family character or animation refactor in VAL-01B.

## 2. Prioritized extraction matrix

All line references below are to the pinned source revision. “Confirmed” means shared or repeated code patterns are visible in the source, not that a migration has been tested. “Candidate” requires exact call-site and preset review before implementation. Existing consumer modules keep their IDs, dimensions and authored options. No new public catalogue.

| Priority / phase | Source and current consumers | Extraction or keep decision | Parity risk / fixture |
| --- | --- | --- | --- |
| P0 / B, D | facilities.js:29–66, 66–125: restroom (universalToilet visual key), outhouse, premium_restroom | **Confirmed exact WC segment table duplicate**. Extract one shared stroke emitter, preserving separate coordinate/radius presets. Recommended smallest real pilot. | Low; 3 assets, all rotations, construction site/station/track, paved preview; verify primitive sequence and raw bytes. |
| P1 / C | rides/stage.js:112–142, structureLocal compact and wide chairs | Confirmed same ordered arm/frame, backing, cushion, bevel and front-pad pattern; use explicit two presets. Accessible platform remains separate. | Medium; appendPose, compact scaling and seat heading are authoritative. Both stage versions, all six profiles, rest preview and actual seat anchors. |
| P1 / C | shops.js:140–158 restaurant dining seats; furniture.js bench/iron_bench/picnic; facilities.js staffLounge/recreationAddon/premiumRestroom | Restaurant has different pedestal/pad/back geometry, NOT the stage recipe. Shared family may provide distinct emitters/presets; do not invent equivalence. Furniture already has bench builder reused in title. Staff seats and premium benches candidates, verify exact emitters first. | Medium; slots, table filters, plate interleaving, scenery base, title and accessible spaces. |
| P1 / D,H | facilities.js:396–415 welfareGlyphs/welfareSign; shops.js:223–252 signGlyphs/shopSign | Confirmed overlapping 3×5 glyph masks; shared glyph data and **separate emission modes**. Welfare emits .9-pixel individual quads; shop merges adjacent lit pixels into full-height runs and scales to fit width/height. Preserve unknown glyph skipping and whitespace. | Medium; all welfare labels, FRESH/LEMONADE and price formats; do not merge welfare dots or split shop strokes. |
| P1 / D | facilities.js:9–27 restroomSign, recruitmentOffice glyph strokes; rides/coaster.js:85–90 SKYLOOP letters | Four-sided restroom pictograms can be extracted as a reusable existing style if a real consumer exists; keep only on universal toilet in parity pass. Recruitment and Skyloop use distinct rod-stroke fonts; common stroke traversal candidate, not shared font substitution. | Medium; face orientation, winding, segment counts, roof stage, navy/gold/white colors, no new symbols. |
| P2 / E | rides/kraken.js:38–72 krakenFence; rides/coaster.js:93–111 coaster fence; rides/stage.js:144–158; shops.js:529–543 tennis fence; facilities.js:685–700 recycling fence | Similar fence-run concept, not interchangeable meshes. Candidate shared ordered span sampling and explicitly authored post/rail recipes. Keep endpoints, post deduplication, openings and emitted ordering in owning caller. | High for Skyloop delay ranges/lamp lookup; Kraken major/minor posts and braces; stage compact scaling; tennis access and authored ground. |
| P2 / F | trees.js tree/roundedTree/variant, shrubs.js, flowers.js, scenery-tools.js | Most trunk/stem/foliage sharing already exists in primitives/tools. Candidate repeated trunk/branch or planter assemblies only if more than one real consumer; do not wrap each single cylinder. Preserve sphere versus ellipsoid, colors and detail. | Medium; every species/variant, seeded appearance, growth, title tree, raised garden/paving normals. |
| P2 / G | shops.js:162–179 servingShell/counter/kioskLamp; burger/lemonade; kiosk title | **Already shared** inside family; move only when cross-family reuse demonstrated, not just to increase library size. | Medium; shell opening, 24 segments, surfaces, stage masks and existing SHOP-VIS baseline exemptions. |
| P2 / G | facilities.js:416–449 staffWelfareShell; staffCanteen, staffRestroom, staffTrainingCentre; premiumRestroom/researchCentre/recruitmentOffice | Preserve existing welfare shell and window/door style options. Candidate frame/glazing/trim submodel in other buildings only after exact recipe audit. | Medium; depth offsets, materials, authored openings, staff-only service remains unchanged. |
| P2 / G | decor.js lamp/lantern/tall_lamp, scene injection into entrance/parking/transport; flowers/scenery tools | Existing lamp/flower sharing is healthy. Lamps/fixtures, planters, fountain structures are potential submodel families, not mandatory extractions. | Medium; ground-light metadata is independent, emissive material IDs and title/transport poses. |
| P3 / G | custom-coaster-station.js, miniature-railway.js, splash.js, carnival.js, facilities.js maintenance/recycling/trauma/security buildings, shops.js science center | Candidate repeated doors, rails, machinery, storage, windows and equipment; preserve bespoke station, vehicle, rocket/dome and ride silhouettes. Exact cross-family recipes still require second-pass review. | High if connected to motion, track sockets, service areas or construction. |
| P3 / G | environment/entrance.js, paths.js, roads.js, transport/security/mesh.js, transport/bridge/mesh.js, transport/port/mesh.js, title-diorama.js | Fence/portal/post/film props may share style helpers if proven. Do not conflate permanent boundary, queue links, transport compiler geometry, scene-only hoarding and film-only art. | High; gate pose, frontage, explicit links, bridge/pier bounds, title film camera, independent construction. |
| P1 / H | shops.js:253–379 lemonadeEquipment, lemonadeFitout, lemonadeAttendant, lemonadeServingArm, lemonadeDetail | Reuse shared sign/fixture emitters; no second POV library. Existing static and four attachment layers including value-keyed price, arm anchor (.17,1.45,.85), rest pose and fitout. Preserve existing layer identity and cache keys. | High; actual price, serviceAge, construction/closure, management/CCTV exclusion, rotated instances, budget and reduced motion. |
| P3 / I | upgrade-visuals.js, ground-mess.js, characters/*, custom-track.js, transport definitions, rendering construction/overlays | Retain specialized ownership; audit dependency and parity only unless another extraction is clearly demonstrated. | High; avoid changing visual eligibility, random draw sequence, dynamic pose, geometry budgets or physics. |

### Exact pilot recipe — WC stroke emitter (VAL-01B recommendation)

The duplicated segment list, in original order, is:
```js
[[[-.48,.21],[-.39,0]],[[-.39,0],[-.30,.13]],
 [[-.30,.13],[-.21,0]],[[-.21,0],[-.12,.21]],
 [[.39,.20],[.12,.20]],[[.12,.20],[.12,0]],[[.12,0],[.39,0]]]
```

Universal: x, y=2.47, z=baseZ+.98, scale=1, radius=.024, dark=#325d6b, four rod segments. Existing universal emitter adds unscaled coordinates. Outhouse: y=1.73, z=baseZ+.766, scale=.40, radius=.023*.40, #4c513e. Premium: y=4.14, z=baseZ+1.56, scale=1.55, radius=.023*1.55, #fff6dc. Preserve exact coordinate arithmetic and call position in each builder; use radius as an explicit final parameter, not a single guessed font thickness. Existing staff WC uses welfareSign, not these strokes. Existing restroomSign pictogram uses separate four-face rect/disk builders; leave that out of the first pilot.

This is a genuine repeated shape with three existing consumers and lower coupling than a shared fence engine. It is a proposed deviation from the roadmap's preference for a seat/fence pilot, not a change to the phase order. If the owner wants furniture first, the two stage presets are the next-best candidate. Do not migrate both families in the same initial proof.

### Exact differences to preserve in later phases

- Dining chair: wood base .42×.20×.42 at y=.22; teal pad .55×.13×.55 at y=.42; back at y=.55, h=.47, offset by slot delta*.24, width/depth selected by dx/dz; plate emitted immediately after each seat. Table and slot selection remain in restaurant builder.
- Stage compact: frame at ±.32, y=.12, .09×.52×.51; walnut arm ±.37, y=.64, .10×.065×.48; backing .75×.06×.68 y=.40; cushion .75×.08×.70 y=.46; bevel back .75×.55×.15 y=.52 z=.31 radius=.05; pad .65×.40×.07 y=.56 z=.215. Wide: frame ±.49, .12×.60×.56; arm ±.53 at y=.72, .14×.075×.53; backing 1.08×.06×.70 y=.43; cushion 1.08×.08×.72 y=.49; bevel 1.07×.66×.18 y=.55 z=.33 radius=.065; pad .92×.50×.075 y=.60 z=.215. Keep frame surface, backing/upholstery colors and per-side interleaving. Accessible platforms use three flat boxes, not a scaled chair.
- Kraken: edge=half-.38, two openings ±1.18 around opening center, spans emit two rods at .48 and 1.24 before interior posts at ceil(length/1.15), then alternating diagonal braces; major post height 1.97 vs minor 1.48 plus different caps/amber insert. Skyloop: panels come from track preset/ports; four-decimal post and lamp keys, base/roundedPost/bevelTrim, two box rails .39/1.02, infill ceil(length/.54), delay .12+2.38*i/max(1,panels-1) per original vertex range. Do not apply Kraken post order to Skyloop or change its key space.
- Trees: existing tree and roundedTree differ in base radius, top radius, height, canopy composition and ground disk; tree foliage uses surface metadata on first canopy. Pine has stacked tapered cylinders, birch smoothRod branches and bark boxes, maple colored canopy balls, palm leaning rod and leaf triangles. SceneryTools.ball is a fixed sphere, whereas tree variant ball is detail-aware ellipsoid. Keep them distinct.

## 3. Model family inventory / dependency coverage

First pass enumerated all model-tree files at the pinned Git tree (non-truncated). Priority files were inspected by specific functions/line ranges; remaining families screened by declaration names, registrations and source comments. This is not yet a complete primitive-by-primitive audit of every large builder.

| Source folder | Files / existing responsibility |
| --- | --- |
| models root | geometry, detail-primitives, model-detail, registry (foundation); facilities, shops, carnival (asset families); trees, shrubs, flowers, furniture, decor, scenery-tools (scenery); ground-mess, upgrade-visuals (specialized presentation) |
| rides | carousel, roundabout, spinners (shared rotational motion); ferris (wheel variants); cyclone, drop-tower, kraken (static/moving parts); stage (seat slots, performance actors); coaster (preset rails/ties/support/station/car); custom-coaster-station, custom-coaster-train, custom-track (registered station, train and track art); miniature-railway (station/rolling stock); splash (station/boat) |
| characters | body, clothing, equipment, hair, staff, templates (cached character geometry, uniforms/tools, accessories and poses) |
| environment | entrance, roads, parking, paths, terrain, waterfront, vehicles, transport-sites (world geometry); title-diorama, title-coaster-course (menu/film geometry and pose data) |
| environment/transport | definitions, bridge/{definition,mesh}, coach/{definition,mesh}, parking/definition, port/{definition,mesh}, roads/definition, security/{definition,mesh} (compiled physical layouts + geometry; preserve non-art constraints) |

Dependencies beyond model tree to include before migration: model catalogue/capability aliases and legacy IDs, track presets and seat sockets, renderer scene and placed-models, construction/transport-construction, preview/asset-orbit-renderer and thumbnails, static-chunks, scenery-growth, crowd/vehicle batches, upgrade-visuals, shadows/lighting, POV immersive detail, index.html classic order, offline cache and standalone export. The existing source tree is the inventory, not a new runtime registry. Review actual alias catalogue and full consumers for each planned helper before deleting anything.

## 4. Parity baseline — reuse existing tests; no new production code

The existing `tests/test-gpt-theme-park-model-meshes.cjs` already extracts model scripts in real HTML order, uses scene binding setup and ParkPlacedModels.create, records a ten-number stream and construction delays. It contains **248 stored cases across 34 distinct IDs** (count derived from its baseline array). It records array length and FNV-style hash of values rounded to 1e-6; it is NOT exact byte parity and uses the default profile. Burger/lemonade non-site cases intentionally only check finite output and track delay count after SHOP-VIS-01, so they require fresh capture for this refactor. The baseline does not list stage, outhouse, premium_restroom, staff_restroom, Kraken or Skyloop. Do not regenerate existing unrelated expected values.

Examples of existing stored expectations (not newly executed): restaurant rot0 full at x=3,z=5: 101940 numeric entries, hash 1127359136; universal restroom rot0 full: 17940 entries, hash 1940450648; restaurant rot0 track: 79260 entries, hash 3541623628, delay hash 3834158557. These lengths are numbers, not vertices; divide by 10 for vertex count.

Other reusable tests:
- tests/helpers/gpt-theme-park-scene.cjs: HTML order and production dependencies for mocked WebGL.
- test-gpt-theme-park-lighting-parity.cjs: shader/lighting/stencil/GL traces.
- test-gpt-theme-park-immersive-detail.cjs: actual lemonade layer budgets, variant cache, anchor, culling, closure, motion and service signals.
- Existing test-gpt-theme-park-model-detail, preview-models, visual-registration, show-stage, seated-dining, toilet-variants, kraken, coaster-art, skyloop-lights, environment-meshes, title-diorama, scenery-random, construction, startup, offline and standalone-export .cjs files. Check their current assertions rather than treating filename existence as coverage.

### Baseline capture contract for VAL-01B (before production changes)

Reuse the existing model-mesh test's capture path, ideally extract its test-only capture utility rather than create a second production rendering path. On unchanged pinned/main source capture the exact raw stream in Node with a fixed runtime, using deterministic fixture inputs. Record ordered raw Float64 (explicit little-endian encoding) and uploaded Float32 SHA-256, entry/vertex/triangle counts, finite checks, XYZ bounds, per-part delay stream and any motion/anchor data. Hash bytes including normals, color and material channel, with no sorting/rounding; optionally compare full arrays in memory to diagnose first mismatch. Record fixture ID, source commit, Node version, profile and input parameters. Compare same runtime/inputs, not incompatible engines' trig rounding. Never regenerate expected hashes from migrated code to make a test pass. No new baseline values are asserted in this report.

Minimum pilot: actual model IDs restroom, outhouse, premium_restroom; 4 rotations, all six detail profiles, nonzero origin (existing fixture x=3,z=5); applicable stages and representative paving; full and preview/rest geometry. Add staff_restroom as unaffected control. For each later family extend the fixture table just before touching its production code; use representative variants instead of a huge redundant Cartesian product. For stage preserve both presets and accessible platforms, slot data and posed geometry; for Skyloop compare vertex-associated delay arrays and lamp metadata; for scenery compare seeded yaw/height and growth poses; for IPD capture layer streams and multiple actual price strings ($2.50, $123.45), anchor and visibility across tiers. For environment capture gate rest/animated pose, linked queue and compiled transport layout. Include save-only aliases where applicable.

Run existing targeted tests first and record baseline failures; then the exact same tests after extraction. Verify actual classic script load order, CommonJS, offline version/cache manifest, standalone export, and core/check.cjs. Existing static test alone is insufficient for animation or preview proof.

### Visual/device protocol

Save a representative park containing all affected consumers, including rotating copies, legacy variants, custom stages and a populated restaurant/stage. Capture matched before/after screenshots with same camera, viewport, graphics preset/detail/smooth settings, sun/clock, population and motion state. Include daytime and night emissive fixtures, management and visitor/free-walking POV, CCTV exclusion, preview/codex and title, and one mobile profile. Compare both frozen and representative live rest/ride poses. Use warmed matched profiler reports, with the same scene/zoom and graphics toggles; compare build/rebuild CPU, allocations where available, draw calls, triangle counts, upload bytes, memory and frame intervals. Do not claim FPS benefits from source deduplication; a pure emitter extraction should retain the same number of primitives and draws. Device checks are not executed in this pass.

## 5. Codex handoff and remaining second-pass work

VAL-01B recommended narrow assignment: read this audit, confirm current main has not changed relevant source, capture fresh exact fixture values while original models are intact, introduce one focused library helper using existing geo, migrate only the WC strokes (or owner-selected stage pilot), keep local authored parameters, run focused parity/startup tests, document authoring/load order and report differences. No runtime new registry, buffer, event loop, geometry simplification or sweeping model moves. Keep expensive visual verification for owner/ChatGPT follow-up. No new asset or new signage appearance.

Before marking VAL-01A complete: second-pass trace authoritative catalogue aliases, seat presets, all call sites and non-model consumers; inspect remaining large facility, title, transport and ride builders for missed exact duplicate recipes and record specific parameters for any newly confirmed candidates. Verify script/cache/standalone dependencies, check concurrent main changes, and capture/execute the actual baseline (can be grouped with 01B to conserve Codex tokens). First-pass source audit is not a completed executable parity gate.

**Verification limits:** GitHub source and tree read through connected repository access; local git network resolution failed, so no checkout, Node test execution, screenshots or device profiling. Existing test values above were read from source, not measured. No production source changed. Roadmap phase status intentionally remains planned until the outstanding audit/baseline work is resolved.


## 6. Second pass — building architecture and human-scale standards (2026-12-15)

Source reviewed: main at `68723a0627df5e02183c198ee5bd85a28aef74b2`. This expands VAL-01G with the owner's requested wall, window, door and roof audit. No production geometry changes. Keep the original parity gate; future art consistency changes require separate approval.

### What is already shared?

Universal Toilet versus Security Office: both use ParkGeometry.box, but do NOT share a complete wall/facade assembly. Universal restroom (facilities.js:29–60) uses separate .20-thick rear/side/front wall pieces around a recessed forecourt, plus slab and gable roof. Current security headquarters (856–931) uses a solid navy lower building volume, trim plinth, taller central volume, layered flat roofs and decorative external glazing/monitor details. Preserve their separate shell topologies: replacing either with a hollow room or generic solid block would change geometry. These models are not physical interiors or navigation meshes.

Staff welfare is the strongest existing pattern. staffWelfareShell (416–449) is used by Canteen (8×6 world units), Academy (10×8) and Staff Restroom (4×4). Building dimensions and wall heights vary independently of the fixed door (1.30×2.12 frame; 1.10×1.98 pane). Canteen/Academy share fixed 1.00×1.22 front windows; Staff Restroom uses .56×.42 high privacy windows. Academy adds more windows. This is precisely the desired principle: grow the building or add window bays rather than scale the individual window.

The existing geometry.js:36 roof primitive emits two slopes and two gable ends with ridge parallel to Z; already used by restroom, outhouse, restaurant, kiosk, balloon/umbrella shops, maintenance/recycling halls, legacy staff buildings, splash pavilion and title art. Do not duplicate it. It does not include eaves, parapets or roof trim. staffWelfareShell already emits a two-layer flat roof and entrance canopy.

### Window inventory (existing source dimensions, in world units)

One tile = 2 world units. W×H below is outer frame where present; for side windows width runs along the facade. These are authored values, not measured rendered bounds or new prescribed sizes. Preserve all offsets, colors/materials, depth, order and positions.

| Consumer | Existing recipe | Family |
| --- | --- | --- |
| Universal restroom, facilities.js:38 | .63×.42 high panel, y=1.78, depth .055, raw color, no separate frame | Small privacy panel |
| Staff restroom, 431–433 | .56×.42 frame at y=1.72; .44×.32 pane at y=1.77, raw color | High privacy |
| Canteen/Academy, 426–430 | 1.00×1.22 frame; .85×1.06 glass; horizontal bar .87×.045; y=.83/.91/1.41 | Existing shared standard office |
| Academy extras, 456–464 | Side 1.13×1.56, pane .95×1.38, bar; front 1.02×1.60, pane .84×1.42 | Tall office |
| Recruitment, 147–158 | Front .88×1.64, pane .75×1.48, cross bars; side 1.12×1.65, pane .98×1.48 | Narrow corporate |
| Research, 341–350 | Front 1.23×1.92, pane 1.07×1.74, horizontal bar; side 1.40×1.65, pane 1.24×1.50 | Laboratory |
| Premium restroom, 99–108 | Front .95×1.07, pane .80×.91 at y=1.83; side 1.14×.94, pane 1.01×.82 at y=1.88 | High framed privacy |
| Staff lounge, 229–235 | Frame 3.14×1.93 contains two 1.39×1.75 panes, above .56-high lower panel | Multi-pane picture window |
| Security Office, 892–908 | Front 1.17×1.75, pane 1.02×1.56, mullion and monitor inserts; side 2.14×1.55, pane 1.97×1.37, bar | Monitoring office |
| Legacy Security, 750–760 | Front 1.58×1.47, pane 1.42×1.31, bar and monitor inserts; side 1.64×1.02, pane 1.48×.88 | Legacy monitoring |
| Trauma Centre, 800–815 | Front 1.80×1.66, pane 1.61×1.44, cross bars and sill; side 1.90×1.54, pane 1.68×1.32 | Ward |
| Maintenance, 520–531 | Front 1.26×1.25, pane 1.08×1.11, bar; side 1.02×.92, pane .86×.78 | Workshop |
| Recycling, 586–592 | Front 1.05×1.07, pane .88×.91 and bar; side 1.85×1.48, pane 1.65×1.31 and bar | Industrial |
| Garden Restaurant, shops.js:115–123 | Front 1.42×1.70, pane 1.25×1.50 and cross bars; side 1.44×1.60, pane 1.25×1.44; raw colors | Dining |
| Space Science Center, shops.js:433–447 | Front bare pane 1.12×1.80 with top accent; side 1.60×1.60 with vertical trim | Exhibition |
| Skyloop, rides/coaster.js:57–61 | Local panel(X,Z,W,H); pane 1.45×1.08; frame W+.18/H+.18; two vertical bars and horizontal bar | Existing local assembly |

Repeated structure: frame box → pane box → ordered mullions → optional sill/thematic insert. Share emitter with named absolute-size presets; do not conflate bare panel, framed and multi-pane types. A raw hex pane and surface(...,'glass') are distinct render inputs, not interchangeable. Decorative panes do not imply real transparency or modeled interiors.

**Proposed future authoring guidance, not retroactive normalization:** privacy ~.45–.65×.32–.45 with high sill; ordinary office ~1.0–1.25×1.2–1.75; taller lab/ward/dining ~1.25–1.8×1.45–1.9. Large lobby/picture glazing deliberately uses multiple panes or an authored exception. These ranges derive from current art, not physical measurements or mandatory limits. Check against character and door proportions. Size openings independently of footprint; increase count and spacing on larger buildings, not window scale. Store outer frame, pane, sill height relative to floor and depth explicitly. Existing exceptions remain exactly as authored until separately approved.

### Expanded extraction matrix

| Priority / phase | Source / consumers | Proposed reuse and constraints |
| --- | --- | --- |
| P1 / G | Welfare, recruitment, research, trauma, security, restaurant | Framed window emitter with ordered optional bars/sill. First independent architecture migration: welfare office + research/recruitment, preserving each preset. Add privacy/monitor/picture options only for real consumers. |
| P1 / G | facilities.js:241–263 lounge, 419–425 welfare, 515–519 maintenance, 582–585 recycling | Single glazed door: frame, inset, vertical divider, handle, optional keycard reader. Exact geometry varies; no new access logic. |
| P1 / G | facilities.js:755–773 legacy security, 865–879 security, 811–832 trauma, 354–365 research | Double-door/lobby glazing family; preserve left/right panes, handle offsets, portals and transoms. |
| P1 / G | facilities.js:737–747 legacy security, 856–867 current security; welfare/recruitment/research/trauma/premium | Solid shell + plinth + layered slab roof common pattern; share ordered assembly with explicit heights, widths, offsets and materials. Do not hollow existing blocks. |
| P2 / G | facilities.js:29–60 universal restroom; 214–243 lounge | Segmented wall and recessed-front family distinct from solid block; only extract meaningful repeated multi-part wall/trim assemblies, not another box wrapper. Preserve wall gaps and terrace. |
| P1 / G | facilities.js:499–514 maintenance / 577–581 recycling | Ribbed roller shutter: frame, panel, ten ribs, safety trim. Maintenance widths 3.32/3.05, pane h=2.60, rib pitch .24; recycling widths 3.70/3.40, panel h=2.95, pitch .27. Keep safety lights/stripes/bollards local. |
| P1 / G | facilities.js:436–444 welfare, 175–183 recruitment, 370–380 research, 789–830 trauma, 860–867 security | Layered flat roof: eave/cap slab, inset finish, optional parapet pieces. Extract contiguous two-layer recipe with independent thickness; avoid uniform parapets. |
| P2 / G | Restroom, outhouse, restaurant, industrial halls, splash | Gable already shared through geo.roof. Consider eave+gable assembly only where exact repeated pattern warrants. Roof can grow with wall span; windows should not. |
| P2 / G | facilities.js:268–282 lounge / 283–301 recreation | Timber pergola/slatted canopy; preserve beam and slat spacing, color, supports and visible seating. |
| P2 / G | Research/Science Center, rides/coaster.js:73–84, miniature-railway.js:29–36, custom-coaster-station.js:48–88 | Dome, barrel, sculpted hood and transverse gable remain distinct. Railway manually emits ridge parallel to X, with two slope colors, unlike geo.roof. Preserve orientation and mesh order; no one-size roof generator. |
| P2 / G | Recruitment, research, trauma, security, restaurant | Planter, trim, vent/grille and sill assemblies: candidates; retain plant counts, materials and order. |
| P3 / G,I | title-diorama.js:235,316–325; environment/transport/security/mesh.js:30–43 | Film buildings already use box/roof; preserve film scale. Transport security wall follows compiled lane/wall bounds, not ordinary shell; keep layout and construction ownership. |

### Proposed library contract

Use existing assets/models/library/ with focused architecture/windows.js, doors.js, walls.js, roofs.js as meaningful consumer pairs emerge. These are proposed boundaries, not four empty modules required for VAL-01B. Keep asset-specific layout, positions, bay count, service/seat/port metadata, stage branching, materials and legacy presets with the owners. Helpers receive the existing geo and explicit local values; no separate renderer, building generator, catalogue, saved fields or per-frame work.

For parity, use exact ordered primitive arguments including face axis, outward offset and bars. Avoid replacing arithmetic with transformed local meshes unless exact shaded RGB/normals/order proven identical; front and side geometry must not be silently rotated after lighting computation. Prefer small families of meaningful assemblies, not an asset-ID switch or a generic list of box instructions. Future assets should select fixed-size styles, repeat modules with spacing or declare justified exceptions (shopfront, atrium, dome, privacy). Development-time validation may warn about invalid dimensions, overlap, blocked ports and questionable proportions; never auto-resize old art. No global height caps, material switches or actual interior simulation.

### Additional parity/dependency findings

Confirmed aliases in assets/definitions.js: restroom → universalToilet; lemonade → lemonadeKiosk; tree → shadeTree; flower → flowerBed; bench → parkBench; open_air_stage_legacy → open_air_stage (compact stage inherits the visual capability). Preserve separate legacy security/recruitment/lounge/ferris records. assets/registry.js:381 excludes save-only records from public catalogue, not from rendering. Test via actual item/visual registration.

Existing tools/audit-asset-heights.cjs provides CPU mesh probe, meshBounds and detail/profile sampling, including randomized scenery. Reuse where practical with existing model-mesh/scene test helpers; not a substitute for raw stream hashes or motion proof.

Architecture fixture additions: welfare canteen/academy/staff WC, public restroom variants, security current/legacy, recruitment/research/legacy, trauma/maintenance/recycling, lounge/recreation, restaurant/science, Skyloop/railway/splash/custom station where changed. Test four orientations, representative paving, applicable stage/preview and six detail profiles. Compare ordered vertex/delay streams, bounds, normals, material channel, depth offsets and unchanged service/seat/standby/port anchors; preserve title and environment consumers, static batches, preview profile restore. Verify management, POV, thumbnail and night lighting, use authoritative layout metadata for access tests.

### Handoff and remaining work

VAL-01B remains small: existing WC stroke pilot plus executable baseline capture, avoiding extra Codex audit work. In VAL-01G prioritize windows/doors first, then meaningful shell/roof assemblies and industrial fixtures as separately reviewable ChatGPT migrations. Existing phase IDs/order remain; no new dependency or implementation authorized. After parity, propose separately approved visual consistency pass with matched screenshots/character-scale checks for individual offending windows or toilet symbols, not automatic replacement. Large windows may be intentional.

Second pass covers detailed architectural builders, named catalogue aliases and height-audit dependency. Remaining: exact executable baseline, full call-site and primitive-by-primitive review of non-priority families, runtime/device tests. No actual visual size errors claimed without comparative rendering. No production art or gameplay changed; VAL-01A remains planned pending the executable gate.


## 7. VAL-01C migration record

Base revision `fd4c6e30e7fdf8cf2be8c475bad205be58eaba88`. One-pass furniture migration: library owns eight focused emitters, with explicit styles and materials; nine existing asset IDs/variants consume them. Existing compact stage outer transform, accessible platforms, restaurant plate ordering, lounge decorative props, title bench alias and moving railway carriage art remain unchanged. Premium Restroom and railway station share a two-layer block bench; restaurant and lounge share a two-cylinder pedestal table. Park, iron and picnic bench recipes remain distinct reusable prop types. No unrelated moving ride seats, pool table or environment shelter replaced.

Executed direct original-versus-migrated model-builder comparisons with actual production geometry, original authored stage/restaurant layout declarations, six detail/smoothing profiles, two nonzero origins and applicable direct construction branches (railway station-only): **156 exact matches, 12,967,920 finite numeric entries compared** (including position, normals, colors and material channel). Stage actor art and unaltered railway track/vehicle art are outside this direct check. Added a regression using original ordered Float64 fingerprints and the authoritative model items in Node. Full placed-model transforms, thumbnail and device checks still require CI/browser verification. Existing broad suite failures, including legacy mesh-delay and height assertions exposed by VAL-01B, are not addressed by this furniture-only migration; do not update unrelated baseline expectations to silence failures.


## 8. VAL-01D migration record

Base revision `efbda0f7f173355e4b46452b88bfd41ebf302d3d`. Expanded the shared signage library rather than adding a second font engine. Shared the identical 3×5 bitmap glyphs across welfare and lemonade, retaining independent legacy alphabets and isolated-cell versus merged-run rendering. Extracted Universal Toilet's existing male/female pictograms and four-sided pylon, plus framed panels and ordered rod-font traversal. Recruitment, Security Office, Skyloop, Splash, staff signage and lemonade static/price/fitout layers consume those helpers. Existing WC-only assets, all unique emblems and sign silhouettes, and the dynamic price variant provider/cache contract stay unchanged.

Executed direct original-versus-migrated model-builder comparison: **336 exact matches, 11,416,320 finite numeric entries** including vertex and returned delay streams; six detail profiles, two origins, applicable construction parts, Skyloop station-only, and four controlled lemonade price variants. Added an ordered Float64 fingerprint regression. Full placed-model transforms, track-specific Skyloop geometry, thumbnail rendering, live device checks and CI are not established by this direct test. No production art redesign or gameplay changes.


## 9. VAL-01E migration record

Base revision `c357b5e0b78e0d948fe06216d8ebe92e2d9f2518`. Shared static railing span library covers Kraken's major/minor posts, braces and both widths, Skyloop's rounded posts and emissive caps plus box rail/pickets, stage/railway/recycling shared rod-and-post spans, recycling pickets and tennis cross-bracing. Preserved the original point arithmetic, materials, primitive order and caller-owned gaps, track-delay ranges and light lookups. No new placement/collision/nav state. Permanent park perimeter, curved queue rails, title-film interleaved bay art and other bespoke trims were reviewed but not generalized: they have different geometry emission and layout responsibilities.

Direct original versus extracted fence source-block comparison, with the production geometry engine: **144 exact matches, 12,487,968 finite ordered numeric entries**, six detail profiles, four origins including non-integral coordinates; both Kraken widths, legacy stage layout, railway/tennis/recycling spans, representative Skyloop panels with deduplication and cap light and delay callbacks. This is component-level evidence, not full placed-model or rotated/preview parity. Focused fingerprints preserve these representative cases. Full scene, track profile/preview, browser/device checks and CI remain outstanding. No claims about FPS improvement.


## 10. VAL-01F migration record

Base revision `2e8d0ed5a67edb82d70ab8ca45d2fde425981444`. Shared vegetation library introduces seven cohesive emitters for tapered trunk/crown assemblies, rectangular/round planters, foliage rows, stem/leaf and stem/bloom assemblies and flowering shrubs. Migrated shade tree/maple/title tree, flower bed/roses/tulips/sunflowers/island, hedge/hedge row, pond reeds, recruitment/research/trauma planters and Skyloop/railway planting islands. Original pine/birch/palm shapes and shrub/grass/topiary silhouettes are kept, using the existing primitives; no redundant trunk/rod wrappers. Scenery-tools retains its API. Title/menu consumers continue using the injected shared tree and flower builders. No changes to random draws, sceneryAppearance, placement, growth meshes, shadow scheduling, catalogue IDs or simulation.

Direct comparisons of original versus migrated production geometry: **672 exact captures, 23,639,040 finite ordered numeric entries** across six detail profiles and four origins. Includes 456 full scenery/title builder captures (three title scales, all listed tree and flower types, shrubs, hedges, topiary, grass and lily pond), 168 full facility builder captures (recruitment/research construction parts, controlled empty trauma standby fixture), and 48 ride planting component captures (all Skyloop candidate planting islands with empty track-clearance fixture, including representative delay callback; railway islands). Existing real clearance logic and delay boundaries are unchanged; this is not full-track/placed-model/rotated-preview/live browser verification. Focused ordered fingerprints recorded; CI and device checks pending.


## 11. VAL-01G migration record

Geometry baseline revision `5e4e87a12e7888d95d1850b59629b5a7f0442ac2`. Four focused architecture modules: windows (22 fixed legacy framed presets, picture and station panel), doors (11 fixed door/leaf presets, industrial ribbed shutter), shells (solid wall/plinth pairs, layered flat roofs/canopies, eaved gables using geo.roof), fixtures (pergola slats, vent units, service counter and kiosk lamp). Model ownership stays in facilities, shops and Skyloop. Named fixed sizes and ordered material/anchor inputs preserve absolute geometry without a building-footprint multiplier. Preserve wall openings/solid vs segmented topology, current decorative windows, signage, access and service anchors, and all construction branching. Unique segmented shell walls, plain single panes, domes/barrels, shelving/cabinets and bespoke equipment are retained where no shared recipe is established. No new placement, collision, simulation, transparency, save fields or renderer.

Direct original-versus-refactored production-builder comparisons: **864 exact captures, 31,126,320 finite ordered vertex/delay numeric entries**, six detail profiles, four origins (including fractional coordinates), 600 facility captures (15 model keys and applicable site/station/track parts; controlled empty trauma standby list), 216 Garden Restaurant/burger/lemonade captures (authored dining layout; unpaved), and 48 Skyloop site/station captures (no track-specific geometry). A local welfare windows boolean shadowing the new module binding was identified during staging and corrected before parity. Focused regression fingerprints derived from the original builders; no baseline regeneration from migrated output. Concurrent profiler changes retained. Full rotated placed models, track integration, previews, live device checks and repository-wide CI remain outstanding; no measured FPS claim.
