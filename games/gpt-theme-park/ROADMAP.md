# GPT Theme Park — flexible development roadmap

PERCHANCE-01A — v0.5.652: implemented the shared simulation engine registry/session and Regular frame-driven adapter. The app calls the existing authoritative gameplay step once per running frame, with the original speed-scaled delta, legacy HUD checkpoint, event ordering and brain/Astra options. Debug tick, rendering, camera, overlays and ordinary audio remain outside the engine. Session lifecycle resets on valid park replacement, title return, pause and hidden document. No 30 Hz engine, selector, save-schema or deliberate gameplay change. Focused isolated source/adapter/lifecycle checks passed; full repository CI and live browser/device verification pending.

GUIDE-01D corrective follow-up — v0.5.651: v0.5.650 passed real Chromium Guide opening from title and in-game, but an existing browser still reported a no-op. Open the native dialog first; isolate Guide content, catalogue, requirements, statistics and milestone exceptions; show the actual diagnostic and permit a clean core-render retry while preserving main tab references. No cache/storage clearing or gameplay changes. Added fault-injection browser checks and corrected two wording-only upgrade assertions. Versioned app and stylesheet plus offline cache. Exact user-profile failure not reproduced; live verification pending.

GUIDE-01D follow-up — v0.5.650: corrected the missing separator between Land & demolition and Ride Prestige, which caused an undefined card and blocked both Park Guide buttons before showModal. Added explicit row validation and browser smoke coverage for both entry points. Synced all seven Visitors topics with current brain cadence, conditional sickness/medical risks, independently assigned traits, queue rules, progressive vehicle requests, visitor merchandise, memories and persistent thoughts. Two new charts read existing Prestige and arrival cadence definitions; all thirteen charts describe default settings, not measured telemetry. Exposed existing timing and memory constants without changing simulation policy. CI and live deployment verification pending.

Roadmap planning only — [Major Plan 14 — Perchance Plan](ROADMAP.md#major-plan-14--perchance-plan): revised PERCHANCE-01 into 01A–01D for a shared engine interface, preserved Regular engine, independent fixed 30 Hz Perchance engine, pre-load main-menu selection and baseline verification. Both engines share game state, providers, rendering and saves; only Perchance gets later intelligence changes, while crowd experiments remain independently selectable. Simplified Visitor Brain retirement is deferred to 01C; Astra remains available. ChatGPT can implement the ordered subphases; Codex is optional. All phases planned; no runtime, settings, save or game-version change.

GUIDE-01C follow-up — v0.5.649: synchronized all six Mechanics topics and added ten missing gameplay explanations. Staff retention, medical severity/recovery, maintenance policies/crews, toilets and waste, training/entertainment/attendants, research funding/checkpoints, Prestige, fleet settings, rating weights, utilities and weather read registered defaults or asset profiles. Corrected janitor recruitment text. Existing read-only Guide layout, save format and simulation behavior remain unchanged. Exposed existing staff configuration values for read-only Guide use; aligned script and offline cache versions. Added focused source-parity checks; CI and live browser verification pending.

GUIDE-01B follow-up — v0.5.648: refreshed shared tag descriptions and added 23 metadata-derived functional tags plus four missing facility classifications. Staff welfare effects now supply need tags; singular authored experience/exhibition aliases resolve to existing stable IDs. Seven Guide topic tabs reuse existing accessible navigation and display registry-derived counts and examples, including locked designs. Raw gameplay tags, service behavior and saves are unchanged; read-only tag IDs are cached per model. Added authoring/coverage checks and updated relevant legacy assertions. CI and live desktop/mobile checks pending.

GUIDE-01A follow-up — v0.5.647: refreshed the Buildings tab’s seven category overviews; the existing public catalogue supplies counts, grouped names, empty categories, unlock indicators and declared access summaries. Retains encyclopedia visibility including undiscovered designs, excludes legacy and linked add-ons, and moves existing detailed medical guidance to Mechanics → Staff & welfare. Corrected current and legacy Security Office descriptions. Guide, stylesheet and asset script URLs align with the updated offline cache. Focused registry regression added; CI and live desktop/mobile verification pending. No gameplay or save changes.

Compact profiler dashboard — v0.5.646: keep the existing 500px desktop Debug → Profiler width, fixed header/tabs, FPS/CPU/p95 and last capture GPU summary, live toggle, recording scope, Record 10s, Copy report and status. Independently scrolling keyboard-focusable timing and diagnostic-switch columns retain all existing readings and settings; Resource Monitor remains collapsible within the timing column. Short desktop viewports use available height. No changes to timing, capture scope, diagnostic flags, simulation, mobile availability or saves. Focused layout contract added; CI and real browser layout checks pending.

Simplified Visitor Brain — v0.5.645: the existing experiment now takes one current-surroundings sample per staggered five-second update. Cached destinations retain half-second validation, ride queue patience retains its one-second interval and movement retains its original cadence.

2D crowd hair colours — v0.5.643: the shared automatic/forced overview billboard now packs nine vertices (three triangles) per ordinary visible visitor or staff member in the existing single dynamic batch. The original clothing quad is unchanged; an attached top triangle uses appearance.hairColor or the existing hair field, with a dark-brown fallback. Updated allocation capacity, triangle counters, debug tooltip and focused regression for colour, geometry, selected detail and normal GPU resume. No new draw call, template, simulation or save data. CI/device validation pending.

Force 2D visitor LOD — v0.5.642: Debug → Profiler offers a default-off, transient override for the existing two-triangle orthographic crowd billboards at all zoom levels, independent of Astra and the Character LOD switch. Applies to ordinary visitors and staff; selected people retain detailed meshes. People rendering OFF takes precedence; perspective/POV and CCTV preserve normal detail behavior. Automatic zoom hysteresis is tracked independently so disabling the override immediately restores normal LOD selection. Reuses the existing overview upload path and its retained-atlas lifecycle; no simulation, save, camera zoom or new renderer changes. Compare matched Record 10s captures using lodUltraPeople, characterTriangles, crowd CPU, valid GPU execution and frame intervals. Focused regression added; CI/browser/device validation pending. Diagnostic experiment only; existing ASTRA-PERF-05 status unchanged.

UI — v0.5.641: the in-game pause menu opens the existing saved park grid via Load park. The pause dialog remains open underneath the browser and shared confirmation; cancelling returns to selection or the pause menu without changing the current park. Confirming closes both dialogs and invokes the existing park-load lifecycle, with explicit warning about unsaved progress. Title-screen loading remains direct; no save format changes. Focused regression fixture added; browser verification pending.

Ride waypoint experiment — v0.5.640: Debug → Profiler → Extended ride decision waypoints (experimental), default off and effective only with Astra on, skips the full next-action controller at eligible intermediate straight public-path tiles for visitors already heading to rides. Full checks at every fifth coordinate, turns, precise access tiles, destination, urgent needs, waste/rainwear, medical/security and invalid routes; live ride suitability, price and availability remain checked per tile. Preserve tile arrivals, walking offsets, route variation, movement cadence and existing event processing. No new saved fields, path cache or population scan. Detailed mechanics/visitor-focused capture reports `visitor.straight-ride-waypoints-skipped` alongside `visitor.node-decisions`; compare matched warmed captures. Optimized needs may flush less often by design; actual performance and behavioural parity pending. Focused source-level regression fixture added; CI/device checks outstanding. This is an optional experiment alongside ASTRA-PERF-03B/04A; existing phase statuses unchanged.

ACCESS-01C — v0.5.639: explicit queue-free public access foundation: validated immutable local exterior tile pairs, shared or separate markers, cardinal rotation, paid plaza seeding and connectivity resolution. Existing walk-up rides show a shared marker and receive best-effort public paving on placement/relocation; dedicated queue ports remain unchanged. Explicit layouts are restricted to non-catalogue service/carnival fixtures and legacy providers refuse admission until ACCESS-01D supplies independent doorway/egress motion. Corrected the ACCESS-01B routing fixture away from the exclusive map edge. No save fields or new per-tick work. CI/browser verification pending.

ACCESS-01D (planned): integrate explicit entry/exit and internal movement into shops, carnival and queue-free rides, preserving occupied exits. ACCESS-01E (planned): audit specialized facilities and migrate compatible existing providers without visual/layout changes. ACCESS-01F (planned): integrated rotation, relocation, save and browser verification; release authoring examples for public explicit layouts.

Resource Monitor — v0.5.638: implemented as an independent diagnostic extension to ASTRA-PERF-02A/04C, not a new runtime optimization or completion of 04C. See [README](README.md) for controls, resource coverage, report semantics and verification. Use a fresh-load baseline and repeat matched stationary/pan and long-session captures before changing cache lifecycles. Focused CI passed; full CI and device validation outstanding.

Camera HUD — v0.5.637: compass and zoom readout reserve space for visible bottom navigation/status controls, not the encompassing footer whose height changes with inspectors or catalogue panels. Active placement HUD clearance remains intact. Existing compass reset, zoom and 2D/3D indicator retained. No new per-frame work. Browser verification pending.

UI — v0.5.636: the saved park browser uses a responsive square-card grid (four columns above 820 px, three at medium widths and two at 600 px or below). Map names, park date, guest count and rating remain visible; long content can expand a card instead of clipping. Native radio selection, keyboard navigation, existing load/save behavior and compatibility are unchanged. Browser verification pending.

RES-UI-04 — v0.5.635: widen the shared Research & Development dialog from 960 to 1440 px subject to viewport limits; replace stacked category lanes with a bottom-up technology atlas, central decorative hub, registry-driven horizontal field branches and upward prerequisite ranks. Curved research/blueprint links distinguish satisfied dependencies; decorative category routes are separate. First view/reset fits width (bounded zoom) and anchors to the bottom, preserving pan/zoom, list view, concealment and purchase logic. No simulation or save changes. Browser verification pending.

UI — v0.5.634: Main-menu Load opens a scrollable, keyboard-selectable saved-park browser with park name, in-game date, guest count and saved rating (0–10 stars). Optional slot metadata records the live rating on manual save without changing the park schema or legacy keys. Older saves remain loadable and show unavailable rating until resaved; an empty browser offers Back. Existing map selection and load lifecycle are reused. Browser verification pending.

HUD-01D — v0.5.633: shared transient park action notifications anchor beneath the actual stats bar, with a compact rounded navy bubble, bounded width and pointer-transparent styling. Portrait phones also clear the clock. Reuse the existing HUD layout and resize observer; only measure when a notification is visible. Existing three-second replacement timing, title-screen fallback and separate research discovery notices remain unchanged. No per-frame work, gameplay or save changes. Browser verification pending.

RES-UI-03 — v0.5.632: non-blueprint research details use a compact icon/preview, effect and registry-derived application guidance, with plain cost/time text and no duplicate status or technology name. Retrofits use eligible building Upgrades → Install upgrade; physical add-ons use Place add-on. Existing unmet requirement links, research secrecy and blueprint purchase flow retained. No simulation or save changes. Browser verification pending.

HUD-01A — v0.5.630: mouse-capable desktop normal play centres the building categories and Favorites above a thin full-width bottom helper strip, with a separate right-aligned four-tool shortcut dock. At narrower desktop widths the shortcut dock moves onto its own row to avoid clipping. Hide redundant normal-play desktop camera buttons and hide camera rotation/zoom/presets in mouse placement; retain contextual Done, Rotate and other construction controls, touch layouts, IDs and handlers. CSS-only layout change; no gameplay, save or simulation changes. Browser verification pending. HUD-01B (visual styling) and HUD-01C (further contextual polish) remain planned.

Catalogue asset highlights — v0.5.628: extend the existing discovery glow to individual public asset cards using the same visibility-aware three gold pulses (or steady reduced-motion tint). Independent pending asset records wait until the matching canonical category card is visible, resume after rebuilds and scrolling, and reset with park lifecycle. No purchase replay, new polling, save data or simulation changes. Browser verification pending.

ACCESS-01B — v0.5.626: completed shared shop and carnival entry/exit selection via ParkModel.sharedAccess. Central-first frontage candidates are shared with placement markers and paving; connected historical edge tiles remain valid. Authored strict doorways retain their access constraints. One cached route per building, shop admissions snapshot their return tile, carnival reservations retain their connected outlet until drained. Local queue geometry, dedicated ride ports, saves and service rules unchanged. Focused isolated checks; full CI/browser verification pending.

RES-UI-02A — v0.5.625: visual research tree uses permanent field lanes, compact icon/thumbnail-first nodes, status markers, a small navigation toolbar and optional list view. Removed tree filters; overview funding field remains independent. Pending purchase shortcut centres the first pending design without hiding other nodes. Existing dependency links, secrecy, pan/zoom, research and blueprint transactions retained. RES-UI-02B (hover paths, discovery effects and zoom detail) remains planned. Browser verification pending.

Blueprint purchase simplification — v0.5.624: blueprint research details show one square icon-led acquisition button with its price, no duplicated acquisition row or building construction prices, and a quiet close link. Separate asset details and discovery-only engineering information retain their costs; affordability, requirements and one-time acquisition are unchanged. Browser verification pending.

Research blueprint polish — v0.5.623: shared research detail renderer gains reusable SVG blueprint, construction and owned icons, technical-grid preview art, cost/status rows and responsive acquisition feedback. Existing thumbnail secrecy, acquisition guards, focus and transaction rules retained. Short motion-aware entry animation; no ongoing animation or simulation work. Focused source checks passed; browser verification pending.

Visitor route cleanup — v0.5.622: Astra reuses graph-owned ordered reachable-neighbor lists and selects the same wandering hop without a second filtered array; public route selection reads registered provider route fields directly rather than allocating inspector label objects. Reduce repeated activity-profile lookups and routine deadline arithmetic. Graph replacement invalidates neighbor caches, Original non-Astra route selection remains available, and no scheduler or save fields are added. Focused isolated checks; full CI and live performance comparison pending.

Visitor brain cleanup — v0.5.621: Optimized mode reuses the existing 5 Hz cadence for routine thought and departure eligibility (up to one routine interval of ordinary timing variation), skips duplicate critical comparisons between needs integrations, avoids clean/dry dirt bookkeeping and shortens unchanged clean/dry environment cache checks. Critical duration, closure, explicit immediate thoughts and managed/no-needs stages retain their fast paths. Original and legacy numeric modes, movement and save contracts unchanged. No new scheduler or runtime module. Focused isolated checks; full CI and live CPU comparison pending.

Compact utility details — v0.5.620: keep live electricity/water totals in the preview column and move detailed demand profiles to a Utilities drawer using the existing exclusive building drawer lifecycle. Query only the selected building; format detailed profiles only when open. No tariff, metering, simulation or save changes. Focused syntax and utility section checks passed; browser verification pending.

Visitor entry preview — v0.5.619: Play as Visitor displays a CSS-animated cursor and glowing projected marker using the existing path/queue spawn validation. Invalid positions are red; right-click, Escape, selection exit and pointer leave clear the preview. Reduced-motion preference supported. No simulation, save or world-mesh changes. Live browser verification pending.

ACCESS-01A — v0.5.617: shared access markers and best-effort starter plaza paving for new and relocated frontage buildings. Existing ride ports and queues remain separate; markers identify current frontage candidates rather than overriding live routing. Reuse compatible public paving, do not overwrite obstructed or incompatible tiles, and charge normal paving costs. ACCESS-01B subsequently completed in v0.5.626; see the current entry.

Inspector detail polish — v0.5.616: reuse SVG symbols for ride metrics, condense optional attendant summaries, and move descriptor-generated operating controls into a shared Settings drawer. The Settings and Upgrades drawers share one lifecycle and positioning, are mutually exclusive and close on selection change. Stable controls, transactions and saves retained. Focused syntax and lifecycle checks; full browser verification pending.

Service terminology — v0.5.615: standard paid condition-restoration buttons for buildings and carnival games are labelled Service; critical breakdown repair approvals retain their repair wording. No transaction, eligibility, pricing or save changes.

Carnival inspector polish — v0.5.614: relocate carnival repair and open/close buttons to the shared header, hide on section deactivation, and rename Service to Repair with eligibility tooltips. Keep the existing carnival service transaction and restrictions; no simulation or save changes. Focused source and section lifecycle checks passed; full browser CI pending.

Inspector startup fix — v0.5.613: browser-smoke and startup CI on v0.5.612 identified a second duplicated suffix in the repair tooltip in shared-sections.js (v0.5.609). Remove it, retain eligibility and tooltip wording, and bump HTML/precache versions. All recently modified runtime scripts compile in isolation; browser CI pending. Use literal replacements (callback or slicing) when generating source containing dollar-quote sequences; parse every changed executable script before pushing.

Startup recovery — v0.5.612: remove the duplicated app.js suffix inserted inside the starter-paving price string in v0.5.610. Preserve the intended paid access seeding, Build more inspector registration and v0.5.611 middle panning. App syntax, unique startup/controller functions, literal app DOM IDs and HTML/precache references checked in isolation. Browser/full CI pending.

Middle mouse panning — v0.5.611: middle-button drag uses the existing camera pan gesture in all placement modes, superseding the old middle-drag rotation behavior. Left-button scenery painting and other construction gestures, wheel zoom, right-button orbit/cancel, keyboard R and touch rotation remain unchanged. No new settings, save or simulation work. Live browser and full CI verification pending.

Construction shortcuts — v0.5.610: queue-based new buildings use the existing paid queue and public paving transactions to seed their rotated entrance and exit before one rebuild. Existing public exit paths remain intact; blocked or unaffordable starter tiles are skipped without rolling back the ride. The queue tool stays anchored at the entrance/tail for normal extension. The shared inspector's Build more action uses the existing discovered catalogue eligibility and build-tool selection; linked add-ons retain their parent workflow. No save fields or per-frame work. Full CI and live desktop/mobile checks pending.

Building inspector header — v0.5.609: move the existing manual repair/critical approval, open/close and resume track controls to the shared header actions; replace visible footprint dimensions with the existing live ride activity. Section deactivation hides relocated controls on selection changes, and repair tooltips explain the unchanged eligibility guards. No simulation, finance, save or action changes. Live browser and full CI verification pending.

Building inspector polish — v0.5.608: shared 700px desktop inspector, compact header actions, one-line guest prices (default paid price at slider midpoint, legacy high adjustments retained), shutdown reasons in the status header, smaller ride statistics and side-by-side staffing/configuration where space permits. Unified native button styling and responsive drawer positioning; mobile stacks controls with touch-sized targets. Existing actions, price transactions, simulation and saves retained. Live browser and full CI verification pending.

Immersive animation authoring — mandatory three-layer scope in the [building creation standard](docs/building-creation.md): standard NPC animation, walking-POV-only cosmetic detail, and exact active human building/slot interaction effects. Reuse existing gates, sessions and bounded caches; preserve Test Your Strength and Water Blaster base effects. Documentation only; no runtime or phase-status changes.

Building inbound staff routes — v0.5.606: the existing person route SVG now combines routes of staff approaching/entering a selected building, including registered jobs, local sanitation/waste targets and welfare visits. Selection-scoped roster refresh at most every 500 ms, with live destination revalidation on paint. Individual person selection retains priority; no new pathfinding, dispatch behavior, saved data or background scans. Focused route and overlay regressions passed in isolated harness; live browser and full CI pending.

REG-02D — UI and roadmap regression maintenance: refresh seven test files for the active ASTRA plan and retained FOUND history, contributor prompt prefixes, medical catalogue metadata, asset height display, eleven Guide charts and current updates-panel escape priority. Keep source/generated parity, functional UI checks and cache alignment. Pre-batch CI: 264 of 351 Theme Park tests passing, 87 failing; REG-02C resolved build artwork, ground lights and water visuals. Remaining geometry and simulation assertions stay enabled. Post-batch CI pending; no gameplay changes.

REG-02C — Asset regression maintenance: update six existing tests for strict synthetic asset metadata, distinct synthetic coaster catalogue order, asset-local Outhouse historical sign probe, scoped water mesh revisions and the current nine-button build toolbar. Preserve geometry fingerprints, bounds, lighting validation and construction assertions; do not accept unexplained fingerprint changes. Pre-batch CI: 261 of 351 Theme Park tests pass, 90 fail; REG-02B repaired seven of eight files, with water visuals now reaching a stale revision assertion. Post-batch CI pending. No simulation or model changes.

REG-02B — Test harness maintenance: repair eight existing regression fixtures using current scene dependencies, production model facades, security camera helpers, contact-shadow pose input and a narrowly scoped orientation function extraction. Retain all existing behavior assertions; no gameplay or simulation changes. Latest pre-batch CI: 254 of 351 Theme Park test files passing, 97 failing; REG-02A calendar, catalogue order and debug time preview pass, Carnival now reaches an unresolved reservation assertion. Full post-batch CI pending.

REG-02A — Regression maintenance: update four test files for the Astra scene argument, extracted calendar UI owners, catalogue glow harness and WebGL mock clock. Retain all existing behavior checks, add catalogue group registration coverage; no game mechanics changed. Baseline CI: 250 of 350 Theme Park test files passing, 100 failing (104 failures before the previous ten commits). Remaining legacy and potential gameplay failures require individual triage; full CI verification pending.

Ride POV recovery (v0.5.604): shared perspective camera accepts the ride motion `right` vector and legacy `side` camera basis, rejects malformed vectors/non-finite positions, and falls back to upright orientation or retains the last valid position. The frame scheduler releases its running latch on render exceptions so Exit POV can invalidate and redraw. Focused actual-source camera and frame-loop regression checks; full CI and live ride acceptance pending. No simulation, ride motion, save or overhead-camera behavior changes.

Documentation review: [Building creation standard](docs/building-creation.md) reconciled with UTIL-02A, IMP-05A–D and the three live retail interiors, ASTRA-PERF-02C, and completed catalogue-aligned source migration. Authoring/verification guidance only; existing phase statuses and gameplay unchanged.

IMP — v0.5.602: Balloon Gift Shop reuses continuous walkable retail access, shared cashier, fold-back doors, signage and cached static immersive meshes. Four floor displays with 24 tied balloons (12 base, 12 extra), six rear balloons and seven ceiling garland balloons (37 interior total), foil hearts/stars, helium station, gift counter and unchanged rooftop silhouette. Local layout defines collisions and read-only live price. Stable definition, visitor merchandise transactions, capacity, prices, construction stages and saves remain unchanged. Isolated 48 geometry captures and construction delay counts passed; all eight immersive layers within 3,000 vertices. Full CI/browser pending.

IMP — v0.5.601: Umbrella Shop visual dressing adds three-tier merchandise racks, 54 compact umbrellas (24 base, 30 cached POV), eight long stock umbrellas, six open showcase/wall samples, shaped fabric, small mannequins, floor tiles and signage. Fold-back doors remove the former interior door obstacles. Four extra static immersive attachments are each below 3,000 vertices in isolated captures; no new simulation work. Existing material system remains opaque-reflective, and ceiling fittings are emissive art rather than new dynamic lights. All 48 geometry captures finite and within original envelope; live browser/CI pending.

IMP — v0.5.599: Umbrella Shop joins continuous player walking. Local interior, model and interactions share doorway, rack, case and counter collision. Restaurant and umbrella shop reuse ParkVisitorPlay.walkableShop; existing frontage, price and safe invalidation remain. Open double doors, merchandise props and shared cached attendant use existing geometry/POV foundations. Glass is reflective, not transparent; no NPC, economy or save changes. Focused isolated checks performed; CI and live browser verification pending.

IMP-05D (v0.5.597): Travelling visitors no longer block empty carnival stations. Arrived visitors retain priority; Water Blaster Race shares up to four slots with NPCs before the round starts. Busy messages identify occupancy, queue or result state. The white hammer outline also appears on unavailable targets. Capacity-aware `walkUpSlot` chooses a preferred free station or the first free station. All physically arrived guests must fit before the human can join. Travelling reservations remain intact. No join once the shared clock starts. The human stays first in the transient player array; mixed rounds charge each participant once, retain one timer and award the human the win if they fill the meter before expiry, otherwise the fastest NPC wins. Cancelling the human leaves paid NPCs in play. Existing NPC-only timing and strength scoring preserved. White silhouette identifies the target; green reticle means available. Full CI and browser verification pending.

IMP-05C (v0.5.590): Aim at the real hammer handle or head. Hold left mouse to start and charge, then release to strike; E also starts an available round. A white mesh silhouette shows the currently usable hammer. Desktop POV focuses the canvas instead of Exit POV. Shared `rayHit` accepts bounded authored world-space capsules, with existing point targeting as fallback. The strength provider uses its existing mallet grip and head anchors, plus head width/radius; direct-pointer admission retains ordinary availability, pricing and capacity checks, and keeps the player's current pose. Shared optional `highlight:{build,part}` selects one existing cached motion mesh for four white screen-space silhouette draws; no mesh upload, no outline in overhead/CCTV, no NPC changes. No full-scene occlusion raycast. Browser/WebGL appearance, full CI and FPS pending.

IMP-05B (v0.5.589): One Play as a Visitor button on desktop and phone. Mouse-look captures on entry or click, Escape exits to management, and the center crosshair highlights valid interactions. Aim and press E to play; hold and release the left mouse button over the hammer without leaving mouse-look. Phone walking remains available; mini-games retain desktop input. Existing NPC/staff follow POV, building walking surfaces, payment, and saves are unchanged. Player interaction uses the existing projected authored target within 24 CSS pixels of the viewport center, subject to existing range and facing tests; no mesh raycast. Hammer hit testing uses the existing projected handle/head segment at the crosshair. Browser pointer-lock loss exits POV; mouse-look remains locked throughout the hammer game. Live browser/device and full CI verification pending.

IMP-05A (v0.5.588): optional continuous building access extends the existing POV surface and registered NPC frontage index. Garden Restaurant and Test Your Strength opt in; shared player collision bridges only an authored opening to connected paving. Existing fixed attraction payment/session remains separate from walking; restaurant counter shows the existing meal price without purchase. Return to the prior public position on invalidation, or leave POV if paving is gone. Full A–Z shop signage is opt-in via `fullAlphabet` to preserve legacy art. No NPC navigation, simulation or save changes. Focused isolated movement and glyph checks passed; live browser/device and full CI verification pending.

RED-CROWD zoom tuning (v0.5.584): enter 2D overview at or below 4.5%, return to 3D at or above 5.5%. Preserves one percentage point of hysteresis and all existing LOD exclusions. No simulation or camera changes. Focused threshold checks passed; full CI and browser verification pending.

RED-CROWD zoom tuning (v0.5.577): replace the 4/4.6 CSS-pixel overview switch with the authoritative compass zoom percentage. Enter 2D at or below 7.5%; return to 3D at or above 8.5%; retain the previous mode between thresholds. Overhead only, Character LOD enabled, selected high-detail people and capture/POV exclusions retained. Existing billboard packing, 3D projected-size LOD, simulation and camera range unchanged. Focused boundary regression updated; live FPS and browser verification pending.

RED-CROWD HUD follow-up (v0.5.576): display authoritative zoom magnification and active 2D/3D mode above the compass; rotate only the needle, keep cardinal labels static. Existing camera limits, LOD thresholds and simulation unchanged. Focused tests passed; live UI pending.

Research window — v0.5.575: supersedes automatic tree fullscreen in v0.5.573. All three tabs share the normal bounded dialog size (90dvh desktop / 92dvh mobile); the existing maximize button remains available on every tab. Graph/list scrolling and independent design details retained. No research or save changes. Static source checks passed; live browser and CI pending.

Research workspace — v0.5.573: full-viewport tree with a single graph/list scrolling region and independent design-detail overlay; no Done footer. Research Centre shortcut is above the ordinary condition details; compact staffing distinguishes scientists physically at posts from assigned scientists. Existing research eligibility, secrecy, blueprint transactions, pan/zoom and saved state retained. Focused regression added; full Node and browser verification pending.

Cash HUD — v0.5.572: top cash balance and animated gain/loss display use whole dollars, truncating cents toward zero. Feedback follows changes to the displayed balance; sub-dollar changes that do not change that balance do not trigger animation. Actual cash, ledger, prices and saves retain cent precision. Focused regression passed in isolated harness; browser CI pending.

Startup hotfix (v0.5.571): restored WILD-17A's required desktop Play as a Visitor button and added app literal DOM ID coverage. Prevents the null-element error that stopped initialization before map list and menu animation. No save changes; browser CI pending.

RED-CROWD-01–03 (v0.5.569): one camera-level extreme-zoom mode replaces tiny people with depth-tested two-triangle markers, bypassing individual culling, character templates and atlas batching; selected people retain high geometry. Normal view and POV retain current LOD/culling. No per-person visibility cache or scheduler. Shared zoom function halves sensitivity without changing camera range. Live browser/FPS acceptance pending.

Documentation — Immersive POV authoring now explicitly requires the shared cached attendant body, separate clothing and motion, reusable prop/effect geometry and cross-asset cache verification. No runtime changes.

IPD-05 — Shared immersive employees: Lemonade, Burger and Water Blaster now use one neutral cached 888-vertex body mesh, separate role-specific clothing and right-arm/held-item geometry, shared serving motion, and existing live service/carnival state. Opt-in stable-builder cache identity shares actual live buffers across asset types. Low retains 24 meshes (was 16); per-layer vertex and upload budgets unchanged; modular descriptors allow ten attachments. Isolated checks passed 138 layer captures (max 2,568 vertices), three preview demos and 20 draws with one shared body upload and release. Lemonade intentionally adopts the common body proportions; no normal building geometry, real staff, gameplay or mobile control changes. Guide viewer uses its existing independent context. Expanded regressions await CI and live visual/FPS acceptance.

IPD-04 review: immersive viewer stops safely on failed draws, suspends zero-sized viewports until resize, resets stale touch pointers on hide, and updates accessible mode labels. Preview capture rejects non-finite sample/pose values and respects animated-only layer semantics; detail uploads reject invalid/empty inputs. Prior v0.5.561 dedicated immersive, asset-viewer, thumbnail and startup CI tests passed; Pages deployment succeeded. New isolated viewer lifecycle harness passed 38 checks; expanded production-registry capture and GPU lifecycle regression checks await CI. Overall prior CI still has 100 failing Theme Park files, outside the passing dedicated preview tests. No gameplay or model art changes; actual phone/browser acceptance remains pending.

IPD-04 — Park Guide immersive model viewer: full-screen asset inspection gains an automatic Standard/Immersive toggle for registered detailed assets and optional Play/Stop animation. Existing touch orbit, pinch, keyboard and zoom remain intact. Burger, Lemonade and Water Blaster Race reuse their actual immersive layers, default prices and isolated demonstration clocks. Cached local buffers are transformed with shader uniforms; no per-frame mesh rebuilds, live park transactions, audio or visitor interaction. Standard thumbnails and triangle counts unchanged. Isolated actual-model, rest/active/winner pose, base parity, GPU upload and disposal checks passed with a mock WebGL context. Live desktop/mobile visual and full CI validation pending.

IPD-03C — Immersive Burger Stand: shared griddle with patties, extraction hood, preparation counter, finished burgers and serving trays, condiment bottles, cash register, framed BURGERS fascia, live guest-price menu and cosmetic uniformed attendant with a service-completion tray gesture. Six cached layers fit Low (max 1,596 vertices); Medium/High animate the serving arm. 36 detail captures, 72 exact base Burger comparisons and 36 exact existing Lemonade/attendant comparisons passed in isolation. No changes to normal geometry, simulation, access, saves, player interaction or mobile controls. Live appearance/FPS and full CI pending.

RED-THOUGHT-01 (v0.5.558) — implemented shared thought/status icon work reduction: 20 Hz routine projection, immediate camera motion, 10 Hz discovery and staff status, no temporary position map on routine paints, shared body-based head anchors. No simulation changes or new controls. Focused cadence/priority/pool tests added; live alignment/FPS and full CI pending.

IPD-03B — Immersive carnival atmosphere: hanging teddy prizes, decorative golden-ticket dispenser, cosmetic operator, live settled-lane splash and target glow, animated winner marker and nearby water/pump ambience plus one-shot winner chime. Uses shared cached props, read-only carnival state and existing 100 ms audio scan, capped at two water emitters. Low retains static props/operator; Medium/High enable animation. Original target meshes stay fixed; only hit accents move. No tickets awarded, new staff entities, gameplay, save or mobile controls changed. Isolated 54 detail-layer captures (max 2,376 vertices), 90 splash variants, 18 exact base mesh comparisons, audio event/synthesis and syntax checks passed. Live visual/audio/FPS, full CI pending. WILD-17 desktop interaction remains planned.

IPD-03A — Water Blaster Race immersive art: five static local layers add numbered consoles, detailed blaster fittings and hoses, drain trays, target facial accents and rosettes, meter trim and a lit fascia. Reuses shared prop/signage helpers and existing POV budgets. All 30 detail captures passed finite/bounds/determinism checks (maximum 2,202 vertices per layer); 54 base geometry comparisons matched exactly. No changes to NPC play, costs, occupancy, scoring, construction, save state, interaction controls or management visuals. Live desktop appearance/FPS and full CI pending. IPD-03B implemented subsequently; WILD-17 desktop interaction remains future work.

Catalogue glow visibility — v0.5.553: pending category and subgroup pulses are intersection-gated (at least half visible), pause while obscured by research notice/native dialogs or a hidden document, resume remaining animation time after tab rebuilds and never replay on park load. Grand fountain uses the existing Scenery / Water metadata and blueprint discovery reveal. No simulation polling or save changes. Focused regression covers visibility, overlays, rebuild, multiple discoveries and reset; full CI/browser verification pending.

Catalogue discovery glow — v0.5.545: existing research completion event highlights newly revealed public catalogue categories with three 1.4-second warm-gold pulses. Matching group tabs wait until first shown and resume rather than restart if rebuilt. Reduced-motion mode uses a 4.2-second steady tint. No simulation polling, save changes, blueprint replay or upgrade-only highlighting. Focused regression added; full CI and browser/device verification pending.

Sanitation balance — v0.5.543: outhouse dirt/use 4, universal 2, premium 0.5; closure remains at 35% hygiene. Base cleaning minutes 4/6/10 respectively; qualification hygiene targets 90/92.5/95/97.5/100%. Ground litter 2.5 min, vomit 5 min, default bin emptying threshold 85% of capacity (actual capacity and full marker unchanged). Toilet dispatch can still redirect approaching janitors but cannot interrupt active ground work or bin emptying; existing waste delivery, welfare and save behavior unchanged. Focused threshold, duration and dispatch eligibility checks passed in isolated harness; integration/browser verification pending. No visitor trait or waste generation changes.

VAL-01G rooftop fixture follow-up — v0.5.542: Maintenance Depot and Trauma Centre share rooftop ventilation geometry. A fixed 1.10 × 1.80 world-unit tilted solar panel mesh is available for future rooftop upgrades. No panels installed, electricity effects, research, save fields or per-frame work added. Future upgrade: use research-only discovery, mechanic installation, existing visual attachment registry and utility accounting. Balance and eligible roofs remain to be specified.

BREAK-VIS-01 — v0.5.540: breakdown presentation adds cached drifting smoke and reusable safety tape, sign and cone to the existing closure renderer. No access, repair, balance or save changes. Desktop/mobile visual and performance acceptance pending.

Reduction-first optimization — RED-01/02 (v0.5.539): implemented simpler character tessellation and flat clothing accents, and earlier LOD switching (40/16 CSS px). Existing 969 appearance/mobility/staff fixtures measured; ordinary standing walkers reduce ~8–10% by profile. No new production modules or runtime layers. RED-03 distant passenger protection completed (v0.5.544): remove forced high LOD for riders, seat bases and mobility equipment, preserve selected detail and existing transition rules. RED-04 completed (v0.5.550): settled overhead skips LOD decisions; 10 Hz zoom/perspective samples; reuse ordinary mesh entries and resolve special action frames once. RED-05 routine needs/exposure and early departure reduction (v0.5.556) implemented under existing frequency toggle; cooldown expiry conversion remains deferred for cross-provider parity. RED-06 ride checks and RED-07 temporary profiler removal remain separate proposed follow-ups. Live visual and FPS checks pending.

POP-SAVE-01 — v0.5.537: named population checkpoint preserves admitted guests and staff public-path positions and visitor progression. Managed activities replan through existing systems. Follow-up POP-SAVE-02: exact active queue, ride, indoor service and staff-job continuation plus exterior arrivals/transport, only after transactional lifecycle design. Existing saves remain compatible. Live stress reload verification pending.

Sickness balance — v0.5.532: conditional risk per completed ride for the existing 5% motion-sickness-prone spawn trait is 50% thrill, 5% gentle, 5% scenic and 5% children. Catalogue metadata takes priority over legacy appeal; unrecognized categories have zero risk. Each pending event retains its source ride probability for the existing delayed roll. No changes to animation, needs, cleaning, medical dispatch, save format or movement cadence. Nominal rates are 2.5% and 0.25% of all eligible ride completions respectively if riders match the spawn distribution; cancellations may reduce actual rates. Focused category boundary regressions passed in an isolated harness; live verification pending.

PERF-GPU-01A/B — v0.5.530: implemented asynchronous main-park GPU timing within existing ten-second profiler, with sample coverage, validity, P95/peak and bounded cleanup. No gameplay, movement/needs frequency or graphics changes. Next PERF-GPU-02 browser pacing diagnostics; PERF-GPU-03 matched isolation captures; PERF-GPU-04 evidence-led optimizations. Live browser/driver and CI verification pending.

SICK-02 — v0.5.529: three finite visitor bending and janitor mopping pose templates share the character mesh cache, existing LOD and CPU/GPU crowd batches. The visitor upper body bends around its waist without rotating feet or mobility equipment; a transient normalized progress signal follows the existing two-second sickness hold. Mopping uses the existing mop head and job presentation metadata, with both hands on the handle; ordinary carry and pickup poses remain unchanged. Motion-disabled and low-detail rendering use one static action pose. Shared thought and staff icon registries add persistent sickness and active mopping artwork. Improved vomit uses a deterministic, flat, tile-contained irregular puddle in the existing chunk cache. No changed probabilities, cleaning durations, movement cadence, save format, RNG or new timers. Focused visual regression added; full CI, live visual review and device performance verification pending. SICK-03 remains planned.

SICK-01 — v0.5.528: 5% immutable motion-sickness spawn trait; only completed thrill rides schedule one 0–10 simulation-second delay, followed by an independent 50% conditional roll. Pending guests continue public-path wandering before starting another managed activity; sickness holds movement for two simulation seconds and applies −5 happiness. The existing ground-mess registry places vomit on the physical public tile or bounded adjacent fallback, with 10 park-minute base cleaning and existing localized 0.40 mood drain; no new medical incident, dispatch, save format or movement frequency. Initial static decal is batched like litter. Transient events cancel on departure/medical hold or invalid activity; a full tile neighborhood skips the drop. Dedicated visitor animation/icon and final mopping presentation are SICK-02; debug trigger, profiling and playtesting are SICK-03. Focused regression added; full CI and live browser/device verification pending.

Carnival high striker visual polish — v0.5.527: fairground colours, shared decorative bulb spans and low fences, aligned single hammer pose (rest and strike), unchanged 2×5 footprint and gameplay.

Carnival expansion — v0.5.525: Test Your Strength (2×5), individual score target, animated hammer and rising puck, emissive stepped meter and success flash. Water Blaster Race retains competitive outcomes. Further formats and tangible prizes remain future work.

VIS-PERF-01C / medical risk balance — v0.5.524: existing immutable lifetime trait registry injects `injury-prone` independently at 5%. Only marked visitors enter the medical risk callback after successful passenger discharge; direct rideCompleted calls defensively enforce the same gate. Conditional defaults per marked ride exit: thrill 0.5%, gentle 0.05%, children 0.025%, scenic 0.01%; existing asset overrides and riskModifier apply to the conditional probability. Nominal population-average default rates are half the previous rates if riders have the same trait distribution. Ordinary visitors skip the medical RNG and profiler roll entirely. No per-step checks, no new save fields, no change to severity weights, manual debug incidents, existing active patient restoration, dispatch or care. As for existing spawn traits, restored patient objects receive derived traits during recreation rather than a persisted trait flag. Medical RNG progression intentionally changes. Focused tests updated; full integration/CI and device profiling pending.

VIS-PERF-01B — v0.5.521: rare trait-driven misconduct replaces population-wide security observation and weighted behaviour profiles. Existing lifetime spawn registry independently injects `misconduct-prone` at 1%; only marked guests receive staggered first checks within 30 park minutes and then 30-minute deadlines, with provisional 3% autonomous probability per eligible check before unchanged combined security deterrence. Ordinary visitors never enter spontaneous observation; no continuous witness index. Live witnesses are selected on incident context creation by a capped radius scan of the current population (up to eight, population order rather than old bucket order); rare worst-case work scales with population only on incident attempts. Explicit reports retain eligibility and deterrence without requiring the trait. Existing incidents, staff response, detection, family departures and witness effects remain; no new vandalism type, no movement change, no new save fields. Changed balance/RNG order is intentional. Focused checks added; matched park profiling and full integration/browser/CI verification pending.

VIS-PERF-01A — v0.5.519: tile-entry environmental exposure cache in `simulation/visitors/environment-exposure.js`. Per-visitor runtime snapshot reuses the existing scenery and cleanliness fields, deriving a shared physical tile key on entry. No revision tracking, time-based refresh, population scan or persistence; scenery placement/removal and rubbish/bin changes intentionally remain stale for a visitor until the next tile entry (including indefinitely if stationary). Activity eligibility remains live, and leaving the park clears the snapshot. Existing per-step duration-weighted mood loss, memory cooldowns, weather and needs/movement cadence are preserved. Existing direct field APIs still return live values. Detailed scenery timing now includes shared cache refresh; cleanliness timing retains eligibility and exposure application. Focused regression added; matched device profiling and full CI/browser verification pending.

Next VIS-PERF-01 follow-ups: matched exposure/misconduct profiling, then evidence-led departure and needs preparation review; no movement frequency changes.

SIM-PROF-02C (first pass) — v0.5.514: desktop Profiler master control defaults OFF per park session. Opening its tab alone collects no frame timing, samples or placement measurements. Enable live explicitly or Record 10s for a temporary capture that returns to the previous live preference; master control stops live and cancels an active recording. Last completed report remains copyable while off. Diagnostic gameplay/render switches remain independent. Configuration (including layout-sensitive canvas client dimensions) is captured once at start and once at completion, outside the measured CPU boundary, not every recorded frame. Existing counters and report shape retained. Full live before/after performance, browser and CI checks pending; no gameplay or movement/needs cadence changes. Next: matched lightweight and detailed captures; further scope splitting only if statistics remain expensive, then SIM-PROF-03 staff profiling.

Debug time of day — v0.5.513: fixed lighting preview presets and normal-clock restore in Cheats Overview, without changing simulation time or saving the override.

Person inspector polish — v0.5.511: Happiness receives a prominent first-position meter on both person cards. Shared styling only; rating and wellbeing logic remain unchanged.

Person inspector wellbeing — v0.5.510: shared positive-direction meters and consistent green/amber/red display in visitor and employee cards. Visual-only normalization; no gameplay or balance changes.

SIM-PROF-02B — v0.5.509: frame CPU attribution in the existing debug profiler. Register previously discarded CCTV/staff marker scopes; time frame setup, debug, construction, utilities, wear, statistics, audio, UI, animation, camera/link and metrics/bookkeeping work. Ten-second captures add `frameAttribution` with exclusive per-frame averages/totals/peaks/p95, scope counts, unknown IDs, parent/total over-attribution diagnostics and five slow CPU callbacks/long rendered intervals (preceding callback, not inferred GPU cost). Post-boundary callback work is separate; the last callback is excluded from that statistic because the report is already finalized. Browser work outside the callback and actual GPU time remain unmeasured. Existing raw visitor sampling is not extrapolated. Compact 500px two-column desktop Profiler; no gameplay, movement/needs cadence, RNG, save or graphics changes. Detailed spike output only on recording; diagnostics inactive when profiler is closed. Matched live capture, overhead comparison, full CI and device validation pending. SIM-PROF-03 remains next (staff mechanics); 04–06 unchanged.

Debug cheat categories — v0.5.507: Overview, Visitors, Staff and Park incidents submenus registered with stable IDs. Break a random ride implemented via the normal maintenance transaction; all other newly listed actions remain planned and disabled. Existing cheats unchanged.

Debug arrival controls — v0.5.503: compact Cheats layout, eight injection counts, five selectable stagger paces and independent arrival pause/resume. Existing safety and normal visitor mechanics remain unchanged.

Debug session timer — v0.5.501: desktop debug header tracks elapsed real session time from park load, across tabs and paused gameplay. Reuses existing debug lifecycle and frame cadence; no simulation or save changes.

SIM-PROF-02 — v0.5.493: capture-only visitor instrumentation expands the existing registry. Sampled timings isolate scenery, cleanliness/memory, weather exposure, security discomfort, core needs/accumulation, entrance screening, security observation, rainwear eligibility, departure checks, entertainment and waste. Exact scopes cover security incident updates/detection/deterrence, screening/weather updates, built-in activity provider ticks, ride completion medical checks and purchase decisions at actual shop/ride/carnival quotes. Exact quote outcome and existing entertainment/waste counters plus sampled positive exposures and requested (pre-clamp) environmental mood losses are exported. Sampled totals are not population estimates; nested timings (e.g. detection within security updates or medical roll within rides) must not be added together. Waste counters cover the main visitor loop, not every provider or staff operation. No behaviour, random draws, movement/needs cadence or save changes. SIM-PROF-03 staff, 04 balance/spikes, 05 optimization, 06 retirement remain planned. Keep the optional capture sink and registry removable; detailed measurements themselves have overhead.

SIM-PROF-01 — v0.5.491: development-only capture foundation under `debug/simulation-profile.js`. Existing Debug → Profiler → Detailed simulation mechanics (10s capture only), off by default; captured configuration fixes the opt-in for the recording. Stable registered timing/counter descriptors, rotating 1-in-32 visitor samples and exact staff dispatch pilot. Export `simulationMechanics` only when active, with measured sample totals/counts and no extrapolated full cost or double-counting in the original timings. No gameplay logic, movement/needs cadence, RNG or save changes. SIM-PROF-02 visitor mechanics (implemented), 03 staff mechanics, 04 balance/spikes, 05 evidence-led optimization and 06 retirement remain planned. Remove module/script/cache entry, optional profiler integration and clearly isolated injected probes when mature. Focused tests and browser/CI status reported with delivery.

OPS-03I — v0.5.479: shared unloading interval defaults to 0.4 simulation seconds per completed passenger. On-post qualification speed multipliers 1.2/1.4/1.6/1.8/2.0 apply including walk-up rides. Full-cycle and indexed rides hold their station until the pending manifest drains, preserving seated presentation. Independent fleets release completed carriers on schedule into a hidden logical dock manifest, preventing new boarding while pending exits drain but preserving existing launches and travel. Completed guests retain ride ownership until one-time discharge. Pre-dispatch refunds and stationary shows unchanged. Inspector and guide updated. No new saved state, pathfinding or passenger walking animation. Focused isolated actual-lifecycle tests passed all grades, closure, wheel and fleet with mock model dependencies; full CI and live checks pending.

RES-UI-04C — v0.5.478: discovery notices use a one-shot glowing entrance, model reveal, 24 edge confetti/ribbon pieces and two eight-spark bursts, using the ride celebration palette in the DOM rather than the 3D construction renderer. Effects clean up after 1.95 seconds or on dismissal, host change or park reset. Reduced-motion/game motion preferences suppress particles; original sound, queue and blueprint actions retained. Random mode shows Unknown research; explicit fields retain category labels. Focused actual-panel fixtures passed in isolation; full CI and desktop/mobile visual checks pending.

RES-UI-04B — v0.5.471: animated blueprint research overview, real progress, qualification-coloured lab posts (bounded display), checkpoint probability strip and latest outcome, plus a discrete investment slider and clickable tier labels derived from the existing funding registry. Slider previews cost/output while dragging and commits only on change. Research timing, costs, RNG, secrecy and saves are unchanged. CSS motion respects game settings, active research, dialog/tab visibility and reduced-motion. Focused actual-panel mock checks passed; full CI and live desktop/mobile verification pending.

OPS-03H.3 / LINK-UI-01 — v0.5.470: shared target-link overlay now serves CCTV and manual ride attendant assignment. Existing green 3D target outlines remain; reachable vacant rides display pulsing LINK RIDE markers, and a projected electric line follows the pointer or nearest visible target from the employee. Click/tap either a marker or a valid ride. One cached SVG renderer, shared hit testing, optional capacity badges, reduced-motion support and existing cleanup. CCTV retains live linking and connected/offline presentation; attendants retain paused assignment, exclusive claims, cancel/skip and saved intent. No simulation or save changes. Focused mock SVG tests added; browser/device verification pending.

RES-UI-04A — v0.5.469: the live Research overview labels undiscovered projects with their registered field (e.g. Unknown Shops & Dining research), including the actual active field in All Fields — Random. The project identity and artwork remain secret; the tree and locked catalogue remain unchanged. Focused actual-panel mock checks passed for category changes and idle labels; full CI and browser verification pending.

RES-09D — v0.5.467: daily funded project checkpoints now choose breakthrough, ordinary progress or setback using the existing seeded RNG. Active scientist reliability is weighted by contribution; qualification multipliers are 0.75/0.875/1/1.125/1.25 and setback risks are 12/9/6/3/1%. Each setback removes 5% of accumulated progress, at most twice per project; 100% work still guarantees discovery. Saved setback counts and latest outcome normalize backward-compatibly. The Research tab shows conditional current-progress odds and latest result. No staffing, centre limits, project selection, funding, blueprint or retrofit changes. Focused actual-module checks passed in isolation; full CI and live play pending.

VISITOR-SPAWN-TRAITS-01 — v0.5.465: A shared spawn-time trait catalogue gives 5% of new guests a lifetime immunity to nearby rubbish and full bins. They receive no surrounding-rubbish mood drain or noticing-rubbish memory, while ordinary guests keep their age-based sensitivity. Other traits can be added independently; disposal, sanitation and weather are unchanged. Stable salted rolls preserve simulation RNG order, and frozen flags are assigned once at shared visitor creation. Unselected guests share the empty flags object. Focused actual-module tests passed for distribution, one-time assignment, independent extension and cleanliness immunity; full CI and live play pending.

LITTER cleanliness sensitivity — v0.5.462: Children, teenagers, adults and older adults now react differently to nearby litter and full bins (0.25×, 0.50×, 1.00× and 1.25× baseline happiness drain). Each visitor varies by ±10% relative to their age baseline. Existing detection, memory, disposal, absolute mood-loss cap and park cleanliness scoring remain unchanged. The Park Guide and Visitor Lab use the shared balance. Stable per-guest variation preserves existing RNG order; no additional searches, timers, or save fields. Focused profile, exposure, cap and unchanged rating checks passed in isolation; full CI and live gameplay pending.

VISITOR departure recovery — v0.5.461: Visitors now use a gentler, continuous mood-based unhappy-departure chance and can try to satisfy severe needs before giving up. A bounded 60-second recovery opportunity uses existing food, drink, toilet and rest routing, with at most two new attempts and existing price, access and capacity rules. Other departure gates, ride queue patience and security screening remain in their existing owners. The Park Guide includes the new curve. The shared balance curve has 0% at 40% mood, 1.5% at 35%, 4% at 30%, 15% at 20%, 25% at 15% and 100% only at zero. Recovery state is session-only; existing decision cadence and public-path route ownership are retained. Critical-service grace accepts actual relief descriptors as well as legacy numeric effects. Focused policy and provider fixtures passed in isolation; full CI and browser playtest pending.

MENU-POV-06 pace refinement — v0.5.457: The cinematic coaster is another 10% slower, with a ten-second lap and an unchanged eight-second walk. The full course, banking, inversion and synchronized camera are preserved; the playlist now lasts 18 seconds. Only the shared course duration changes; the existing shot-local clock keeps the train and POV aligned on repeat. Focused timing and camera checks passed in isolation; live visual verification pending.

MENU-POV-06 pace refinement — v0.5.456: The menu coaster runs about 11% slower, completing the same steep climb, drop, inversion and banked turns in nine seconds instead of eight. The walk stays eight seconds, making the playlist 17 seconds. The camera and visible train stay synchronized on repeat while other park scenery retains its independent clock. Shared lap duration drives the shot; an explicit shot-local coaster clock prevents phase drift after playlist repetition. Track geometry, bank, lighting and gameplay unchanged. Focused timing and synchronization checks passed in isolation; live visual testing pending.

SPEND-01D — v0.5.448: Visitors discover the actual price at the facility entrance, not while choosing or walking. Shops and rides quote at successful admission; carnival travel reservations quote only on arrival, with the accepted charge protected until play. Price refusals use the existing need-demand reason and a bounded short per-facility avoidance cooldown. Critical food/drink needs can revisit a willingness refusal, but funds remain mandatory. Removed price-aware fallback scans, duplicate lookup work and pre-cooldown feedback formatting. Good value compares the accepted price with the visitor's tolerance at admission; Visitor Lab reports snapshot price-acceptance estimates separately from destination intentions.

FAC-CATALOGUE — v0.5.443: Facilities adds Transport, Industrial & Logistics, Hospitality and Guest Services as catalogue-only groups; Medical becomes Medical & Emergency with its existing stable key. Move the Information booth placeholder from Staff to Guest Services. All planned cards reuse the disabled future-item renderer; no asset definitions, prices, footprints, placement, research, jobs, simulation or save changes. Existing scrollable tabs keep the groups readable. New icons and offline shell versions aligned. Future implementation remains owned by GATE/medical plans and WILD-02/10/14 as applicable; guest services remain unscheduled.

SPEND-01A — v0.5.440: Independent guest prices use catalogue-relative percentage sliders and cent-accurate selling prices. Free defaults retain absolute pricing; existing overrides, accepted shop/ride quotes and saved revenue are preserved. Happiness-based willingness remains planned for SPEND-01B; no visitor decision changes in this phase.

SPEND-01B — v0.5.441: Visitors evaluate the actual catalogue-relative price at new activity decisions using their current happiness (−20 to +20 percentage points of tolerance). Food/drink and rides use moderate sensitivity, merchandise and carnival games higher sensitivity; urgent food/drink progressively relax refusal, toilets and zero-price defaults are exempt. Refused shops can fall back to the nearest eligible acceptable alternative using the same draw. No repeated price rolls during travel, queueing or service; affordability and existing accepted quotes remain authoritative. 

SPEND-01C — v0.5.445: Visitors show Too expensive after a real price-willingness refusal and Good value after completing a purchase at least 10% below its catalogue default. Shops, rides and carnival games share the existing thought bubble, inspector and five-entry experience history; memories identify the asset and exact offered/paid price and percentage. Feedback is visit-local, rate-limited by the existing 30 park-minute per-kind memory cooldown, and does not change happiness, spending probabilities, RNG or payment rules.

MENU-POV-06 inversion refinement — v0.5.437: The eight-second coaster cinematic now features a much taller climb, steep plunge, full three-dimensional vertical loop, and heavily banked turns. Rails, train and camera share the authored course; the camera and sky follow the ride's orientation through the inversion. The panoramic park, original walk, menu layout and gameplay remain intact. `assets/models/environment/title-coaster-course.js` owns the continuous Hermite course, precomputed distance/time table, parallel-transported banked frames and seat-local POV. The optional full camera basis is used only by the cinematic; normal gameplay culling retains its original path. The sky uses an approximate rolling compositor layer rather than a 3D skybox. Focused sampled course, inversion, projection, geometry and cache checks passed; browser appearance and FPS remain unverified.

MENU-POV-06 panorama refinement — v0.5.434: The cinematic steel coaster now climbs above a substantially larger park, with a wider ride-only lens, a more downward-facing camera, slope-weighted train speed, surrounding avenues, additional themed buildings, fountains, observation towers, spinning rides, trees, walkers and a distant landscape. The original title overview, eight-second walk, 16-second playlist and menu blend remain unchanged in timing and layout. The film footprint extends from roughly 82×70 to 128×120 world units. Three cached outer-district meshes and two shared spinning-ride meshes are only prepared for cinematic mode. The track, train and camera retain shared sampling; lens options default to the original 58° vertical FOV outside the coaster shot. Corrected the previous test's null/undefined reset mismatch. Focused title regression and sampled projection checks passed with actual tree geometry; live visual and FPS verification pending.

UI polish — v0.5.433: Normal-play desktop build categories, construction shortcuts and camera controls now occupy one bottom row from 1200 CSS px, with a compact variant below 1400 CSS px and a 1600 px maximum dock width. Catalogue/inspector panels retain their previous 1250 px cap. Smaller desktop screens keep a second camera row; mobile View toggle and focused-placement control relocation are unchanged. Browser/device validation pending.

MENU-POV-06 — v0.5.432: The menu cinematic now automatically alternates between the original eight-second park walk and an eight-second front-seat ride on the separate steel coaster, then repeats. The camera and visible train share the same track and distance-based motion, with rising and falling pitch and a changing caption. The original menu gradient, left-only blend and daytime effects are retained. Shared diorama track sampling drives rails, the three-car train and a front-seat camera. One bounded precomputed arc-length table provides smooth distance-based motion and lap timing; no new simulation, rendering loop or mesh uploads. The existing Next button toggles overview versus the 16-second playlist. Reduced motion retains the walk still. Focused timeline, camera alignment, geometry and cache tests passed in isolated execution; live browser appearance and FPS remain pending.

MENU-POV-05 refinement — v0.5.427: The inset cinematic is larger, with a left-only fade and crisp top, bottom and right edges. The original menu and body gradients are restored directly from the existing theme styles, rather than replaced with a new background. Sky, sunlight, animation and loop fades remain unchanged. Desktop stage is up to 84vw / 83.25vh, with a proportional 16:9 frame. Portrait stage is slightly larger and keeps a left-only mask. No JS, geometry, gameplay or rendering loop changes. Focused CSS cascade, mask and cache checks passed; live visual verification pending.

MENU-POV-05 — v0.5.424: The summer cinematic is now an inset widescreen background on the right, with feathered edges and a gradual left fade into the navy menu. Its loop fades into the menu colour instead of full-screen black. Portrait phones use a smaller upper scene. The original animated overview and live park are unchanged. The reusable cinematic profile opts into `layout:'inset'`; a single masked stage contains sky, canvas and projected atmosphere, with the existing frame owner automatically resizing the canvas to the CSS viewport. The stage uses display:contents outside the inset menu. Controls remain independent of loop opacity. Focused layout lifecycle, sun projection, fade and cache checks passed; live browser visual checks pending.

MENU-POV-04 — v0.5.422: The cinematic park walk switches to natural summer daylight with a blue sky, soft clouds and subtler sun rays. Perimeter fences, bunting, birds and extra visitors add life. Guests use relaxed distance-based pacing, foreground coaster trains travel faster, and detailed Ferris wheel gondolas carry two seated riders each and stay upright. A subtle moving-only directional screen blur adds a film effect. Original overview and gameplay unchanged. The reusable clear-day profile retains golden-hour for future shots. Motion blur is a directional SVG compositor blur, not temporal accumulation or velocity-buffer blur; disabled for static frames. Cloud artwork is embedded in the stylesheet and works offline. Film-only cached meshes and an independent continuous cosmetic clock preserve the original title draw order. Focused geometry, pace, cabin transforms, profile and cache checks passed; live browser appearance and GPU performance remain unverified.

MENU-POV-03 — v0.5.419: The optional cinematic walk now reveals a much larger, livelier park with tall trees, additional guests, a distant steel coaster, drop tower and spinning chair swing. Golden-hour directional sunlight, projected sun glow and rays, haze and a stronger cinematic grade use the reusable film profile. The original overview and live park are unchanged. The expanded district is lazily uploaded only for the cinematic, with cached static meshes, rigid motion and bounded cosmetic walkers (lower count on portrait phones). The golden-hour profile drives the existing directional shader and camera-projected screen-space rays, not volumetric lighting or shadow maps. Reuses the multi-shot timeline; one eight-second shot remains. Focused geometry, motion, lighting isolation, projection and cache checks passed; actual browser visuals, GPU timing and full CI remain unverified.

MENU-POV-02 — v0.5.415: The optional visitor POV now has a film-style letterbox, warm colour grade, subtle vignette, smoother camera movement and a soft fade through black. A reusable shot timeline supports different camera poses, timed fades and hard cuts; the original menu and live park remain unchanged. `ui/menu/cinematic.js` owns registered looks and validated multi-shot timelines (set fadeIn/fadeOut to zero for a hard cut); `title-animations.js` supplies the demonstration walk and `title-animations.css` owns film compositing. New scenes reuse the same camera and title frame owner. The first film contains only one eight-second shot. Reduced-motion mode uses a still frame without fades. Focused timeline, camera, profile reset and cache checks passed; live browser/device visual and GPU performance verification pending.

MENU-POV-01 — v0.5.413: Use the compact Next animation icon beside Export HTML to switch between the original animated park overview and an eight-second first-person walk through the demonstration park, fading at the loop boundary. The menu motion setting still applies; no live park simulation or save is involved. `ui/menu/title-animations.js` owns the registered shots, fixed path, fade and cosmetic time. The title frame scheduler and existing perspective camera render the same cached diorama; no extra RAF, world geometry uploads or gameplay state. Standalone export and offline script manifest remain aligned. Focused pose, loop, controls and scheduling checks passed; live device and browser checks pending.

MENU-NEWS-02 — v0.5.408: The What’s New newspaper icon beside Save opens a compact, scrollable release-note window without pausing the park. Click the same icon, the close button or Escape to minimize it. The pause menu no longer duplicates the shortcut; title-screen release notes remain. Supersedes MENU-NEWS-01’s pause-menu placement. Live layout and full CI verification pending.

Steel Viper Prestige IV station art — v0.5.401: Steel Viper has a sculpted serpent crest, sweeping armoured roof, gold-lit trim, fang portals and scaled façade panels. Its original footprint, track sockets, ramps, operation and saves are unchanged. Static mesh uses the existing geometry builder and 5.3 wu station envelope; no per-frame effects or new gameplay. Focused geometry generation: 2201 → 4004 triangles, finite vertices and translated bounds verified. Browser and device checks pending.

SPORT-01 visual polish — v0.5.384: Tennis Court uses the shared meadow material and grass palette around its blue playing surface. The registered visual ground mode `authored` suppresses automatic frontage paving beneath the model only, leaving public access, placement, existing buildings and paired activity unchanged.

SPORT-01 — v0.5.379: Tennis Court under Attractions > Sports, 7×11 tiles, $3,200, two players only, $5 per completed visit, 25 simulation-second match (adjustable). Shared paired-play session uses ATTR-01 experience preferences and browse claims, one central access tile, validated local approach routes, left/right walking, cached decorative ball, waiting timeout, safe drain and exact-once existing completion payment. No public navigation changes, new durable fields or scoring physics. Full CI and live visual verification pending.

EXP-MAZE-01 visual polish — v0.5.376: match Trimmed hedge and Long hedge foliage, use taller 1.74-world-unit crowns and 1.44-unit straight hedge widths, with connected 1.36-unit straight garden paths and grassy margins. Preserve the 9×9 footprint, authored corridor graph, entrance, movement, pricing and saves. Geometry-only change; live visual verification pending.

EXP-MAZE-01 — v0.5.372: Hedge Maze (Attractions > Experiences), Prestige I, 9×9 tiles, $2,400, 24 guests (max 32), $4 admission, 18–32 simulation-second baseline, 65% walking pace. Reuse ATTR-01 visit admission, capacity, pricing, needs, completion, condition and configuration. Registered local corridor grid compiles connected neighbours and exit pointers once; art and visible guest walking share it. Guests wander until their visit expires or closure/departure, then follow corridor edges back to the central entrance. No public navigation changes or new save fields. Focused tests added; browser/device and CI verification pending.

REG-01 first maintenance batch — v0.5.371: refresh nine existing regression files for documented queue spacing/tag changes, named lounge status, current shell/precache versions, ATTR-01 channels, missing geometry helper dependencies and signed-zero vector equivalence. Preserve lifecycle, geometry, save and other assertions; no test removed, skipped or production gameplay changed. Full CI determines which files now pass; unresolved failures remain active.

PATROL-01 refinement — v0.5.370: right-click and the existing Undo button share the last-point removal action; right-drag retains orbit and Escape/Cancel retain cancellation. Staff Management shades enclosed, actual path-certified patrol circuits with translucent even-odd fills; retraced spurs and two-point routes do not invent coverage. Role catalogue `patrolColor` is shared by outlines, fills, selected markers and roster dots (mechanic blue, janitor green, security violet, medic red, scientist pale blue, attendant gold, entertainer pink). Cached geometry and existing projection retained. No navigation or save changes. Isolated input/overlay/role checks passed; live device and full CI verification pending.

Steel Viper slope momentum — v0.5.402: opt-in shared Track Core speed-table compilation uses continuous slope targets (2.3 uphill at 60°, 5.6 flat, 22 downhill at 80° wu/s), forward acceleration 9 and gradual deceleration 3 wu/s², backward station braking 12 wu/s², station cap 1.8 and minimum 0.85. Actual drop speed depends on length, entering speed and station proximity. Fixed car spacing, powered climbs, old speed mode for other profiles, existing clearance policy and saved track data remain. Two bounded compile-time passes and temporary arrays; existing runtime progress lookup unchanged. Focused momentum and clearance fixtures passed in isolated JS; full CI and live device testing pending.

Steel Viper magnetic-coaster playtest — v0.5.400: existing profile limits relaxed: minimum bend radius 1.5 → 0.5 world units, pitch and continuous curve gradient limit 60° → 80°, maximum 3D pillar span 18 → 26 units. Height cap 36, minimum span 3, bank limits/rate, reversal and degenerate tangent checks, ground, land and structural construction clearance remain unchanged. Existing station/car/support sweep opt-outs remain. Motion speeds unchanged: uphill 2.3, flat 5.6, downhill 7.5, station cap 1.8 wu/s, minimum 0.85; the lead-car tangent selects the speed band and a precompiled time/distance table drives the fixed-spacing train. No gravity/energy solver, new loop, UI, phase or save fields. Focused synthetic hill checks passed; live gameplay and full CI pending.

Coaster support playtest — v0.5.395: Steel Viper now also sets `trainClearance.checkSupports:false`, temporarily ignoring the moving train's swept envelope against its own support pillars. Station and adjacent-car checks remain disabled from v0.5.383. Support placement, track/structure collision, ground, land, tangent and train length checks remain unchanged. Visual clipping is accepted for playtesting, not a physical clearance certification. Restore all three profile flags to true (or remove them) to reinstate strict checking. No new phase, UI or save changes.

Coaster clearance playtest relaxation — v0.5.383 (historical): per owner request, Steel Viper temporarily sets its existing train clearance profile's station and adjacent-car checks to nonblocking (`checkStation:false`, `checkAdjacentCars:false`). Both editor and operating compiler use the same policy. No new phase, UI, geometry, save fields or simulation loops. Visual clipping is acceptable for this playtest; green means valid under the relaxed policy, not physically collision-free. Ground, support, abrupt tangent, station fit/length, construction and ownership checks remain. Other profiles default to strict checks; restore the two flags to true (or remove them) to re-enable.

COASTER clearance playtest — v0.5.369 (historical, superseded for Steel Viper): Steel Viper opts into `trainClearance.adjacentOverlap:0.35` world units, a bounded tolerance of adjacent-car projected overlap only (strict default 0 for other profiles). Full ground, support, station and construction envelopes remain unchanged. Minor clipping is permitted temporarily. Four rotated tight-curve synthetic fixtures passed with the allowance, rejected under strict mode, and still rejected excessive overlap and narrow station clearance; live ride/device checks pending. Revisit the allowance after playtesting.

PATROL-01 — v0.5.367: extend the existing staff patrol intent to 2–12 distinct ordered public-path waypoints, closed back to the first. Set/Edit, Undo, Done and Cancel use the selected employee card; invalid/disconnected points are rejected without changing the assigned patrol. Existing two-point saves remain valid. Staff Management automatically opens the colour-coded, path-certified route overview with matching roster indicators and selected-employee emphasis; no new HUD toggle. Closing the window hides the overview. `simulation/staff/patrol.js` compiles path maps and compressed world outlines on assignment/network changes, while `ui/staff/patrol-overlay.js` reuses cached SVG paths and a single map projection transform; no render-time route searches. Shared welfare/job interruption and save fields retained. Initial maximum of 12 points; isolated route and overlay checks, full integration/device verification pending.

UI-CONFIG-01 — v0.5.362: shared building inspector layout correction. Generated operating settings span the full inspector grid, use compact responsive rows and the existing navy action styling, and can be collapsed. The common bottom inspector has a bounded width and viewport-relative height with internal scrolling and a sticky close/header; its preview no longer stretches with the content. Applies to all registered settings, not only rides. No simulation, setting contract or save changes.

QOL-01 — v0.5.307: initial construction convenience dock implemented (eyedropper, discovered asset search, recent ten selections, relocated existing bulldozer). Use the shared placement registry, catalogue cards, stable asset IDs and research availability; device-local history. Mobile/desktop smoke verification pending. Repeat placement, undo and other convenience features remain separate.

EXPORT-01 — v0.5.305: on-demand standalone HTML release export from the main menu, with inline classic scripts, styles and embedded release media; PWA lifecycle excluded. No save transfer or simulation changes. Verify offline launch, new park, browser storage and external editor compatibility separately.

Queue balance — v0.5.300: shared default queue tolerance multiplier increases from 1.5 to 1.875 (+25%) for every queued ride and age. Base patience, boredom, needs, appeal, abandonment odds/cadence, full-queue retries and attendant bonuses are unchanged. Existing queue visits retain their admission-time snapshot; newly admitted guests use the active tuning. Visitor Lab retains explicit overrides and now uses a 0.025 multiplier slider step for the exact default.

GUIDE-01A/B — v0.5.301: refreshed non-Assets Park Guide text for Guest Insights, ticketing, rating, finances, merchandise, ride attendants, shows, custom coaster development and maintenance. Six new static source-driven charts explain starting needs, hourly needs, stamina profiles, age modifiers, queue tolerance and accessibility. Shared accessibility metadata preserves spawn thresholds, pace and RNG order; existing SVG renderer supports signed values. No gameplay balance, Assets tab, milestone activation or navigation changes. GUIDE-01C completed in v0.5.310.

GUIDE-01C — implemented v0.5.310: Mechanics and Controls use the existing nested guide tabs with stable topic keys, preserving all cards and mount IDs. Condition legend is in Maintenance; construction shortcut help is current. Guide-only tab changes reset content scroll; mobile tabs scroll horizontally and topic navigation stays visible. Assets and Milestones content, visitor charts, gameplay, saves and other dialogs are unchanged. Focused topic coverage/navigation fixtures added; live device validation pending.

GUIDE-01C layout correction — v0.5.317: the Park Guide uses one viewport-relative fixed-size flex shell, with the existing Done button in a non-scrolling header, fixed main tabs and a single flexible vertical content scroller. Reserve the scrollbar gutter regardless of content length; sticky topic tabs and horizontal chart tables remain supported. Keep other dialogs and guide content unchanged.

Startup repair — v0.5.324: load Track Core before profiles, coaster construction and ParkModel in the classic browser script list and aligned offline precache. The previous order invoked the CommonJS-only require fallback in browsers and prevented scene/app startup. Extend startup regression to execute the authoritative initial script sequence without require, check model creation, and test New Park in the existing browser smoke. Existing coaster, tier, waste, shader and save mechanics unchanged. Browser/device verification pending.

## Shared instructions for every development phase

Before making any changes, read and follow the repository-root AGENTS.md and games/gpt-theme-park/AGENTS.md. Read any relevant standards and scoped AGENTS.md files referenced by those instructions, inspect the latest existing code, and follow their requirements throughout implementation and verification.

This instruction precedes every Arcade Ideas prompt, including the specialized CORE and VIS preambles. Existing plan-specific requirements still apply.

PWA-UPDATE-01 — implemented v0.5.263: main-menu Update & Reload checks the existing worker, waits for complete download, refuses early activation while other park windows remain and reloads only the requesting menu after controller change. Preserve saves, scope and offline cache isolation; real installed-browser upgrade verification pending.

Nexus MIG-04 infrastructure: scope-isolated offline cache namespace; no game mechanics or saved data changes. See [Nexus migration verification](../../nexus-roadmap.html#mig-04).

Status: v0.5.292. Fixed Carousel/Skyloop footprint overhangs and verified conservative operating envelopes. Staff Lounge visual refresh: relaxed garden retreat with existing footprint, rest capacity and legacy compatibility. SHOW-02 amphitheatre seating and curved apron. SHOW-02 visual polish upgrades the stage and chairs. CODEX-06A/B adds on-demand static model inspection. SHOW-01–03 review fixes stage shutdown, reserved wheelchair spaces and lazy pose uploads. SHOW-02/03 adds the buildable Open-air Stage and three cosmetic performers. SHOW-01 adds the opt-in stationary audience profile; first public show remains SHOW-02. OPS-03H.2 upgrades manual attendant assignment to full-height green selection boxes using existing asset dimensions and overlay batching; live visual verification pending. UI-ART-01 refreshes the bottom toolbar and completes dedicated public ride artwork, without changing toolbar layout. RIDE-VIS-02 extends central celebration arcs beyond wall removal; POV-MOTION-01 adds optional walking head bobbing for guests and staff. SHOP-VIS-01 redesigns Burger and Lemonade stand geometry and adds Burger's shared warm frontage light; no service, footprint or save changes. RIDE-VIS-01 adds one-time perimeter confetti during a newly constructed ride's first wall descent; renderer-only, placement-motion aware, browser/device verification pending. DROP-01 adds the Abyss Drop tower and reusable vertical-drop ride motion. LIGHT-02 adds cyan perimeter fixtures to Skyloop using shared ground-light metadata. FOUND-04D.1B offers optional staggered needs across existing visitor profiles in Debug, Original default; destination decision scheduling remains deferred. FOUND-04C.1 makes detailed visitor profiling optional and moves the GPU atlas budget into persistent Graphics settings (256 MiB default). In-park performance banner includes the loaded game version. FOUND-04A–C implement behavior-preserving visitor loop simplification and nested sampled profiling; D–E remain planned. Visitor contact shadows disabled by default on all devices; FOUND-03 instancing deferred at owner request. CHAR-GEO-01 reduces character-only tessellation and omits redundant polar faces; measured geometry reductions, device visual/performance verification pending. VISITOR-LAB-UI widens the desktop lab and prevents controls overlapping results. FOUND-02 simplifies shared crowd preparation and reports nested stage timings; device measurement pending. Park Guide buttons now share the original open-book symbol. LIGHT-01 startup hotfix corrects a reserved GLSL ES identifier in the shared vertex shader; preserve light tint decoding and GPU crowd shader derivation. Real browser verification pending. LIGHT-01 adds shared positioned, coloured multi-source ground lights and the first illuminated kiosk. GUIDE-UI-01 moves in-park guide access to the top-right toolbar. LIGHT-VIS-01 enlarges the two decorative lamp heights and matching nighttime ground-light radii. ICON-01–03 implement shared visitor SVG icons and meaningful-only overhead feedback. ORG-05 static dependency audit and regression guard added; full behavior parity verification remains open. GUIDE-VIS-01 introduces reusable guide subcategories and dedicated visitor documentation with default balance graphs. URG-01–03 implement shared gradual need urgency, early admission and Visitor Lab tuning. MENU-NEWS-01 adds the shared release notes to the pause menu. MEM-01–03 implement bounded visitor experience history, activity hooks and inspector display. CONSTRUCT-05 adds shared full-footprint foundations throughout timed construction. MENU-FIX-02 removes the conflicting menu motion veto, isolates the title frame branch and restores original walker appearance. LAND-VIS-03 fixes the ground-detail override using a separate unowned meadow material. MENU-FIX-01 makes title walkers more visible and separates menu motion from in-park decorations. MENU-01–04 enrich the existing title diorama with ambient rides, visitors, arrivals, scenery and motion-aware rendering. LAND-VIS-02 darkens and further desaturates unowned grass. LAND-VIS-01 distinguishes unowned muted meadow from the original bright owned grass. QUEUE-01 tolerance increased by 50%. QUEUE-01 implements actual-wait patience and individual queue abandonment. VISITOR-11 implements the simplified scenery enjoyment phase. KRAKEN-VIS-04 joins the tentacles to the enlarged mantle and replaces the deck with a recessed abyss and spiked enclosure. KRAKEN-VIS-03 enlarges the central Kraken head by 60% while preserving both footprints and motion. KRAKEN-VIS-02 rebuilds the Kraken as a menacing 12×12 sea-monster ride with save-safe compact legacy art. PATH-HINT-01 adds a compact desktop cursor hint for shared path placement; no placement or save changes. PATH-CONTINUE-01 extends public paving from each successful endpoint until Done or right-click. SCENERY-RANDOM-01 adds an optional square-scenery rotation and height variation mode with saved per-object appearance. All Fields — Random research mode implemented, using shared per-field work and weighted eligible candidates. RES-HIDE-01 hides undiscovered research and assets until revelation. RES-UI-02 adds a blueprint-style reveal, discovery sound, unread badge and acquisition history. RES-UI-01 adds visual research field cards, live progress and centre-screen discovery notifications. Asset hover labels add delayed registry-backed names and a softer shared selection outline. SCENERY-LINE-01 adds held straight-row scenery placement, rotated spacing, valid-slot previews and staggered Nature growth. NATURE-02 assigns the existing growth animation to all Nature-tagged scenery via a shared registry default; per-asset overrides remain available. NATURE-01 growth visibility fix honors the explicit placement preference and starts the longer timeline at the first presentation frame. SCIENTIST-01 enables scientist recruitment and shared staff behavior ahead of RES-03–05; actual lab work and wages remain planned. MUSIC-01–03 adds the empty soundtrack foundation and settings; MP3 content is deferred. Major Plan 3 RES-01 through RES-06 are implemented, including category discovery, funding and manual blueprint acquisition. RES-07 and RES-08 are implemented. RES-09–10 remain planned. WEATHER-01 implements calendar-driven seasons, a sunny-only weather registry, daily weighted selection, persistence and a compact HUD indicator; later weather visuals and gameplay remain deferred. CODEX-03 adds lazy registry-model thumbnails shared with the build catalogue. CODEX-02 adds asset metadata and shared selected-structure descriptions. Repeating 365-day park calendar starts May 1; future seasons and climate can consume the shared date fields without resetting elapsed simulation time. Connected ride queues display an automatic entrance arch at the guest-facing end; this is visual-only. CODEX-01 adds the main-menu Guide and registry-backed Assets tab. Ten Scenery catalogue groups and shared planned cards are implemented; existing scenery visuals and mechanics remain unchanged. Attractions catalogue groups and planned-item placeholders are implemented; only the existing carnival game is buildable. Shop catalogue groups (Food, Drink, Sweets, Clothing, Gifts, Photo Shops, Premium Luxury) are implemented; empty groups are reserved for future content. Facilities catalogue groups and reusable planned-item cards are implemented; planned services remain unimplemented. Ride catalogue groups (Scenic, Thrill, Gentle, Children) are implemented; Scenic is reserved for future assets. Existing ride mechanics are unchanged. This is a living plan, not a fixed feature contract. The Arcade card's Ideas menu mirrors the active major plans; stable IDs retain surviving local completion marks. Repo status below reflects implementation, not manual checkbox state.

## Inspiration

Bullfrog's Theme Park World (1999 / Sim Theme Park): expressive cartoon worlds, accessible management, guest happiness and attraction-level exploration. Original artwork and code only; take inspiration from the experience, not a direct recreation. Wobble Park's existing rectangle-path interaction informed Phase 2.1.

References: https://www.gamespot.com/articles/theme-park-world-ready-to-amuse/1100-2450701/ ; https://en.wikipedia.org/wiki/Theme_Park_World

## Completed original foundations

The original Living Theme Park development plan is retired. The title/menu, navy UI, responsive camera, path/queue/building placement, Skyloop and Splash Ride, visitor and road-arrival foundations, land expansion, scenery collections, public-paving compatibility, scenery randomization/rows, clock-driven lighting, saves and installable portrait/offline shell are established. Preserve their stable asset IDs, placement, saves and working behavior; do not reimplement them. Detailed visitor work belongs to Plan 2, research/staff/economy to Plan 3, attraction/transport/POV content to Plan 5, visuals/audio to Plan 6, architecture/save verification to Plan 7 and performance to Plan 9. Device and browser verification remains part of those active plans. The original detailed phase history remains in Git.

## Major Plan 1 — Code Organization & Structure

**In progress — 5 original phases + 4 asset organization phases (ORG-04 has 4 subphases)** · `gpt-park-code-organization`

Five original behavior-preserving technical passes plus four catalogue-aligned asset organization phases. Group unique building code by actual build catalogue category/subcategory while preserving shared foundations, gameplay, visuals, saves, performance and offline behavior. Codex handles only the Lemonade Stand foundation pilot; ChatGPT migrates remaining assets and verifies ownership.

The original Living Theme Park plan remains retired. This is a new path with new stable IDs; it does not reuse old completion keys. CORE (Plan 7), completed VIS and active PERF/GFX retain their existing ownership. Execute ORG phases in order; each phase must preserve behavior independently.

### Shared instructions for every ORG phase

Build upon the existing game rather than recreating it. This is strictly a behavior-preserving code organization pass, not a gameplay, visual, balance, feature or performance redesign. Preserve all existing functionality, public interfaces, asset IDs, save formats, settings, controls, deterministic/random sequences, timing, cache invalidation, draw order and desktop/mobile/offline behavior. Reuse existing folders and modules; do not introduce a bundler, framework, parallel engine, arbitrary file-size targets or speculative abstractions. Implement only the selected phase; inspect latest main and dependencies first, use small reviewable changes, and record actual tests and unresolved verification.

### ORG-01 — Simulation & track file relocation

**Implemented relocation in v0.5.221 — CI/browser verification outstanding** · `gpt-park-org-01`

- Inventory all current root files and their browser, CommonJS, test, documentation, asset and offline references before moving anything. Move existing modules unchanged except required paths: visitors.js and needs.js to simulation/visitors/; staff.js to simulation/staff/; rides.js to simulation/rides/; shops.js, facilities.js and carnival.js to simulation/facilities/; transport.js to simulation/transport/; track.js and track-core.js to simulation/tracks/; coaster.js to assets/tracks/. Reuse existing destinations and adjust only if the latest code establishes a better existing owner.
- Preserve Park* globals, exports, signatures, dependency order, RNG call order, navigation/queue logic, authored track geometry, save fields and timings. Update every inbound and outbound relative import, test harness, index.html script URL, park-sw.js precache, versioned references and documentation. Do not leave duplicate executable implementations or add new runtime layers.
- Run the existing simulation, track, facility, staff, save and offline dependency regressions and node core/check.cjs; compare seeded pre/post simulation results and verify startup. Record any unavailable browser checks; no new mechanics or tuning.

### ORG-02 — Rendering, audio, debug & UI file relocation

**Implemented relocation in v0.5.226** · `gpt-park-org-02`

- After ORG-01, move path-fx.js and scene.js into rendering/; audio.js into audio/; debug.js into debug/; park-guide.js into ui/guide/; style.css and navy.css into ui/styles/. Preserve their existing code and interfaces except path adjustments. Keep app.js and model.js as stable root facades for now, and retain index.html, park-sw.js, park-install.js, manifest and required public resources at their stable paths.
- Audit HTML, CSS url() and @import references, CommonJS/test paths, asset and sound loading, docs and service-worker precache. Preserve stylesheet order/specificity, script order, globals, audio URLs, WebGL resource ownership, shaders, render passes, caches, UI layout, input behavior and debug switches. Do not reformat CSS or revise appearance.
- Compare identical before/after screenshots, mesh/vertex/draw metrics, audio and offline cold/warm startup where available; run node core/check.cjs and focused UI/render/audio tests. Confirm installation scope and existing saves remain unchanged.

### ORG-03 — Model decomposition

**Implemented in v0.5.229** · `gpt-park-org-03`

- After relocations, audit model.js for independent ownership boundaries; preserve the ParkModel facade and CommonJS entry point. In small mechanical extractions, consider staff role/applicant data in assets/staff/, pure financial transactions in simulation/finance/, construction lifecycle in simulation/construction/, land ownership in simulation/land/, settings normalization in persistence/ and placement/world validation in simulation/placement/. Reuse existing owners where present; skip any extraction that would require redesign or create dependency cycles.
- Keep all data, constants, validation order, mutation semantics, transaction atomicity, errors, save migration behavior, stable tile/asset IDs and return values unchanged. Preserve initialization order and RNG sequences; use explicit existing dependencies without adding per-tick allocations or new caches. Update all consumers, test loaders, precache and documentation.
- Establish baseline fixtures and compare exact outputs before/after for construction, movement, demolition, finances, land, saves, settings and map restoration. Run focused regression tests and node core/check.cjs. Do not duplicate completed CORE registry work or implement missing gameplay.

### ORG-04 — Application decomposition

**Implemented in v0.5.230** · `gpt-park-org-04`

- After ORG-03, keep app.js as a thin composition root and extract only cohesive existing responsibilities. Complete the subphases independently in order; preserve event registration order, closure/state ownership, public callbacks and all UI/game behavior. No new controls, settings, simulation or scheduler optimizations.
- Before each extraction capture relevant baseline tests; after each update browser script order, CommonJS/test references, precache and documentation. Run focused regressions and node core/check.cjs. Stop if an extraction requires a behavioral change.

#### ORG-04A — Input & gestures

**Implemented in v0.5.230** · `gpt-park-org-04a`

- Extract existing mouse, keyboard, touch and camera gesture wiring into ui/input/ where safe. Preserve pointer capture, ordering, default prevention, drag thresholds, focus, camera/placement gestures and desktop/mobile parity; reuse existing controllers. Test all input modes and cancellation.

#### ORG-04B — Settings & HUD

**Implemented in v0.5.230** · `gpt-park-org-04b`

- Extract cohesive existing settings and HUD wiring into ui/settings/ and ui/hud/ or current feature owners. Preserve DOM IDs, exact presentation, preferences, storage keys, reduced-motion and audio behavior, update cadence, and event ordering. Test dialog lifecycle and saved settings.

#### ORG-04C — Placement & persistence wiring

**Implemented in v0.5.230** · `gpt-park-org-04c`

- Extract existing placement coordination into ui/placement/ and save/load orchestration into persistence/ only where natural; reuse tool registry and map-slot modules. Preserve preview/commit parity, all purchase checks, refunds, cancellation, slot behavior, save compatibility and existing UI. Test build, move, demolish, track, queue, save and continue.

#### ORG-04D — Runtime coordination

**Implemented in v0.5.230** · `gpt-park-org-04d`

- Extract cohesive frame scheduling and simulation coordination into runtime/ only if it can be moved mechanically. Preserve exact frame wake/idle rules, RAF scheduling, tick order, dt clamps, pause semantics, title rendering cadence, cache/revision ownership and profiler counters. Compare equivalent seeded state and profiler captures; avoid extra callbacks, allocations or background work.

### ORG-05 — Dependency audit & behavior parity

**Partial — static audit and guard added; full parity outstanding** · `gpt-park-org-05`

- Verified shell and precache inventory against the repository tree, stable scope/storage declarations, 60 documentation links and isolated frame-loop fixture (17 assertions). Added ORG-05 guard and source ownership inventory. No runtime implementation changes. See README for exact checks and remaining gaps; do not mark complete until full suite, baseline comparison and browser/device verification are recorded.

- Verify the final folder inventory and document the public entry points and responsibility boundaries in README.md and relevant scoped AGENTS.md. Audit all relative paths, classic script dependency order, CommonJS exports, HTML/CSS URLs, tests, docs, service worker scope and precache/version alignment; add lightweight static regression checks where useful to prevent missing references or duplicate runtime modules. Keep public launch URLs, save keys and installed PWA scope intact.
- Compare baseline and final seeded simulation, save round-trips, queue/ride/service/staff/research flows, construction, land, controls, screenshots and render metrics under equivalent settings. Verify desktop and portrait mobile, GPU/fallback, menu, debug, audio and offline cold/warm startup as tools permit. Run node core/check.cjs and relevant browser tests; report actual outcomes, benchmark variance and gaps, not inferred success.
- Do not repeat completed CORE/VIS work or optimize as part of this plan; any discovered gameplay, visual or performance issue belongs in its owning plan unless it is a regression caused by ORG. Mark only verified phases implemented, retain stable IDs and keep each change independently reviewable/revertible.

The catalogue-aligned asset extension builds on the existing ORG/CORE/VIS and shared visual library foundations. ORG-05 full parity remains outstanding; preserve that status. No requirement to finish unrelated device audits before the isolated pilot, but verify its relevant baseline first.

### ORG-ASSET-01 — Catalogue-aligned asset foundation & Lemonade pilot (Codex)

**Implemented in v0.5.567** · `gpt-park-org-asset-01`

- The Lemonade Stand pilot lives in `assets/buildings/shops/drink/lemonade-stand/`. See the [migration recipe](docs/building-creation.md#catalogue-aligned-building-folders).

- Build upon the existing game rather than recreating it. Read latest main, root/local AGENTS, relevant lessons and building-creation ownership contract; inspect only Lemonade, kiosk aggregation, existing registry and loading/test dependencies. Use assets/buildings/<catalogueCategory>/<catalogueGroup>/<asset-slug>/ (omit group for ungrouped categories), using actual registry keys; folder names are not save IDs. Keep public IDs, registration/order and legacy aliases stable.
- Extract only Lemonade Stand definition and visual ownership (normal model, immersive layers and unique motion; split files only where cohesive). Reuse existing shared primitives/props, shop service, visual registry and immersive engine. Keep existing category/model aggregators as thin composition adapters. Use current classic-script/CommonJS patterns; no new registry, loader, runtime discovery, framework, bundler, generated manifest or mass migration. Preserve exact geometry, bounds, construction, prices, service, pose callbacks and cache behavior.
- Update only affected script order, CommonJS paths, precache/version references and focused tests; prove the pilot via existing registration/startup, standard/immersive asset preview and motion parity checks, including default/offline loading and stable save IDs. Record unavailable live checks. Add a concise canonical folder/ownership recipe and one migration checklist to existing building-creation standard; AGENTS links to it and directs AI to requested asset first. Stop after one working Lemonade pilot; no broader audit or future phases.

### ORG-ASSET-02 — Shop & attraction migration (ChatGPT)

**Implemented — all five shops and six public attractions migrated (v0.5.583); integrated verification pending** · `gpt-park-org-asset-02`

- ORG-ASSET-02C/D — v0.5.583: all six public attractions now own catalogue-aligned definitions and models: Water Blaster Race, Test Your Strength, Open-air Stage (with its save-only legacy variant), Tennis Court, Hedge Maze and Space Science Center. Both carnival interactions are asset-local; original category/model/interaction entry points remain thin compatibility facades. Shared carnival maintenance settings, simulation, props, railings, performer pose bank and tennis ball cache retained. Isolated comparison of actual pre/post model sources passed 336 static geometry captures, 150 immersive layer/mask captures and 10 stage performer pose captures (61,482,600 numeric geometry values), using fixture park/carnival transforms and production geometry libraries; all seven definition records matched exactly. Added focused regression and updated load order/cache. Full CI and live browser verification pending. ORG-ASSET-02 source migration complete; ORG-ASSET-03 remains next.
- ORG-ASSET-02A/B — v0.5.580: moved Garden Restaurant, Umbrella Shop and Balloon Gift Shop definitions and models into their catalogue folders, completing the shop category (five shops). Preserved the concurrent Garden Restaurant terrace interaction module. Fixed the authoring-only CPU geometry audit to load building-local model scripts in HTML order. Direct isolated comparison passed the three migrated definitions and 144 production geometry/stage/profile/origin captures (5,284,512 ordered finite numeric values including construction delays); unrelated kiosk/attraction aggregators were stubbed only in that harness. Added pre-move fingerprints and a five-shop CPU audit regression. Full Node/CI and live browser/device checks pending. Attractions remain next.
- Previously — Burger Stand migrated to assets/buildings/shops/food/burger-stand/ in v0.5.568; other shops and attractions remain planned. Direct before/after shop definition, staged geometry and immersive output comparisons passed; full CI/live checks pending.
- Pilot review: ORG-ASSET-01 focused checks were reported passing; its GitHub Pages deployment succeeded, but the overall CI run failed. Retain outstanding integrated verification.

- After verified ORG-ASSET-01, migrate Burger Stand first, then other shops and attractions in small independently reversible catalogue-group batches. Co-locate unique definitions, normal/immersive geometry, motion and existing asset-specific interaction declarations where present; shared service, activity and interaction engines stay in their current owners. Preserve model aliases and use existing aggregators. Do not invent new behavior or placeholder files.
- Use the pilot checklist, focused asset/registry/preview/startup tests and required path/cache updates for each batch. Keep legacy variants or non-public linked add-ons beside the owning asset when appropriate; never expose them in the catalogue. Stop and isolate genuinely cross-system blockers instead of broad rewrites.

### ORG-ASSET-03 — Ride, facility & scenery migration (ChatGPT)

**Implemented — facilities, all ten public rides and all 25 public scenery assets migrated (v0.5.603); integrated verification pending** · `gpt-park-org-asset-03`

- ORG-ASSET-03L (Remaining scenery) — v0.5.603: Park Bench, Ornate Bench, Picnic Table, Garden Lantern, Tall Park Lamp, Garden Gazebo and Star Monument now own their definitions and authored models in catalogue-aligned folders. Keep the furniture and decor facades, environment bench/lamp helpers, parkBench alias, shared furniture and bench seating layout, common lamp pole and existing utility/light metadata. All seven moved definitions and 25 registration slots matched (previously imported definitions represented by unchanged sentinels); 36 pre/post geometry-command captures matched, including existing water/bin models and environment lamp. Loader/precache alignment checked. All 25 public scenery assets migrated; ORG-ASSET-03 source migration complete, full Node/CI and live browser verification pending. Next: ORG-ASSET-04 ownership cleanup and focused parity.
- ORG-ASSET-03K (Shrubs) — v0.5.600: Rounded Shrub, Trimmed Hedge, Topiary, Ornamental Grass and Long Hedge now own their definitions and authored models under `assets/buildings/scenery/shrubs/`. Keep `ParkShrubModels` and shared scenery palette, vegetation foliage rows, growth, placement, randomization and saved IDs. All five moved definitions and 25 registration slots matched (unmodified imported definitions represented by identical sentinels); 15 pre/post geometry-command captures matched. Loader/precache alignment checked. Full Node/CI and live browser verification pending. Eighteen public scenery assets migrated.
- ORG-ASSET-03J (Flowers) — v0.5.598: Flower Bed, Rose Planter, Tulip Bed, Sunflower Bed and Flower Island now own their definitions and authored models under `assets/buildings/scenery/flowers/`. Keep `ParkFlowerModels`, its `flowerBed` alias and environment helper. The original seven-flower arrangement is shared by rose, tulip and sunflower models via `assets/models/library/flower-planter.js`; species bloom art stays local. Existing vegetation, placement, growth, randomization and save IDs retained. All 25 scenery definitions and 15 pre/post geometry-command captures matched; loader/precache alignment checked. Full Node/CI and live browser verification pending. Thirteen public scenery assets migrated.
- ORG-ASSET-03I (Trees) — v0.5.596: Shade Tree, Pine Tree, Birch Tree, Autumn Maple and Palm Tree now own their definitions and authored models under `assets/buildings/scenery/trees/`. Keep the original `ParkTreeModels` facade, generic environment tree helper, shadeTree alias, registration order, shared vegetation recipes, growth, randomization and saved IDs. Isolated pre/post comparison passed all scenery definitions and 18 geometry command captures (including the shared helper). Loader/precache alignment checked; full Node/CI and live browser verification pending. Eight public scenery assets migrated.
- ORG-ASSET-03H (Water scenery) — v0.5.595: Stone Fountain (`fountain`), Grand Fountain (`grand_fountain`) and Lily Pond (`lily_pond`) now own their definitions and model builders under `assets/buildings/scenery/water/`. Original garden/decor definition order and decor model facade retained. Shared geometry, scenery placement, vegetation, utility metadata, unlocks and save IDs unchanged. Source extraction and loader/cache checks completed; Node/CI and live browser verification pending. Other scenery remains.
- ORG-ASSET-03G (Steel Viper) — v0.5.594: Steel Viper (`custom_coaster_station`) now owns its definition, station model and train model in `assets/buildings/rides/thrill/steel-viper/`. Both original model entry points remain compatibility facades. Shared track profiles, clearance, circuit compilation, procedural section art, motion, fleet operation and saved routes remain unchanged. Reversible source extraction and loader/cache alignment checked; Node/CI and live browser verification pending. All ten public rides migrated; scenery remains.
- ORG-ASSET-03F (Splash Ride) — v0.5.593: Splash Ride (`splash`) now owns its complete definition and station/boat model provider in `assets/buildings/rides/thrill/splash-ride/`. Preserved the existing definition order, active/idle/standby utility rates and dispatch water, fleet settings, route/save IDs and cached boat mesh. Custom channel geometry, water flow, construction, track profiles and fleet simulation remain in shared modules. Reversible source extraction and loader/cache alignment checked; Node/CI and live browser verification pending. Steel Viper and scenery remain.
- ORG-ASSET-03E — v0.5.592: Skyloop (`coaster`) now owns its definition, station/rail/train visual provider and fixed authored circuit in `assets/buildings/rides/thrill/skyloop/`. Existing visual and track entry points are compatibility facades; shared track core, presets, ride motion and save IDs remain unchanged. Source extraction and loader/cache alignment checked; focused Node/CI and live browser verification pending. Splash Ride, Steel Viper and scenery remain.
- ORG-ASSET-03D — v0.5.591: moved Cyclone, Abyss Drop and both Kraken layouts into catalogue-aligned Thrill ride folders. Kept the existing ride-motion providers, model entry points, definition order and save IDs. Skyloop, Splash Ride, Steel Viper and scenery remain planned.
- ORG-ASSET-03C — v0.5.587: migrated the two Gentle and two Children's catalogue rides (Merry-go-round, Ferris Wheel including the legacy variant, Mini Swing Roundabout and Little Meadow Railway). Their definitions and complete visual providers now live in catalogue-aligned building folders; the railway's independently authored circuit is local as track.js, with the existing track-preset entry point retained as a facade. All old ride model globals, save IDs, shared spinner/motion/track simulation and cached moving parts remain unchanged. Isolated comparison using production geometry/track libraries and fixture ride poses passed all 12 ride definition records, 240 static/construction captures, 60 previews (29,342,880 geometry/delay numeric values), 552 moving-part draw records, 88 railway samples and 200 timeline checks. Added focused source/CPU regression and updated model/track script loaders. Full CI and browser/device verification pending; no measured FPS change. Thrill rides and scenery remain for separately approved passes.
- ORG-ASSET-03A/B — v0.5.585: all fifteen public facilities now own catalogue-aligned definitions and models (seven staff, one medical, two security, three hygiene and two waste). All 19 definition records match before/after, including three legacy variants and the Staff Lounge Recreation Add-on. Existing registration order, aliases, shared staff welfare shell/sign, medical stretcher and rotating CCTV mesh cache retained; bin art uses its local model through the existing decor adapter. Isolated actual production geometry comparison passed 912 static/stage/profile/origin captures (29,292,480 numeric values including construction delays), four camera head poses and the shared stretcher. Fixture model data used for civic captures; unrelated staff/civic aggregators stubbed in hygiene-only harness. Added regression fingerprints, CPU audit coverage and cache/script updates. Prior ORG-ASSET-02 shop and attraction regressions passed in CI run 49693600052; 100 total failing files remain, matching pre-ORG-ASSET-01 baseline. New facility CI and live browser verification pending. Rides and scenery next.

- Apply the proven pattern in small catalogue-group batches for rides, facilities and scenery. Keep genuinely shared visual families, track engines, geometry, staffing, maintenance, research/upgrade registries, inspectors and simulation in existing shared modules; local files contain unique authored content and capability declarations only. A shared model may serve multiple asset definitions without cloning it. Keep legacy footprints/model IDs and linked add-ons compatible; non-catalogue infrastructure remains with its current owner unless a clear local owner exists.
- Use existing category keys and stable readable slugs, not UI labels or future placeholder groups. Avoid empty directories, compulsory index/animation/immersive files, or relocating shared libraries merely for symmetry. Repeat focused model/definition/preview/animation/startup and cache checks; defer substantial cross-system exceptions to a separately scoped Codex task only if needed.

### ORG-ASSET-04 — Ownership cleanup & focused parity (ChatGPT)

**Source cleanup implemented — integrated parity verification outstanding** · `gpt-park-org-asset-04`

- ORG-ASSET-04 — Ownership review and authoring consolidation: all 61 public asset folders contain definition/model modules; 133 building-local JS files and all 445 HTML scripts were present with unique URLs and matching precache entries at the audited head. Retained required compatibility facades and shared engines. Added a dynamic ownership regression, corrected the mocked scene loader to include local interior/train art, corrected the waste-facility selection in the scenery collection test, and replaced cross-V8 exact trigonometric command comparisons with a bounded 1e-12 numeric tolerance (strict command order, shape and nonnumeric values). CI run 49722777239 passed startup, offline and seven category migration tests, but reported 106 Theme Park failures including two floating-point checks and missing interior dependencies in mocked previews/coaster. Prior run 49693600052 had 100 failures; unrelated registry fingerprint, POV, time-preview and roadmap assertions remain outside this scope. No runtime gameplay change. Building standard consolidated around current folder ownership and active APIs; preserved detailed utility, construction, ride and gameplay contracts. New CI and live desktop/mobile/immersive/save verification pending; phase source cleanup implemented, integrated parity not yet signed off.

- Review migrated ownership and remove only proven obsolete adapters or duplicate implementations; retain needed public/legacy facades. Check catalogue IDs/order, registration coverage, aliases, classic/CommonJS loading, offline precache, docs and test paths with existing guards. Verify normal/immersive previews, construction, motion, saved legacy parks and desktop/mobile startup as available; run node core/check.cjs and distinguish baseline failures from migration regressions.
- Keep the existing registry as the catalogue source of truth; do not create a second taxonomy. Add a lightweight ownership check only if existing tests cannot cover the invariant. Record migration exceptions and final authoring recipe. No feature, balance, visual or performance redesign; no claim of FPS or token savings without evidence.

## Major Plan 2 — Visitor Life, Families & All-Ages Park

**In progress — 14 phases** · `gpt-park-visitor-life`

A deeper, semi-realistic visitor simulation in 14 small passes, from shared happiness and age profiles to seating, restaurants, family outings and park-wide demand. Make a successful park welcoming to different ages and personalities without forcing the player to micromanage individual guests. Builds on the current visitor, ride, shop, transport and navigation foundations.

VISIT-01 — implemented in v0.5.266; maximum happiness extension increased in v0.5.269: VISIT-01: personal outing baselines are 180 simulation seconds for children and older adults (6 park hours), 240 for teens and adults (8 park hours), with ±60 simulation seconds (2 park hours) of individual variation. Current-mood extension is 0–60 simulation seconds above 40% happiness; global limit is 360 simulation seconds (12 park hours). Existing early-departure rules, needs profiles, RNG draw count, scheduling and safe provider exits remain. The Lab allows baseline values through 255 simulation seconds; short legacy presets retain a positive duration by narrowing variation at generation. Guide displays park-hour ranges and the existing simulation-second graph. No save schema or new per-tick work. Full CI and browser/device verification pending.

The original visitor foundation is already implemented. Existing visitors, lemonade, working rides, car/coach arrivals, route visualization and saved parks form the starting point. Plan 2 owns visitor needs, services, companion behavior and demand; other plans consume those shared systems. Each phase builds on current gameplay.

### Phase 1 — Shared needs & happiness

**Implemented in v0.5.10** · `gpt-park-visitor-01`

Shared rules now drive bounded needs, comfort recovery, boredom and wait discomfort. Rides and completed shop service apply one-off effects through the same module. A resting rate is available for Phase 6 seating.

- Extract reusable, tunable visitor need and mood rules from simulation/visitors/visitors.js and existing ride/shop effects. Keep hunger, thirst, toilet need, stamina, boredom and happiness on 0–100 scales; comfortably satisfied needs gradually improve happiness, while unmet needs and prolonged discomfort reduce it. Apply time-based rates appropriately while walking, waiting, riding and resting; avoid double-counting service bonuses.
- Keep lemonade's existing thirst relief and ride enjoyment working. Add a shared need-relief and happiness-event API so future facilities use stable service definitions rather than hardcoded visitor rules. Test healthy vs neglected guests and different simulation speeds.

### Phase 2 — Age profiles & individual personalities

**Implemented in v0.5.24** · `gpt-park-visitor-02`

- Use the existing Child, Teen, Adult and Older adult age groups with data-driven tendencies for pace, activity intensity, stamina use, recovery, thrill preference, appetite, patience and preferred outing length. Apply profiles consistently to car and coach arrivals after their ages are assigned.
- Children often favour play and repeated activity, teens often seek excitement, adults balance rides and breaks, older adults often favour gentler activities and longer rests. Vary each individual's traits substantially; age is not a disability or an absolute restriction. Keep mobility/access needs independent and preserve accessible ride seats.

### Phase 3 — Purposeful visitor decisions

**Started — activity providers in v0.5.91** · `gpt-park-visitor-03`

Shops, rest, carnival games and rides use an ordered activity interface. Each provider still owns the attractiveness and availability rules for its own destinations.

- Replace random ride choice and short fixed wandering timers with a lightweight utility-based activity selector: score reachable opportunities by urgent needs, personal interests, walking distance, affordability, queue length and expected enjoyment. Keep current path graph and cached destination maps; stagger decisions and commit to a sensible target with cooldowns.
- Let guests explore, reconsider unavailable destinations and return to activities after a break. Explain the chosen goal and reason in the existing live visitor card; avoid per-frame destination searches and rapid target switching.

### Phase 4 — Happiness-based departures & visit duration

**Implemented** · `gpt-park-visitor-04`

- Replace the current universal short patience deadline, two-ride limit and abrupt low-mood cutoff with tunable visit intentions, a grace period for reaching services and periodic departure checks (initially every five simulation seconds). Happy guests tend to stay and repeat activities; unhappy guests increasingly want to leave below about 40%, with very low happiness or extreme persistent needs causing urgent departure.
- Guests can also leave satisfied when their planned visit is complete, budget is exhausted or the park closes in a future schedule system. Track departure reasons and final mood; preserve safe exit routing and returning families. Tune time scales so expanded parks are viable and no guest remains indefinitely.

### Phase 5 — Reusable facility & service foundation

**Implemented — shared facility registry in v0.5.40** · `gpt-park-visitor-05`

- Extend the existing lemonade service and ride interfaces into a common facility registry with stable IDs, supported needs, eligibility, price, capacity, service duration, entry/exit points, reservation/occupancy and optional seat slots. Support free amenities as well as paid services, multiple need effects and clear busy/unavailable states.
- Reuse existing build footprints, path access validation, cached route maps, inspectors and safe demolition. Keep existing assets and save IDs; prevent double charges, stranded guests or leaked reservations when facilities close or are removed.

### Phase 6 — Functional benches & rest areas

**FURN-01 — Seated takeaway dining (implemented in v0.5.347; live verification pending).** Age-weighted bounded seating search, functional picnic tables, delayed actual consumption, modest seated bonuses and shared waste lifecycle. Existing amenity providers and needs system retained.

**Started — functional park and ornate benches in v0.5.40** · `gpt-park-visitor-06`

Benches, picnic tables and the garden gazebo now expose a shared Seating tag for future seat discovery.

- Give existing benches, ornate benches, picnic tables and suitable gazebo assets defined seat positions, capacity and a reusable resting activity. Tired guests seek reachable free seats, walk to them, sit, recover stamina and gradually improve mood, then rejoin the path.
- Allow older or low-stamina guests to take longer voluntary rests and people of any age to enjoy a break. Show seated visitors, occupancy and reasons in inspectors. Keep paths navigable and wheelchair spaces accessible; prevent seats being reserved forever.

### Phase 7 — Food, drinks & essential amenities

**Started — service demand and happiness windows in v0.5.67** · `gpt-park-visitor-07`

Food, drinks, toilets and rest have demand bars, live occupancy and missed-service counts with leading reasons. The right-side Happiness window shows average current and departing guest mood.

- Add snack and food stalls, a water/drink option and toilets using the shared service foundation. Hunger, thirst and toilet relief should affect happiness and future activity choices; support reasonable prices, waiting times, free toilet access and accessible entry.
- Make the compact catalogue distinguish food, drinks and amenities. Do not introduce complex inventories or mandatory staff yet.

### Phase 8 — Restaurants, outdoor dining & longer stays

**Started — restaurant and personal visit preferences in v0.5.68** · `gpt-park-visitor-08`

- Add a casual restaurant with a configurable seating capacity, shared service and table slots; allow adjacent outdoor tables or a connected patio to extend seating using explicit, validated links. Guests order, eat/drink, sit for a while, recover stamina, then leave or choose another activity.
- Indoor facilities vary stay duration around their baseline, families can share restaurant tables, and active guests lean toward quick counter service. Inspectors show table occupancy, queues and revenue. Closed venues clear queues while admitted guests finish their visit.

### Phase 9 — Play, thrill & gentle attraction variety

Play Area launched in v0.5.76 with the walk-up Mini Swing Roundabout. The category can expand to playgrounds, adventure climbing frames, trampolines, sandpits, ball pits and interactive splash pads.

**Started — appeal tags on existing rides in v0.5.12** · `gpt-park-visitor-09`

- Add reusable attraction tags and suitability metadata for play, family rides, thrill rides, gentle scenic experiences and entertainment; support appropriate height/age safety limits where relevant without excluding older guests by age alone.
- Introduce a small sample of each missing activity type, such as playground, gentle train or observation attraction, and use existing carousel, Skyloop and Splash Ride where appropriate. Children can alternate play/rides, food and recovery; teens may repeat thrill rides; adults and older guests choose activities they personally enjoy.

### Phase 10 — Families, companions & group outings

**Planned** · `gpt-park-visitor-10`

- Extend existing car family and coach group IDs with lightweight companion coordination. Create mixed-age families, adult pairs, older visitors travelling together and other plausible parties; choose shared outings when compatible, allow adults to accompany children, wait nearby, and reunite at a shared meeting point.
- Keep individual needs, mood and spending; use a shared group intent and sensible timeout instead of full multi-agent planning. Coordinate meal breaks, supervision, rest, leaving and return to the car without deadlocks. Coach arrivals can split into smaller parties.

### Phase 11 — Local scenery enjoyment

**Implemented (simplified owner-approved scope)** · `gpt-park-visitor-11`

- VISITOR-11: optional sceneryInfluence metadata (radius 1–16 tiles, strength >0–1) drives a bounded tile field in simulation/visitors/scenery-influence.js. The field rebuilds with the existing visitor network on layout changes. Walking visitors reduce only the boredom component of happiness loss by local influence × age-profile appreciation (children 0%, teens 5%, adults 25%, older adults 40% maximum). Influence falls with distance from the rotated footprint and sums to at most 1. No new needs, UI, save fields, pathfinding or accessibility mechanics.
- The original additional accessibility, crowd comfort and fatigue enhancements are deferred; no family dependency.

### Phase 12 — Queue forecasts & meaningful experiences

**Partially implemented — remaining 12A/12B deferred by owner** · `gpt-park-visitor-12`

- Owner-deferred: retain all existing queue patience, experience and urgency functionality; do not start 12A/12B until requested. Phase 13 is independent and may proceed first.

- Reuse QUEUE-01, MEM-01–03, URG-01–03 and ICON-01–03. Existing age/personality/appeal-adjusted actual wait tolerance, attendant modifier, safe queue abandonment, same-ride retry cooldown, five recent experiences, immediate mood deltas, needs urgency and visitor thoughts already exist. Do not reimplement or retune them as part of this pass.
- 12A — Live estimated waits: extend the existing ride/facility descriptor with a cached, conservative queue-wait estimate using real queue and pending riders, available seats/eligibility, remaining cycle/boarding time, dispatch policy and operational status. Use simulation seconds internally and convert for display. Refresh on relevant changes or bounded cadence; show unavailable/uncertain instead of fictional precision. Start with existing ride types; respect closures and later FLEET-04 multi-carrier operation through the same provider. Display in the existing ride inspector and use bounded preference-aware weighting in CORE-15 recreation selection only when estimates are reliable. No extra path searches, reservations, payment, RNG draws or per-guest queue scans; retain actual patience/abandonment as authoritative. Visitor Lab queue probability forecasts are not live waiting-time estimates.
- 12B — Optional MEM-04: verify existing bounded experience hooks and retry/cooldown behavior; if needed add a small, decaying preference modifier from genuine recent outcomes to existing recreation weights. Reuse the five-entry history; if a stable facility reference is needed, extend its structured metadata rather than matching display text. Retain existing lastRide/repeat weighting, no permanent blacklists or uncontrolled mood stacking, no independent visit-duration or memory engine. Default to existing behavior until measured balance supports the change; defer additional lingering mood effects if they overlap existing happiness/departure policy.
- Price/quality/value judgments are exclusively RATING-08, staff/service quality RATING-06/07, written reviews RATING-04/05. Feed genuine shared outcomes through the existing memory contract; do not duplicate them here. Test live queue estimates, full/closed/unreachable offers, no repeated failure, affordability, safe abandonment and existing seeded policy/needs behavior.

### Phase 13 — Live visitor insights & all-ages demand

**Implemented 13A/B — Guest Insights tabs, live demographics/activities, departures and evidence-based feedback; browser/device verification pending** · `gpt-park-visitor-13`

- Reuse the existing right-side Guest Happiness and Facility Demand panels, gate Overview/Rating/Reviews providers, ParkRating and ParkFacilityDemand. Current average mood, departure mood, live occupancy/capacity/waiting, missed needs with leading reasons, session departure counters/reasons and lifetime admissions already have authoritative sources. Do not build a second management dashboard, rating engine or demand system.
- Use the existing right-side Guest Happiness smile icon (`happiness-toggle`) as the single entry point to the expanded Guest Insights panel (`happiness-window`). Preserve its position, icon, toggle/close behavior, accessible controls and existing happiness content; update the tooltip, accessible name and panel title to reflect the broader scope. Use compact tabs within that same panel: Happiness (existing current and departing mood, default), Demographics (age counts/percentages, average mood by age, mobility/access needs), Activities (observed current participation by age where available), and Departures (recorded reasons and mean visit duration where actually measured). Add tabs progressively as real data becomes available. Retain the separate Facility Demand and gate management views; link to their authoritative data rather than duplicate their controls. No additional toolbar button, second overlay or change to visitor decisions. Aggregate only when visible and at the existing HUD cadence; preserve desktop/portrait mobile, focus, Escape and close behavior.
- 13A — Implemented in v0.5.290. Live demographic and activity snapshot: extend existing visitor stats aggregation only when the relevant panel is open, using the actual runtime age labels, mobility/access needs and observed activity/need stages; distinguish present guests from arrivals/departures and live counts from historical samples. Expose age-group counts/percentages, current activity mix, departure reasons and existing unmet-need/occupancy measures through cached shared selectors. No invented metrics, new per-frame crowd scans, persistent visitor histories or hardcoded age quotas. Use existing HUD cadence and retain compact desktop/mobile appearance.
- 13B — Implemented in v0.5.290. Actionable all-ages feedback: extend the same Guest Insights panel with compact demographic and activity summaries and evidence-backed messages (tired guests, repeated unmet needs, insufficient reachable capacity or unsuitable activity offers). Link to the existing Facility Demand panel, gate Rating and asset/staff inspectors as appropriate; do not infer preferences from age alone or present Visitor Lab forecasts as observed visits. Keep specialist panels authoritative. Optional shortage/comfort coverage overlays are a later opt-in enhancement only if cached spatial evidence and a useful player decision justify them; no mandatory new map renderer.
- Reputation and attendance changes remain RATING-02/03 and review summaries RATING-05; use shared metrics, not new demand formulas. Family coordination remains Phase 10. Test empty/mixed-age parks, missing providers, real counts and denominator handling, update cadence, filter/selection changes and portrait mobile.

### Phase 14 — Integrated visitor lifecycle & scale validation

**Partially implemented — existing seeded forecasts, regression fixtures and stress tools; integrated long-run validation outstanding** · `gpt-park-visitor-14`

- 14A — Extend the existing seeded visitor regression fixtures and Visitor Behaviour Lab with reproducible end-to-end competing-guest scenarios, not a duplicate prediction engine. The existing paired population forecasts (100–10,000 samples) predict next choices/queue abandonment, while Debug staggered spawning and profiler measure live crowds; neither alone proves complete visit lifecycles. Run bounded sparse/well-equipped, mixed-age, low-budget, long-walk and closed/full-service scenarios through the real simulation; add family coordination cases only when Phase 10 is implemented. Measure actual service/ride/rest completion, waits/abandonment, money, need/mood outcomes, departure reasons, accessible admissions and stranded/leaked claims. Preserve deterministic seeds, existing tests, stable saves and normal play.
- 14B — Consolidate balancing against existing Visitor Lab active/draft settings, CORE-15 integration/parity tests and RATING-09 economic balancing. Compare actual outcomes against forecast where meaningful; do not treat a probability estimate as measured activity. Change default tuning only for demonstrated issues, record before/after distributions and test normal game speed, pause/speed changes, closures and safe exit behavior. Avoid duplicating CORE-18 architecture audit or rating/economy tests.
- 14C — Reuse Major Plan 9 PERF-07 and PERF-07A profiling and Debug population controls for measured 500/1,000 live visitor scenarios, with 2,000–5,000 only stretch experiments as performance permits. Target 60 FPS on desktop at 1,000 as a goal, not a proven result; capture visitor/activity CPU, frame-time percentiles, routing where instrumented, draw calls/triangles, buffer/memory metrics, camera overview/close-up, graphics presets and separate actual phone results. Do not recreate a profiler, rendering optimization, population cap or transport scheduler; normal attendance remains uncapped under RATING-00/00B, physical transport limits remain. Record outstanding checks, run focused regressions and node core/check.cjs, verify saves, desktop/mobile and offline startup when possible.

## Major Plan 3 — Research, Staff & Park Operations

### STAFF-UI-01 — Staff management hub & visibility

- **STAFF-UI-01A implemented (v0.5.466):** consolidate Security, Cleanliness and registry-derived staff categories into the expandable right-hand Staff Management hub. Keep existing panels, filters, scope and maximize. Expose transient stable-ID all/role/off highlight selection; no render changes.
- **STAFF-UI-01B implemented (v0.5.468):** owner chose lightweight overhead tracking circles instead of glowing silhouettes. All/role/off comes from the existing hub; visible employees are projected into one clipped SVG path per role, with constant screen size and no extra crowd draw calls. Hide during conflicting tools/POV, maximize or modal states. Silhouettes deferred; browser/device and frame-cost verification pending.
- **STAFF-UI-01C implemented (v0.5.496):** medic and janitor job status icons extend the shared overhead status renderer; emergency priority and independent staff visibility unchanged. Routine work yields to needs; no gameplay changes. Focused checks and browser verification tracked separately.

**3 of 11 remaining phases implemented** · `gpt-park-research`

Build reliable staff job roles, research and park-management foundations first. Add independent staff shifts and working hours last. Reuse the implemented discovery, blueprint, retrofit, payroll, welfare and staff-job systems; do not rebuild them.

**Completed baseline (retired from the active task list):** RES-01–08 — unlock requirements, milestones, research UI/discovery secrecy, Research Centre and scientist recruitment/work, autonomous research and funding, blueprint acquisition, upgrade registry/effective stats/visual hooks, per-building save state, and paid Skyloop rapid-loading retrofit (v0.5.206). Former Plan 4 already provides mechanic/janitor/scientist recruitment, roster, patrols, shared needs, lounge breaks, shared job dispatch, ride breakdown repairs and research posts. Former Phase 6C is covered by RES-04/05; former Phase 6B retrofit work is covered by RES-08. These are existing foundations to preserve, not implementation prompts. Browser/device verification remains part of the final phase.

Reuse Major Plan 2 needs, facilities and visitor demand, and the existing `simulation/staff/job-registry.js`, `simulation/staff/research-posts.js`, `simulation/staff/ride-repairs.js` and `simulation/progression/retrofit.js`. Keep one staff dispatcher and one research/blueprint/upgrade engine. No new parallel payroll, routing, job or progression systems. Follow the building creation and staff jobs standards. Preserve existing gameplay and saves; add focused tests and update documentation after each phase.

### Phase 1 — Shared staff wages & recruitment completion (OPS-01)

**Implemented** · `gpt-park-staff-03`

- Extend the existing Recruitment Centre, role registry, roster and qualification system with recurring qualification-linked wages for every hired role. Use one park-time payroll ledger, separate from one-time hiring fees and research funding. Save accrued payroll, prevent repeat charges after reload and define clear insufficient-funds behavior without negative cash or unpaid work exploits.
- Complete the remaining recruitment UI information (wages, duties and qualification requirements); keep unimplemented roles as previews until they have genuine jobs. Preserve existing mechanics, janitors, scientists, portraits, candidate IDs, recruitment costs, saved hires and the shared staff inspector. Test hiring, dismissal, paused/accelerated time, wages and old saves.

OPS-01: simulation/staff/payroll.js owns one park-time wage ledger. Role metadata supplies five qualification rates; ParkModel.staffDailyWage is the shared quote. Whole-dollar wage credit is purchased before each funded work interval; fractional unused credit and cumulative paid wages persist. If funds cannot cover the next interval, all staff suspend new work and leave active assignments safely; partial repair/retrofit progress remains and already completed work can finish egress. Resume automatically when funded. No offline accrual, negative cash or backdated bills for old saves. Rates cover all hired staff time until shift support in final OPS-09. OPS-08 should consume this ledger rather than duplicate it.

### Phase 2 — Staff welfare & facilities (OPS-02)

**Implemented in v0.5.237** · `gpt-park-staff-04`

OPS-02: Staff Canteens serve up to 12 employees for hunger and thirst, and Staff Restrooms serve up to four employees for toilet relief. Connected lounges retain stamina recovery. All three use the `staff-only` audience, free reserved visits and the shared needs engine. `simulation/staff/welfare.js` owns temporary claims and break routing; the staff dispatcher resumes work after safe exit. Staff needs persist through existing save fields. Inspectors report need levels, destinations, access and capacity.

- Introduce staff-only toilet/handwashing and appropriate food/drink relief using the existing needs and facility-service contracts; reuse the working Staff Lounge for rest. Give staff a separate occupancy/reservation policy and reachable access, without mixing guest and staff queues or duplicating needs logic.
- Workers seek relief between safe jobs, preserve interrupted assignments and return through the shared dispatcher. Handle full/disconnected facilities and display practical warnings. Test welfare, safe breaks, access loss, dismissal, saved needs and mobile inspection.

### Phase 3 — Ride attendants & stationary job foundations (OPS-03)

**Implemented in v0.5.267** · `gpt-park-staff-05`

OPS-03A/B — v0.5.258: hire ride attendants through the existing Recruitment Centre; five qualifications use the existing payroll and welfare. Skyloop declares one optional visible exit-side station post using model-centred coordinates, standing height, facing and safe approach. `simulation/staff/ride-attendant-posts.js` registers stationary jobs with the shared dispatcher; route maps rebuild only on network sync. Workers occupy one post, leave safely when closed, unpaid, dismissed or taking a break, and are reassigned through existing logic. No queue modifier, required staffing, ride geometry, shift or save schema change. OPS-03C/D delivered below.

OPS-03C/D — v0.5.261: `simulation/staff/ride-attendant-posts.js` owns frozen bounded qualification modifiers (1.00/1.05/1.10/1.15/1.20) and stable per-post coverage observations attached to live ride records. Shared dispatcher assignment/phase notifications refresh coverage; constant-time reads validate current worker eligibility, welfare, payroll, qualification, access and shared operational state. Queue admission snapshots the multiplier into the existing tolerance, leaving capacity, prices, cycles, retrofits and existing queue visits unchanged. The existing ride inspector shows assigned employee, stars, status and active bonus. No new save data, per-frame roster scans, shifts, required staffing or model changes. OPS-03A–D implemented; live browser/device verification pending.

OPS-03E/F — v0.5.265: `simulation/staff/assignments.js` owns optional persistent provider/asset/owner assignment references, exclusive claims and validation. Permanent intent is independent of occupancy; breaks and closures retain the claim, dismissal/removal clear it, moves remap it. Old saves remain automatic. `crew.assign`, `clearAssignment`, `assignmentTargets` and `assignedAttendant` expose the UI-independent contract. All seven public operational rides and two legacy layouts declare authored exit-side posts; no new meshes. Walk-up rides accept attendants but have no queue tolerance effect. G/H delivered below. Visual clearance/device testing pending.

OPS-03G/H — v0.5.267: `ui/staff/assignment-selection.js` owns the temporary paused selection session; the existing placement tool registry and footprint overlay highlight only reachable vacant posts. Hiring closes recruitment, selection or skip returns to the same recruitment tab without advancing the clock. Existing staff can assign/reassign via their inspector; ride inspector assigns a hired worker to a vacant post or pins its current automatic occupant, and clears permanent intent back to automatic. Occupied posts are not forcibly replaced. `simulation/staff/dispatch-choice.js` provides worker-first nearest reachable job matching for opted-in attendants only; existing provider ordering and finite repair priorities remain. Existing assignments and occupancy rules, queue snapshots, saves and shifts remain unchanged. Desktop/mobile visual and performance verification pending.

OPS-03H.1 / walking balance — v0.5.271: `ui/staff/assignment-selection.js` owns a native hire confirmation (Yes selects the existing green-footprint mode; No/Escape retains recruitment and automatic intent; existing assignments are preserved on cancel). Already hired attendants have an Assign/Reassign action on their recruitment cards. No eligible posts disables Yes with an explanation. Opening the prompt precedes applicant repaint and the clock remains paused. Shared `behaviour-settings.js` walking stamina rates are now -0.13 visitor and -0.24 staff points per simulation second (about 75% lower); shopExit inherits walking, all other needs and stamina profiles unchanged. Existing save values, personality scaling, staggered needs scheduling, ride benefits and shift plans unchanged. Live device verification pending.

Walking balance — v0.5.272: visitor walking, shop exit and staff walking now derive their base stamina consumption from one `walkingStaminaRate` constant in `simulation/visitors/behaviour-settings.js` (-0.13 points per simulation second). Staff and visitor hunger/thirst/toilet rates, personality multipliers, pace rules, rest, queue and work profiles remain independent. No new settings, save fields or runtime processing.

OPS-03A–D review — v0.5.264: stationary assignments revalidate safe entry and eligibility on each active job step; closed/invalid posts cancel approaches or retrace the service corridor immediately. Attendant posts declare `usesQueue:false` so empty queue edits remain independent of the occupied exit-side post (building and connected exit protection remain). Reuse route maps across facility-only syncs with unchanged public graph arrays. Interpolate authored service waypoint heights during walking without changing ordinary flat path logic. Existing queue tolerance snapshots, optional operation, payroll, welfare and save formats remain intact. Prior GitHub CI passed the OPS-03, queue patience, inspector, job provider, payroll, welfare, research staffing, roadmap and offline asset checks; unrelated repository failures and live visual verification remain outstanding.


- OPS-03A — Recruit ride attendants through the existing staff catalogue, qualification, payroll, needs, welfare and roster systems. Add one stationary job provider using the shared dispatcher and existing reachable access/reservations. Staff work under the current always-available employment policy; no schedules, clock triggers, off-duty states or shift UI in this phase. Reserve the future availability boundary: the dispatcher decides whether a worker may take or continue work; job providers remain independent of time-of-day.
- OPS-03B — Declare optional attendant post metadata in the ride asset registry: a stable local standing position, facing and safe approach/exit, transformed by the building orientation. Pilot one suitable existing ride (Skyloop suggested). A worker travels to the post, then stands still without patrol, boarding animations or control interactions; reuse existing staff appearance and crowd rendering. No booths or ride mesh redesigns yet. Future ride models can declare different post anchors and add booths without changing the job logic. Use reachable safe exits for welfare, dismissal, payroll suspension, access loss and closures.
- OPS-03C — Attendants are optional for existing automatic rides; unstaffed rides retain their base operation. A qualified attendant actually occupying a valid post grants a configurable ride-local qualification bonus, initially queue patience/tolerance only (illustrative 1–5 stars: +0%, +5%, +10%, +15%, +20%). Apply the multiplier on top of the existing tolerance calculation through the shared queue policy when each guest enters the queue; retain that guest's sampled tolerance for the visit to avoid sudden abandonment or rerolls when staff change. Do not change physical queue capacity, prices, cycle duration or existing retrofit modifiers. No bonus from unstaffed, en-route, on-break or unpaid workers. Use a shared bounded modifier contract so future upgrades and additional effects can reuse the same source; no hardcoded ride IDs or duplicate queue engine.
- OPS-03D — Cache occupied staffing and effective modifiers per ride, invalidating on post arrival/departure, qualification, eligibility or operational changes. Reuse CORE-13 operational descriptors and keep manual/hazard/breakdown/retrofit/access closures independent. Required-staff ride operation is a future opt-in capability only, not a requirement for this pilot; if added later it must suspend admissions safely and finish existing cycles. Show assigned attendant, qualification, actual post status and active bonus in the existing ride inspector; default to shared automatic dispatch. Test one-worker/one-post reservations, rotation, welfare and safe exit, removed targets, access loss, payroll suspension, qualification changes, tolerance snapshot, save/load and unchanged unstaffed rides. Avoid per-frame roster scans, route searches or new draw calls per attendant.

- OPS-03E — Implement persistent exclusive staff-to-post assignment intent separate from live occupancy and shared job claims. Validate provider, role, asset identity and target; retain across breaks, closure, payroll and saves; clear on dismissal/removal and remap on moves. Expose reusable assign/clear/eligible-target APIs; old saves remain automatic.
- OPS-03F — Author optional standing positions, heights, facing and approach/exit paths for every existing operational ride, including legacy layouts; reuse the registered post provider. Keep automatic rides automatic and walk-up rides free of invented queue benefits. Verify all orientations and model clearance.
- OPS-03G — After hiring an attendant, temporarily close recruitment, pause simulation, highlight valid reachable vacant ride footprints green using existing selection rendering, select or skip, then restore recruitment. Reserve only one permanent assignment per ride. Preserve desktop/mobile navigation and cancellation.
- OPS-03H.3 / LINK-UI-01 — Implemented: reuse shared projected link markers and line for manual attendant assignment; preserve existing ride eligibility and selection lifecycle. Other assignment features can supply source world coordinates, eligible target set, target label and optional badge through the same overlay.
- OPS-03I — Implemented: shared staggered disembarkation and qualification speed modifier. Physical passenger walking and attendant gestures are separate.
- OPS-03H — Fix automatic attendant selection to choose closest reachable free job by travel time without changing emergency mechanic priorities. Add ride/staff inspector assign/reassign/remove controls, preserve safe egress and permanent claims, and test selection, save/reload, access, welfare, performance and desktop/mobile behavior.

### Phase 4 — Maintenance, reliability & engineering operations (OPS-04)

**Planned** · `gpt-park-staff-construction`

- Build upon the existing game rather than recreating it. Reuse CORE-14 condition, durability and breakdown resistance, existing staff repair/retrofit providers, job reservations, payroll, welfare, safe closure and inspector systems. Preserve OPS-04A–H; extend through OPS-04I–K in dependency order; no mechanic-led construction, construction staffing, component simulation, spare-parts inventory or shift changes.
- Keep rides capable of rare failures even at excellent condition. Good maintenance lowers risk, not to zero. Make higher-qualified mechanics meaningfully faster and better at routine servicing; retain existing emergency repairs and optional maintenance. Weather may later supply shared wear and failure modifiers, defaulting to neutral until implemented.
- Keep the existing parent phase ID and all other phase IDs. Persist only bounded progress, policies and genuine maintenance summaries; preserve old saves, closure reasons, existing construction and unstaffed operation. Keep work in existing simulation-time update paths with no new per-frame asset or staff scans. Review actual tests and document each completed subphase.

#### OPS-04A — Condition and reliability foundation

**Implemented in v0.5.295** · `ops-04a`

OPS-04A (v0.5.295): shared mechanical ride reliability curve has neutral hourly hazards 0.0005 at 100%, 0.01 at 40%, and 0.12 approaching zero (zero condition forces failure). Cubic interpolation above the existing threshold; linear below. Existing resistance, upgrades, usage-dependent wear, closure reasons, legacy mechanical threshold and manual repair remain. Running exposure is 1; available idle/loading is 0.10, closed idle or missing live record is 0; no live operations map retains ordinary open exposure 1. Optional fifth tickWear argument is a weather callback returning wearMultiplier and breakdownRiskMultiplier, finite positive clamped 0.1–5; absent/invalid is neutral. No new state, per-frame loops or active weather. Seeded condition tests and calibration added; full CI/live verification pending.

- Read the existing simulation/maintenance/condition.js, maintenance profile registry and upgrade modifiers. Keep condition (0–100), durability (wear rate) and breakdown resistance (failure risk) as separate existing characteristics. Replace the ride's hard 40% eligibility gate with a bounded condition-dependent hazard that is very low but nonzero during operation at 100%, increases as condition declines and preserves meaningful low-condition failure risk and zero-condition failure. Preserve explicit legacy threshold shutdown semantics and independent closure reasons; do not cause random failures on scenery or nonmechanical assets.
- Use existing elapsed park-time wear updates, not per-frame random rolls; preserve elapsed-time probability scaling and seeded RNG tests. Expose shared validated per-profile failure parameters, existing resistance/retrofit modifiers and neutral weather wear/risk modifier hooks. Weather is not implemented here; later weather uses the same engine, with optional exposure metadata and separate safety closures. Calibrate rates from seeded comparable long-running scenarios rather than hardcode per-ride exceptions. Test high/low condition, resistance, pause/speed and save compatibility.

#### OPS-04B — Preventative maintenance

**Implemented in v0.5.297** · `ops-04b`

Balanced service starts at 75% condition. A mechanic closes the ride on arrival and waits for guests to clear. Progress survives interruption and reload. Qualification-dependent work and restoration are implemented in OPS-04D.

- Register routine service in the existing staff job registry for maintainable mechanical rides. Default illustrative trigger is condition at or below 75%; one exclusive outstanding job per asset, bounded service progress and a completion target above the trigger to prevent immediate repeats. No compulsory staffing or new per-frame search; detect due work in existing wear/job refresh cadence. Reuse repair access, route cache and safe egress; no passenger or guest evacuation shortcuts.
- Use shared operational reasons to suspend admissions only when necessary, let active cycles/visits finish, perform work and release only the service-owned closure after safe exit. Preserve manual, weather, breakdown, retrofit and access closures. Resume partial progress after breaks, payroll loss, reassignment and reload. Emergency breakdown takes precedence; no duplicate claims or double restoration. Existing manual repair and timed construction stay intact. Use neutral three-star service quality until 04D is applied.

#### OPS-04C — Universal facility repairs

**Implemented in v0.5.297** · `ops-04c`

- Extend existing repair/service provider contracts to eligible mechanically maintainable shops, facilities and carnival attractions via asset capabilities and authored service access. Reuse the same condition lifecycle and job progress; keep ordinary decorative assets and passive wear outside mechanic dispatch unless explicitly opted in. Do not invent breakdown capability for every placeable. Janitors own cleaning, mechanics own equipment repairs.
- Use facility-specific safe admission/egress and occupancy conditions, preserve existing maintenance costs and legacy implicit carnival shutdown behavior. Handle inaccessible or removed targets, active visitors and competing retrofit work; do not strand guests or employees. Test rotated access, paid manual repair compatibility, mixed asset jobs and old saves.

#### OPS-04D — Qualifications and job prioritization

**Implemented in v0.5.297** · `ops-04d`

- Centralize a monotonic five-star mechanic policy shared by emergency and preventative work. Suggested duration multipliers for stars 1–5: 1.50, 1.25, 1.00, 0.85, 0.70; preserve existing asset severity scaling and validate all five levels. Routine service completion targets: 90, 92.5, 95, 97.5, 100 percent respectively; never reduce existing condition, never exceed 100, and use a documented deterministic quality rule for interrupted/shared work. Emergency repair restores 100% regardless of stars. Use existing qualification and wages; no new staff stat, training or duplicate multiplier.
- Emergency breakdowns first, then urgent low-condition service, scheduled retrofit and routine service according to a documented bounded priority policy that prevents indefinite retrofit starvation. Reuse the shared dispatcher, prefer nearest reachable eligible work within equivalent priority, preserve exclusive reservations. Permit safe interruption of routine work for urgent failures where the existing lifecycle supports it; keep completed progress and avoid thrashing or unsafe mid-job exits. No change to other roles' dispatch or attendance.

#### OPS-04E — Maintenance Depot

**Implemented in v0.5.297** · `ops-04e`

OPS-04E visual foundation (v0.5.294): added public `maintenance_depot` (6 × 4, $1,800, measured 4.70 wu), with twin roller shutters, safety markings, workshop props, glazed staff door and rooftop vents. Existing facility model family, generic assembly, public frontage, catalogue and Codex are reused. No mechanic routing, depot occupancy, repair/service behavior or custom UI. Depot service assignment and the engineering dashboard followed in v0.5.297.

- Add an optional buildable 6 × 4 staff facility with workshop garage, tool storage and industrial safety markings; follow current building creation, height metadata, shared construction, access, catalogue and preview standards. It is a mechanic base, not a construction prerequisite or separate staffing system. Existing parks and repair work operate normally without a depot.
- Idle mechanics may use a connected depot through shared staff routing and bounded occupancy/claims, while welfare and urgent jobs retain priority. Reuse existing dispatch, no teleporting, no new permanent roster, no replacement for Staff Lounge. Handle multiple depots, full/unreachable depots, closure/removal and saves; leave management dashboard for 04G. No spare-parts economy.

#### OPS-04F — Maintenance policies

**Implemented in v0.5.297** · `ops-04f`

- Expose one saved park-wide preventative policy using shared settings/configuration infrastructure: Reactive (emergency only), Economy (65%), Balanced (75% default), Premium (85%). These thresholds are proposed starting balance; keep configurable and below minimum service target. Add optional per-asset inherit/override only through the existing shared configuration contract when available; no parallel settings engine.
- Changing policy invalidates due-job state only when necessary, preserves safe active work and completed progress, and never suppresses emergency repairs. Display threshold, expected qualification target and pending reasons using current inspector cadence. Reconcile legacy saves to documented defaults; preserve manual repair and all closure states. Test policy changes, threshold hysteresis and unsupported assets.

#### OPS-04G — Maintenance history and depot dashboard

**Implemented in v0.5.297** · `ops-04g`

- Extend existing maintainable asset inspector sections with condition, durability/resistance, current service policy, assigned mechanic and qualification, job progress/waiting reason, last service/repair, lifetime breakdown count, accumulated breakdown/service downtime and recorded maintenance expenses. Keep real bounded counters and optional short recent-event history, not unbounded per-tick logs; unknown legacy history is not invented. Update on authoritative events or existing cadence, persist safely and prevent duplicate completion/expense records.
- Depot inspector provides compact Overview / Mechanics / Jobs / History tabs with park-wide actual condition, eligible staff availability, pending/active jobs, measured uptime/availability with explicit denominator, recent maintenance outcomes and navigation shortcuts. Include park-wide policy control from 04F. Reuse shared inspector, roster, job and finance data; depot may expose the same park-wide view if multiple exist. No fictional reliability percentages, new economy ledger, per-frame full scans or duplicate OPS-08 dashboard. Responsive desktop/mobile and accurate empty states.

#### OPS-04H — Integrated verification and balance

**Planned** · `ops-04h`

Focused lifecycle, offline, and deterministic wear checks passed locally. Live device, large-park profiling and full comparative workload checks are pending.

- Run seeded comparative parks (unmaintained, reactive, preventive, different mechanic qualifications and staffing levels) under identical workloads; record failures, service intervals, uptime, wage/repair costs and missed jobs. Verify good maintenance reduces failures but does not guarantee zero risk, all five qualifications are useful, and high condition remains worthwhile. Test neutral and injected weather factors without implementing weather gameplay.
- Verify mixed emergency/service/retrofit work, safe closure and guest exits, welfare/payroll interruption, inaccessible/removing/moving targets, multiple depots, save/reload mid-job, old saves, accelerated/paused time, UI and offline caching. Preserve ordinary construction and unrelated simulation. Use existing regression suite and measured performance; report actual CI/browser/device checks and update Park Guide, README, ROADMAP and release notes. Do not begin OPS-05 or OPS-09.

#### OPS-04I — Breakdown severity, team repairs & critical approval foundation (Codex)

**Implemented in v0.5.546; focused CI regression passed, integrated verification pending** · `ops-04i`

OPS-04I — implemented in v0.5.546 (Codex commit 104dbf95). Random mechanic-repairable ride failures use fixed conditional weights 70/25/5 and require 1/2/3 mechanics at 1/2/4× duration, preserving the hazard formula and cost-based complexity. The team duration uses mean qualification factor; all slots are reserved together, actual workers walk to distinct rotated anchors, and only slot zero advances progress while all members are present and safe. Critical parts quote is max($100, ceil(10% of catalogue purchase cost)); pending/declined incidents have no repair jobs, acceptance debits the maintenance ledger once, and inspector approval is already functional. Optional breakdownIncident and repairWork survive normalization; runtime claims are rebuilt. Legacy, implicit, debug and forced zero-condition failures remain ordinary; no condition-dependent severity weighting yet.

Review: CI job 152906699592 passed tests/test-gpt-theme-park-breakdown-teams.cjs (severity boundaries, one roll, insufficient staff, safe evacuation, real distinct work positions, shared progress, dismissal/replacement, route loss, mid-major reload, critical decline/affordability/idempotent payment/reload, independent closures). Pages build/deploy, migration-check and organization-audit passed. Full Theme Park regression failures 100 on parent → 99; condition test newly passes, no newly failing test filenames in compared logs. Existing maintenance/ORG parity hashes changed with the new behavior; browser-smoke and migration-browser still failed. No live device/FPS claims.

Remaining: OPS-04J owns world warning marker/dialog, severity smoke and explicit debug triggers; existing inspector shows approval and team progress but engineering dashboard does not enumerate unapproved incidents or all assigned mechanics. OPS-04K should cover multiple simultaneous crews, payroll/welfare, move/removal and paid parts refund policy, exact crew progress restoration/reacquisition, visible work anchor clearance across all ride layouts, and matched 2,000-visitor performance. The extra severity RNG draw occurs only on successful random failures; deterministic sequences can differ even though hazard coefficients are unchanged. No condition-weight retuning or new gameplay in this documentation review.

- Extend the existing OPS-04A–G, CORE-14, ParkOperationalState, condition.js, ride-repairs.js, shared job registry/dispatcher, finance ledger, inspector and save normalization. Keep the current total breakdown hazard unchanged; roll severity once at authoritative incident creation, not every tick. Stable IDs breakdown, major_breakdown, critical_breakdown; exact display labels Breakdown, Major Breakdown, Critical Breakdown. Proposed conditional starting weights 70/25/5%, tunable by condition with monotonic risk weighting and normalized probabilities; ordinary failure remains possible at high condition. Default legacy broken saves, implicit failures and existing debug Break a random ride to ordinary Breakdown, preserving paid/progress state. Do not roll severity on reload or repeated flags.

- Use one validated incident descriptor per affected ride, stable identity, immutable severity and required crew, stored quoted parts cost/approval state and bounded shared repair progress. Breakdown: 1 mechanic, 1× existing repair duration, automatic, no extra fee. Major: 2 mechanics simultaneously at reachable work positions, 2× existing duration, automatic, no extra fee. Critical: 3 mechanics simultaneously present, 4× existing duration, player-approved parts expense. Proposed critical fee max($100, ceil(10% of asset purchase cost)), quoted once on incident creation, not dependent on changing condition or staff. These are provisional balancing defaults, not user-specified numbers. Preserve existing asset complexity and qualification multipliers; use mean qualification duration factor of the assembled team, advance once per elapsed interval, not once per worker, no additional headcount speed bonus. Non-ride repair providers retain ordinary single-worker behavior until explicitly opted in.

- Reuse the existing dispatch and MED-03 multi-person response/claim patterns; extend shared contracts where appropriate, without coupling medical and engineering gameplay. One exclusive engineering incident per building, distinct bounded crew slots and real rotated approach/work positions visible to players, no teleports or stacked workers. Stop admissions, let guests unload/exit safely before work. Only start/advance when the full required crew is physically present, approved where applicable, and the site is safe; pause on departure, welfare, dismissal, payroll or access interruption, release/reacquire claims fairly and preserve progress. Do not reserve mechanics for unpaid/denied critical cases; do not let partial teams starve other work indefinitely. Keep independent manual/hazard/maintenance/retrofit closure reasons; completion restores condition and clears only its own breakdown once.

- Critical approval: use an authoritative idempotent finance transaction, require sufficient cash, charge once on acceptance, persist approval/paid amount, denial leaves ride closed and can be reconsidered later. Cancel/dismiss dialog is not acceptance. No repeated charges on reopening UI, reload or reassignment; stale/duplicate approvals and direct legacy repair paths must not bypass crew or approval. Existing manual repair behavior for ordinary legacy cases stays compatible. Define removal/refund policy explicitly (proposed no automatic refund after purchased parts; removal releases all claims). Provide a minimal functional approval control in existing inspector for end-to-end testing before polishing world UI. Keep higher severity random rolls disabled until both full lifecycle and accessible approval work.

- Focused deterministic tests: severity distribution/condition, one roll per incident, legacy conversion, all crew counts, safe unloading, one progress update, interruption/replacement, multiple competing incidents, no money/decline/reopen/double-click, direct repair bypass, demolition/move, save/reload before and after acceptance/mid-repair, correct ledger, offline/startup. Reuse current job refresh cadence/reactive events; no new per-frame or per-person scans. Codex owns this consolidated cross-system foundation.

#### OPS-04J — Critical repair warning, approval UI & visual severity (ChatGPT)

**Implemented in v0.5.551; visual/device verification pending** · `ops-04j`

OPS-04J — implemented in v0.5.551: one reusable native confirmation controller (`ui/confirmation.js`) now serves the original attendant assignment prompt and critical repair approval, reusing existing dialog markup, pause/focus/keyboard guards and the maintenance transaction. Persistent red critical markers use the existing projected ride marker layer and ride iteration; inspector Review repair opens the same modal even when funds are insufficient. Escape dismisses without changing approval; Deny defers; accept is idempotent. Major/critical smoke varies size and opacity without increasing the six-site/five-puff cap or uploading additional meshes. Existing crew status reads show physically present/required mechanics and the engineering dashboard includes unpaid/declined quotes on demand. Debug Cheats has explicit ordinary/major/critical triggers. Focused regressions added; live device, concurrent crew and FPS verification remain OPS-04K.

- Require OPS-04I's verified authoritative incident, approval and crew APIs. Extend the existing shared world structure marker/projection/hit-testing foundations (ui/placement/camera-link-overlay.js and existing ride markers) with a persistent clickable red warning triangle for critical repair approval, not a separate permanent camera-link mode or per-building DOM loop. Show only genuine pending/declined critical incidents; cull and pool markers, support desktop click/mobile tap, accessible label and keyboard-accessible inspector fallback. Avoid conflicts with camera/staff linking, placement, dialog, POV and pan; refresh on state/layout changes and existing render cadence.

- Click/tap opens a compact existing native dialog/inspector presentation: ride name, Critical Breakdown, Repairs needed, fixed quoted cost, available cash, required mechanics (3), estimated duration, Accept repair / Deny or Not now. Acceptance invokes the single existing transaction and disables duplicate submission; insufficient funds shows actionable reason, no debit. Denial leaves warning and closed ride so it can be accepted later. After acceptance replace approval warning with actual waiting/assembled crew and repair progress in existing inspector/depot dashboard; distinguish approval, waiting for staff, evacuating, repairing and interrupted. No modal on every incident or every frame.

- Extend BREAK-VIS-01 cached smoke, gate tape/sign and traffic cone: ordinary retains current appearance; major/critical can use progressively darker/denser smoke within current bounded rendering budget. Reuse existing mechanic poses/tools and crew work anchors so 2/3 actual workers are visible, no decorative fake workers. Keep motion settings, pause, culling, shared meshes and no recurring uploads. Reuse existing debug Cheats registry with explicit severity test actions after foundation ready. Update guide/authoring contracts and focused UI/visual tests; no additional gameplay systems.

#### OPS-04K — Severity balance, save/reload & stress verification (ChatGPT)

**Testing implemented; verification pending** · `ops-04k`

OPS-04K — verification harness added in v0.5.555: seeded conditional severity/hazard calibration, competing major/critical teams, payroll interruption, protection, stale approval and paid removal, exact-once completion, matched headless 2,000-visitor checkpoint timing and real Chromium desktop/portrait critical repair marker/dialog flow. Existing OPS-04I/J breakdown teams, visuals, confirmation, debug controls and startup passed CI on bd8d0738; overall 100 failing Theme Park regression files (research panel is the one additional failure versus OPS-04I's 99), browser startup passed before an unrelated visitor-lab row-count assertion (11 vs 9), migration-browser Kitchen screenshot parity failed. New integrated fixtures pending CI; hardware FPS, all-ride anchor clearance and extended welfare/retrofit scenarios not yet verified. No balance or gameplay changes.

- Require OPS-04I/J. Run reproducible healthy/neglected ride simulations and compare conditional frequencies, downtime, staffing demand, repair cost, affordability and qualification effects. Start from 70/25/5%, 1/2/4× time and proposed 10% critical parts fee; tune only with measured evidence. Keep OPS-04H's broad maintenance verification open and extend its workload comparisons; preserve existing wages, service policies and total breakdown rates unless explicitly approved.

- Exercise 1/2/3 mechanic teams, missing team member, competing repairs, denial/retry, insufficient funds, repeated approval, saved paid incidents and mid-repair restoration. Validate safe reopening, independent closure reasons, real visible crew, mobile/desktop marker and dialog, no extra steady-state simulation overhead. Use 2,000-visitor saved stress checkpoints and matched profiler captures; report actual CI/device results rather than claiming measured FPS. No new spare-parts inventory, injury linkage or construction staffing.

### Phase 5 — Janitors, litter & cleanliness (OPS-05)

**Planned** · `gpt-park-staff-06`

- Build upon the existing game rather than recreating it. OPS-05 is the sole implementation plan for visitor takeaway waste, functional disposal bins, registered ground mess (initially litter; future vomit and other cleanable mess), janitor ground cleaning/bin emptying/toilet cleaning, waste delivery to a Recycling Centre and shared park cleanliness. Former Major Plan 5 Idea 01 is consolidated here; retain LITTER-00–06 as stable subphase IDs and do not implement a separate waste system.
- Reuse JANITOR-01 recruitment, CORE-01/02/03/04/05 and existing staff dispatcher, asset/service/activity registries, navigation, inspector, payroll, welfare, needs and save contracts. Coordinate CORE-13/15/16 and TIME-01; use the shared park clock and do not introduce another clock, staff controller or navigation graph. Mechanics own equipment condition and repairs; janitors own cleanliness.
- Deliver the ordered subphases below, including all three janitor jobs. Reserve each job once, use reachable routes and safe reassignment after breaks or access changes. Janitors discover ground mess and bins through periodic local scans while roaming or following existing assigned patrols; dirty toilets instead issue event-driven nearest-eligible service requests. No park-wide automatic ground/bin matching. Future zoned patrol areas will filter the same local queries and patrol choices; defer zone editing, persistence and enforcement until the basic loop is reliable. Expose cleanliness to Major Plan 5 Idea 24 RATING without duplicating rating, reviews or arrivals. Coordinate OPS-06/09 and RATING-06 without requiring future training, shifts or review work.

#### LITTER-00 — Shared cleanliness foundation & management icon

**Implemented in v0.5.302** · `litter-00`

- Before takeaway consumption, introduce a modular park-owned cleanliness service with one read-only 0–100 global score, local area/path-tile queries, a registry of source types and stable source keys, and an incremental update/remove contract. Support future ground litter, full bins and dirty toilets through declared source contributions; keep source-specific state with its owning system. Provide neutral 100% for a clean/new park, handle no paths and old saves safely, normalize against usable park area without rewarding unused land, and expose the score to future RATING phases without implementing reputation or changing arrivals.
- Maintain cached bounded counters and local aggregates only on source/coverage changes; recompute the normalized score on a slow park-time cadence or when needed after invalidation, not per frame or per visitor. Keep the cleanliness service independent of rendering, janitor dispatch and visitor mood. Define source registration, removal, reset and save/rebuild semantics; no duplicate persisted derived score and no fabricated dirty sources or penalties before later phases.
- Add a dedicated broom/cleanliness icon to the existing right-side in-game management toolbar, with matching SVG/icon styling, accessible name and tooltip Park cleanliness. Use existing responsive HUD/panel behavior so the button remains usable on desktop and portrait mobile and does not overlap construction controls; clicking opens/closes a compact cleanliness management panel. Implement the actual icon and functional panel in this phase, not a placeholder for LITTER-06.
- Display the live global cleanliness percentage and score bar from the shared service, with compact source counts (ground deposits, bins/full bins, dirty toilets) and janitor/active cleaning-job counts only where backed by real data. Show not yet active for unavailable mechanics rather than invented statistics; use existing staff data for available counts. Reserve optional map overlay and actionable source/job details for LITTER-06; no nonfunctional controls. Use existing panel update cadence and refresh on relevant state changes, not per-frame DOM rebuilds.
- Test source registration, updates/removal, local aggregation, score bounds, empty/clean park, reset, legacy saves, read-only score queries, panel open/close and desktop/mobile layout. Preserve saves, navigation, visitor behavior, staff jobs, ratings and existing UI; later phases register real sources through this service rather than introduce another cleanliness calculation.

LITTER-00 — v0.5.302: `simulation/maintenance/cleanliness.js` owns the incremental source registry, stable source keys, capped per-tile contributions and cached 0–100 score normalized by connected public-path tiles. Registered sources can expose clean facility counts and affected counts; no actual waste source is registered yet. Local tile and bounded area queries are read-only; topology changes reconcile removed paths, new/load parks start fresh and owners will rebuild sources from their durable state in later phases. `ui/hud/cleanliness-panel.js` uses the existing insight toolbar and HUD cadence, shows actual employed janitors and marks unavailable mechanics as not yet active. The broom is hidden during placement. No save fields, rating effects, visitor logic, litter rendering or janitor jobs. Focused logic/mock checks passed; full CI and live desktop/mobile checks pending.

LITTER-00 review — v0.5.303: borrow the shared immutable public-path graph and BFS reachability count; skip unchanged graph snapshots, validate canonical map tile keys, and never mutate graph-owned arrays/sets on reset. The panel refreshes on paused recruitment changes and rejects opening during placement. Source counts and score remain derived, not saved. Focused source, lifecycle, graph-isolation and panel checks passed; live desktop/mobile verification remains outstanding. CI reported 67 Theme Park failures both before and after LITTER-00; the new cleanliness and offline tests passed. No unrelated gameplay changes.

#### LITTER-01 — Takeaway consumption

**Implemented in v0.5.318** · `litter-01`

- Declare reusable takeaway consumption duration, waste quantity (initial default one waste unit per completed takeaway) and need-relief behavior in food/drink service metadata. On successful paid service, guests carry and consume purchases while continuing their ordinary walking; no eating/drinking animation, extra mesh or stationary queue. Restaurants and other seated dining retain their existing service and create no visitor-carried waste.
- Use elapsed simulation time and existing needs/service completion hooks; apply purchased relief exactly once, preserve urgent needs and safe departure, and create exactly one disposal obligation per finished item. Keep simultaneous food/drink and interrupted consumption bounded. Visitors are transient on park reload: do not add persistent visitor inventories or invent discarded waste on reload.
- Keep temporary consumables independent of MERCH-01's permanent carry/top slots: balloon owners can still eat and drink. Use the existing paid service completion transaction and shared needs/experience hooks; keep purchase relief and disposal exactly-once. Use TIME-01 conversions for authored park-minute durations; no separate timer scheduler.

#### LITTER-02 — Functional bins, capacity & disposal

**Implemented in v0.5.318; reviewed in v0.5.320** · `litter-02`

- LITTER-01 / LITTER-02B–E review — v0.5.320: paid takeaway service retains existing immediate need relief; a separate 12-park-minute drink or 20-park-minute burger timer generates one waste unit, with at most two transient carried items. Bounded BFS uses one 313-node scratch buffer (12 cardinal steps maximum), indexed access and short routes. Unrelated facility edits retain valid routes; graph edits validate remaining hops, and invalidated or urgency-abandoned approaches consume one of three instance attempts. Expired waste cannot deposit; actual toilet entry before expiry resolves it. Age radius and retry tendency use existing Lab tuning. Sparse typed mess persists on existing disconnected public paths until demolition or cleaning. No waste-related graph rebuild, per-bin route field, physical litter mesh, fullness UI, cleanliness penalty or janitor cleaning yet; LITTER-03/04/05 remain planned.

- LITTER-02A — v0.5.315 (implemented foundation): `simulation/waste/bins.js` resolves the existing waste-disposal tag to default 100-unit capacity and a 100% emptying threshold, with optional validated asset overrides. `visitors.bins` indexes all connected cardinal footprint access tiles on graph/facility edits and exposes immutable access lists, live inspection and atomic all-or-nothing deposits against one shared building fill. Optional `wasteFill` survives normalization and relocation; absent/invalid fill defaults to zero, integer values clamp to capacity. 02B–E added local routing, bounded retries, urgent diversions and persisted ground mess in v0.5.318. Visible litter and janitor work remain later phases.

- Declare reusable bin capacity, fill and disposal/service thresholds in waste-disposal asset metadata and authoritative per-instance state; activate existing Park Bin without changing its ID, cost or footprint. Initial capacity 100 waste units, emptying request at 100% (both configurable). A visitor does not know the current fill until reaching the bin: do not reserve capacity or filter candidates by fill while walking. At arrival atomically accept the entire disposal amount only if it fits, update fill and consume the obligation once; otherwise reject without changing either. Never exceed capacity, partially deposit or automatically spawn litter from fullness. Persist fill; derive transient approach/access state.
- Activate existing waste-disposal-tagged bins via shared asset and access contracts. Bin rotation, facing and cosmetic yaw do not restrict access: index every valid connected public-path tile on the four cardinal sides (all cardinal perimeter tiles for future larger bins), excluding diagonal-only, queue-only or disconnected access. All access points share one bin instance, fill value and service claim; choose the nearest reachable access tile, not the visually facing side. Use the same access for visitors and janitors. Update the access index on relevant placement, move, removal or graph changes, never on fill changes. No standing queue or exclusive visitor access reservation; atomically accept or reject deposits on arrival.
- At consumption completion or the next safe public-path opportunity, issue one local radius ping from the visitor's current path node. Use the existing age-profile/tuning and personality patience foundations, with suggested initial reachable-path radii Child 4, Teen 5, Adult 8, Older adult 9 tiles, hard maximum 12 path steps, and shared configurable bounds. Search indexed access tiles using a bounded shortest-path traversal of the existing graph; stop at the nearest eligible reachable untried bin (stable tie-break), retain the short route or bounded cached result for that approach, and do not prebuild a park-wide route field for each bin. Fullness is discovered only on arrival. Exclude disconnected, removed, inaccessible and previously rejected instances, not live fullness. Count each attempted bin instance once even if multiple access sides exist; validate identity and path revision, and bound any recovery search after access changes. No per-frame pings, all-bin scans, indefinite waits or park-wide detours.
- Use one bounded disposal budget per finished item (implemented base 30 park minutes multiplied by the existing individual patience trait clamped to 0.8–1.3 (24–39 park minutes since v0.5.375), maximum three bin visits). On arrival at a full/insufficient bin, record its instance identity in the obligation's bounded attempted/rejected set. If budget remains, use one configurable age/personality/remaining-patience-weighted retry decision: either give up and drop at the current safe access tile, or ping again from that tile and choose the nearest valid untried bin. Sample once per rejection, never every frame. A failed ping may allow at most one deferred search on an existing decision boundary, otherwise drop; a second failed ping, exhausted attempts or deadline ends the obligation. If patience expires while walking toward a bin, drop at the next safe public tile without completing the detour. No retries after resolution; one bin with four access sides is still one visit. Preserve shared park-time conversion and no new timer scheduler.
- Urgent visitor needs and departure always override waste-disposal routing, using the existing need/activity decisions at safe movement boundaries (including urgent toilet, hunger, thirst or rest). Cancel the bin detour, keep the unresolved obligation and its original deadline/attempt history, and never restart the patience clock. If the visitor is actually admitted inside an eligible public toilet before the disposal deadline, consume carried finished takeaway waste exactly once as an implicit toilet-bin disposal; no additional bin capacity, ground mess or recycling load is created. Merely selecting, approaching, queuing at or being rejected by a toilet does not remove waste. If the deadline expires first, drop on the next safe public path while continuing toward the urgent destination; do not divert or delay the toilet trip. Resolve deadline/admission order deterministically at the existing movement/service boundary, including exact tie (expiry wins). For other urgent activities keep the obligation until next safe public-path decision or expiry; clear transient obligations on actual park exit/reset without fabricating mess on load. No per-frame search or dropping in interiors/queues.
- Resolve failed disposal through the shared typed ground-mess placement contract in LITTER-03 from the outset: establish its minimal registry, authoritative tile records and placement API during LITTER-02, with litter as the first registered type. Consume the disposal obligation even if no valid tile is available; defer physical mess meshes and inspector fullness visuals to LITTER-03. Do not introduce a temporary litter-only store. Drop from the visitor's actual current safe public path tile (or the first safe node after a traversed segment) using the bounded nine-tile rule; do not teleport, interrupt an unsafe interior or ride state, or change an urgent destination. No per-guest recurring bin scans or navigation rebuild for fill changes.

#### LITTER-03 — Registered ground mess, bin visuals & persistence

**Implemented in v0.5.326; live browser/device verification pending** · `litter-03`

- LITTER-03 — v0.5.326: visible static ground litter and full-bin markers use the existing authoritative waste state. Registered ground types resolve stable art and rotation; both waste layers cache occupied 16-tile chunks, upload only changed chunks, cull outside the camera and release on reset/context loss. The bin inspector shows live fill, capacity and remaining units. No new save fields, navigation rebuilds, visitor behaviour, cleaning jobs or cleanliness effects. Focused geometry, chunk, persistence and bin logic checks passed in an isolated JavaScript harness; full CI and live desktop/mobile verification pending.

- Litter visual polish — v0.5.382: replace litter’s 30-triangle raised mesh with six flat ground-decal triangles (80% fewer), using deterministic centre, intermediate and edge offsets plus varied rotations within each path tile. Reuse the existing revision-keyed chunk renderer; no new textures, draw passes, save fields, simulation randomness or gameplay changes. Bin fullness markers are unchanged. Browser/device appearance verification pending.

- Maintain one park-owned ground-mess registry and sparse authoritative tile store, shared by every cleanable ground type. Each registered definition has a stable type ID, display label, reusable model/visual key, optional rotation policy, cleanliness contribution/source ID, cleaning duration and optional cleaning presentation key (e.g. pickup or mop). Each occupied tile stores only its canonical tile key, type ID and stable occurrence identity (plus derived or compact visual variation if needed); one mess total per tile across all types, not one per type or a quantity. Register litter first; future rare visitor vomiting can register a vomit type with a different mesh and cleaning presentation through the same contract, without a separate store, dispatcher, navigation or save format. Do not implement visitor nausea, vomiting probabilities, sickness logic or a live vomit spawner in this phase.
- Use one shared place/remove/query API for ground mess. On a placement event try the current safe public-path tile first, then each of its eight adjacent tiles at most once in shuffled or deterministically varied order. Skip any occupied mess tile regardless of type, out-of-bounds, non-public, inaccessible and invalid diagonal corners. Never overwrite, stack, expand the search, move the visitor or retry the drop later; if all nine checks fail, skip creation. Atomically claim the tile with its occurrence identity. Use one incremental spatial index and revision-based chunked or batched rendering, resolving the registered visual per type. Litter uses the reusable generic paper/cup/wrapper mesh with stable varied 0/90/180/270-degree rotation; a future vomit visual can use a different static mesh or decal. No collision, physics, per-mess animation, separate draw call per mess or navigation changes.
- Use LITTER-02 authoritative bin fill, available capacity and full state; show fullness in the existing inspector and visual indicator. A full bin rejects deposits on arrival but remains discoverable by visitors who have not yet tried it for their current obligation; no automatic litter generation from fullness alone. Persist bin fill and sparse typed ground-mess records with stable occurrence identity, not live guest obligations, approach state or job claims; handle demolished paths/bins and legacy saves deterministically. Cleanliness score and visual caches are derived. Invalidate only affected local meshes/chunks; never rebuild navigation for waste state.

#### LITTER-04 — Janitor cleaning jobs

**Implemented through v0.5.336 — focused CI passed; broader verification pending** · `litter-04`

- LITTER-04B/C — implemented in v0.5.336: local observations retain up to 512 deduplicated entries per worker for 30 park minutes (transient). Ground mess outranks due bins; toilets request the nearest reachable eligible janitor at the shared dispatcher cadence, not through local pings. Bin emptying takes 4 base park minutes; the Recycling Centre accepts all delivered waste without a processing/storage limit. At most 64 durable carried/pending load records protect recovery; this is not a receiver throughput limit. Public toilets lose 8 cleanliness points per completed use, close at 35% or below, and take 12 base park minutes to clean. Qualification adjusts duration and restores 70/77.5/85/92.5/100% for stars 1–5. Ground cleaning and bin pickup remain complete at any qualification. Claims, routes and requests are derived; waste loads, receipt totals and cleanliness persist.
- Review (v0.5.339): CI runs 49349657720 and 49350287310 passed the new waste-staff regression plus ground cleaning, waste routing, bin/mesh, staff-provider, startup and offline checks. The wider suite reported 64 failing groups versus 63 before 04B/C (run 49347396887); the only added failing group was the old restroom fixture assuming admission remained open after nine completed uses. Updated it to check threshold closure, canceled waiting guests, save state and reopening after cleaning. Remembered-target BFS now shares the two-search budget, fresh selection reuses the observation traversal, and requested toilet jobs invalidate when their access node changes. Isolated discovery/burst regression passed; full CI and live desktop/mobile performance remain outstanding.

- Reuse the shared staff dispatcher and existing roaming/two-point patrols. LITTER-04A's staggered local ping remains the foundation: default interval 3 park minutes, radius 8 cardinal path steps, maximum 2 searches per funded staff tick. In 04B extend that ping to collect and remember every reachable ground-mess occurrence and observed bin in its bounded result, not just the first match. Janitors only know rubbish and bin targets they have actually discovered; choose nearest reachable known unclaimed ground mess first, then known bins due for emptying (full bins first within the bin tier). No global ground/bin matching, remote fill notifications, per-frame searching, or new dispatcher. A claimed bin delivery can travel outside the discovery radius. In 04C dirty toilets instead issue event-driven service requests to the nearest eligible reachable janitor, regardless of the local scan radius; exclude toilets from periodic pings.
- Preserve qualification-based finite work, exclusive claims and ordinary welfare deferral once safe work begins, including bin delivery/unloading and toilet safe egress even at zero stamina. Needs continue clamped; no free relief or minimum stamina. An unstarted approach can yield to welfare. Exception to ordinary priority: a dirty-toilet service request may preempt a ground-mess or bin job before the bin contents have been transferred into a carried load; cancel/suspend safely without erasing mess or bin contents and preserve discovered work for later revalidation. A janitor already carrying a load must finish delivery (or use existing exceptional recovery) and is excluded from toilet assignment; select the next nearest eligible janitor. Do not interrupt active toilet cleaning for another toilet. After safe completion, reevaluate personal needs before taking more work; if eligible, process still-valid known targets first, then request one budgeted local rescan when none remain and resume patrol if empty. Preserve payroll, dismissal, access invalidation, safe recovery and ordinary staff behavior.
- Coordinate RATING-06 qualification performance and RATING-04 review evidence: toilet cleaning quality may differ from work speed; ordinary ground-mess cleaning and bin pickup/delivery remain authoritative. Record real cleaned state and witnessed comfort outcomes, not hypothetical praise for staff stars.

##### LITTER-04A — Shared ground-mess cleaning

**Implemented in v0.5.329; focused CI passed, broader verification pending** · `litter-04a`

- LITTER-04A — implemented in v0.5.329: `simulation/staff/local-jobs.js` provides a shared staggered cardinal BFS (eight path steps, three park minutes, maximum two searches per funded staff tick; at most 145 visited tiles per default search). `simulation/staff/ground-cleaning.js` registers a janitor-only finite provider with exclusive occurrence claims, retained short routes and five park-minute base work adjusted by existing qualifications (7.5/6.25/5/4.25/3.5 minutes for stars 1–5). The shared dispatcher checks safety, defers ordinary welfare during work, removes the original mess on successful completion and schedules one budgeted rescan after welfare reevaluation. No recycling load, saved claims, graph rebuild or separate dispatcher. Bin and toilet providers, live cleanliness contributions and new cleaning animations remain deferred.

- Review (v0.5.331): GitHub CI run 49312455066 passed the new ground-cleaning regression, existing janitor recruitment/patrol, staff providers, payroll, research staffing, waste review, litter visuals, startup and offline checks. The full Theme Park suite reported 65 failing groups versus 64 on the immediately preceding commit (run 49311291472). The newly failing TIME-01 assertion expected the old inline payroll conversion; the equivalent conversion now uses `parkMinutes` shared with local discovery. The review updates that assertion without changing simulation. Full suite and live desktop/mobile performance verification remain outstanding.

- Extend the shared staff target contract for stable public-path tile targets with generic labels, access, protection and cancellation; existing building-based staff jobs keep exact behavior. Do not invent fake buildings or a second dispatcher. Register one generic reachable exclusive ground-cleaning job per occupied mess tile, discover it through the shared local scan and prefer the nearest reachable unclaimed mess within its priority tier. Resolve label, duration, cleanliness contribution and optional cleaning presentation from the registered type, not hardcoded litter/vomit branches. This implemented ground-only provider is extended in 04B to remember discovered ground/bin targets, with ground mess ahead of due bins. 04C introduces event-driven toilet requests as the highest priority, not local toilet discovery.
- Use qualification-based finite work in park minutes; on success atomically remove the entire mess and update local counters/visual revision, making the tile available for later placement. Ground mess simply ceases to exist when cleaned: no carried load, bin deposit, recycling delivery or received-waste counter increment for litter, vomit or other ground cleaning. Keep the mess present while cleaning so further drops cannot stack or overwrite it; validate the claimed occurrence identity and type so stale completion cannot remove replacement mess. Cancel safely when paths disappear, workers lose pay, are dismissed or reset; normal welfare breaks defer once cleaning begins. After completion reevaluate welfare first, then rescan locally when eligible and resume ordinary patrols if no work is found. In 04B retain and revalidate the known work batch before rescanning; 04C may safely preempt ground cleaning for a toilet request. No path rebuild on cleaning.

##### LITTER-04B — Bin emptying

**Implemented in v0.5.336; reviewed in v0.5.339** · `litter-04b`

- LITTER-04B asset preparation — v0.5.333: `recycling_centre` is an available-from-start 8×14 staff-only placeable in Facilities → Waste ($3,200, 5.4 world units high). The existing facility model family builds a static sorting hall, open concrete service yard, three open skips, parked disposal truck and fencing. Standard construction, frontage, catalogue, preview and save contracts apply. No waste-disposal tag, delivery provider, storage, vehicle movement or cleanliness effects are enabled. Delivery and recovery were added in v0.5.336.

- Reuse the existing 8×14 `recycling_centre` asset (v0.5.333); do not recreate its mesh, footprint or catalogue entry. Register a reusable staff-only waste receiver using existing construction, public-frontage access, operational-state, inspector and save contracts. Accept delivered loads without any processing/storage limit, additional employees, recycling economy or vehicle system. Expose actual cumulative received/recycled waste and delivery availability; support future capacity/throughput via receiver metadata.
- Extend `local-jobs.js` and the existing ground provider rather than adding a second discovery loop. Traverse the full reachable eight-step result once (up to 145 distinct path tiles at the default radius), not early-exit at the nearest litter. Use reusable scratch storage and stable keys to deduplicate all ground occurrences and bins accessible from multiple sides. Record each observation, including bins not currently due, with observed fill/due state, access and discovery time; only due bins are actionable. Keep a bounded transient per-janitor work log, sized for the bounded scan result, with configurable expiry/replacement of stale observations; no unbounded history or reservations of the whole list. Do not silently refresh an unobserved target from the global registry: validate live state only when choosing/approaching known work, remove stale/claimed/completed entries, and rediscover changes through later pings. Retain known work across cleaning/delivery and toilet interruption where still valid. Reuse existing routing and cached routes; no full route field per rubbish occurrence, global target scan or per-frame target polling. Tests must cover multiple discovered targets, a newly dirty bin outside the known list, no second ping required between valid known targets, duplicate access/claims and litter-before-bin selection.
- Register bin emptying through the shared local dispatcher and indexed cardinal bin access. Discover bins and ground mess only through the staggered eight-step ping, recording all observed targets in a bounded worker-local work log. Revalidate a selected target and short reachable route before claiming it; use exclusive claims, stable occurrence/bin identities and nearest reachable known target selection, prioritizing ground rubbish over all due bins. Within known due bins prefer full ones, then proximity. Claim a bin only if a reachable operational receiver and safe delivery route exist; otherwise leave fill unchanged and expose a warning. On arrival, complete qualification-based finite emptying work and atomically transfer current contents into one bounded carried load (maximum bin capacity), clear the bin and immediately invalidate its full marker. Serialize concurrent deposits through authoritative bin transactions. Walk to the nearest reachable operational receiver, unload atomically and record received waste exactly once. Deliveries have no processing limit; finish the committed load before personal needs or toilet requests, then check welfare and resume known work/patrol. Ground cleaning simply removes the original mess; only bin contents create a delivery load.

- Persist one authoritative in-transit load record per janitor with a stable load ID, amount and safe recovery location; keep route/claim state transient and rebuild on load. Routine welfare breaks cannot interrupt active reachable delivery. During exceptional safe suspension (e.g. payroll suspension or access loss), retain the load and resume delivery when eligible; reselect another reachable centre on the existing bounded retry cadence if necessary. If delivery cannot safely progress, release the active job into recoverable pending state rather than trapping the worker or indefinitely suppressing welfare. If dismissed, hand off the load to a recoverable staff-only pending delivery record at a safe public tile (not a second ground-litter pile); another eligible janitor can claim it once. Never duplicate or silently erase waste on cancellation, destination removal, save/load or worker removal. If recovery access is destroyed, retain a bounded pending load and warning until a safe route is restored or an explicit player-confirmed disposal occurs. At most one active delivery per worker, one owner per load, no recurring visitor or park-wide route scans. Preserve existing safe egress, welfare, payroll and staff assignment behavior.

##### LITTER-04C — Toilet cleanliness & janitor service

**Implemented in v0.5.336; reviewed in v0.5.339** · `litter-04c`

- Give eligible toilets a separate bounded cleanliness state (clean by default), with data-driven dirt per actual completed use, cleaning threshold and qualified cleaning duration/quality. Use registered facility metadata and service completion hooks, not a periodic visitor scan or hardcoded building ID. Persist cleanliness per building, derive active jobs and handle relocation/removal and legacy saves.
- When a toilet crosses its cleaning threshold, it closes to new admissions, safely drains admitted guests, and issues one deduplicated cleaning service request through the existing staff dispatcher. Do not include toilets in janitors' periodic local pings. Select the nearest eligible reachable janitor by existing path distance (not straight-line distance or the eight-tile radius); process requests on a shared bounded dispatch/retry cadence, using registered access and existing routing rather than repeatedly scanning all toilets/workers per frame. Skip workers carrying bin waste (including pending carried loads), on active toilet jobs, resting, payroll-paused, dismissed or otherwise unavailable. If the nearest janitor is carrying a load, choose the next nearest eligible worker. A reachable requested toilet takes priority over ground cleaning or bin-emptying work before pickup: safely release/suspend those jobs without deleting the target or contents, retain known targets for later, and preserve one exclusive claim. If nobody is eligible, keep one pending request and retry on availability/access changes or bounded cadence; no notification flood. Revalidate ownership, route and cleanliness on assignment, arrival and relevant changes. Finish actual cleaning and safe egress before ordinary welfare breaks even at zero stamina, preserve independent closure reasons and reopen only when safely cleaned and otherwise operational. Mechanics repair equipment; janitors restore cleanliness.
- Verify event-triggered closure and one request per dirty episode; nearest reachable selection across the park; safe preemption of ground cleaning and pre-pickup bin work; active load protection and next-janitor fallback; pending requests when all workers are busy; admission drain, cancellation, save/load reconstruction and threshold hysteresis. Keep the durable toilet cleanliness state authoritative and request/route/claim state derived, not separately saved.
- Higher qualifications can improve speed and achieved toilet cleanliness (illustrative three-star 85%, five-star 100%, tune later); lower-skilled janitors remain useful. Use thresholds/hysteresis so a valid partial-quality clean does not immediately loop; ordinary litter collection and bin emptying still complete fully. Expose actual toilet cleanliness, cleaning status and observed comfort to LITTER-05, existing inspectors and future RATING-04/06.

#### LITTER-05 — Park cleanliness & visitor reaction

**Implemented in v0.5.345; focused CI passed and reviewed in v0.5.346** · `litter-05`

- Reuse LITTER-00 ParkCleanliness, the shared ParkNeeds mood system, existing waste/sanitation owners and ParkRating. Happiness (mood) remains the only visitor emotional outcome; do not add a separate comfort need or emotion. LITTER-05A–C are ordered implementation steps; no changes to disposal, janitor dispatch, arrival demand or asset meshes.
- Local effects are environmental exposure, not a park-wide happiness penalty. Initial configurable defaults: ground litter 2-tile circular radius and 0.15 additional happiness points lost per park minute per source; full bins 2 tiles and 0.10; future registered vomit 2 tiles and 0.40 (no vomiting behaviour in this phase). Add overlapping rates and clamp the combined environmental drain to 0.60 points per park minute. No automatic positive mood bonus for clean paths. Balance values are provisional for LITTER-06 playtesting.

##### LITTER-05A — Incremental cleanliness & influence field

**Implemented in v0.5.345** · `litter-05a`

- Extend the existing ParkCleanliness source registry and per-tile cache in simulation/maintenance/cleanliness.js. Register each ground-mess type from its existing metadata, each bin once per placed building, and each public toilet with sanitation metadata once per building. Use owner-provided create/remove/fill/cleaning events and topology/placement reconciliation; no duplicate authoritative state or per-frame/per-guest source scans. Count actual ground deposits, total/full bins, dirty/closed toilets and active janitor cleaning/delivery jobs in the existing broom panel. Keep clean/new/empty parks neutral at 100% and derive all scores and counts on load.
- Cache a separate unrounded environmental mood-drain rate alongside normalized cleanliness contributions. For ground litter, use Euclidean distance between tile centres (dx²+dz² ≤ 4: 13 tiles including the source, clipped to map and usable public paths; no diagonal corner outside the circle). For full bins use the same two-tile radius from the asset footprint (deduplicate influenced tiles and count each bin once, irrespective of number of access sides). Reuse bounded offsets and update only the affected tiles on placement, pickup, fill-to-full, emptying, move, demolition or relevant topology change. Dirty toilets contribute actual cleanliness deficit to the global score/local access indicator; count dirty toilets by their registered cleaning threshold. Do not add a separate proximity mood drain for toilets yet.
- Use separate configurable source weights for normalized park cleanliness and local happiness rates; do not use rounded tileScore as the happiness rate. Maintain additive unclamped sums internally and clamp only the readout so removal of one overlapping source restores the exact remaining influence. Score stays bounded 0–100 and normalized against connected usable public paving, not all owned land. Preserve source identity, legacy saves and disconnected ground mess; reconcile source footprints/access and affected paths on topology change without triggering a navigation rebuild from cleaning.

##### LITTER-05B — Local visitor happiness & memory

**Implemented in v0.5.345** · `litter-05b`

- Read the cached unrounded environmental drain for each visitor's actual current public tile during the existing needs simulation; no guest-to-litter searches or new decision loop. Apply it additively to the existing mood rate, converting simulation dt to park minutes exactly once using the shared calendar. Subtract only exposure time within the affected area; leaving the radius, bin emptying or ground cleaning stops future drain immediately. Clamp mood using the existing 0–100 contract. A single litter source costs 0.75 points over 5 park minutes; three cost 2.25; four or more cap at 3.0 over 5 minutes. Full bins add 0.10 per park minute within radius, not simply because a visitor is in a dirty park.
- Preserve Original/20/10/5 Hz needs modes: accumulate rate × exposure duration alongside the existing routineNeeds batch and settle at existing profile/decision/event boundaries; never charge the current tile's rate retroactively for the whole accumulated interval. Use actual physical position or a correctly maintained current tile key rather than destination/next-node intent; exclude visitors outside the park, inside buildings/on rides and staff. For public walking, waiting or seating where an existing needs profile runs, apply the same read-only environmental lookup. Respect pause and accelerated time; no duplicate event penalty, no changes to other needs, RNG, routing or staff welfare.
- Use existing MEM/outcome hooks for bounded, cooldown-limited evidence of actual sustained local rubbish/full-bin exposure or a genuinely experienced dirty toilet service outcome. Do not manufacture memories from global score, repeatedly record each tick, or apply a second happiness loss when recording the same experience. No new visitor comfort meter or thought system. Preserve future extensibility through registered source/experience types.

##### LITTER-05C — Rating integration & focused balancing

**Implemented in v0.5.345** · `litter-05c`

- Expose live cleanliness to the existing ParkRating component registry on park creation/load using the cached normalized score. Retain the current provisional/New Park evidence gate and 20-park-minute rating cadence. Use a modest configurable direct cleanliness weight (initial proposal 0.10 relative to satisfaction 1.0); keep this distinct from actual visitor mood and do not add another satisfaction penalty or separate rating/demand logic. Coordinate final weighting with Idea 24; do not change arrivals/reputation here.
- Focused verification: single source radius boundary (including diagonals and distance three), overlapping sources and cap/unclamp on removal, full-bin transition and duplicate access, dirty toilet score/count and cleaning, demolition/relocation/topology/reset/load, no-source baseline, correct exposure time and equivalent Original/20/10/5 Hz park-time integration, no effect outside radius/indoors/on staff, bounded memory and rating evidence gate. Verify existing HUD and startup/offline script order. Defer comprehensive 1,000–5,000 visitor device profiling to Major Plan 9 FOUND-04E; use LITTER-06 for focused integration review; do not claim FPS without measurement.

#### LITTER-06 — Final integration review

- UI-FACILITY-01 (v0.5.373): existing bin inspector capacity meter made visible and colour-coded; staff/waste catalogue illustrations use the shared art registry. Presentation only; LITTER simulation and verification scope unchanged.

**Condensed review complete in v0.5.346; post-review CI and device profiling outstanding** · `litter-06`

- Final integration review: verify the existing takeaway, ground mess, bins, recycling loads, janitor/toilet jobs, localized happiness, memory, cleanliness and rating contracts with focused regressions; test one development-only additional registered mess type without adding a public asset or new behaviour. Reuse prior LITTER-00–05 tests rather than reimplementing systems.
- Balancing and inspection: retain agreed configurable radius/rates, cleaning, capacity and dispatch defaults pending playtesting; check existing panel/inspectors, counts and warnings, correct concrete defects or stale guidance only. No new gameplay, dashboard, dirty-area overlay or subphases.
- Performance sign-off: inspect event-driven source updates, bounded search/route work and constant-time cached visitor exposure; report measured checks and limitations. Transfer warmed desktop/mobile 1,000-visitor profiling and optional 2,000–5,000 stretch cases to Major Plan 9 FOUND-04E. Do not equate synthetic operations with device FPS.
- LITTER-06 review (v0.5.346): LITTER-05A–C focused CI passed in run 49369988742, including radius/cap, live bin/toilet transitions, save reconstruction, all four needs modes, rating evidence and existing waste/staff regressions. Full Theme Park suite reported 64 failing groups, the same count as immediately preceding run 49369602136; wider suite is not green. Corrected public counter waiting exposure and obsolete panel guidance; added a mixed registered-mess, stale claim, demolition/reset and memory regression. Isolated actual cleanliness/ground modules passed a 300,000-sample synthetic exposed-guest lookup check (one tile lookup per sample; 5,000 clean samples performed zero coordinate lookups), not a device benchmark. New CI pending.

### Phase 6 — Staff life, welfare, training & retention (OPS-06)

**Planned** · `gpt-park-staff-07`

- Build upon the existing game rather than recreating it. Extend shared ParkNeeds, staff welfare, dispatcher, payroll and facility contracts; preserve visitor gameplay, existing jobs, role IDs, wages and saves. Reuse OPS-01–05, coordinate RATING-06 and OPS-08; OPS-09 alone owns shifts and attendance.
- Foundation-first delivery: OPS-06A is implemented; Codex handles the additional cross-system linked-building foundation in OPS-06D.1, then ChatGPT authors the D.2 add-on and handles F/G/I. Former B (boredom), C (leisure routing), E (morale) and H (inspector foundation) are consolidated into A. Retain stable IDs A/D/F/G/I; D.1 and D.2 are delivery packages within D, not a replacement for its existing completion key. Do not require another broad architecture pass for each add-on.

#### OPS-06A — Shared staff life foundation (Codex)

**Implemented in v0.5.350** · `ops-06a`

- Reuse ParkNeeds, behaviour-settings, urgency, staff welfare, job providers, facility audience and payroll. Extend existing bounded meters with configurable staff activity/personality boredom accumulation and relief, independent of visitor outing timers. Preserve visitor rates, RNG, staff essential needs, pay, job clocks and existing activity behavior; use neutral legacy-save defaults and persist staff boredom/preferences only as needed.
- Extend staffWelfare metadata and shared relief/urgency hooks for optional leisure, actual occupied time or completed service, configurable capacity, duration, eligibility, mood/stamina/boredom effects and preference weighting. Essential needs take priority; leisure is never a critical interruption, does not bypass payroll or committed waste deliveries/finite work/training, and uses safe post release and job/patrol resumption. Reuse claims, cached routes and staggered bounded decisions; no separate navigation or per-frame scans.
- Use happiness as the primary emotional measure. High boredom lowers happiness gradually, recreation relieves boredom and improves happiness, and successful work gives a small boost. Expose current factors and record sustained low happiness with a grace period and recovery for future retention.
- Lay the minimum reusable career and exit contracts: authoritative mutable qualification stars (existing cap, default candidate stars, consistent wage/job consumers), registered course eligibility/capacity/duration/cost, one-charge saved enrollment/progress with safe dispatcher interruption/resume, and a shared reason-aware safe employee exit request with reservation cleanup and no duplicate pay. Prove course and exit hooks using development-only fixtures, not automatic enrollment or resignation. Do not add a new worker controller or shift clock.
- Use the existing Staff Lounge as the live end-to-end leisure pilot: preserve its capacity and rest behavior, add modest actual-occupancy boredom relief and permit optional boredom-driven visits with finite completion/cooldown. No new public buildings or bespoke meshes in A. Demonstrate a second synthetic registered leisure facility without changing engine code. Keep the current canteen/restroom behavior and visitor services unchanged.
- Deliver concise module ownership, metadata schema, extension-hook examples and a short handoff recipe in the staff standards. Add focused tests for visitor parity, old saves, essential-versus-leisure priority, capacity/release, safe interrupted work and waste delivery, payroll, training payment/qualification and exit cleanup. Verify startup/cache order; defer expensive device/scale runs to I. Update README, roadmap and release notes. Foundation must work before D/F/G; no speculative framework or unrelated refactor.

- OPS-06A inspection follow-up (v0.5.352): share the visitor need-bar presentation and single selected-person route overlay with staff. Read committed public, local job, service, welfare and patrol routes only; no new navigation, save fields or all-staff refresh. Focused route fixtures added; browser/device verification pending.

#### OPS-06D — Linked modular buildings & recreation (Codex / ChatGPT)

**D.1 implemented in v0.5.357 · D.2 implemented in v0.5.359** · `ops-06d`

- OPS-06D.1 — Linked Modular Building Foundation (Codex): replace the previously planned standalone recreation room with a reusable physical add-on upgrade type. Reuse the existing upgrade registry, placement tools, occupancy, construction, inspector, finance, rendering and save contracts. Separate registered child building records own their actual footprints, meshes, orientations and construction state; the parent footprint remains unchanged. Stable persistent parent/child identity and cached forward/reverse lookup support multiple add-ons, compatibility, limits and future effect types. Reject cycles, orphan links, incompatible/duplicate upgrades and invalid references; preserve legacy saves without add-ons.
- OPS-06D.1 placement: start from the parent Upgrades tab, using registered dimensions/mesh, standard rotation, green/red preview and normal owned-land/occupancy/clearance checks. Require at least one shared edge tile with the actual parent (not corner-only or child-only adjacency); preserve the parent entrance, required access and service clearances. Add-ons have no independent public-path requirement or facility provider. Validate the full transaction before one charge, reserve occupied tiles during construction, and apply bounded registered effects only from completed eligible children to their parent. Construction, cancellation and failure reuse existing lifecycle and financial policy; no duplicate payment or effect after reload.
- OPS-06D.1 interaction and lifecycle: hovering any member highlights the whole linked group; clicking any child opens the parent inspector and its upgrade controls. Parent demolition preview/confirmation includes every child and removes the group atomically after existing safe-closure/egress checks. Provide explicit child-only removal through the parent Upgrades tab (no accidental parent demolition from clicking an add-on); remove only that child's benefit and preserve other links. Relocation/rotation validates the entire group with preserved relative transforms, access, occupancy and ownership before committing any change; reject unsafe or blocked moves without partial edits. Reuse current selection and overlay batching; invalidate group/effect caches on structural or completion events only, no per-frame relationship scans or new navigation.
- OPS-06D.1 acceptance and handoff: use development-only registered fixture add-ons to prove placement, inherited access, multiple children, construction gating, group hover/selection, cascade demolition, child removal, atomic moves, stable save/load and exactly-once payment/effects. Test invalid land/overlap/corner/access and legacy saves, unchanged ordinary buildings, desktop/mobile controls and classic startup/offline order. Document registry schema, ownership, effect hooks and a concise authoring recipe for later ChatGPT consumers. Run focused regressions and core/check.cjs; report actual checks. No public recreation mesh, bespoke lounge branches or unrelated refactor.
- OPS-06D.2 — Staff Lounge Recreation Add-on (ChatGPT): after D.1, register one original attached recreation building with its own footprint, mesh, cost and construction profile, accessible only from the Staff Lounge Upgrades tab. Staff keep visiting the parent lounge using its existing welfare claims and routing; apply increased boredom relief and happiness recovery during actual occupied service time via registered parent effects. Retain existing lounge stamina behavior and initial capacity; tune bounded effect rates and dimensions when authoring. No separate facility, extra path, indoor walking system or staff controller. Test effects on completion/removal/reload and group interactions. Future gyms, gardens, restaurant wings and other add-ons reuse D.1 rather than extending the engine for every asset.

- OPS-06D.2 implementation (v0.5.359): register the 3 × 3 Recreation Add-on for $900, one per modern Staff Lounge, with a 12 park-minute generic assembly and an original timber/teal games pavilion mesh. Completed construction supplies 1.5× boredom relief and 1.5× happiness recovery during existing lounge visits, preserving capacity, stamina recovery and path access. The shared Upgrades inspector shows configured bonuses and completion state. No independent welfare service or additional simulation loop. Lifecycle/mesh regression added; full CI and live device verification pending.

#### OPS-06F — Training Centre & career progression (ChatGPT)

**Implemented in v0.5.363** · `ops-06f`

- After A, register one staff-only Training Centre, mesh and role-eligible course definitions through the proven training contract. Add employee/course selection, cost, capacity, duration, saved progress and cancellation UI using existing inspectors and recruitment/roster controls.
- Reuse the authoritative enrollment/payment, dispatcher and qualification hooks: one verified completion advances one star up to the cap; wages and eligible job/research performance use the current shared qualification value. Preserve work/assignment intent and essential breaks. No automatic paid enrollments, skill trees or second training controller. If a genuine cross-system transaction gap remains, isolate that repair for Codex rather than rebuilding the foundation. Test charge-once, interruption, reload, completion and max stars.

- OPS-06F implementation (v0.5.363): the 5 × 4 Training Centre costs $2,200 and has six seats. Registered role courses use existing park-wide training admission and saved progress: mechanic $250/120 park min, janitor $150/90, scientist $350/150 and attendant $175/90. Shared inspector controls preview fees, qualification and wage changes, enrol, show progress and remaining time, and cancel without refund. Existing staff cards and roster show training status. One completed course grants one star up to five; essential needs and existing job safety remain authoritative. No new save fields, per-frame scans or training controller. Initial balance values; isolated transaction and geometry-envelope checks passed, integration regressions added, full CI and live verification pending.

#### OPS-06G — Retention, resignation & staff management (ChatGPT)

**Implemented in v0.5.374** · `ops-06g`

- Use A’s sustained low happiness tracking, grace period, and recovery threshold. Surface a warning and give the player a chance to improve working conditions before requesting resignation. Keep retention in park time and preserve recovery across saves.
- Use A's existing safe exit request/lifecycle to stop new work, release claims, preserve paid work and assignment cleanup, and remove a resigning employee once safely exited without duplicate pay. Add concise roster/inspector retention, training and welfare-demand details using real cached observations, existing panel cadence and OPS-08 data contracts. No new dashboard, performance penalties or shifts. Test recovery, safe egress and legacy saves.

- OPS-06G implementation (v0.5.374): activate the existing funded park-time retention observer. New hires have 120 park minutes of grace; happiness at or below 25% accrues 180 minutes to a warning and a further 180 minutes to resignation. Happiness above 25% reduces accumulated time and 40% clears it. Warning and resignation notifications use existing toasts; roster and employee card show risk, countdown, recovery and paused status alongside actual needs, welfare and training. Requests are deferred until after the existing staff traversal and reuse the safe exit transaction, including claim, assignment, patrol, training and payroll cleanup. Saved tenure and low-happiness time remain authoritative; no offline progress, new save fields, dashboard, shift or per-frame roster scan. Initial response duration is configurable via lifeSettings.retention.responseMinutes. Isolated policy checks passed; integration regressions added, full CI and live verification pending.

#### OPS-06I — Balancing, persistence & scale verification (ChatGPT)

**Planned** · `ops-06i`

- v0.5.380 — OPS-06I initial balance: new hires receive 12 park hours of grace; sustained happiness at or below 25% produces a warning after 12 park hours and resignation after a further 24. Recovery at 40% still resets risk; funded saved timers and safe exits are unchanged. Positive staff boredom accumulation and its happiness penalty are halved; physical needs and recovery remain unchanged. Free-roaming staff retain a reachable destination and committed path until arrival, work, welfare, manual patrol or topology change. Shared component lookup, at most two new plans per tick, four cached route fields and compact retained hops; selected-person route reads do not search. Focused fixtures added; full integration and desktop/mobile scale verification remain outstanding.
- After A/D/F/G as implemented, verify visitor parity, all roles, boredom/personality, absent/full/disconnected facilities, priority and claims, stationary and finite work, recycling deliveries, training transactions, qualification/wages, retention/egress, old saves, independent parks, pause/speed and payroll interruption. Run focused regressions and core/check.cjs; record actual results and unresolved checks.
- Measure warmed 1,000+ guest parks with mixed staff on desktop/mobile using Major Plan 9 profiling; compare needs/decision cost, scans, claims and route rebuilds. No per-frame roster scans or new job clocks. Tune centralized defaults only with evidence, update Park Guide and authoring standards; keep device/FPS claims conditional on measured results. No new gameplay expansion in this verification pass.

### Phase 7 — Research discovery & meaningful upgrades (RES-09)

**Partial** · `gpt-park-research-04`

- Build upon the existing game rather than recreating it. Preserve autonomous field selection, weighted discoveries, secrecy, one-time blueprint acquisition, per-building retrofit installation and existing permanent grants. Keep one research and upgrade engine; no individually targeted projects.
- RES-09A establishes the revised research fields and first asset locks; RES-09B owns the R&D interface and connected visual tree (RES-UI-03); RES-09C adds working upgrades; RES-09D adds qualification-sensitive research outcomes. RES-VIS-01 is optional cosmetic work.

#### RES-09A — Research fields & asset unlocks (ChatGPT)

**Implemented in v0.5.428** · `res-09a`

- Use Rides, Attractions, Shops & Dining, Scenery & Theming, Facilities and Engineering & Upgrades. Keep the stable commercial and engineering IDs; remove the unused Infrastructure field without changing transport ownership or construction. All Fields — Random remains available.
- Register an initial set of real discoveries for Abyss Drop, Space Science Center, Garden Restaurant, Premium restroom and Grand fountain. Keep starter rides, carnival, basic food/drink, public toilets, benches, bins, paths, recruitment, staff welfare and Research Centre available. Keep existing Ferris wheel, Kraken and rapid loading IDs, fees and requirements; Abyss Drop follows the Ferris wheel blueprint.
- Use existing secret cards, discovery notifications, blueprint transactions and persistent grants. Previously placed buildings remain usable and movable without granting new construction for free. Additional research locks and final economy balancing belong to later content passes. Focused regression fixtures cover the new catalogue; full CI and device verification remain outstanding.

#### RES-09B — R&D presentation & visual tree (ChatGPT)

**Implemented in v0.5.429** · `res-09b`

v0.5.429: five separate tabs, a read-only data-driven dependency graph (including cross-field prerequisites), anonymous unknown nodes, compact list fallback, shared lazy previews, discovery-only purchase actions and shared native-dialog maximize/restore. No research mechanics or save changes. Focused UI and graph fixtures added; full CI and live desktop/mobile verification remain outstanding.

- Fold RES-UI-03 into this pass: default Research overview for field selection, funding, scientist output and unknown project progress; separate read-only Research Tree, Discoveries, Upgrades and Milestones tabs. Use dependency lines, anonymous undiscovered nodes, existing model previews and mobile list fallback.
- Keep one-time blueprint acquisition in Discoveries and building-specific retrofit installation in the existing inspector. Do not select individual projects from the tree or reveal undiscovered identities. Reuse the shared maximize foundation where appropriate.

v0.5.547 UI follow-up: merged the redundant global Upgrades tab into the Research Tree with independent type and field filters, distinct card shapes and prerequisite context. Research Centre inspector uses a styled management shortcut. No research, acquisition or installation changes.

v0.5.570 UI follow-up: consolidate Discoveries into the Research Tree, direct blueprint acquisition, discovered/pending filters, notification navigation, bounded graph zoom and drag-to-pan with list fallback. Existing research rules and building upgrade transactions remain unchanged.

#### RES-09C — Meaningful upgrade catalogue (ChatGPT)

v0.5.563 UI correction: keep main inspector geometry unchanged when opening the independent left upgrade drawer; move larger shortcut below preview and above Utilities, with narrow-screen overlap fallback. Desktop debug window has presentation-only minimize/restore.

v0.5.549 UI follow-up: building-local Upgrades drawer reuses the existing retrofit and linked add-on rows. Sticky inspector shortcut, separate scrolling desktop panel, compact phone overlay and selection reset; no gameplay changes.

**Implemented in v0.5.436** · `res-09c`

Five new engineering blueprints plus expanded rapid-loading compatibility. Shared mechanic work now supports live shops and staff welfare sites; completed lounge retrofits refresh capacity and leisure effects immediately. Reinforced machinery and precision components may stack; the latter requires the former blueprint. Upgrades are building-local and stat-only; physical seating, utility effects and global modifiers remain deferred. Focused registry and retrofit fixtures added; full regression and device verification outstanding.

- Add a small initial set of real ride reliability, loading, service and staff-facility upgrades through existing registry, cached effective stats, retrofit and mechanic providers. Prefer existing stat consumers and compatibility traits; only add shared effects where needed.
- Use existing prerequisites and exclusive groups for meaningful alternatives where justified. Keep research/blueprint cost separate from per-building installation. Extend tests and defer complex seat geometry, global modifiers and utility changes until their consumers are ready.

#### RES-09D — Scientist qualifications & research outcomes (ChatGPT)

**Implemented in v0.5.467** · `res-09d`

- RES-09D — implemented in v0.5.467; cadence revised in v0.5.538: contribution-weighted scientist reliability, one seeded roll every 18 active park hours (previously 24), at most two 5% setbacks per project, guaranteed completion and saved latest outcome. Funding remains prorated over 24-hour days; existing saves retain active time, points and RNG and skip already elapsed checkpoints. Current-progress odds shown in Research; full CI and live balance verification pending.

- Preserve autonomous weighted projects and saved seeded RNG. Extend the existing research breakthrough checkpoints with qualification-sensitive success, ordinary progress and bounded setbacks; higher qualifications should improve reliability as well as output.
- Keep a guaranteed eventual completion path; do not erase whole projects, charge duplicate funding, or roll per tick. Show truthful probabilities and outcomes; verify deterministic pause, speed, switching fields, funding interruption and saves. Balance with real park income.

#### RES-09E — Discovery-unlocked retrofits and physical upgrades (Codex)

**All six internal upgrades and physical add-on foundation implemented; integrated verification outstanding** · `res-09e`

RES-09E.P (ChatGPT, v0.5.522): direct-discovery R&D presentation, notice and shared inspector preparation delivered. Focused research-panel regression passed in CI.

RES-09E.P2 (ChatGPT, v0.5.526): authoritative physical add-on discovery gate delivered. The existing Staff Lounge recreation pavilion now requires the research-only Staff recreation facilities discovery for new construction. Existing/paid legacy attachments remain valid. Shared `linkedAddon.research` and `M.linked.researchStatus(park,id)` are implemented; no further physical foundation work for Codex.

**RES-09E.P3 — Codex internal retrofit pilot delivered** (commit `e49b73d`): Expanded staff seating uses `research:'engineering_expanded_staff_seating'` rather than `blueprint`; its acquisition fee is removed. Registry validates exactly one reference and research-only technologies cannot declare purchase fees/requirements. Shared `unlockBlocker(id,progress)` is used for new work eligibility and saved installed records; paid pending work uses the same registry status. Costs, timing, 25% capacity effect, compatibility and mechanic work provider remain unchanged. The other five legacy blueprint entries intentionally remain supported. The R&D row and inspector already consume the new `research` reference without a numeric `blueprintFee`.

**Review:** 27 isolated assertions passed using actual pilot registry, upgrade state/effects, progression, blueprint acquisition and research-view modules with minimal asset fixtures. Covered undiscovered rejection, discovery-only eligibility, no purchase/extra charge, cash/construction blockers, paid work bounds and no premature effect, installed/legacy ownership restoration, mixed legacy entry support, genuine building blueprint gate and invalid dual/fee-bearing reference validation. Codex added a real Staff Lounge mechanic completion/reload test to `tests/test-gpt-theme-park-res09c.cjs`; full execution not independently verified at review time because CI logs were not yet available. Build, migration-check and organization-audit reported success for the pilot commit; broad CI and live browser verification remain outstanding. Prior physical add-on, research-panel and linked-building regressions passed in CI on `087d770`; repository-wide checks there also had other failures.

**RES-09E.P4 — ChatGPT content migration delivered (v0.5.534):** all five remaining engineering definitions now use `research` and have no acquisition fee. Precision Components requires completed Reinforced Machinery research rather than its blueprint. All six existing retrofits preserve stable IDs, installation cost/duration, compatibility and effects; no new engine or save schema. Historic engineering blueprint ownership remains valid saved history and does not count as a purchasable design in R&D. New public asset blueprint fees unchanged. Codex's pilot mechanic completion, registry/state, research UI, physical add-on and startup tests passed in its CI logs. The existing ride-retrofit integration fixture had a pre-existing failure at queue joining; updated its old blueprint assumptions without changing queue behavior. Migration fixtures extend all-six eligibility, costs, effects, old paid/installed records, prerequisite and genuine catalogue purchases; current integrated verification remains outstanding. Next: verify migration, then SEC-02D server room content. No additional Codex foundation needed.

**Build upon the existing game rather than recreating it.**

Owner policy: research is the common discovery mechanism for every new upgrade, whether internal/stat-only, a visual modification of an existing asset, or an attached physical extension. A completed research project immediately grants park-wide eligibility to apply its compatible upgrades; there is no second blueprint acquisition, no zero-cost blueprint click and no separate unlock economy. Actual per-building retrofit installation and physical add-on construction remain paid and time-gated. Only research that unlocks an entirely new publicly catalogued asset retains the existing one-time blueprint purchase. Ordinary unlocked starter/catalogue assets remain unchanged.

- Use one validated research definition and requirements engine. Explicitly distinguish research-only upgrade discoveries from purchasable new-asset designs; migrate the six current engineering upgrades to discovery-only eligibility while retaining their stable IDs, prices, durations, compatibility, effects, installed prerequisites and exclusions. Replace precision components' prerequisite on reinforced machinery's blueprint with its completed research. Keep existing catalogue building blueprint gates and research field selection, funding, secrecy and scientist outcomes.
- Extend linked add-on definitions with a validated research reference or shared requirements rule; use that same eligibility predicate in the parent Upgrades inspector, placement preview and authoritative placement transaction. Prevent debug grants of public catalogue assets from unintentionally bypassing research-only add-on locks. Keep existing linked footprint, adjacency, access, finance, group, construction and effect contracts. No independent service provider or duplicate upgrade engine. Research is global; effects apply only to completed retrofits or completed eligible attached buildings, not to discovery itself.
- Physical path pilot delivered with the existing Staff Lounge Recreation Add-on: its registered engineering discovery retains the existing mesh, cost, capacity and effects. New placements require completed research. Retain already placed or under-construction legacy add-ons and their lifecycle without a retroactive charge, removal or loss of benefits; do not fabricate discovery or refund previous blueprint purchases. Preserve historically paid engineering blueprint records as legacy data; do not charge them again or require them to validate installed/paid upgrade state. Existing completed research is sufficient for new installs. Preserve paid work and all building blueprint ownership.
- Update R&D overview, tree, Discoveries, Upgrades and notices plus parent Upgrades rows: show anonymous unknown upgrades/add-ons before discovery; afterwards show research complete and Install upgrade or Place add-on, actual application cost/time, effects and blockers. No upgrade blueprint fee or acquisition action; only public new-asset designs retain blueprint labels, ownership counters and purchase buttons. Include physical add-on discoveries in Upgrades, with their parent compatibility. Keep research and add-on definitions data-driven, not asset-specific branches.
- Acceptance: discovered-but-not-purchased legacy engineering technology installs normally; no install/add-on before discovery or effect before completion; no additional blueprint charge; installed and paid-in-progress saves round-trip with old IDs; existing lounge attachments stay valid and new ones are gated; genuine building blueprint purchases still charge once; placement rejection is atomic; unknown designs remain hidden; test registry, progression, blueprint acquisition, research panel/tree, upgrade state/effects, retrofit work, linked buildings, startup and offline cache parity. Run focused tests and core/check.cjs. No server room asset or security capacity changes in this foundation.

#### RES-VIS-01 — Optional Research Centre visual polish (ChatGPT)

**Planned** · `res-vis-01`

- Optional independent cosmetic pass: improve laboratory equipment, blueprints, screens and scientist-at-work poses from existing occupied-post state. Use cached meshes, bounded optional animation and existing graphics preferences; no new staff simulation.

### Phase 8 — Staff, operations & finances dashboard (OPS-08)

**Implemented — OPS-08A–C delivered; full integration/device verification outstanding** · `gpt-park-staff-08`

- OPS-08A — Shared financial foundation (implemented, v0.5.389; Codex-sized foundation): one cash transaction boundary, categorized income/expenses, up to 365 park days of history and lazy metrics. Legacy parks track from first load; optional utility/operating-budget payment hooks. Full transaction coverage and device verification remain outstanding.
- OPS-08B — Staff & operations dashboard (implemented, v0.5.392; ChatGPT): expand the existing right-hand Staff Management window with Overview, Employees and Work tabs. Role coverage, wages, morale, training, retention, welfare occupancy, registered job status, construction, repair/retrofit/cleaning demand and location shortcuts. Highlight finite unassigned jobs waiting 60+ park minutes; no fictional deadlines. Focused aggregation fixtures passed; full integration and desktop/mobile checks outstanding.
- FIN-UX-01 — Live cash feedback (implemented, v0.5.423; ChatGPT): signed green/red rolling net cash changes, short burst aggregation, smooth acceleration/deceleration, bounded caption slot, reduced-motion support and no economy changes. Focused fake-clock regression added; live/device verification pending.
- OPS-08C — Global Finance dashboard (implemented, v0.5.394; ChatGPT): right-hand Finance button and Overview, Income, Expenses and Utilities tabs. Recorded bar graphs for current day, trailing 7/30/365 park days, exact chart values, category breakdowns, cash, operating profit, net capital spending and net cash flow. Main gate Finances opens the same panel. Utility demand uses the existing provider snapshot; actual paid electricity/water costs use the ledger, metering and outstanding bills remain unavailable until UTIL-01 supplies them. RATING-07 can post operating-budget expenses through the same ledger. No fabricated history, new bills or per-frame scans. Focused ledger/report and mock UI tests passed; full integration and device verification outstanding. v0.5.403 refinement: operating-only and signed profit trend charts, equal completed-day comparisons, sticky navigation and adjustable hypothetical daily utility forecast. No actual tariff or activity rules changed. v0.5.412 UI refinement: shared maximize/restore controls across the right-hand insight rail; finance reflows the existing metrics, charts, breakdowns, comparison and utilities into a responsive full-screen layout. No ledger or save changes; device verification pending.

### Phase 9 — Signature discoveries, economy & integrated verification (RES-10)

**Planned** · `gpt-park-research-06`

- Add signature late-game technologies (e.g. a lantern-lit garden railway) through the existing shared progression and asset registries. Expand real discoveries across rides, shops, scenery, facilities and infrastructure; keep starter assets available and permanent legitimate grants intact. Use reachable milestones; the 1,000-concurrent-visitor target remains a future stretch goal until measured capacity supports it.
- Balance one unified economy: staffing wages, research funding, hiring, blueprint acquisition, construction, retrofit/maintenance, park entrance fees, visitor income and land. Compare small and large teams, low/high funding and a starter versus mature park; avoid runaway costs and impossible prerequisites.
- Run integrated seeded regression and desktop/mobile/offline checks for existing research/blueprint/retrofit systems plus new payroll, welfare, staffing, construction, cleaning, training and dashboard features. Cover interruption, access loss, duplicate charges, independent parks, saves, old saves, pause/speed, visitor safety and performance. Document actual verification and authoring recipes; keep outstanding features planned. Verify shifts separately in final OPS-09 without requiring changes to job providers.

### Phase 11 — Entertainers & dynamic staff influence (OPS-10)

**In progress — OPS-10B/C/D implemented; OPS-10E remains before final OPS-09 shifts** · `ops-10`

- Build upon the existing game rather than recreating it. Condensed plan: OPS-10B and OPS-10C are implemented. OPS-10D.1/D.2 are implemented; complete OPS-10E (Codex) before final OPS-09 shifts. Former OPS-10A and F are merged into C; the patrol behaviour portion of D also moves to C. Former E (statistics/memories) and G (cosmetics) merge into D; former H (verification) becomes E. Retired standalone IDs A/F/G/H are historical references only. Entertainment remains optional and free; parks without entertainers retain their existing behaviour.
- Reuse the entertainer role, shared recruitment, payroll, welfare, patrols, job eligibility, visitor needs/happiness, memories, overlays, crowd batching and park clock. Static scenery and moving staff influence remain separate effect channels; share only appropriate spatial utilities. No parallel staff, rating, navigation or needs engine. SHOW-06 consumes the same employees later.

#### OPS-10B — Shared dynamic spatial influence

**Implemented in v0.5.447** · `ops-10b`

- [Shared dynamic influence](docs/dynamic-influence.md) generalizes the SEC-01 moving guard index into one park-local service. Configurable circular channels support bands, continuous falloff, role eligibility and stable strongest-source attribution. Staff changes update local buckets and use the authoritative gate state. Static scenery and CCTV retain their existing caches.
- Guard detection remains five tiles and deterrence remains 80% / 50% / 20% through 5 / 10 / 15 tiles. Focused fixtures cover movement, independent channels, attribution, payroll, welfare, dismissal, closure, saves, separate parks and CCTV combinations.

#### OPS-10C — Functional entertainers (Codex)

**Implemented in v0.5.452** · `ops-10c`

- Activate the existing entertainer role ID through assets/staff/catalogue.js. Author five qualification levels, applicants, shared uniforms and daily wages; 1–5-star wage rates $25/$35/$45/$60/$80. Reuse roster, recruitment, hiring, payroll, needs and welfare. Use existing automatic roaming and reachable two-point patrols, no new staff building or required entertainer staffing.
- Define one eligibility boundary for active, funded entertainers inside the park, excluding travel to welfare, breaks, dismissal, egress, other assigned jobs and future off-duty states. Preserve existing role IDs, saved employees and all other jobs; no shift implementation here.
- Register happiness and boredom channels in the OPS-10B service and apply effects through the existing encounter rules.
- Use bounded encounters with one guest-wide entertainment cooldown (45 park minutes via Calendar.toSimulationSeconds, tune with OPS-10E), no per-entertainer cooldown exploit. Apply via shared needs/event path; settle deferred needs first so FOUND-04 modes cannot duplicate or lose effects. Walking visitors receive distance-scaled happiness and boredom relief; do not satisfy hunger, thirst, toilet, fatigue or reset visit length. Preserve departure and activity policies.
- 1–5-star radius in tiles: 3/4/5/6/7; happiness points: +2/+3/+4/+5/+6; boredom relief points: 5/8/12/16/20. Age appreciation: Child 1.5×, Teen 0.8×, Adult 1×, Older adult 1.1×. Clamp actual mood and boredom to 0–100; reduce underlying exploring elapsed consistently with current boredom formula, not just the displayed value. No full boredom reset, free money, park-wide mood bonus or artificial rating. Values provisional, centralized and measurable.
- Reuse existing two-point staff patrol route and selection APIs. Allow automatic roaming or selected reachable patrol endpoints, including inside gate plaza, queue approaches, family zones and long paths. Reuse desktop/mobile placement and overlay interactions; cancel safely, preserve previous assignment, validate path edits and resume patrol after welfare. No automatic new zoning engine.
- Use the OPS-10B source and the same encounter cooldown for welcomes and queue entertainment.
- Reward gate patrols through one actual welcome encounter per admitted guest, only inside the park and in active influence shortly after entry; no benefit to rejected guests, no extra fee, no duplicate rewards with the ordinary encounter. Preserve ticket transaction and gate routing. Use the same cooldown, source attribution and age effects; welcome memory is optional evidence.
- For physically present queued visitors within reach, offer a bounded temporary reduction in queue-related mood penalty rather than altering queue tolerance, capacity, boarding or dispatch. Preserve attendant tolerance snapshots and existing abandonment checks. No wall/indoor entertainment through inaccessible geometry where existing cheap access checks can exclude it; no per-guest LOS raycasts. Exclude riding, indoor, outside and departing guests from new encounters. Reuse shared visitor state and needs paths.
- Expose one bounded, source-attributed encounter outcome contract for OPS-10D statistics and guest memories; use one deterministic winning source per encounter, not independent sources for each effect. Include focused regressions and a working end-to-end hire/patrol/encounter pilot. Defer special costumes, custom overlays and full scale balancing.
- See [the OPS-10D outcome contract](docs/entertainment.md) for the bounded encounter snapshots and queue-relief accounting.
- Source review of v0.5.452: dedicated entertainer, dynamic influence and CCTV fixtures passed in CI run 883; the broader Theme Park suite reported 89 failures, unchanged from run 882. Full FOUND-04 mode coverage, live device checks and scale measurements remain outstanding. Implemented does not mean fully verified.

#### OPS-10D — Management, statistics & visuals (ChatGPT)

**OPS-10D.1 implemented in v0.5.455; OPS-10D.2 implemented in v0.5.459.** · `ops-10d`

- OPS-10D.1 adds selected live and planned coverage, a park-map layer, session-only daily results and delivered-benefit feedback. OPS-10D.2 adds four stable costumes and six cached gesture poses using the existing character pipeline. Active entertainers cheer, wave, juggle or flourish a wand. Low detail and reduced motion suppress gestures. No gameplay or save changes.

- Read OPS-10B profiles and active sources for the coverage overlay.
- Selected entertainer shows current influence radius and optional planned patrol coverage using shared batched overlays. Distinguish active coverage from planned route, disconnected and absent states. Do not display permanent circles for every employee or add per-frame mesh rebuilds.
- Attribute real encounters to the OPS-10B winning source.
- Record actual successful encounters, happiness/boredom points restored, distinct visitors served per park day (bounded per-guest/source accounting, no unbounded history), and current patrol status. Separate encounters from unique people and planned coverage from actual results. Reuse staff inspector/roster, park-day clock and existing aggregation; reset daily metrics correctly and avoid fake samples.
- Register bounded positive entertainment/welcome memories and thoughts via existing visitor experience registry. Record only actual meaningful outcomes, not every tick; attribution must match the source applied. Feed future ratings/reviews only through real observed evidence; no direct rating or arrival bonus. Support OPS-08 coverage without a second dashboard or economy.
- Read existing staff activity for visual cues and keep OPS-10B influence independent of cosmetics.
- Author a distinctive entertainer uniform and optional cosmetic mascot/jester/magician variants through existing character templates, role metadata and crowd batching; select appearance once, use cached equipment/poses and subtle waves or juggling gestures while working. Keep all motion and visual effects cosmetic, respect reduced-motion and device settings.
- Costume-specific preferences and show staffing are optional later extensions; no new gameplay dependencies or individual draw calls. SHOW-06 later uses real staff at registered performer posts and disables roaming influence while assigned there.
- Requires completed OPS-10C; consume its real encounter results and existing overlays, staff inspector and crowd renderer. No parallel simulation or new staff jobs.
- Do not calculate daily totals by polling recent() (64-row diagnostic ring). Extend the existing encounter owner with synchronous, bounded delivered-outcome notifications and stable encounter identity; count only meaningful delivered benefits, distinguish start from incremental queue relief, and deduplicate unique visitors by staff and park day. Attribute queue increments to the day delivered, handle midnight, dismissal and session reset, and label session-only data honestly. Do not fabricate or backfill unavailable history.
- Reuse the implemented PARKMAP-01 provider/layer registry when adding optional selected-entertainer coverage to the 2D map; coordinate with PARKMAP-02 and SEC-03B without implementing their unrelated layers. Read authoritative active source eligibility and qualification radius; distinguish active coverage from saved patrol geometry.
- Before presenting outcomes, verify full/zero mood and boredom encounters, saturated boredom elapsed, cooldown overlap, deferred queue relief at transitions, and active-source eligibility. Preserve OPS-10C balance unless a demonstrated defect requires a focused correction. Add focused tests including more than 64 encounters and repeated reads.

#### OPS-10E — Performance, balancing & integrated verification (Codex)

**In progress — OPS-10E.1 load smoothing implemented in v0.5.463; integrated performance/balance verification pending** · `ops-10e`

- OPS-10E.1 — Stagger first entertainment checks over five park minutes in 50 stable visitor-ID phases; repeat checks keep the existing mood-based intervals and 45-minute cooldown. Admission welcomes use the same schedule. No visitor capacity cap or balance changes. A fixed diagnostic ring, early channel rejection and a cheap non-performer render guard reduce work. Isolated actual-module stress fixtures at 500/1,000/2,500/5,000 co-located visitors reduced peak encounters per 0.1 simulation-second slice from 500/1,000/2,500/5,000 to 10/20/50/100 with identical delivered totals. This is an operation-count result, not measured FPS. Debug captures include query, candidate and encounter counts and frame peaks. Full park/device profiling and balance remain open.
- Profile the shared OPS-10B index with representative staff and guest populations.
- Test no-entertainer parity, all qualification/age combinations, distance falloff, overlapping sources, shared cooldown, boredom elapsed consistency, queue vs attendant independence, gate admissions, patrol routing, breaks, payroll suspension, dismissal, closure, saves/old saves, pause and 1×/2×/4×. Test all routine-needs modes and independent parks; do not introduce offline rewards or save compatibility regressions.
- Compare actual visitor happiness, unhappy departures, park-time stay, encounters per wage, overlap and queue outcomes for gate/plaza/queue/quiet-area patrols. Tune provisional values without making unmet needs irrelevant. Measure warmed 1,000+ guest desktop/mobile simulation and crowd cost; no claimed FPS without evidence. Run focused tests and core/check.cjs; document results and outstanding checks. Keep OPS-09 shifts and SHOW-06 venue staffing separate.
- Requires OPS-10C/D. Preserve actual test results and document any device/CI limitations.

### Phase 10 — Staff shifts, working hours & attendance (OPS-09)

**Planned** · `gpt-park-staff-shifts`

- OPS-09A — Implement one role-independent staff availability/schedule layer after OPS-03–06, RES-09/10, OPS-08 and OPS-10. Use the existing park clock and shared dispatcher. Preserve the current always-available policy for existing parks; offer simple opt-in schedules/presets (e.g. 08:00–18:00), with persisted schedule and attendance state. Trigger changes at clock boundaries, handle pause, accelerated time, midnight and missed boundaries deterministically, without polling each job or introducing per-role clock branches.
- OPS-09B — At shift end stop new assignments, preserve the worker's patrol zone, preferred post or job intent, and request safe interruption/egress via the shared dispatcher. Release live reservations once; preserve unfinished repair/construction/cleaning/research progress with the owning system and never lock a job overnight. Route employees through checkout and the gate; off-duty employees cannot work. At the next shift start, route them back through the gate and resume their previous patrol/post/job intent when still valid and free, otherwise use the normal dispatcher. Revalidate targets, access and staffing; never teleport workers into unsafe locations or duplicate claims.
- OPS-09C — Add staggered break coverage and handovers using existing welfare and stationary post jobs. Keep payroll authoritative: define paid attendance intervals, safe overtime/egress and no offline accrual or duplicate charges; existing always-available staff retain current rules. Update staff/ride inspectors and OPS-08 dashboard with next shift, on-duty coverage and absence reasons; reuse OPS-06 morale rules. Required staffing, if introduced, must consume actual occupancy rather than schedules and preserve independent closure reasons.
- OPS-09D — Test all existing roles unchanged with schedules disabled; then test scheduled patrol return, stationary ride/research posts, finite job handoff, no cover, inaccessible exits, reassignment while off duty, midnight, time acceleration, payroll interruption, old saves and save/load mid-transition. Confirm staff job providers never read or own shift hours, clock events do not rebuild routes unnecessarily, and no added per-frame whole-park/roster scans. Run integrated regressions and desktop/mobile/offline checks; measure performance and document actual results.

### Skyloop perimeter & scenery polish

**Implemented — browser verification outstanding** · v0.5.11

Low safety fence panels follow the existing footprint with port-aligned openings; panels and modest planting beds join the staged track build. Existing route, footprint, rotations and saves remain unchanged.


### Structure relocation and direct removal

Implemented in v0.5.14. The regular-mode inspector can move or trash placed objects. Moves preview before committing and reuse construction validation. Ride stations relocate with fresh track and queue layouts. Public paving stays in place, and in-use visitor facilities remain protected.

### Balloon gift shop — asset foundation

**Implemented model and construction only** · v0.5.15

Buildable walk-in souvenir shop with stable tags, shared path-facing placement, staged shell/roof/ornament construction and existing save compatibility. Future visitor-life phases will add shopping preferences, entry/exit and balloon carrying with happiness effects; no retail service is active yet.


### MERCH-01 — Visitor merchandise, carried items & wearable foundation

**Implemented in v0.5.298; review fixes v0.5.299 — live verification pending** · `merch-01`

- Shared item catalogue, stable carry/top slots, deterministic appearance, successful shop completion grants and existing price quotes. First product: $3 balloon; future T-shirt definition ready but no clothing shop yet. No duplicate slot purchases, no persistent visitor inventory across park reloads.
- Reuse cached CPU/GPU character templates at existing LODs; static balloon and string above the guest, unchanged body rig. Hide carry props during rides/seated/indoor activities to preserve operating envelopes. Wearable tops overlay base garment appearance. No separate draw pass or per-tick item scan. Review retains unadorned pose caches on carry purchase, retires obsolete GPU entries on appearance changes, and stows props through shop entry/exit. Original focused merchandise, character and crowd regressions passed CI; review regressions, full suite and live device verification remain outstanding.

### Indoor facility visits

Implemented v0.5.16. The Balloon gift shop uses shared walk-in service, visible entrance/exit movement, bounded per-building capacity, configurable visit duration and full-shop rerouting. Reuse the indoor service for restaurant entry and occupancy in Major Plan 2 Phase 8.

### Touch queue input and placement HUD

v0.5.88 centres the shared placement HUD at the bottom, with more prominent desktop guidance and touch controls preserved. Browser/device verification outstanding.

**Implemented — device verification outstanding** · v0.5.17

Touch-only connector/endpoint drag detection, pan elsewhere with queue selected, dominant-axis preview/commit, harmless off-handle taps and pinch cancellation. Compact legend, blue grab handles and non-blocking bottom toasts. Desktop path rules preserved. v0.5.33 assigns middle-button camera panning and reserves right-click for cancellation/undo; touch input is unchanged.

### Ride access shortcuts

**Implemented** · v0.5.19 — Click/tap entrance or queue-end warnings for Queue path, exit warnings for Plaza paving. Actual rotated access tiles also select tools. No automatic purchases; existing drag and mobile pan controls are preserved. Browser verification outstanding.

Ride shutdowns now clear queues, finish active cycles and show reusable maintenance barriers (v0.5.21). The shared inspector exposes the broken-down display state for future maintenance work.

### Recruitment Centre visual overhaul

**Implemented — browser verification outstanding** · v0.5.23. New 5 × 3 corporate office with staged construction, central entrance and landscaped frontage. Legacy compact centres preserve occupied tiles; relocating upgrades to the new footprint. Hiring and staff persistence preserved.

### Ferris wheel — indexed family ride

**Implemented — browser verification outstanding** · v0.5.25. Eight two-seat gondolas, indexed boarding/unloading after full revolution, shared ride foundation and title-wheel-inspired geometry. Full or timed partial departure and safe closing; cached upright cabins and passenger poses. No new wheelchair-accessible cabin yet.

Ferris wheel cabin clearance polished in v0.5.26; open cabins leave passengers visible.

### CARNIVAL-01 — Carnival Games foundation & Water Blaster Race

**Implemented** · `carnival_water_blaster`

Carnival Games use plaza frontage and reserve a short line before guests travel. Water Blaster Race uses up to four stations, starts with smaller groups after a brief wait, and applies shared visitor stamina and happiness. Price, line capacity, condition and operating totals persist in the park save.

### Shared construction and closure hoarding

**Implemented — browser verification outstanding** · v0.5.29. Continuous tall panels inside building footprints, full construction coverage, deterministic staggered pair removal, motion settings and cached meshes. Entrance signs and existing closure safety preserved. Instant-placement items retain their current behavior.

Placement motion correction (v0.5.30): staged construction and hoarding use the same saved animation preference as paths, independently of decorative guest motion.

Ride readiness hoarding (v0.5.31): walls remain until the shared operational readiness check passes, including connected queue and exit, then begin staggered removal. No change to path validation or ride operations.

Individual guest pricing (v0.5.32): shared model validation, per-building saved price slider, reset, shop affordability and service quotes. Price-sensitive value judgments and retail merchandise are future work.

### TRACK-CORE-01 — Shared 3D track foundation

**Implemented foundation — v0.5.36** · `gpt-park-track-core-01`

Skyloop uses an independent closed-circuit motion engine and retains the original authored layout. Pillar-based draft curves expose position, yaw, pitch, bank and tangent length for future custom tracks. New preset layouts can reuse the engine; ride-specific meshes and access rules still require integration. Next: interactive pillar placement and adjustment, smooth curve preview, undo, clearance and circuit validation, generated supports, cost/land checks, save/load, then operation using the compiled circuit. Leave Splash Ride on its existing planner until a separate compatibility pass.

### Universal operational building construction

**Implemented v0.5.37.** Existing operational assets share the construction clock, perimeter hoarding, cached staged geometry and readiness checks. See [building creation standard](docs/building-creation.md). Paths/scenery retain lightweight placement.

Placement orientation (v0.5.38): shared directional metadata, wheel rotation, manual frontage lock, high-contrast front arrow and mobile rotate control preservation.

### Skyloop starter coaster thrill pass

**Implemented — v0.5.39** · `gpt-park-skyloop-thrills`

Taller lift, steeper descent, enlarged inversion and faster 22-second circuit within the original footprint. Skyloop remains the compact starter coaster; larger layouts and custom track construction remain future work.

Visitor thought display (v0.5.41): device-local Always, On change and Hidden preferences; transient bubbles expire without changing simulation or inspector detail.

Camera controls (v0.5.42): right-drag orbit in normal play, right-click cancel/undo in construction, existing pan/zoom and touch gestures retained.

### AUDIO-01 — Positional audio and mixing foundation

**Implemented foundation — v0.5.43** · `gpt-park-audio-01`

Original construction sound with camera-based panning, offscreen/zoom culling, prioritization, category buses, master volume and shared voice budget. Future passes: ride motors and train effects, visitor ambience, water, UI cues, music and configurable per-bus volume. Actual browser listening still required.

### AUDIO-02 — Animation-synchronized track cues

**Implemented foundation — v0.5.44** · `gpt-park-audio-02`

Skyloop track contact sounds share the track placement timeline and prioritized positional cue queue. Future player-authored track tools can enqueue the same cue at segment contact. Custom track construction UI remains planned.

### MUSIC-01–03 — Background soundtrack foundation

**Implemented foundation — v0.5.125** · Non-spatial music, stable registry, empty playlists, shuffle, transitions, device-local controls. Menu and gameplay contexts automatic; optional overrides are API hooks. Actual media and browser verification outstanding.

### AUDIO-03 — Material-specific path placement

**Implemented foundation — v0.5.45** · `gpt-park-audio-03`

Garden soil/gravel, plaza concrete and queue fabric/bolts use shared positional cues timed to path contact; dense placements are grouped and budgeted. Future placement assets can extend sound definitions. Browser listening remains outstanding.

Permanent park perimeter visual polish (v0.5.46): taller sandstone walls, framed bays, teal/gold cornices and crowned pillars on the existing dynamic boundary; no change to land ownership or construction hoarding.

Grand entrance (v0.5.47): monumental arch and twin towers with two hinged ornamental gate leaves, held open using a reusable swing pose. Future operational closure requires guest-access and dynamic rendering integration.

**AUDIO-03 tuning — v0.5.48**: quieter rounded path sounds and wider wave grouping for bulk paving, following player feedback. No changes to building/track sound assets.

### VISUAL-GUEST-01 — Modular visitor appearance

**Implemented v0.5.49.** Age/gender silhouettes, eight low-poly hairstyles, ten outfit families, colour palettes and cached standing/seated geometry. Existing staff and accessibility models preserved. Future clothing and hair assets extend the shared appearance catalogue, not visitor AI.

Staff retreat and vast grounds (v0.5.50): 5 × 3 staff-only lounge with ten rest slots and safe legacy layout migration; 6,800 purchasable plots (8.05× the previous expansion), starter area and public frontage unchanged.

**Track editor QoL — v0.5.51**: right-drag orbit throughout placement, generic custom-track continuation warning and direct endpoint resume. Splash Ride is the first consumer; future buildable track rides reuse the shared route adapter.

Path audio timing (v0.5.52): early drop-start cues, tighter 120 ms rolling groups and shorter quiet samples; no animation speed or gameplay changes.

**Bulldozer QoL — v0.5.53**: dedicated bottom toolbar, single safe path removal, confirmed buildings and filled drag rectangles, shared atomic demolition planner with access protections.

Demolition fix — v0.5.311: remove the misplaced relocation-only staff assignment call from the shared demolition commit callback and restore it in commitMove before the existing rebuild. Confirmed single/area demolition and immediate path removal use the existing safety checks and atomic plan; moves retain assignment intent. Focused callback regression covers cancel, confirm, blocked/stale selection, immediate path removal and move remapping. Live browser verification pending.

Natural personalities (v0.5.54): continuous bounded ride preference distributions with rare extreme tails; ride selection weighting and admission suitability remain separate follow-up work.

### Universal restroom and reusable indoor service queues

**Implemented v0.5.56.** Need-driven indoor service, FIFO optional waiting capacity, repeated visits, eligibility metadata, 2×2 universal toilet asset and shared construction/pricing. Separate gendered queues remain future work.

Hygiene assets — v0.5.385: Outhouse (1×1, $180, one visitor, no internal queue; 10 dirt/use, six base park-minute cleaning) and Premium restroom (6×5, $3,200, 24 concurrent visitors plus 12 waiting; 2 dirt/use, 20 base park-minute cleaning, +4 mood on completion). Both are free by default, five-second base visits, shared frontage, sanitation closure at 35%, construction, maintenance and pricing. No change to the original Universal toilet or staff-only restroom. Focused mesh and sanitation tests; full integration/device verification pending.

Meaningful ride preferences (v0.5.57): cubic attraction weights, optional ride decisions and a 15-second declined-decision cooldown. Optional minimum ages are enforced when guests choose rides and enter queues as of v0.5.73. Height restrictions remain future work.

Visual polish (v0.5.59): roof-height universal restroom wayfinding, playful Splash Ride pavilion, cached directional channel highlights using track arc length.

Garden Restaurant (v0.5.60): reusable indoor visible seats, four outdoor tables, 16 rendered diners and 50 total capacity; randomized 30–60 park-minute hunger/thirst service and shared inspector controls.

Mobile construction (v0.5.61): world-tile pinned building/move previews, explicit confirmation, two-finger pan/pinch/twist with all-fingers-up release latch, compact bottom controls and one-handed Move camera toggle. Existing drag-based construction and desktop controls retained. Device verification outstanding.

Gesture polish (v0.5.62): preserve an existing preview through stationary first contact and small touch jitter before a camera gesture.

Building condition (v0.5.63): shared persistent slow wear, random wear multipliers, mechanical breakdown, independent manual/breakdown/hazard shutdown causes and interim manual repairs. Future weather and mechanic AI should call the shared lifecycle API.

UI startup hotfix (v0.5.64): restore app initialization and native single-tap controls; preserve building condition and touch gestures.

Relative mobile placement (v0.5.65): initialize preview centrally or at the moved structure; use world-space drag displacement instead of absolute finger position, with existing camera-only toggle and confirmation.

Condition ratings (v0.5.66): compact shared rating/meter, catalogue durability/resistance, slightly usage-dependent wear and ride completion happiness scaling. Preserve independent closure reasons and current repair system; detailed statistics, research and individual upgrade interfaces deferred.

Usage-based ride wear (v0.5.70): slow passive ageing, separate moving-empty and passenger-loaded wear, negligible closed-idle wear; reuse existing ride registry without per-guest scans. Existing lifecycle and research-ready modifiers retained.

Grand Ferris wheel (v0.5.72): enlarged 8 × 4 attraction, decorative wheel and platform, safe legacy footprint migration and shared gondola animation.

Rising construction walls (v0.5.74): shared reversible staggered temporary wall animation for new builds, setup and operational closures; preserved deadlines and cached geometry.

Single building placement (v0.5.75): automatically return to park browsing after a successful new building, retaining continuous path/scenery placement and map marker shortcuts for ride setup.

## Major Plan 5 — Expanded Park Life & Attractions

The full ideas list remains in the Arcade catalogue. Former Idea 01 is consolidated into Major Plan 3 OPS-05; Idea 24 owns park rating and demand. Idea 03 — Selected person POV camera contains five ordered subphases. POV-01 shipped in v0.5.175 and POV-02 was completed in v0.5.184.

### Former Idea 01 — consolidated into OPS-05

Visitor litter, functional disposal bins and janitor cleaning now live exclusively under [Major Plan 3 OPS-05](#phase-5--janitors-litter--cleanliness-ops-05), including LITTER-00–06. This is a historical cross-reference, not an active implementation phase. Remaining idea numbers are unchanged.

### Idea 02 — Park security, guards & CCTV

**In progress · SEC-01 implemented** · `gpt-park-extra-02`

Build upon the existing game rather than recreating it. One shared security system for rare visitor misconduct, guard patrols and responses, warnings/expulsions, security offices, CCTV detection and deterrence. SEC-02–05 are planned; execute only when requested. Idea 13 cross-references CCTV here; Idea 21 owns physical damage and repairs; GATE-17 owns checkpoint staffing.

Condensed the proposed SEC-01–10 into five deliverable packages: initial SEC-01–04 and guard deterrence → SEC-01; office/CCTV → SEC-02; coverage and management UI → SEC-03; research → SEC-04; checkpoint integration → SEC-05. These are new planned subphase IDs; existing Idea 02/13/21 IDs remain intact.

#### SEC-01 — Shared security and guard response foundation (Codex)

**Implemented in v0.5.438** · `sec-01`

- Five guard qualifications use the existing Recruitment Centre, payroll, staff welfare, roaming and assigned patrols. Guards work independently of offices.
- Four incident types use age-independent behavioural traits, staggered park-time decisions, context and cooldowns. Queue jumping is recorded as an attempt and leaves FIFO intact. Deliberate litter uses the shared ground-mess service.
- Guard proximity and bounded visitor reports detect incidents. The shared dispatcher reserves a route for the nearest reachable eligible guard within its search budget. The response issues a warning or requests safe departure for serious and repeat offences. Closure, staff interruption and visitor availability revalidate assignments.
- Guard deterrence falls off by tile distance through the OPS-10B shared index. Category queries, incident snapshots and office availability/capacity hooks are documented in the [security contract](docs/security.md). Debug counters use the existing Cheats tab.

SEC-01 visuals — **Implemented in v0.5.439**: navy guard uniforms with cap, badges, radio, belt and epaulettes through the cached shared character model. No new movement or confrontation animations.

#### SEC-02 — Security office and CCTV (ChatGPT)

**SEC-02A/B/C implemented** · `sec-02`

##### SEC-02A — Security office

**Implemented in v0.5.439** · `sec-02a`

- Redesigned to 7×5 in v0.5.442 (original 4×3 retained as a save-only legacy layout); $3,500, 3 kW, 12 park-minute shared assembly; ten camera slots per connected operational office. Cached capacity and shared inspector; guards do not require an office. No new save fields.

##### SEC-02B — CCTV cameras and detection

**Implemented in v0.5.444** · `sec-02b`

- Implemented v0.5.444: 1×1 pole CCTV ($250, 0.1 kW, 4 park-minute construction), twelve-tile circular coverage, 35% deterrence (75% since v0.5.482) and automatic detection through the existing incident service. Overlapping cameras do not stack; guard and CCTV modifiers combine multiplicatively.
- Placement pauses and highlights operational Security Offices with spare capacity; the player chooses a building explicitly. Each office supports ten links. Cancel leaves a new camera inactive or retains its existing link. The camera inspector supports reassignment; the office inspector shows assigned and active counts.
- Persist the office owner reference using the existing building key convention; remap on office relocation, clear on demolition, sanitize on load. Closed, disconnected, under-construction or unpowered offices/cameras cannot contribute coverage. No automatic office reassignment or staffing requirement. Cached CCTV coverage rebuilds only when the active source set changes. Guard influence uses OPS-10B.
- Camera metadata exposes placed rotation, position and lens height/pitch for future feeds. No actual feed rendering or line-of-sight simulation in SEC-02B.

- v0.5.460: live linked-camera/capacity badge on office markers; selecting a linked camera shows its green animated connection, with inactive state labelled and dashed.
- v0.5.458 assignment polish: live park time, animated electric link, available-office markers and live eligibility refresh. Existing assignment validation and cancellation remain authoritative.

##### SEC-02B.1 — Rotating CCTV and directional detection

**Implemented in v0.5.446** · `sec-02b-1`

- Implemented in v0.5.446: active CCTV heads hold for five simulation seconds, turn smoothly by 90° over one second, and repeat. Asset metadata controls hold, turn, step, aspect and optional vertical FOV; absent an override the shared walking POV default applies. Derive horizontal FOV mathematically from these optics, never hardcode the detection angle.
- Use deterministic position-based phase offsets and the existing simulation clock. The same pose drives the visible head, live directional detection and future feed camera. Retain circular deterrence within 12 tiles (75% since v0.5.482) and existing office links. Cache local candidate sources on active-set revisions; evaluate headings only for relevant sources and reuse a shared head mesh. No raycasting, extra feed rendering or new save fields.

##### SEC-02C — Office CCTV feeds (ChatGPT / Codex if renderer foundation required)

**Implemented in v0.5.450** · `sec-02c`

- v0.5.453 visual refinement: 20% taller square CCTV mast with a distinct directional camera housing, aligned lens height and unchanged security mechanics.

- Live office-only feeds reuse the authoritative rotating pose and existing park renderer with one shared offscreen target, sequential 2/4/6 captures per second, camcorder-style monitor, enlarged individual view and shared dialog maximize. No feed work when closed; no recording storage. Fixed perspective camera basis initialization. Device/browser verification outstanding.

- Requires SEC-02B and the existing rendering/POV foundation. Add a Camera Feeds action to each office inspector. Show only its explicitly linked cameras in a compact scrollable grid of small, low-resolution, grainy CCTV POVs; show clear offline states, camera labels and a click-to-enlarge view.
- Use the SEC-02B.1 live `feedPose` (heading, lens position, pitch, FOV and aspect) and shared scene rendering. Limit simultaneous refreshes, stagger render-to-texture work, expose quality controls and stop all feed rendering when the window is closed. No continuous offscreen rendering, no new incident detection logic, and do not claim horizontal detection sectors exactly match visible geometry or occlusion.

##### SEC-02D — Researched Security Office server room expansion (ChatGPT)

**Planned** · `sec-02d` · Requires RES-09E.

- Author Advanced CCTV Infrastructure as a research-only Engineering & Upgrades discovery and one linked server-room asset. No blueprint acquisition or separate internal retrofit required. After discovery, place against a compatible office edge using existing Upgrades placement controls. Suggested starting balance: 3×3 tiles, $1,800 construction, 30 park minutes; one per office. Use a compact service wing with server racks/ventilation cues and the existing architecture visual library. Keep the original office footprint, mesh and ten-camera base capacity.
- Register a reusable camera-capacity effect (10 → 16 with completed expansion) consumed by the authoritative security office capacity provider. Refresh existing derived capacity, assignment UI, CCTV feeds and cached coverage on construction completion, removal, closure, load and group relocation. Do not hardcode a parallel server-room counter or apply the effect while under construction. Respect legacy office layout compatibility explicitly; no silent footprint changes.
- If expansion removal reduces capacity below linked camera count, preserve assigned links and use the existing deterministic over-capacity inactive state; do not delete cameras or silently reassign. Restored capacity reactivates eligible links. Validate 10/16 slots, assignment rejection for the 17th, construction gating, connectivity/closure, save/load, removal, move and camera coverage; no changes to guard AI, detection radius or feed budget.

#### SEC-03 — Security management, coverage and alerts (ChatGPT)

**In progress — SEC-03A implemented in v0.5.449** · `sec-03`

- SEC-03A — compact/maximized Security insight, guard roster and map focus, CCTV/office capacity, incident counters and bounded active/recent lists. Read-only, visible-only sampling; no fabricated park security rating. Detection delay is labeled separately from response duration.
- SEC-03B (in progress) — guard coverage implemented v0.5.464: selected guard only, or all active guards with Security insight open; shared OPS-10B profiles and projected patrol SVG. CCTV world coverage implemented v0.5.472: selected camera or all operational cameras via Security, blue radial deterrence and rotating sector from authoritative source cache; existing green office link retained. Unprotected-path and optional park-map layers remain planned.
- SEC-03C.1 (implemented; reliability pass v0.5.495) — shared staff status bubbles with need icons and guard radio/travel/intervention/completion states. Shared surface/pool/projection; live callbacks, cancellation, emergency priority and authoritative staff need policy. Separate visibility preference. See [security contract](docs/security.md).
- SEC-03C (in progress) — visitor misconduct/witness icons, incident map markers, alerts and response timing remain planned.

- Requires SEC-01/02. Add a compact right-side Security insight using existing maximize, roster, map-focus, QOL overlay and refresh contracts. Show guard states, camera/office counts and capacity, active/recent incidents, response times, warnings, expulsions and measured security score; expose provisional balance and actual outcomes without fabricated rating.
- Display small optional incident markers and guard-response status; show guard coverage from OPS-10B and CCTV coverage from the camera cache and reuse existing patrol assignment tools (extend only if needed). No confrontation animations. Keep desktop/mobile layout compact, hide overlays during conflicting placement/POV, and avoid per-frame DOM rebuilds. Test controls, selection, stale references, closure/load and crowded map readability.

#### SEC-04 — Security progression and balancing (ChatGPT)

**Planned** · `sec-04`

- Requires SEC-02 and existing R&D. Keep basic office/camera available initially; register advanced office capacity and longer-range/improved-deterrence cameras via existing tier, discovery and one-time blueprint contracts. Use data-only capability overrides where possible; no second research tree or surveillance engine.
- Playtest provisional costs, wages, frequency, deterrence, response durations and visitor/reputation effects at representative attendance. Ensure no security remains playable, overlapping cameras cannot eliminate all incidents, and guests are not punished twice by rating. Test research locks, payment, legacy saves, registered content and bounded work; defer device-scale profiling to existing performance roadmap and report actual checks.

#### SEC-05 — Entrance and vandalism integration (ChatGPT / Codex if cross-system changes needed)

**Planned** · `sec-05`

- Requires SEC-01 and relevant GATE-17/Idea 21 foundations. Link optional checkpoint posts through GATE-17 and shared staffing without changing unstaffed scanner operation, existing FIFO or entrance purchasing. Link vandalism occurrence detection/expulsion to Idea 21's authoritative damage/repair lifecycle, not a second damage store. Do not implement these external plans twice.
- Verify competing guard jobs, optional checkpoint staffing, reachable routes, vandalism detection, existing maintenance claims, incident recovery, save compatibility, pause/speed and clean teardown. Update guide, README, roadmap/Ideas and release notes as implementation lands; run focused and repository checks, report actual browser/device/CI status.

Idea 13 — Security cameras is a historical cross-reference to SEC-02/03; Idea 21 — Vandalism & damaged property retains damage and repair ownership; GATE-17 retains checkpoint staffing.

### Idea 06 — Trauma Centre, medics & medical response

**In progress · MED-03 implemented** · `gpt-park-extra-06`

Build upon the existing game rather than recreating it. Consolidates former Ideas 06 and 07 into one medical plan; Idea 06 keeps its existing stable ID, Idea 07 is retired and later idea numbers stay unchanged. Implement only the selected phase.

Use one buildable Trauma Centre in Medical & Emergency initially. No separate first-aid station, hospital, ambulance building, nurses, staff injuries, fatality or graphical injury content. Future weather, illness, slips and other medical triggers may register incidents through the same contract without a new treatment engine.

Reuse staff recruitment, payroll, welfare, patrols, job reservations, visitor safe egress, facility access, park-time conversions, save infrastructure and existing notifications. Keep Original and experimental visitor update modes compatible; no per-frame full-population medical scans.

#### MED-01 — Injury, medic & first-aid foundation (Codex)

**Implemented in v0.5.474** · `med-01`

Recruit medics for minor on-site first aid, with continue-on-reload treatment progress and a bounded unmet-care fallback. See the [medical simulation contract](docs/medical.md).

- Establish one data-driven medical incident/severity registry with stable incident and patient IDs, source, location, severity, timestamps, status, exclusive staff claims and cancellation/resolution hooks. Use the shared staff dispatch/job lifecycle where feasible; coordinate with security without mixing medical and misconduct outcomes. Make all three severities expressible, but gate major/critical random incidents until their complete response and recovery pipeline is operational in MED-03.
- Add one seeded injury roll per completed visitor ride after normal safe unloading and exit, not per tick or per vehicle. Starting illustrative category defaults per visitor ride: thrill 0.05%, gentle 0.005%, children 0.0025%, scenic 0.001%; registry overrides permitted. Severity distribution after all treatments are enabled: minor 90%, major 9%, critical 1%. Preserve unrelated gameplay RNG and do not make ordinary breakdowns automatically injure riders. Debug triggers for enabled severities only; support deterministic test fixtures for future severities.
- Activate the existing medic role in the shared staff catalogue with five qualification levels, wages, applicants and basic uniform; reuse recruitment, patrol/roaming, rest, welfare and staff highlighting. Use shared dispatcher travel-time selection, medical severity priority and exclusive claims. Pilot a complete minor incident: visitor waits at a reachable safe public exit-side point, one medic treats on scene with both stationary, then releases the visitor back to ordinary activities. Baseline 20 park minutes; illustrative skill speed multipliers 0.75/0.90/1.00/1.20/1.50. No centre dependency for on-site minor care.
- Add one authoritative patient state and integrate it with normal activity, queue/ride reservation, needs, departure, closure and save/load boundaries. Use existing event hooks and park-time conversions; preserve patient welfare while waiting and prevent double treatment or departure mid-care. For unstaffed, disconnected or interrupted cases, define bounded nonfatal safe release/assisted departure fallback with an unmet-care outcome; no permanently stranded patient or employee. Test seeded incidence, dispatch, payroll/rest, closures, removal, pause/speed, backward saves and one working minor case end to end. Document the reusable provider contract and focused tests.

#### MED-02 — Trauma Centre building & medical presentation (ChatGPT)

**Implemented v0.5.483 — facility/visual preparation; live verification pending** · `med-02`

MED-02B/C — v0.5.483: Trauma Centre preparation complete. Shared medical facility registry exposes central reachable public entrance/exit, rotated door, six indoor logical bed anchors, four painted standby posts, zero occupancy and disabled admissions. Compact inspector shows access, physical readiness and planned bed capacity. Medics use existing uniform details and a cached handheld first-aid kit; persistent red/amber/green patient crosses pulse through the bounded thought-bubble pool with motion settings respected. No injury risk, dispatch, bed claims, standby movement, treatment duration or save changes. MED-03 owns actual admission and coordinated response. Focused regression added; live browser/device and CI verification pending.

MED-02 building pass — v0.5.477: buildable `trauma_centre` under Facilities → Medical & Emergency (10 × 9, $6,500, 6.6 wu). Twin ward wings, glazed reception, covered patient entrance, medical sign, roof ventilation and landscaped forecourt. Shared assembly, frontage, catalogue/Codex and utility profiles (14 kW, 80 L/h) apply; six planned beds and major/critical eligibility are immutable asset metadata, not active admissions. Inspector shows construction/access and planned capacity. Minor first aid unchanged; the remaining presentation and provider preparation was completed in MED-02B/C. Actual admissions remain in MED-03. Browser/device checks pending.

- Author one modular Trauma Centre model and registry asset under Medical & Emergency, owner-approved 10 × 9 footprint and six beds, configurable cost, capacity and operating profile. Use existing construction animation, utilities, catalogue, Codex, asset height and safe rotated access standards. Provide public patient admission/egress and optional medic standby anchors; no separate first-aid station or new facility engine.
- Register capacity, treatment eligibility, bed reservation and occupancy descriptors through the MED-01 contract and existing facility provider interfaces. Expose a compact inspector with capacity, status and connected access; show empty/unavailable beds accurately. Do not enable major/critical random injuries until MED-03. If operational integration needs substantial changes, leave those changes explicitly to MED-03 rather than duplicating the facility system.
- Polish the medic uniform and reusable first-aid kit, medical icon and patient waiting/treatment indicators using existing character builders and meaningful-only feedback; no per-frame mesh rebuilds. Verify placement, construction, rotation, demolition, safe access, startup/offline and mobile inspector layout.

#### MED-03 — Major/critical response, coordinated transport & recovery (Codex)

**Implemented in v0.5.485; P1 follow-up v0.5.488, broader verification pending** · `med-03`

MED-03 follow-up — v0.5.488: unserved critical patients use the existing upright, nonfatal assisted departure path; only an assembled transport team can publish a stretcher pose. One bandaged-leg icon is shared across severity levels and medical states, retaining status colors and animation preferences. Logical interiors are accepted as-is. Regression coverage added for interrupted transport, missing medic, unstaffed departure and restored assistance; CI/live verification pending.

MED-03 review — v0.5.485: CI run 49583217997 passed MED-01/02/03, Trauma Centre geometry and startup/cache checks; full Theme Park regression suite still reports 95 failures, as before MED-03. Review identified unstaffed critical assistance using a carrier-less stretcher pose, logical interior/discharge presentation and missing focused saturation/multi-centre/contention/topology coverage. See [medical review](docs/medical.md#review-of-v05485). Updated player guide and reusable medical, staff and facility contracts. Live browser/device and performance checks remain pending.

- Extend the existing dispatcher with a reusable bounded coordinated-job/group reservation contract only where necessary. Major: one medic stabilizes the visitor and escorts them to a reachable Trauma Centre at a controlled pace; recovery 1–2 park hours. Critical: first medic stabilizes, second joins, both transport the patient as one coordinated stretcher movement to a reserved bed; recovery 3–5 park hours. Critical > major > minor priority; avoid deadlocks and duplicate patient/worker/bed claims. Use actual path reachability and one shared route for the moving group. Two medics initially; no third required.
- Make centre admission, recovery, staffing and discharge authoritative using the existing facility, staff, clock and persistence systems. Care requires eligible staffing, with medics released from escort/carrying after safe handover and available for other jobs when not required for care. Major patients may resume or leave after recovery; critical patients safely leave after discharge. Handle full/closed/disconnected centre, missing second medic, interruptions, welfare, payroll, park closing, movement/topology edits, dismissal, save/load and bounded nonfatal assisted departure when care cannot be delivered. Never teleport through invalid routes or leave a half-claimed team.
- Expose a render-only group pose/transport anchor contract for MED-04; use minimal placeholder representation to verify the actual movement lifecycle now. Enable all severity rolls only when the relevant end-to-end response and safe fallback are verified. Test simultaneous cases, bed capacity, priorities, reservation cleanup, clock acceleration, saves, Original/staggered needs and movement modes, and synthetic scale with no full-population scans. Document reusable coordinated transport and treatment contracts.

#### MED-04 — Stretcher visuals, care animation & management UI (ChatGPT)

**MED-04A implemented in v0.5.490; MED-04B building dashboard implemented in v0.5.492; individual medic presentation and session-only daily medic statistics implemented in v0.5.499; MED-04C.2 planned in QOL-03A; 2D medical overlay deferred; MED-04D patient needs and response pace implemented in v0.5.506; park-wide daily metrics remain optional.** · `med-04`

- Use MED-03's authoritative group/pose contract to author a reusable stretcher mesh, lying patient pose, synchronized front/rear medic carrying poses and treatment/escort visuals. Keep minor treatment stationary, transport poses consistent through turns and release safely at admission; reuse character/crowd templates and renderer batching, not separate movement logic or per-frame geometry construction.
- MED-04C.2 — medical notifications: implement as the first consumer within QOL-03A (regular ChatGPT), using existing incident events and the shared priority toast foundation. Existing overhead icons are retained. MED-04C.1 — medical 2D map overlay explicitly deferred by owner; no map dependency. Park-wide daily resolved/unmet cases and response times remain optional follow-up work; reuse authoritative data and debug injury triggers.

- MED-04D — implemented in v0.5.506 (regular ChatGPT): dedicated medical needs profile freezes hunger, thirst, toilet and boredom; normal walking stamina drain and gentle -0.35 mood/minute baseline; 1.5× emergency approach pace via shared requested-job provider hook. Preserve treatment/transport timings and waiting limit. v0.5.517 follow-up: event-woken medical dispatch on the next funded tick, no idle request enumeration, bounded retries only for unassigned cases, 2× emergency approach pace. Focused checks; integrated/browser verification outstanding.

- PERSON-UI-01 (implemented in v0.5.497) provides the [shared person inspector foundation](docs/person-inspectors.md) for individual medic presentation. The entertainer section is the first role-specific example.

#### MED-05 — Safety balance, visitor experience & verification (ChatGPT; Codex only for cross-system fixes)

**Planned** · `med-05`

- After measuring the baseline, optionally connect bounded ride condition, safety retrofit and weather risk modifiers through existing shared hooks; default neutral for unimplemented inputs. Balance rare incidence against actual completed rides, not attendance or frame rate. Keep ordinary rides operational without mandatory medical coverage. Do not add new incident types in this pass.
- Feed actual treatment outcomes, unmet care, injury severity and recovery into existing visitor happiness, bounded experience memory and evidence-based rating systems without double-counting. Consider temporary thrill avoidance after injury and safe departure for severe cases. Keep all outcomes nonfatal and avoid automatic major reputation penalties for every minor case.
- Validate seeded normal operations and forced rare cases, provider lifecycle, saves, offline startup and shared needs/movement modes; use matched 1,000-visitor capture and optional larger FOUND-04E scenarios, measure active-case and dispatch costs and do not claim unmeasured FPS. Update Park Guide, relevant docs and release notes on implementation, record actual CI/device blockers and preserve stable IDs. Use Codex only if significant shared architecture defects are found.

### Former Idea 07 — consolidated into Idea 06

Medical staff now live under Idea 06 MED-01–05. This is a historical cross-reference, not an active implementation phase.

### POV-01 — Perspective camera foundation

**Implemented in v0.5.175.**

- Extend ParkCamera and ParkScene with a perspective mode alongside the unchanged orthographic mode. Implement correct projection, clipping, depth, screen projection and camera-dependent lighting; preserve title and management rendering.
- Preserve and restore the exact management camera state; test projection, shadow passes and desktop/mobile aspect ratios.

### POV-02 — Shared person tracking

**Implemented in v0.5.184.** Visitors and employees share one tracking session. Visible seated and wheelchair poses use the shared body geometry; hidden interiors hold the last visible view until the subject returns.

- Track one visitor or staff member by stable ID using existing position, heading, scale and standing/seated/wheelchair pose; derive eye height from shared character geometry and smooth heading changes.
- Exclude only the followed person's mesh, not their simulation. Handle hidden interiors with an activity overlay, departures, staff removal and park resets safely. No new save data.

### POV-03 — Attraction passenger integration

**Implemented in v0.5.188.** Guest POV follows the shared passenger pose with a level horizon and direct seat rotation between eased boarding and unloading turns.

- Consume existing passenger position, heading and rideBasis for boarding, seated motion and unloading; transform eye offsets using the seat basis and handle discontinuous transitions safely.
- Validate merry-go-round, Ferris wheel, Skyloop, custom Splash Ride and radial-wave ride families. Future rides inherit support via the shared passenger pose contract; document it in the building creation standard. No ride-ID camera rules or duplicate simulation.

### POV-04 — Interface and desktop/mobile controls

**Partial in v0.5.191.** Toggle Look around to drag up to 90° per side with mouse or touch, or turn with arrow keys on the focused toggle. Switching it off recenters. Field-of-view adjustment remains planned.

- Add a POV action to visitor and staff inspectors and compact HUD with name, activity, recenter and exit. Suspend conflicting construction controls and overlays, restoring the previous view on exit or Escape.
- Support mouse drag and one-finger look-around, optional return to forward and wheel/pinch field-of-view adjustment. Preserve autonomous behavior, pause and speed controls.

### POV-05 — Comfort, polish and performance

- Offer optional subtle walking bob, adjustable field of view and horizon stabilization, respecting motion preferences. Use perspective-aware culling and detail selection without rebuilding unrelated static meshes.
- Measure frame time and triangles on desktop and portrait mobile with representative crowds and rides. Test boarding, unloading, hidden interiors, departures, resets, save/load and management-view restoration; no extra simulation or camera render.

### POV-06 — Free walking POV (experimental)

POV-06 — v0.5.378: experimental free walking camera via the eye button beside Save. Click an existing public path or queue tile; arrow keys/WASD walk at 3.2 wu/s using real frame time, mouse pointer lock supplies yaw/pitch (drag fallback), and touch arrows provide movement. Shared perspective camera and exact rendered queue centerline, revision-keyed path surface with small player radius and bounded steps; no off-path/ride entry or guest/save changes. Escape/Exit restores management view. Tile/path boundaries only, not individual scenery or people collision. Focused isolated checks; browser/device verification pending.

POV-06 polish (v0.5.381): hide the management HUD and overlays during free walking; Escape restores desktop management, while touch retains only movement and Exit. Keep spawn selection and person POV unchanged.

Idea 04 (improved ride cameras) should reuse this foundation.

### Idea 18 — Park entrances, admissions & transport infrastructure

**Partially implemented — GATE-01–08 foundations delivered through GATE-06B.3B; GATE-09–18 remain** · `gpt-park-extra-18`

Expand the existing map-owned main entrance into a reusable park-wide arrival infrastructure system: retain the original main gate and ticket/management transaction; add security lanes, exterior plaza/queues, an L-shaped road with eastern frontage, expandable transport land, parking, coach bays, future passenger port and additional entrances. Reuse CORE-08/09, existing visitor needs/boredom (zero at creation), transport, RATING demand and shared staff/upgrade contracts. GATE-01–05, GATE-06A/B.1/B.2 and GATE-07/08 are implemented (verification varies); GATE-09–18 remain planned, with no separate boredom engine or change to direct debug injection. Proposed layout, checkpoint counts and balance remain configurable.

- Make the existing main entrance a selectable permanent map-owned building and the central park management entry point. Preserve its authored doors, walls, world geometry, access roots, parking/frontage and saved map coordinates. Do not create a paid duplicate, ordinary removable placeable, alternate gate graph or second park management engine. Reuse existing selection/hit-testing, inspector registration and responsive UI; allow future map entrance IDs without hardcoded Sunshine Meadows coordinates.
- One compact tabbed gate inspector owns Overview, Tickets, Rating, Reviews and Finances; extend through registered providers as systems become available. Keep current Cash/Guests/ten-star HUD; clicking the rating opens this same inspector directly on Rating without forcing camera movement. Existing specialist management panels and staff/ride/shop inspectors remain authoritative and link to relevant views. Ticket price, admission, opening/closing and financial changes use one validated model transaction per action, not economic or rating logic in the UI. GATE-01 can proceed now, independent of unfinished rating, litter, catering or security work.

#### GATE-01 — Selectable main gate & shared management inspector

**Implemented foundation** · `gate-01`

- Audit existing map entrance descriptors, renderer hit-testing, doors and navigation roots; expose a stable non-placeable map-owned structure selection through existing selection contracts. Preserve geometry, movement, access protection and land. Support mouse/touch selection and visible outline, close/Escape, optional camera focus, construction/POV conflict handling, save/load and deselection. No demolition, relocation, building price, duplicate occupancy or extra navigation rebuild.
- Register compact responsive Overview, Tickets, Rating, Reviews and Finances tabs. Show real park name, operating status when available, gate connection, live guests, arrival/exit counters and existing ten-star rating; mark unavailable features as not yet implemented. Reuse registered inspector/provider patterns and existing UI cadence; avoid per-frame DOM rebuilds. Provide rating-HUD shortcut to Rating and optional management links. Define extension points for GATE-02/03, RATING-03/05 and OPS-08. No ticket payments, gate state machine, new rating formula or review generation in this phase.

#### GATE-02 — Entrance ticket pricing & admission transactions

**Implemented foundation** · `gate-02`

- Deliver the park entrance fee part of OPS-08 here through Tickets. Use one validated saved park-level price (free by default for new/legacy saves), quote and admission transaction, display before entry, test actual guest budget and collect once on successful entry. Route unaffordable guests back safely using existing exterior/return-to-car behavior; do not count them as admitted, charge staff, exiting guests or returning visitors twice. Coordinate pending transport groups, starter coach and closing; no duplicate charge or unlimited retries.
- Track ticket revenue separately through existing ParkStatistics and shared finance event/ledger path; show current fee, admissions, turnaways and actual ticket income. Preserve existing attraction/shop prices and save compatibility. Price changes affect new quotes, not already-paid visits. No fixed guest cap. Future price/value effects on demand are separate RATING-08 work.

GATE-01/02 — v0.5.276: `simulation/transport/gate.js` owns the map-derived permanent entrance selection envelope and saved whole-dollar admission quote (0–1000, default free). `ui/inspectors/gate-inspector.js` integrates with existing bottom inspector selection, camera hit testing and outline, with Overview/Tickets/Rating/Reviews/Finances and rating HUD shortcut. Fees are quoted at guest creation, charged once at entry through existing payment callback and categorized in ParkStatistics; unaffordable guests return outside without admission or completed-visit feedback. Existing ticket-free saves, physical gate, land, transport and attraction prices remain. Reviews, full finances, reputation and GATE-03 are not implemented. Focused isolated checks; full CI and browser/device validation pending.

#### GATE-03 — Opening, closing & safe visitor departure

**Implemented in v0.5.338** · `gate-03`

- Extend existing gate and visitor parkOpen contract with validated persistent Open/Closing/Closed/Opening state and door animation. Closing immediately stops new admissions and transport dispatch, then directs guests to leave in staggered batches using existing departure/provider/pathfinding rules; finish admitted ride/service visits safely, clear queues and prevent new boarding. Keep exit accessible until the last visitor leaves, then animate doors shut. Reopen fully before admissions resume. Preserve staff operations, manual/repair/hazard/retrofit closures, paid work, pending starter coach and map access.
- Expose Open Park / Close Park, current state, remaining visitors and blocked departures in Overview. Save durable intent, derive transient guest/vehicle/animation state consistently on reload, never despawn guests to finish closing, and do not dump pending normal demand on reopening. Integrate RATING-00B, CORE-13, Idea 22 and GATE-02; test paid arrivals, closing mid-journey, disconnected access, pause/speed, safe egress, saves and desktop/portrait mobile.

#### GATE-04 — Shared multi-entrance foundation

**Implemented in v0.5.337** · `gate-04`

- Extend the existing map-derived ParkGate and CORE-08 compiled entrance descriptors, not a parallel admission engine. Use stable entrance, arrival-district, checkpoint, frontage and transport-node IDs; independent access, operational state, capacity and statistics with one park-wide ticket/admission transaction and management home. Preserve the original grand gate mesh, original entrance ID/access, current single-gate behaviour and debug bypass until later phases.

- Support frontage orientation beyond south-facing entrances, multiple path roots and map-owned versus future player-built entrances; cache access/reachability by topology revision. Define a synthetic second entrance fixture without activating it in the shipped map. Reuse existing save/operational/inspector contracts; no coordinate shifts, new guest cap or duplicate ticket ledger.

#### GATE-05 — World expansion & L-shaped road network

**Implemented initial layout in v0.5.340 — live visual refinement pending** · `gate-05`

Southern road, coach bay, parking and coastline shifted 24 world units; 108-unit-wide paved arrival plaza, eastern road outside the existing build grid, wider visible terrain and east transport reserve. Shared compiled road segments drive static geometry and existing lane waypoints. Preserve original park tiles and main gate; no active secondary entrances, new transport purchases or security gameplay. Layout dimensions are provisional for owner review.

- Expand Sunshine Meadows' visible world and exterior arrival district; move the existing southern road further from the unchanged main gate to create a generous pedestrian plaza, screening line, overflow area and separate safe exit. Add a 90-degree turn and a road running north along the eastern frontage, with visible future park expansion land and reserved parking/coach/entrance space; retain western waterfront for a future port. Derive terrain, camera bounds, walls, road paint, crossings and vehicle routes from the same compiled map data.

- Introduce reusable oriented road segments, junction/turn waypoints and access connectors using existing transport foundations; do not build a general traffic simulator here. Protect existing internal park coordinates, both tile-key grids/strides, land ownership, building positions and saved path/patrol keys. If extending build bounds requires a key migration, explicitly version and test it first; do not silently relocate old saves. Verify map geometry, crossing access, camera reach, route continuity and legacy save compatibility.

GATE-05 compatibility refinement — v0.5.341: explicit debug spawns and non-vehicle synthetic walk-ins use a map-authored 7.5-unit offset from the main gate, restoring the original 87.5 world-Z anchor for arrivals, departures and route previews. Real vehicle arrivals/returns use the current road layout. The zoom helper supports minimal camera models without world bounds. No layout, transport balance or save changes.

Fixed authored transport sites supersede freeform exterior land painting: GATE-06 owns the complete site art and purchase/construction foundation; GATE-10/11/15 activate their parking, coach and port operations.

#### GATE-06 — Authored transport sites & construction unlocks

**GATE-06A through GATE-06B.3B implemented; GATE-10/11/15 activation pending** · `gate-06`

GATE-06A — v0.5.342: three fixed parking expansion lots, four coach lay-bys and one west passenger port are compiled from immutable map descriptors. Full static art is temporarily visible for owner review; the preview adds no live stalls, coach stops, berths, purchases or saved state. GATE-06B replaces the map art-preview flag with shared construction/ownership state; later phases activate transport.

GATE-06A refinement — v0.5.344: continuous 24-unit light-grey tiled interior promenade, four expansion coach lay-bys rotated onto the park side, and three pedestrian-only stair overpasses linked to the expansion parking lots. The starter crossing, existing transport routes, capacity and saves are unchanged. Bridges are preview art and compiled landing metadata only; walking routes are deferred.

**GATE-06B.1 — Asset foundation: implemented in v0.5.348.** GATE-06B.1 — v0.5.348: separated exterior physical asset recipes and mesh builders, preserving existing site IDs, compiled coordinates and preview geometry. `assets/models/environment/transport/` owns parking, coach, port, bridge and road definitions plus coach/port/bridge meshes; existing `environment/parking.js` and `roads.js` remain the shared art entry points. The map compiler validates locations and dispatches to the registered asset definitions. Parking recipe selection drives both stall metadata and shared paint. No purchase state, transport activation or save changes.

GATE-06B.2 — v0.5.426 (implementation commit `760ea0f`): Sunshine Meadows retains the L-shaped roads, waterfront, main entrance/security plaza, 72 active starter parking stalls and the eastern main coach stop at X=53. The western stop at X=27 becomes `coach-main-west`; its marking and sign are removed until construction completes, while the original shared bay paving remains. Nine unpurchased expansion sites (three 24-stall parking lots, five coach stops including the second main stop, one port) and three linked bridges no longer render completed preview art. The shared purchase/ownership/deadline foundation and completed static art are implemented; player-facing markers, click/tap purchase controls and animated construction are not. Expansions add no active transport capacity yet.

Verification: GitHub Actions run 49459369671 passed the focused transport-infrastructure, transport-sites, map-configuration and startup fixtures. The wider Theme Park regression suite, core checks and browser-smoke job failed; full integrated/device verification remains outstanding. No new runtime changes in this documentation follow-up.

The authoritative module is `simulation/transport/infrastructure.js` (`ParkModel.infrastructure`). See [map configuration](docs/map-configuration.md#transport-infrastructure-ownership) and [save compatibility](docs/save-compatibility.md). Current map prices/times: parking $6,000 / 60 park minutes, coach $1,800 / 30 park minutes, port $18,000 / 120 park minutes; bridge included in parent parking purchase. These are tunable map data.

GATE-06B.3 presentation is split into the two separately executable ChatGPT passes below. GATE-10/11/15 own operational activation.

- Historical GATE-06A (v0.5.342): three 24-stall expansion lots, four one-coach lay-bys and one western port were authored for visual review. GATE-06B.2 removed the temporary preview flag and added the second main coach stop to the purchasable registry. GATE-10/11/15 activate actual transport capacity.

- Use fixed map-authored expansion sites instead of freeform transport land painting. Sunshine Meadows now defines three parking expansions, four additional roadside coach lay-bys plus the second main coach stop, and one preset waterfront passenger port with terminal and ship berth. Place sites along the southern/eastern roads and western coast as appropriate; exact parking count, coordinates, costs and capacities remain map data for owner visual review. Preserve existing starter parking, coach bay, main gate and ordinary park land purchases.

- Register immutable site definitions with stable IDs, type/capability, footprint, orientation, road and pedestrian access sockets, reserved corridors, art recipe, intended capacity, purchase price and optional unlock prerequisites. Validate bounds, non-overlap, safe road/crossing access and shore compatibility at map compilation. Keep fixed locations in the map definition, reusable logic and art in shared modules; no site-ID-specific simulation branches, ordinary building placement on public roads, or changes to existing tile-key grids.

- Existing static built graphics and the shared purchase/ownership lifecycle are delivered. GATE-06B.3A/B add reserved ground markings, player-facing controls and animated construction. Use the same completed geometry, existing finance and persistence contracts for unpurchased → under construction → completed; no separate land painting or movable footprint. Legacy saves without ownership records retain starter infrastructure only.

- Built is distinct from operational: GATE-06 can purchase, construct and show the finished site, but new parking spaces, coach stops, ship routes and passengers remain inactive until GATE-10, GATE-11 and GATE-15 enable their respective providers. No live destinations, reservations, capacity bonuses or per-site tick loops while locked/unbuilt. Bake static meshes into existing batches, cache site lookup and update only on purchase/construction completion or access revisions. Test old saves, duplicate purchase rejection, state transitions, road protection, preview/built art parity and no early activation.

#### GATE-06B.3A — Ground markings, selection & purchase UI

**Implemented — v0.5.430; live/device verification pending** · `gate-06b-3a`

GATE-06B.3A — v0.5.430: Unpurchased exterior transport sites now have subtle ground outlines, glowing selection, hover/tap prices and a compact purchase/status panel. Explicit playtest purchases use existing park cash and construction deadlines; new transport capacity and staged construction art remain separate future phases. `ui/transport/infrastructure-panel.js` uses the shared `ParkModel.infrastructure` API, cached world-space SVG footprint groups and a single affine camera transform. Bridge/approach highlights resolve to the parent site; port markings stay on dry land. The existing pointer gesture owner distinguishes clicks/taps from panning. The per-park-session test checkbox defaults off and is not saved; purchases remain non-operational until GATE-10/11/15. No new simulation loops, save fields or terrain rebuilds. Focused UI/controller fixture passed in isolated execution; full CI and live desktop/mobile layout remain pending.

- Recommended owner: regular ChatGPT. Prerequisite: GATE-06B.2. Build upon the existing game rather than recreating it; read root/local AGENTS.md, lessons learned.md and docs/map-configuration.md. Reuse ParkModel.infrastructure and the existing camera/selection, hover, inspector and HUD patterns.

- Show restrained world-space ground outlines for unpurchased site footprints, with a brighter highlight on hover/selection. Use siteAt(x,z), siteFor(id) and footprints(id); use the port's dry-side area for readable purchase labels, and keep roads, waterfront, starter infrastructure and linked bridge access clear. Do not draw finished asset previews by default. Cache static markings; update hover/selection only when changed.

- On desktop, hover reveals the site label, intended capacity and price; click opens the compact purchase control. On touch, tap selects and reveals the same control; do not depend on hover or allow accidental purchases while panning. Show a clear green affordable state, red/disabled insufficient-funds state and readable dependency/ownership messages. Use a deliberate Purchase action, no automatic purchase on selection. Linked bridge selections resolve to the parent parking site; do not sell a bridge separately.

- Read quote(park,id) for affordability and reason, use purchase(park,id) for the single validated transaction and refresh cash/selection/invalidation immediately on success. Show under-construction progress/remaining park minutes and completed status via status(park,id). Display intended future capacity separately from active capacity; disclose that transport activation is deferred. Keep actual purchases gated behind an explicit development/testing option until the relevant GATE-10/11/15 operational provider is available; no new durable state or parallel finance logic.

- Acceptance: all nine sites selectable without blocking normal building/gate/road interaction; desktop hover and phone tap work; no duplicate or insufficient-funds charge; linked bridge routes to parent; UI updates after purchase/load/completion and respects pause. Existing starter car/coach capacity unchanged. Add focused UI regression and verify actual desktop/mobile layout where possible.

#### GATE-06B.3B — Transport construction animations & final presentation

**Implemented — v0.5.431; live/device verification pending** · `gate-06b-3b`

GATE-06B.3B — v0.5.431: Purchased exterior infrastructure now assembles in stages: car park paving and markings, coach bay and shelter, bridge supports and deck, and quay, pier and terminal. Animation follows the saved park clock, pauses with the game and uses the existing completed asset meshes. New transport capacity remains a later phase. The family mesh builders accept optional part indices while their default full-art path preserves the original primitive order. `rendering/transport-construction.js` owns cached stage meshes, smooth vertical settling, frustum checks and cleanup on completion/park change. `ParkModel.infrastructure.constructingAssets(park)` exposes cached active descriptors including linked bridges, invalidated only on ownership transitions. Reduced-motion/construction-motion settings keep staged static reveals without moving geometry. Temporary art is not a separate shadow caster; completed art and shadows use the existing static handoff. No new saved fields, timers, routes or capacity. Focused primitive parity and lifecycle/render checks passed in isolated execution; full CI and actual browser/device visual checks pending.

- Recommended owner: regular ChatGPT. Prerequisites: GATE-06B.2 and 06B.3A. Build upon the existing game rather than recreating it. Reuse status(park,id), existing park-clock construction timing, renderer/animation settings, and the transport mesh builders; no second timer or ownership registry.

- Use a short lightweight staged visual reveal during the saved construction interval: parking paving then lines, lamps and barriers; coach stop pavement/markings then sign or shelter (main-bay-stop uses the existing shared paving); linked bridge supports, stairs and deck with parent lot; port quay/dock then terminal. Keep animation visual-only and data/recipe driven, allow multiple simultaneous sites, and derive phase from normalized progress so pause, speed and save/load behave consistently. Respect reduced motion and existing construction-animation preferences; avoid claiming a completed site before the deadline.

- At completion, swap to the existing full static mesh and shadow geometry exactly once through completedAssets(park) identity and the current terrain/shadow invalidation path. Avoid per-frame whole-terrain rebuilds or per-site permanent update loops; animate only active visible construction with bounded cached meshes/transforms. Hide purchase markings when built; retain construction/status feedback. No new asset-specific purchase branches, traffic routes, or operational capacity.

- Acceptance: unpurchased sites show markers only; construction reveals are correctly placed and survive pause, speed change and mid-build save/load; linked bridge completes with the car park; completed art and shadows match existing mesh builders and remain static; no early stalls/bays/berths or route activation. Focused render/state tests and actual desktop/mobile visual checks; GATE-10/11/15 remain separate.

#### GATE-07 — Security checkpoint models & expansion slots

**Implemented with GATE-08A in v0.5.351** · `gate-07`

- GATE-07 + GATE-08A — v0.5.351: combined security foundation. Two starter scanner models, six future slot markers, two free-standing waiting sections sharing one virtual FIFO, a clear central passage and an outbound bypass. Compiled lane sockets and 240 spaced standing positions; reusable transient random-slot reservations and event-driven FIFO in order of arrival at the waiting spot. Existing visitors still use the original gate; no live screening, payment, movement, staffing, purchase or save changes. GATE-08B integrates the complete normal passenger lifecycle in one pass.
- The checkpoint definition and mesh are independent exterior asset modules. Two installed lanes are offset from the existing direct-entry crossing during the visual review. Neutral indicators and folded-open barriers are static art; live state belongs to GATE-08B. No staffing requirement.

#### GATE-08 — Controlled admission & exterior queues

**GATE-08A implemented with GATE-07; GATE-08B integrated, verification pending** · `gate-08`

GATE-08B security balance — v0.5.420: starter scanners take 1 simulation second instead of 4. Security waiting has no individual queue-patience abandonment roll, even at maximum boredom; age-based boredom, existing wait frustration and needs continue unchanged. Existing closure/access-loss cancellation, critical needs and maximum exterior visit limit remain; general departure decisions before/after the waiting phase remain. Ride queue tolerance and its debug tuning are unchanged. FIFO, standing capacity, entry fees and exits unchanged. Walking to/from the scanner still occupies a lane, so 120 scans per simulation minute is only the theoretical service-only maximum. No new engine or save fields.

GATE-08B twin exits — v0.5.361: mirrored 4-unit outbound corridors generated from shared layout metadata; normal guest departures follow an assigned route, car groups stay together and coach guests alternate exits. No new path searches, RNG, saved state or queue changes.

GATE-08B visual refinement — v0.5.356: central starter lanes align with the main crossing. A compiled cream/teal security enclosure joins the perimeter; wall infill replaces the six unused-slot crosses, and a directional exit portal separates the outbound aisle. Two subtly paved free-standing waiting areas retain 240 positions and shared FIFO. No purchase, new asset save state or queue system. Physical wall descriptors are shared by art and route-clearance fixtures.

GATE-08B follow-up — v0.5.354: scanner status and cached barrier-extension frames respond to live service state; discretionary abandonment waits until the occupied passage clears, while closure and access loss cancel and release claims. Isolated controller completed 1,920 cycles without leaks; complete CI and browser/device checks remain outstanding.

GATE-08B — v0.5.353: live normal passenger screening uses the compiled plaza, random standing reservations and a single FIFO. Installed lanes independently call, scan and release guests. Transport reserves finite plaza capacity before dispatch/unload; existing gate tickets remain charged only on admission. Exterior needs and waiting policy continue before admission; debug injection and transient saves remain unchanged. Lane indicators use cached meshes. Focused lifecycle regressions added; full CI, live browser, burst arrival and visual verification pending.

- GATE-08A: reserve a random unoccupied standing position before moving there, join one shared virtual FIFO when the guest reaches it, and call the oldest ready guest to whichever scanner is free. Keep the standing spot reserved until the called guest starts moving, retain an exclusive scanner claim until completion or cancellation. Bounded capacity; no per-tick sorting, random searches or stationary crowd separation. Reusable for other free-standing activity crowds.
- GATE-08B (single integration pass; recommended Codex): route real normal arriving passengers into the compiled waiting area, call them from the shared FIFO, walk to and screen at the assigned scanner, animate lane state and proceed to the existing main gate. Ticket collection remains exactly once on actual park entry. Preserve direct debug injection (including 5,000-guest tests) and optionally expose exterior admission stress testing. Use capacity backpressure on normal transport unloading/dispatch; protect the outbound bypass and release claims on closure, access loss, cancellation or departure. Keep starter checkpoints independent of transport-site purchases. Reuse existing visit and transport lifecycle; no duplicate engine.
- Apply existing needs, mood, boredom (starts at zero), patience, movement and waiting/activity modes from physical arrival outside; do not create an entrance-specific emotion or reset needs at admission. Start planned in-park duration at actual admission. Use existing departure policy and safe return routes, no fake completed-visit reviews. Verify full waiting areas, lane availability, blocked paths and burst arrivals before activation.

#### GATE-09 — Checkpoint purchases & throughput upgrades

**Partial — GATE-09A implemented v0.5.435; GATE-09B planned** · `gate-09`

GATE-09A — v0.5.435: Purchase any of six additional security scanner slots for $10,000 each. Construction takes 60 park minutes; the wall stays closed until the new scanner joins the existing screening queue. Two starter scanners and the one-second screening duration are unchanged. Vacant scanner descriptors share the infrastructure registry, finance, save deadlines, world purchase panel and staged mesh renderer. Scanner purchases are normal gameplay (no test checkbox). Completion removes only the corresponding screening wall infill in both colour and shadow batches; the existing admission controller appends a lane to the same FIFO without resetting active claims. Map settings are scannerPrice/scannerConstructionMinutes. Existing saves default to two starter scanners; no new save fields. Lane controls and throughput upgrades remain GATE-09B. Isolated definition/ownership/admission/mesh checks passed; full regression and live visuals pending.

- Let players purchase vacant checkpoint slots and upgrade screening throughput using shared validated finance/upgrade contracts, per-entrance configuration and actual completed capacity. Prices, screening duration and max slots are tunable, not fixed gameplay requirements; starter lanes can operate automatically without staff. Support individual lane open/close, safe drain, queue reassignment and refunds only under existing transaction rules.

- Persist durable installed lanes/settings; derive transient queue and service claims on load. Change throughput without rebuilding paths unless geometry or connectivity actually changes.

#### GATE-09A — Purchase and construct additional scanners

**Implemented — v0.5.435; live/device verification pending** · `gate-09a`

- Purchase any of six additional security scanner slots for $10,000 each. Construction takes 60 park minutes; the wall stays closed until the new scanner joins the existing screening queue. Two starter scanners and the one-second screening duration are unchanged. Reuse the GATE-06 infrastructure purchase/ownership/rendering API; actual lanes activate only on completion. Preserve starter lanes, FIFO, bypasses and save compatibility.

#### GATE-09B — Individual lane controls & throughput upgrades

**Planned** · `gate-09b`

- Add per-lane open/close with safe drain, configurable throughput upgrades, durable settings and compact management UI. Reuse existing admission claims and finance/upgrade contracts; do not rebuild visitor routes or replace the queue.

#### GATE-10 — Activate preset parking expansions

Traffic pilot (v0.5.473): Normal rating-driven transport permits simultaneous incoming and outgoing cars, retaining exclusive stalls, physical vehicle limits, admission reservations and the one-coach limit. Explicit legacy finite-room callers retain serialized behavior. Detailed spacing/merging and expanded coach capacity remain planned; overlapping moving cars are possible. Focused isolated transport test: 15/15 forced car requests dispatched over 300 park minutes versus 3/15 before, with five concurrent movers and no duplicate stall reservations; full CI/browser verification pending. Expansion activation now implemented in GATE-10A/B below.

**GATE-10A/B implemented; traffic spacing and full integrated verification pending** · `gate-10`

GATE-10A/B — v0.5.480: completed authored parking sites with linked bridges activate through existing ownership, cached road/aisle/bridge routes, exclusive stable stall claims, ordinary-space capacity, session passenger counts and live expansion inspector. Purchases no longer require test mode for supported lots. Visitors retain original return routes and bridge height. No saved vehicle state, demand change or coach expansion. Accessible-marked stalls remain excluded from ordinary dispatch as at the starter lot. Detailed spacing, accessible bridge alternatives, starter-lot inspector and actual browser/long-walk verification remain outstanding.

- Activate completed GATE-06 parking expansion sites, using their already-authored stall layouts, aisles, markings, driveways and pedestrian sockets. Purchase/construction use the shared site contract; do not introduce freeform parking drawing or a second building mesh. Retain the existing starter parking and legacy destinations.

- Give each real stall a stable ID and exclusive reservation/occupancy; allocate only reachable built/operational spaces and release claims on departure/cancellation. Parking expansion increases physical vehicle capacity, not a hard guest cap. Cache available destinations and avoid global per-vehicle searches or route rebuilds on occupancy changes; handle closure, occupied stalls and legacy saves.

#### GATE-11 — Activate preset coach & bus lay-bys

**Planned** · `gate-11`

- Activate the five additional fixed coach sites authored in GATE-06 (the second main coach stop plus four roadside lay-bys); reuse their completed visuals, access sockets, vehicle eligibility, approach/exit waypoints, waiting and pickup areas. Preserve the starter coach bay. Only completed enabled sites supply stops, with exclusive bay reservations and bounded unloading.

- Allow multiple bays to operate where the road and physical space permit; do not retain a hardcoded single active stop as the final architecture. Reuse existing group and transport lifecycle; detailed yielding/pickup scheduling remains Idea 22. No parallel demand scheduler or arbitrary bus-stop placement.

#### GATE-12 — Additional operational park entrances

**Planned** · `gate-12`

- Allow new entrances at validated owned park boundaries adjoining a reachable external transport frontage, initially the eastern road as park ownership expands north/east. Build a compatible plaza, screening slots, inbound and outbound crossings and connected internal public path; use registered orientation/span metadata to form perimeter openings rather than hardcoded south-edge assumptions.

- All entrances admit to the same park and share tickets, finances, park rating and visit records. Give each independent availability and local throughput. Preserve the original permanent main gate, global closing/draining and safe alternative egress; reject disconnected/invalid placements and prevent demolition trapping guests. Persist stable placement/ownership and normalize old saves.

#### GATE-13 — Shared transport routing & entrance allocation

**Planned** · `gate-13`

- Generalize the existing ParkTransport destination selection to registered road-accessible stalls, coach bays and future berths; choose a reachable eligible entrance for passengers based on distance, connectivity, local capacity and a bounded cached wait estimate. Keep parties together when practical, avoid repeated reallocation, and reserve both destination and safe unloading space before dispatch where needed.

- Cache routes and access associations by relevant layout/operational revision; incrementally maintain capacity and claims. Keep demand in RATING-00B, shared gate transactions in GATE-02/08, and traffic conflict/pickup mechanics in Idea 22. Replace artificial vehicle bottlenecks only with safe physical reservations and measured work budgets. Test closed/unreachable entrances, competing destinations, return journeys and multiple parks.

#### GATE-14 — Arrival demand & custom inflow controls

**Planned** · `gate-14`

- Extend the existing RATING-00B simulation-time arrival-demand scheduler with registered mode frequencies, optional scheduled surges/events and sandbox demand multiplier/overrides; distinguish requested demand, dispatched/unloaded passengers, outside waiting and actual admissions. Keep normal reputation-driven demand, physical transport/entrance throughput and direct debug injection independent.

- Expose bounded deferred/dropped demand and bottleneck reasons; no fixed normal population limit, unlimited request backlog, second scheduler or instant unloading into the park. Preserve starter coach semantics, deterministic tests, pause/speed and saved tuning. Ship mode is activated by GATE-15, not required earlier.

#### GATE-15 — Activate preset passenger port & ship arrivals

**Planned** · `gate-15`

- Activate the preset waterfront terminal, dock and berth authored in GATE-06 after purchase/construction and safe connectivity. Reuse the existing visual model and site state; add one large passenger ship route with reusable vessel mesh, water waypoints and finite docking/unloading/boarding. Later vessel sizes and optional authored berth expansions share the same provider metadata.

- Reserve berths and passenger staging capacity, unload in bounded groups and route through normal screening/admission; implement safe return/pickup and closure without stranded guests. Capacities and schedules remain configurable and measured. Reuse transport demand, group, finance, movement, rendering and reservations; no site-specific guest loops or freeform dock placement.

#### GATE-16 — Transport & admissions management interface

**Planned** · `gate-16`

- Extend the existing gate inspector with compact Admissions/Transport providers and an entrance selector; expose each entrance's lane status, installed/available slots, current waiting, observed wait and throughput, closures and abandoned arrivals. Show real parking/coach/berth capacity, occupancy, demand versus actual admission and transport-limited reasons; link to local asset inspectors and placement tools.

- Use cached incremental metrics and current HUD cadence; do not invent statistics, duplicate rating/finance dashboards or rebuild DOM every frame. Keep mobile/desktop parity and shared controls. Provide a unified construction category for transport/admissions where appropriate.

#### GATE-17 — Security staffing & checkpoint efficiency

**Planned** · `gate-17`

- Integrate optional security posts via Major Plan 3 shared role/catalogue, dispatcher, qualification, welfare, payroll and operational contracts. Staff can improve checkpoint processing and safe coverage through registered modifiers; starter unstaffed lanes retain automatic base operation unless a later explicit policy changes this. No duplicate staff controller or mandatory staffing prerequisite for GATE-08.

- Coordinate OPS-10C entrance welcomes/queue entertainment using existing needs and encounter hooks; no new boredom penalties or direct rating bonuses. Cache eligible post coverage on state changes and release/reassign safely on breaks, closure or access loss.

#### GATE-18 — Integrated balancing, persistence & scale verification

**Planned** · `gate-18`

- Test starter and expanded L-shaped layouts, both road frontages, old saves and tile keys, parking/bay/berth expansion, multiple entrances, queues/overflow, safe closing/reopening, simultaneous transport arrivals, unaffordable guests, cancellation and exactly-once ticket charging. Verify needs continuity from arrival through entry, shared boredom/waiting behaviour, debug injection parity and visitor departure/transport return without leaked claims.

- Reuse Major Plan 9 profiler and matched seeded scenarios at 1,000, 2,000 and 5,000 visitors; include a separate exterior crowd stress test. Bound work per update, stagger decisions, cache routes/positions, batch visuals, maintain counters incrementally and invalidate navigation only for topology changes. No guest-by-gate, guest-by-vehicle or global per-frame scans. Report actual CPU/GPU/device results and unresolved checks, update guide/README/release notes and maintain stable IDs/save compatibility.

### Idea 22 — Traffic, coach pickups & transport demand

**Planned** · `gpt-park-extra-22`

- Idea 18 GATE-04–18 owns physical road/frontage expansion, transport land, checkpoint queues and admission, parking/coach/port construction, entrance allocation and shared demand controls. Idea 22 owns detailed traffic yielding, conflict reservations and pickup logistics; consume the same registered routes, destinations, demand and occupancy instead of implementing another transport engine.

- Extend the existing car/coach arrivals, parking slots, public frontage, exterior routes and return-to-car behavior with simple traffic yielding and spacing at shared conflict points. Preserve map metadata and physical vehicle/parking capacity and safe admissions (RATING-00 removes fixed normal guest caps; do not reintroduce them); use bounded reservations rather than a full road-traffic simulation.
- Add coach pickup schedules and safe passenger regrouping/departure, reusing Plan 2 companion intent and Idea 18 park closing. Scale arrivals modestly with demand, reputation and available transport capacity; avoid stranded guests, deadlocks, double admissions or uncontrolled visitor growth. Show transport occupancy and waiting reasons; test disconnected access, closing, save/load and mobile performance. Coordinate RATING-00/00B/02: use the shared demand scheduler and report throughput bottlenecks; progressively replace artificial vehicle-count or serialized movement restrictions with safe physical reservations where needed, not a second arrival scheduler or a fixed population target.

Transport capacity follow-up (v0.5.411): normal gameplay replaces the artificial 8/5 vehicle limit with real ordinary starter stall count plus one coach. Cache static parked-car chunks and cull off-screen traffic; track car groups incrementally. Parallel traffic and additional operational sites remain planned.

### Idea 23 — Fantasy, spooky & space-themed asset collections

**Planned** · `gpt-park-extra-23`

- Add small, coherent fantasy, spooky and space-themed collections of rides, shops and scenery using the existing asset, model, construction, service and motion registries. Start with visual variants and a few distinct attractions rather than duplicating simulation or creating a new theme engine.
- Coordinate new content with Plan 2 attraction suitability, Plan 3 research/unlocks and existing Plan 5 aquarium, dinosaur, seasonal and show ideas. Reuse shared gameplay and material contracts, retain stable asset IDs and saved footprints, and validate build access, preview, animation, guest use and mobile rendering. No compulsory theme bonuses or duplicated content.

### Idea 24 — Park rating, reputation & visitor demand

**Planned** · `gpt-park-extra-24`

- Build organic attendance from visitor arrival demand and individual departures, not a fixed concurrent population target. First remove the hardcoded normal 36 desktop / 20 portrait mobile visitor caps (and any equivalent hidden population ceiling), while preserving independent debug injection safeguards and physical transport capacity. Do not replace them with another fixed or device-specific normal visitor cap.
- Guarantee one introductory coach (10–14 visitors) per new park after connected entrance access, then use modest probabilistic arrivals and gradual reputation-driven growth. Preserve VISIT-01 individual stay baselines, needs, early departures and safe exits. Reuse existing ParkTransport, visitor creation, gate, parking, stats and save systems; no parallel spawning or rating model. RATING-00/00B can be implemented before LITTER-05; RATING-01–03 use available metrics with neutral/missing-sample handling and integrate cleanliness when ready. Coordinate Idea 22 transport and Idea 18 gate closing, CORE-13 and Major Plan 9 performance; retain physical capacity and bounded work, not a population cap.
- Extend the existing rating plan through RATING-04–09 for evidence-based visitor reviews, staff performance, building operating budgets, perceived value and integrated balancing. The selectable main gate (GATE-01) is the management home: Rating and Reviews consume the same underlying data; Tickets and Overview use GATE-02/03 and Finances uses OPS-08. Preserve existing ten-star HUD and implemented phases. Do not make cleanliness, security or catering prerequisites for collecting genuine feedback.

- Future visiting inspector assessments are owned by [Idea 37 — Visiting park inspectors](#idea-37--visiting-park-inspectors--independent-assessments); integrate their evidence through PINSPECT-03 without replacing existing rating or double-counting cleanliness/condition.

#### RATING-00 — Remove fixed population limits

**Implemented foundation** · `rating-00`

- Audit latest app.js, visitor creation/setCap/transport unload, pending passenger reservations, normal and debug spawns, save/load and device selection. Remove the 36/20 hardcoded normal guest limits and per-frame cap reset, plus population-room checks that stop ordinary transport admissions or truncate passenger groups solely due to total guest count. Do not introduce any replacement hard visitor cap, including device-specific limits. Preserve vehicle seat counts, physical parking/staging limits, gate connection and closing checks, age/group mix and atomic unload; keep debug injection limits independent and maintain debug test behavior.
- Separate transport throughput and bounded per-update processing from total population. Keep current vehicle logistics as an interim constraint, audit the desktop/mobile 8/5 vehicle cap and serialized car lane for implicit attendance bottlenecks, and document which are physical versus artificial. Do not indiscriminately remove safe reservations or allocate unbounded work. Pair this phase with RATING-00B before releasing uncapped ordinary arrivals to avoid the current continuously eager spawn behavior; implement the two in order and test each independently with controlled arrivals. Verify >36 and >20 normal guests, no population-based rejection, gate/access failures, departure cleanup, saves and unchanged debug injection. No changes to individual visitor needs or visit duration.

#### RATING-00B — Starter coach & probabilistic baseline arrivals

**Implemented foundation** · `rating-00b`

- Add a single new-park introductory coach intent through the existing ParkTransport scheduler, with 10–14 passengers and priority over ordinary requests once gate paving is reachable and admissions are allowed. Persist durable one-time status through the existing park save/migration contracts; handle pause, closure, blocked transport and save during pending dispatch without duplicate gifts or lost arrivals. Existing saves default to no fresh introductory coach unless reliably known to be brand-new. Do not spawn inside the park or bypass transport capacity. After the first coach, ordinary arrivals use low baseline demand even when the park is empty.
- Use one shared simulation-time demand scheduler (not per frame or visitor): configurable car/coach request rates or probabilities, deterministic seeded tests, independent of render FPS and pause/acceleration. Illustrative tuning only: every 10 simulation seconds (20 park minutes at 1x), 20% chance of a car (2–5 guests) and 3% chance of a coach (10–14 guests), yielding about 6.4 requested passengers per simulation minute before transport constraints; measure and adjust rather than hardcode final balance. Respect existing safe dispatch, loading, parking and group reservations; do not accumulate unlimited missed requests or dump a backlog on reopening. Keep existing vehicle motion and individual VISIT-01 stay baselines (180/240 seconds by age, variation and mood extension) unchanged. Record requested, dispatched, deferred/dropped and actually admitted groups separately; test empty/new parks, first coach once, long idle, disconnected access, speed/pause, save/load and transport contention.

RATING-00/00B — v0.5.270: ordinary transport arrivals have no total population limit; app.js no longer resets 36/20. The existing finite-cap mode remains only for explicit test/legacy callers; debug injection keeps its own ceiling. `simulation/transport/arrival-demand.js` owns one park-wide simulation-time scheduler (10s checks, 20% car / 3% coach, approximately 6.36 requested passengers per simulation minute before transport constraints), one pending starter coach, bounded request drops and requested/dispatched/unloaded/admitted counters. Starter intent is persisted only for explicitly new parks until the introductory coach unloads; old saves do not get a bonus coach. Visitors remain transient on reload, including those already unloaded. Existing vehicle limits (8 desktop / 5 portrait at park launch), serialized moving cars and one active coach are interim transport bottlenecks, not population caps. VISIT-01 unchanged. Focused isolated scheduler/transport verification and new integration regressions; full CI and actual device balancing outstanding.

#### RATING-01 — Shared park rating foundation

**Implemented foundation** · `rating-01`

- Create an extensible 0–100 park rating with data-driven weighted components; start with cleanliness and guest satisfaction from existing metrics, neutral/missing-sample treatment and minimum evidence. Support future reliability, attraction variety/readiness, service coverage, value and staff performance through registered components. Empty parks or a few happy arrivals must not automatically receive a high effective demand score; expose insufficient evidence/provisional rating and use low starter demand until credible samples. Integrate LITTER-05 cleanliness when available, without making RATING-00/00B depend on litter work.
- Update on a slow park-time cadence using incremental metrics; clamp scores, avoid double-counting litter-related happiness, distinguish current quality from long-term reputation, and retain stable legacy defaults. Do not change arrival rates in this phase. Test missing data, empty and sparse parks, credible samples, poor satisfaction, clean/dirty parks, rating stability and performance.

RATING-01 — v0.5.273: `simulation/progression/park-rating.js` owns a validated weighted component registry, cached 0–100 quality score and ten named star tiers. Visitor satisfaction combines the most recent 32 completed visit moods (saved) with current guests who have spent at least 60 simulation seconds inside; require at least five completed visits and ten total observations before rating. Until then display New Park with empty stars; missing components are excluded, not assumed perfect. Recalculate every 20 park minutes using the existing HUD stats traversal, not a per-tick visitor scan. Cash/Guests/Rating remain in the same HUD stats group, with compact portrait styling. Cleanliness can register independently after LITTER-00/05; no cleanliness penalty or reputation/arrival-rate change yet. RATING-02 remains planned. Focused tests and actual device/CI verification outstanding as applicable.

#### RATING-02 — Reputation & attendance demand

**Partial — rating-driven arrival pilot implemented v0.5.407; long-term reputation smoothing planned** · `rating-02`

- Smooth current rating into slower-changing reputation, with a low provisional new-park reputation and gradual recovery/decline. Feed reputation into the RATING-00B scheduler as configurable demand-rate curves, not a concurrent visitor target or cap. Higher reputation increases the frequency of ordinary car/coach requests, lower reputation reduces it without eliminating baseline attendance. Use bounded rate changes, not population limits; avoid sudden crowds, positive feedback loops, arbitrary visitor creation and automatic forced departures.
- Preserve physical vehicle seats, safe parking, station/road capacity and admission/gate rules, debug injection, age mix and existing visitor stay/departure behavior. Do not reintroduce a hard population ceiling. Coordinate Idea 22 to expand transport throughput with actual available parking, safe parallel traffic and coach capacity/pickups, progressively removing artificial vehicle bottlenecks without unlimited vehicle queues. Do not make advanced transport a dependency for the first rating pilot; expose transport-limited demand clearly. Leave weather, season, time of day and admission price demand modifiers as future opt-in factors, not required in this phase.

RATING-02 pilot — v0.5.407: every 20 park minutes, baseline car/coach chances are 40%/3%, rising linearly to 90%/18% at a confirmed 100 rating. Provisional parks use baseline; cached rating is sampled only at request opportunities. The starter coach, capacity, no backlog, explicit fixed-rate test settings and save format remain unchanged. Long-term reputation smoothing and live balancing remain planned.

**RATING-02B — Ride attractiveness implemented.**

RATING-02B — v0.5.475: `simulation/progression/attractiveness.js` owns category rules, canonical ride types, 10% duplicates and interpolated 0/1/3/5/8/12/15 percentage-point curve at 0/1/3/5/10/20/40 effective rides. The existing statistics traversal counts available rides (including busy rides) and caches the derived snapshot; the arrival scheduler samples it with confirmed rating at each 20-minute opportunity. No bonus while unrated; effective car odds capped at 98%. Coach odds, fixed-rate callers, quality rating and saves unchanged. Rating inspector shows last sampled unique/duplicate counts, potential/applied bonus and probabilities. Future attractions can extend source rules. Focused isolated checks passed; full CI and live browser balancing pending.

#### RATING-02C — Progressive car-arrival cadence

**Implemented — v0.5.481; integrated balancing pending** · `rating-02c`

RATING-02C — v0.5.481: the existing demand scheduler now supports opt-in progressive car cadence for normal gameplay. Interpolated rating knots 0/20/50/80/100 map to 20/18/15/10/8 park minutes; subtract up to 3 minutes using the bounded attractiveness bonus times confirmed rating fraction (minimum 5). Coach timer remains independent at 20 minutes; probabilities and admission/parking rules unchanged. Rating/attractiveness sample every 20 open park minutes; interval changes preserve fractional progress, no backlog or extra catch-up requests. New/unrated parks stay at baseline. Fixed-rate and explicit non-baseline interval callers retain legacy behavior. Rating inspector shows both intervals and session unfulfilled requests. Focused scheduler/inspector tests and seeded two-day demand checks passed; integrated visitor balance and full CI/browser verification pending.

#### RATING-03 — Management feedback & balancing

**Partial — rating balance pilot v0.5.416; further feedback and balancing planned** · `rating-03`

- Park ratings now require 25 completed visits, retain the latest 200 departure happiness scores and weight completed visits 70% against eligible live visitors 30%. Stars round to the nearest star; cleanliness and existing arrival curves are unchanged. Missing live samples use completed feedback alone. Existing save data and slow rating cadence remain.
- Future rank eligibility (planned only): make ranks 7–10 substantial achievements using existing saved milestone/progression records. Consider a recorded peak of 1,000 concurrent guests as the eligibility gate for rank 7 onward; define additional requirements and progression rules later. No rank cap or milestone enforcement in this balance pass.

- Show current rating, component breakdown, evidence/provisional status, reputation trend, current request rates, actual arrivals/departures, current visitors and transport-limited demand in the Rating tab of the shared gate management inspector (GATE-01). Use incremental metrics and existing UI cadence; make it clear why visitor demand is growing or declining and where management is struggling.
- Run reproducible multi-day or accelerated simulations and actual desktop/portrait mobile sessions with empty, small, developing, high-rating and declining parks. Measure distributions of individual stays, requested/actual arrivals, departures, peak/concurrent population, cash, queue/service/maintenance pressure, throughput, frame/tick cost and memory. Tune baseline and reputation curves from observed arrivals minus departures; no predetermined population targets or hard guest limit. Verify initial coach once, no uncontrolled backlog or oscillation, closure, saves, transport saturation, degradation/recovery and debug stress compatibility. Document measured results and outstanding device tests; adjust demand and optimize actual bottlenecks rather than silently capping visitors.
- Reuse cached park-rating snapshots and arrival/transport counters in the gate Rating tab; show current stars/tier, score, evidence, component breakdown and reputation trend without duplicating the HUD or calculation. If GATE-01 is not implemented yet, build the data provider independently and attach it there when ready.

#### RATING-04 — Evidence-based visitor reviews

**Planned** · `rating-04`

- Extend existing MEM-01–03 experiences and actual departure hook; generate reviews once per completed real visit, with independent seeded review RNG (no changes to activity, mood or arrival RNG order). Use configurable mood-dependent sampling: illustrative 0–15% happiness 80% chance, 16–39% 35%, 40–69% 5%, 70–89% 20%, 90–100% 65%; tune later. Preserve general ratingFeedback sampling for all visitors, independent of written reviews so extreme reviewers do not bias or double-count park rating.
- Use registered structured evidence codes and bounded significant positive/negative experiences; choose one or two genuine outcomes and varied local text templates. Preserve actual facility identity/name, need, reason, completed job or witnessed incident and time where known. Distinguish no reachable toilet, unavailable/full toilet and verified breakdown; cite security, disruptive visitors, cleanliness, friendliness or food quality only when actual evidence exists. Do not invent causal stories, infer poor staff from stars alone or treat children as inherently disruptive. Use neutral overall feedback without specific evidence. No external AI, per-frame generation or new happiness effects.
- Store bounded compact review snapshots per park (proposed latest 100), stable ID, reviewer name/age, date, mood, review stars, evidence tags and safe local text/template metadata; no live guest references. Use existing save normalization/migrations, prevent duplicate reviews after departure/reload and keep malformed/legacy saves safe. Test probability, evidence, deduplication, persistence and gameplay parity. Independent of GATE-01 and unfinished security/cleaning/catering work.

#### RATING-05 — Gate review dashboard & actionable feedback

**Planned** · `rating-05`

- Attach Reviews tab provider to GATE-01, not a competing dashboard. Read RATING-04 snapshots newest first; show reviewer, date, stars, mood, short text and evidence tags. Provide All/Positive/Negative filters, optional category filter, bounded pagination and common praise/complaint counts. Link to surviving facilities or specialist management only when identity resolves; retain historical text for demolished assets. Honest empty and unavailable states.
- Explain review sample bias, distinguish reviews from all-visitor satisfaction and rating, and make systemic problems actionable (unmet needs, queues, breakdowns, later litter/security/quality). Reuse existing cadence, native controls, focus and portrait mobile layout; update only on review revision or filter change. Test filters, pagination, saves, removed facilities and no external dependencies.

#### RATING-06 — Shared staff performance & service quality

**Planned** · `rating-06`

- Audit qualification-linked wages, mechanic repairs, scientist research, OPS-03 attendant tolerance, welfare, payroll and dispatcher. Define reusable validated per-role performance profiles with bounded qualification, morale/welfare, training and actual on-duty/job occupancy factors. Preserve existing coefficients and behavior unless explicitly retuned; no parallel staff engine or global bonus just for hiring high-star staff. Record real completed work quality and visitor interactions as structured evidence. Distinguish work speed from quality; lower-skilled staff remain viable.
- Coordinate OPS-05 and LITTER-04/05: janitor qualification can affect time and resulting toilet cleanliness (illustrative three-star 85%, five-star 100%; tune later), without infinite retry or punishing ordinary litter removal. Coordinate Idea 02 real security response and future catering, entertainer and medic providers; effects only for implemented roles/jobs. Use cached job state and event hooks; no per-guest roster scans or blanket happiness bonus. Feed observed service outcomes to MEM and RATING-04; optional measured staff/service ParkRating component requires evidence and avoids double-counting happiness/cleanliness. Coordinate OPS-06 training and future shifts independently.

#### RATING-07 — Per-building operating budgets & catering quality

**Planned** · `rating-07`

- Require CORE-16A–C and existing shared economy/OPS-08 ledger contracts. Add opt-in reusable per-instance budget profiles, validated levels (illustrative Economy/Standard/Premium/Luxury), costs, quality modifiers, affordability and safe changes. Pilot restaurant and applicable catering definitions; default legacy gameplay until explicitly activated, respect capacity and staff availability. Budget controls live in selected building inspector; aggregate costs and links in gate Finances. No hardcoded restaurant-only mechanics or duplicate pricing/payroll.
- Charge actual funded service/consumption through one authoritative ledger transaction (separate guest price, wages, supplies and quality). Snapshot budget/quality at defined admission/service point; prevent negative cash, duplicate payments, free premium benefits and retroactive changes; define fallback/refusal when unfunded. Combine with actual qualified staffing and service availability via RATING-06 where implemented. Save settings and ledger through existing contracts; no offline charges. Measure revenue, expense, completion, quality and mood across budget levels. Future maintenance/cleaning/entertainment budgets opt into same contract, not first pilot scope.

#### RATING-08 — Visitor value judgments & quality experiences

**Planned** · `rating-08`

- Extend service and memory outcomes with bounded perceived value from actual ticket/attraction/shop price paid, service quality, budget/personality and observed outcome; distinguish expensive-but-excellent from expensive-and-poor. Apply small happiness modifier once at actual completion/event, never per frame or from reviews. Preserve needs relief, queues, refunds and visit duration; no payment/effect from unavailable service. Use RATING-06/07 and optional cleanliness/security evidence only when implemented.
- Register optional weighted value/service/reliability/cleanliness rating components via ParkRating, minimum evidence and neutral missing data. Account for correlation with happiness; reviews are explanatory, not extra rating votes. Coordinate GATE-02 admission quotes and RATING-02 reputation demand: optional price sensitivity affects future arrival intent gradually via shared scheduler, not fixed population limit or duplicate attendance system. Test affordability, fair value, poor service, refunds, repeats and missing providers.

#### RATING-09 — Integrated management, economy & progression balancing

**Planned** · `rating-09`

- Integrate GATE-01–03, RATING-02–08, OPS-08 finances and available LITTER/OPS/security providers without fictional feedback. Gate Overview, Tickets, Rating, Reviews and Finances use authoritative metrics; local inspectors own operating settings. Verify source links, ticket transactions, real reviews, evidence, payroll/operating costs, reputation recovery and closure consistency. Optional modules missing-safe; existing saves compatible.
- Measure new/empty, small, growing, premium and neglected parks over reproducible long runs with desktop/mobile crowds: attendance, dwell/departures, revenue/expenses/profit, qualification value, budget trade-offs, cleanliness/service, review distribution, reputation, simulation/render timings and memory. Tune review probabilities, quality effects, costs and weights; no fabricated reviews, runaway feedback, double-counted mood, uncontrolled arrival backlog or replacement guest cap. Record actual checks and device gaps. Preserve IDs and debug stress behavior.

### Idea 25 — Player-built roller coasters

**Planned** · `gpt-park-extra-25`

- Develop Steel Viper as the first named custom-build steel coaster, not a generic ride called Custom Roller Coaster. Build its circuit from player-placed pillars with adjustable height, pitch (grade), yaw (horizontal swivel) and bank (sideways tilt). Generate smooth rails and supports with the existing 3D Track Core. Future named coaster assets reference compatible track profiles; keep Skyloop and Splash Ride unchanged.
- Complete or reconcile CORE-12 and CORE-13C/D before live operation. Reuse the existing placement, ride motion, queue, construction, maintenance, access and save contracts; extend track profiles instead of introducing a parallel coaster engine. Coordinate caching with PERF-07A.4. Initial scope: one train, hills, drops, banked curves and clearance-validated elevated crossings; inversions and multiple trains are later options.
- Complete COASTER-01 (fixed asset operating boxes and height audit) before COASTER-01B and pillar editing. Use the rotated footprint and verified height for ordinary structures, fixed rides and stations; custom track reserves only the grid cells intersected by individual section envelopes, never the rectangular circuit interior. Use cached placement-time tile/vertical intervals, not live triangle-mesh collision or a physics engine.
- Separate named catalogue assets (identity, station appearance, access, price and appeal), validated track profiles (sockets, dimensions, limits, costs, rail/support geometry and carrier envelope) and reusable editor/construction/operation systems. Steel Viper is the only initial production content target; additional wooden, family, high-speed or suspended coasters are future content and may need new certified profiles or motion adapters. Never duplicate an editor per ride.

#### COASTER-01 — Asset height audit & building creation standard

**Implemented for current base assets** · `coaster-01`

- COASTER-01A.4 records measured heights for all 52 physical definitions and requires height metadata in the registry. Ordinary static model overhangs use measured clearance padding. See the audit inventory for data, upgrade-variant verification and the activation gate for new profiles.

- COASTER-01A.3 — Operating-box audit and targeted footprint corrections: Carousel base/finial and Skyloop station/site detail now inset within their unchanged tile footprints. Skyloop's declared height is 15.3 wu based on conservative interval bounds of its existing train/passenger poses. Focused CPU checks measured Carousel 5.49/5.5 and Skyloop 15.257484/15.3, with no XYZ exceedance. No route, animation, footprint, save or runtime collision changes. Strict regression added for both assets; CI verification pending. COASTER-01A.4 now records and enforces the base dimensions.
- COASTER-01A.2: development-only static mesh height audit utility added. Run node games/gpt-theme-park/tools/audit-asset-heights.cjs from the repository root. Reports actual vertices across detail profiles, rotations, paved scenery variants and queue topology; does not write definitions or run in the browser. Full source-mesh regression, moving ride envelopes and final metadata corrections remain pending.
- COASTER-01A inventory complete: see games/gpt-theme-park/docs/coaster-height-inventory.md for the original 52-definition baseline (51 physical, 45 declared heights, six missing; one land-purchase exemption). Re-enumerate the current registry (including any newer attractions such as Open-air Stage); existing heights remain unverified; static measurement, motion envelopes, metadata enforcement and COASTER-01B remain outstanding.
- Standalone prerequisite: read repository and game AGENTS.md, docs/building-creation.md, asset definitions/registry, registered model builders and existing geometry/ride-motion fixtures. Audit every physical placeable asset, including legacy save-only variants, scenery, fences, lamps, paths, queues, facilities, shops and rides. Inventory existing, missing and inaccurate height metadata; preserve IDs, footprints, geometry, visuals and saves.
- Use the existing height field as the authoritative positive finite maximum physical height in world units (2 world units per tile); the rotated w/h footprint supplies horizontal bounds, never inferred height. COASTER-01A.2 remains a read-only authoring/test-time CPU mesh measurement utility. Correct static metadata only after review; include base mesh offsets, saved scenery scale, roofs/signs, fixed physical accessories, and separate path surface, rails/arches and pedestrian headroom. No arbitrary heights or zero fallback.
- COASTER-01A.3 — Permanent operating-box verification: for fixed-footprint rides (including Kraken and its legacy variant, Abyss Drop, Ferris wheel, Skyloop's authored circuit, spinners, stationary shows and future ride profiles), use the existing rotated tile footprint × verified maximum height as one conservative world-space box. Verify full X/Z as well as Y containment of static art, all animated components, seats, vehicles, passengers and relevant physical attachments through the complete motion cycle, including extreme poses and conservative inter-sample/analytical bounds. A ride's operating box must not change while animating. If geometry escapes the footprint or height, report the offending asset/pose/axis; reconcile declared height or motion/geometry within the footprint through a reviewed targeted correction, never silently enlarge the ground footprint or clip runtime motion. Development-only deterministic assertions; no per-frame mesh or collision tests. Splash and other custom-track rides use a fixed box for the station plus independent route-section envelopes, not one giant circuit box. Verify the station and profile envelope dimensions here; actual placed track cells are compiled in COASTER-01B.
- COASTER-01A.4 — Correct and enforce metadata after the static and operating-box audits: record verified heights in the existing definitions; require positive finite height for all physical placeables including legacy and newly registered assets, exempt only explicitly nonphysical tools. Keep fixed-box dimensions derived from existing w/h/height rather than a second authoritative dimensions registry. Document the shared creation contract, sources, conservative margins and unresolved exceptions; preserve IDs, current footprints and height consumers.
- Update docs/building-creation.md and local AGENTS.md to require verified height metadata for every physical placeable definition (including future assets); document static measurement, motion envelopes, path clearance and saved scenery scale. Add shared registry validation and focused coverage that checks every applicable asset and rejects missing, nonfinite or invalid heights, with explicit exemptions for nonphysical tools only. Add reusable authoring/test-time bounds measurement if practical; never run model measurement in normal gameplay, per frame or during placement. Preserve existing height consumers such as selection, Codex and scaffolding; review changed metadata for unintended behavior. Report before/after coverage, sources of derived heights, tests and unresolved exceptions. No coaster editor, clearance index or ride changes in this phase.

#### COASTER-01B — Shared vertical clearance, station & track profiles

**Construction foundations and live enforcement implemented · production train certification pending** · `coaster-01b`

- COASTER-01B.5: validated draft custom_steel_coaster profile (shared station/socket data, 3 cars/12 seats, 3–18 wu spans, 1–36 wu height, ±60° pitch, ±65° bank, 128 pillars, provisional $110/wu and $65/support). Conservative 2.7 wu envelope is a provisional carrier/passenger allowance, not certified production clearance. Profile remains outside live builtins until B.6; Splash and Skyloop unchanged.

- COASTER-01B station art draft: reusable 8 × 5 station model with roof, loading platforms, straight rails, separate front access and end sockets. Development-only; profile certification, public catalogue and live construction/save integration remain pending.

- Fixed volume resolution, curve coverage with conservative sample error, immutable section caching, tile and support indexing and validation APIs are available. Splash uses the shared profile contract with existing placement and bridging. Connect the strict index to a playable profile’s station and build/save transactions after its envelopes are certified.

- Require completed COASTER-01 coverage first. Introduce a reusable fixed-volume resolver from rotated ground footprint and verified maximum height for ordinary buildings, fixed-footprint rides and custom-track stations. Include saved scenery scale, paving offsets, relevant physical attachments, path pedestrian headroom, queue rails/entrance arches and protected access tiles. Fixed rides use the same preverified box for every animation pose. Unknown or ambiguous volumes block conflicting new placement, never default to zero. Reuse existing occupancy ownership and a revision-keyed local spatial index; no detailed collision mesh, per-frame physics or duplicate asset registry.
- COASTER-01B.1 — Shared track tile coverage: build on ParkTrack.covered(), ParkModel.routeTiles()/tracks() and the existing Track Core sampled curves. Keep the station footprint independent. For each straight or curved section, conservatively rasterize the full track width plus rail/channel, support and vehicle/passenger swept envelope (not just its centerline or clicked nodes) into the 2-world-unit tile grid. Every intersected cell, including partial/corner contact within tolerance, belongs to that section; a curve touching five cells reserves all five. Union and deduplicate section cells by owner while preserving section identity; never fill the circuit interior or use a bounding rectangle for the entire custom route. Use conservative inter-sample coverage or bounded analytic intersection to avoid holes between samples. Account for station sockets and explicit compatible joins without duplicate ownership.
- COASTER-01B.2 — Conservative initial placement: newly built custom-track profiles reserve every touched tile against conflicting new buildings, paths, queues, scenery and other tracks regardless of elevation until COASTER-04 enables verified vertical separation. Pillar/support bases reserve ground separately. Retain per-cell vertical min/max intervals for distinct section envelopes (do not merge separated heights into one falsely occupied column); allow only explicit compatible joints. Adapt Splash through its existing flat-route coverage/profile adapter with parity fixtures: preserve its current authored/saved routes, self-crossing policy and existing completed-channel public-path bridge behavior; do not retroactively invalidate paid legacy parks or change established placement rules during this foundation. Any stricter Splash policy requires a separate reviewed migration/opt-in, not silent removal of existing bridges.
- COASTER-01B.3 — Cached local occupancy: compute section-to-cell coverage and conservative vertical intervals on dirty preview or committed build/edit/undo/move/remove/load only; reuse the route revision and affected adjacent sections/chunks. Store derived coverage outside saves and runtime carrier state. Validate both directions (track against objects and new objects against track); failed previews/commits leave cash, route, occupancy and navigation unchanged. Use bounded local candidates; no geometry work when trains/boats move, no full-park scan every frame, and no navigation rebuild for elevation-only edits with unchanged walkability. Test diagonal/corner grazing, multi-cell curves, empty loop interiors, rotations, duplicate cell ownership, deletion/release and load reconstruction.
- Audit ParkTrackCore, ParkTrack, track presets, custom-track model builders, placement/save transactions and shared ride motion. Register a distinct coaster station and a validated 3D track profile with stable IDs, station anchors, train slots, configurable bounds, costs and supported editor parameters. Route profile-specific planning, serialization, occupancy and mesh generation through shared adapters; preserve Splash's existing 2D route data and Skyloop's authored circuit exactly.
- Reuse asset definitions, catalogue/preview, construction stages, entrance/exit ports, research and maintenance contracts. Keep unfinished circuits unavailable; use shared CORE-13 readiness and CORE-12 access rather than a coaster-specific open/close system. Add baseline parity fixtures before extracting code.

- **COASTER-01B.6 — Construction integration (v0.5.296):** buildable station, rotated sockets, strict route/support reservations, paid draft edits and undo, save reconstruction, demolition and empty-station relocation are wired into park transactions. COASTER-02 supplies the player editor. Production sweep certification remains gated on COASTER-03 geometry and COASTER-05 trains; the station remains unavailable to visitors.

##### COASTER-01B.7 — Named coaster assets & reusable station definitions

**Implemented in v0.5.306** · `coaster-01b7`

- Steel Viper identity and static station art implemented in v0.5.304: rename the existing asset without changing custom_coaster_station, custom_steel_coaster, 8 × 5 footprint, 5.3 wu height, $6,500 station price, sockets, access ports, construction or saved draft data. Give it charcoal/lime station art, Viper signage and distinct catalogue artwork. The ride remains non-operational; no public pillar editor in this step.
- Asset registration validates each named station design against its selected construction profile. Rotation, loading geometry, clearance, costs and paid draft reconstruction use registered data. Steel Viper retains custom_coaster_station and custom_steel_coaster.
- The construction fixture verifies a synthetic second named asset with a different footprint, gauge, sockets, height limit and cost through registration, rotation, preview, payment, clearance and save reconstruction. Static art and draft clearance do not certify train operation.

#### COASTER-02 — Pillar editor & desktop/mobile controls

**Implemented in v0.5.306 · device playtesting pending** · `coaster-02`

- COASTER-02A/B: Select Steel Viper and choose Build Track or Continue Track. The shared placement HUD reads height, pitch, yaw, banking, increments and alignment controls from the registered track profile.
- COASTER-02C/D: The editor shows curved previews, support footprints, covered tiles, cost and rejection reasons. Paid transactions reserve the intersected tiles and run without a graph rebuild. Preview changes reuse unaffected curve samples and coverage.
- COASTER-02E: Select a draft pillar to move, adjust or remove it. The editor previews affected adjacent spans and preserves paid track on exit. Undo refunds through the shared transaction. Complete Circuit previews the return span before confirmation. Closed circuits remain unavailable to visitors.
- COASTER-02F: The shared desktop placement controls and touch gestures position the preview and move the camera. Use the bottom placement actions on portrait mobile. Desktop and device playtesting remain pending.
- COASTER-02R — Correction pass (v0.5.308): reject newly built or changed underground rail using the cached curve deviation bound and rail radius; preserve already-paid v1 drafts for repair/removal and exact undo, but block completing an underground circuit. Ground preview/committed supports, separate affordability from cached geometry and collision checks, and invalidate the draft mesh only on paid route identity changes. Restore construction grid and update inspector/Guide. Focused module regression passed; live desktop/mobile and long-circuit incremental validation remain outstanding. COASTER-03/04/05 remain planned.

#### COASTER-03 — Procedural rails, supports & cached geometry

**Core visual mesh and sequential assembly implemented · audio and certification pending** · `coaster-03`

- COASTER-03 animation correction (v0.5.314): successful editor commits explicitly deliver the new paid section identities to the existing assembly renderer; no dependency on revision inference. Clear the committed preview until the next target/control change, and honor the existing Placement animations toggle consistently (including an explicit opt-in on reduced-motion devices). Existing saves, costs, collision rules, mesh group timings and ride operation unchanged.

- COASTER-03 sequential assembly: paid pillar/return-span edits now drop the support and physical rail assembly groups in quick succession using the shared Track Core timeline and GPU drop shader. Steel Viper uses approximately 2.4 wu groups; future continuous meshes can use one group. Explicit successful edits only; no replay on load/undo, no collision, navigation, save, audio or geometry certification changes. Existing placement-motion and reduced-motion settings are respected. Temporary meshes are released on settle/removal/menu and reused during animation.

- COASTER-03 visual pass (v0.5.309): Steel Viper now renders banked lime twin rails, a charcoal spine, spaced ties, braced tubular supports, concrete footings and steel collars from its existing paid section samples and support boxes. Committed art is separate from lightweight editing previews, cached by immutable section/profile/detail and batched into the existing route mesh. Normal simulation, saves, costs, clearance and Splash/Skyloop unchanged. Inspector distinguishes incomplete circuits and pending train operation. Production train and advanced curve/clearance certification remain COASTER-04/05; device and integrated construction/audio verification pending.

- Use Track Core pillarSegment/pillarPath for cubic spans and continuous tangent/bank interpolation. Generate rail pairs, ties, supports and cross-bracing from the same sampled centerline and orientation frames. Reuse shared geometry/material helpers, construction timeline and positional placement cues. Match track/train gauge, station loading pose and support footing geometry; no terrain edits or dynamic rigid-body simulation.
- Cache samples and static meshes by track identity/revision and geometry profile. Rebuild only changed/adjacent spans and affected mesh chunks where practical; merge/batch rails and supports rather than one draw call per pillar or tie. Bound samples by curvature and length, reuse typed arrays and GPU buffers, and release replaced buffers. Low-detail distant ties/supports and preview quality should reuse existing culling/LOD settings; preserve a consistent authoritative curve for gameplay across graphics settings.
- Derive clearance cell coverage from the authoritative section curve and declared physical profile independently of visual LOD. The rendering mesh and occupancy compiler share section identity and curve samples; bank, rails, vehicle/passenger overhang and support bases must stay within the conservative section envelopes. Do not derive occupancy from GPU triangles or from moving trains.
- Resolve rail gauge/radius, ties, supports, materials, style builders and attachment envelopes from the registered asset/profile; match Steel Viper's lime steel rails and charcoal station structure. Keep collision/sample data independent of decorative style. No separate mesh pipeline per ride or unverified alternate art.

#### COASTER-04 — Clearance, validation & construction economy

- COASTER-04A — v0.5.328: precision clearance for certified pillar profiles uses the same sampled pose basis as the train. Straight level spans use certified transverse width plus the existing margin, separate longitudinal overhang and asymmetric vertical clearance; curved, sloped and banked spans use corner extents plus bounded inter-pose orientation variation, retaining the original sphere as fallback. Keep cached tile intervals, separate support volumes, original join handling, protected ports, legacy profiles and saves. This pass still reserves every touched tile and does not add within-tile narrow-phase checks. Focused isolated regression checked 13,496 interpolated train corners; full CI and visual/device verification pending.

**Implemented foundation and 04A refinement · 04B–D consolidated optional Codex assignment; device verification pending** · `coaster-04`

- COASTER-04 — v0.5.316 construction clearance; v0.5.317 verification and attachment fix. Registered construction-capable pillar profiles use cached per-tile vertical intervals with conservative curve deviation, provisional carrier reservation and separate support volumes. Elevated paths, scenery, buildings and compatible coaster crossings are allowed when separated; protected ports, support ground occupancy and legacy Splash conflicts remain conservative. Full cubic derivative checks reject sharp/reversing turns, steep grades and fast bank transitions. Paid v1 routes remain loadable and repairable; the editor reports warnings and readiness retains the train-operation gate. Existing station, length and support prices are unchanged. No clearance work is introduced into normal simulation ticks.
- Steel Viper construction profile: static ground radius 0.60 wu, provisional carrier sphere 2.70 wu + 0.15 wu margin, minimum bend radius 1.50 wu, maximum grade tan(60°), maximum bank change 30°/wu. Path headroom 2.5 wu above surface, with protected ports reserved vertically. These are construction limits, not proof of operational train safety.
- Verification of commit 3f1d6c0: GitHub CI passed the coaster clearance, construction, review, art, assembly, roadmap, existing coaster, custom profile/station, fixed ride box, Track Core and track clearance fixtures. Full repository CI failed other checks; device and live FPS testing are not complete. Independent synthetic JavaScript checks indexed 1,024 track sections (45,056 interval records over 40,960 cells), answered 200,000 local queries, removed 256 sections, validated 2,000 seeded curves, and checked 194,790 derivative samples of 1,510 accepted curves against the profile limits with no violations. A 128-pillar paid route and 50 edit previews preserved unchanged section identity and paid route state. Synthetic results are not device FPS benchmarks. Whole proposed-route validation and construction-time build-list synchronization remain; profile opt-in is not a production train/passenger sweep certificate.
- v0.5.317 review: fix upgrade attachment helper export and stale Guide wording; add persistent synthetic stress coverage. COASTER-05 must certify actual vehicle/passenger sweep and station lane before operation. COASTER-06 owns integrated device/scale verification and further localized validation if profiling warrants it.

- After conservative full-tile reservation is verified, enable vertical clearance as an explicit new-profile capability: validate complete sampled curves and per-section envelopes, land ownership, minimum bend radius, grade/bank, station alignment and support clearance. A shared tile may contain vertically separated track and buildings/paths/queues or distinct elevated sections only when their conservative Y intervals plus safety margins do not intersect and ground/support/access rules permit it. Initially reject unsupported/ambiguous cases and do not allow loops or inversions. A pillar base still needs clear ground; preserve fixed-box ride clearance.
- Use revision-keyed tile/chunk spatial indexes with vertical interval/envelope candidates and bounded narrow-phase checks, not all-pairs span scans per frame. Update indexes only for committed edits and invalidate affected bounds on changes. Revalidate at commit and before circuit completion; calculate cost from declared length/height/support rules, charge once, support undo/refunds consistently, reject invalid/over-budget builds without mutation. Preserve path connectivity, construction protection, save compatibility and existing placement semantics.
- Reuse COASTER-01B fixed footprint × height boxes and per-section intersected tile/vertical intervals. Check the full swept track/train/passenger envelope (pitch, yaw, bank, rails, supports and inter-sample bounds), not only the centerline. Validate both directions when placing/moving/upgrading objects or editing tracks; permit intentional joins only at compatible endpoints. Retain disjoint intervals where multiple levels occupy a cell. Cache/invalidate affected committed cells only; no runtime animation collision work. Preserve Splash's established flat-route, bridge and self-crossing rules and Skyloop saves; do not silently migrate old routes to stricter policy.
- Use the owning asset's validated station design and selected profile limits, support policy, cost coefficients and certified clearance envelope. Keep full-tile conservative reservation until verified vertical separation is enabled; changing a name or theme never changes the physical contract.

##### COASTER-04A — Precision clearance refinement

**Implemented in v0.5.328 · focused verification passed; device verification pending** · `coaster-04a`

- Implemented in v0.5.328: use the certified train dimensions and existing sampled pose basis for narrower straight, level spans, separate longitudinal overhang and asymmetric vertical clearance. Curves, slopes and banking retain conservative orientation bounds and the original sphere fallback.
- Preserve cached per-tile intervals, pillar foundations, protected access, compatible joins, legacy profiles and paid routes. Every touched tile is still reserved. Focused isolated testing checked 13,496 interpolated train corners; full CI and live visual verification remain outstanding.

##### COASTER-04B–D — Advanced Track Precision (Codex)

**Planned · consolidated Codex assignment after 04A** · `coaster-04b`

- Read latest main, root/local AGENTS.md, lessons learned.md and the COASTER-04A implementation. Build upon the existing game rather than recreating it. Deliver 04B, 04C and 04D as one cohesive implementation; retain coaster-04b as the canonical Ideas ID, with coaster-04c and coaster-04d retired into this scope. Do not reopen completed 04A or introduce more subphases unless genuinely necessary.
- Extend the existing Track Core, clearance engine and spatial index. Keep the tile/vertical interval index as broad phase; use bounded narrow-phase swept-volume and fixed asset box checks only for overlapping candidates. Permit close track, scenery, building, path and queue placement when actual protected volumes do not intersect; do not merely reduce the safety margin.
- Refine orientation-aware section reservations into bounded local span envelopes from authoritative curve samples and certified train/passenger bounds, including pitch, banking, curvature, longitudinal overhang and conservative inter-sample error. A steep or banked portion must not impose its maximum clearance on an entire section. Respect FLEET configurable train composition and the station running lane; preserve admission certification and the conservative 04A fallback for uncertain or unsupported cases.
- Keep pillar foundations, pedestrian headroom, protected ports, compatible joins, land boundaries and fixed asset clearance authoritative. Validate both directions for placement, moves, upgrades, track edits, circuit completion and load. Preserve paid routes, save formats, undo/refunds, costs, legacy Splash bridge/self-crossing rules, Skyloop and the shared operational lifecycle; rejected edits must leave all authoritative state unchanged.
- Extend the existing construction preview using cached validation results: distinguish pillar ground reservations, overhead track/train clearance, actual blocking cells or volumes and valid/invalid placement, with a compact legend and blocking asset/access or reason where known. Keep desktop and portrait mobile readable; no duplicate collision logic or new preview engine.
- Keep the implementation reusable and registry-driven for compatible track profiles. Cache by immutable section identity, profile/composition and relevant revisions; recompute only changed or adjacent spans and affected spatial cells. No per-frame collision searches, continuous physics, all-pairs scans or unnecessary navigation rebuilds. Preserve conservative fallbacks and unchanged mesh/route caches.
- Verify narrow gaps, diagonal/corner grazing, raised crossings, hills, banked transitions, swept train containment across supported configurations, pillar and access conflicts, blocked/clear preview feedback, undo, save/load, legacy parity and failed transaction atomicity. Compare coverage and compile/preview cost against 04A and document measured results; leave broader device/GPU/crowd verification to COASTER-06C. Run focused regressions and startup checks, update the roadmap and reusable authoring contract, and provide a concise handoff for adding future compatible custom rides.

#### COASTER-05 — Compiled train operation & shared ride lifecycle

**Implemented in v0.5.323 · startup repair v0.5.324 · focused verification passed; device testing pending** · `coaster-05`

- COASTER-05B — implemented in v0.5.323; startup repaired in v0.5.324. Steel Viper uses the shared pillar-coaster adapter and ordinary ride lifecycle with one 12-seat train, compiled duration, cached car poses, $9 fare, mechanical maintenance and optional attendant. Registered trainClearance and station runningLane contracts gate admission through bounded sweep checks and construction readiness. Occupied/active rides cannot enter track editing; invalid paid circuits remain repairable. No continuous clearance calculations. Focused operation, startup, motion, geometry and existing stress fixtures passed in CI run 49308539631; full repository CI failed and live device/POV playtesting remains outstanding.

- COASTER-05A — compiled custom coaster motion and Steel Viper car art (v0.5.319). The new compiler joins immutable paid curve samples to the straight station lane, centers the entire train for loading, and uses existing Track Core distance/time tables with registered speed parameters and a station speed cap. The pillar-coaster motion adapter shares cached car poses with seats, art and future POV. Steel Viper's three four-seat cars use a separate rail-relative model. No guest admission, simulation, ride lifecycle or save changes yet; operational wiring and production train/passenger/station clearance certification remain COASTER-05B.
- COASTER-05B: verify production car/passenger geometry and station lane, connect the compiler at committed construction/ride synchronization, use shared boarding/exit/dispatch/experience/maintenance and POV, ensure circuit edits cannot bypass occupancy or admission gates, and activate the asset only after focused operational integration tests. No duplicate guest or staff systems.

- Compile a valid closed 3D circuit once per committed route revision using Track Core arc-length/orientation/time tables and station alignment. Select a reusable custom-coaster motion adapter with the compiled circuit instead of Skyloop's hardwired preset or Splash's boat pose. Reuse car meshes, boarding slots, shared seat transforms, passenger POV, queue and exit access, dispatch, prices, condition, repair/retrofit and safe evacuation. Start with a single train and a bounded grade-dependent lift/descent/braking speed profile, not full physics.
- Use cached distance/time lookup and shared per-car pose sampling; avoid per-passenger spline compilation, independent camera paths or duplicate physics. Keep train, riders and camera synchronized across graphics quality, pause and accelerated time. Prevent admissions while incomplete/constructing/disconnected/closed; finish or evacuate occupied rides safely via CORE-13. No live editing of occupied circuits; preserve completed paid work and normal maintenance semantics.
- Reuse FLEET-01 shared carrier/seat identity and pose-cache contract and CORE-16A–C configuration descriptors where applicable; coordinate FLEET-02/05 spacing, station and closure policies so future independent trains can share them. First custom coaster remains one train; do not require Splash-specific geometry or implement multiple coaster trains in COASTER-05. If fleet foundations are not yet delivered, preserve a compatible single-carrier adapter and defer multi-train work until FLEET is verified.
- Resolve registered train model, slot layout, carrier dimensions, motion and speed policy, ride appeal and dispatch data from the named ride/profile. Steel Viper is the first single-train production consumer. Do not reuse fixed Skyloop poses blindly or claim suspended/multiple-train support without matching certified adapters.

#### COASTER-06 — Saves, editing, optimization & regression verification

**06A/B delivered; 06C verification in progress (focused coaster CI passed; new integration fixture and device checks pending)** · `coaster-06`

- COASTER-06C — verification pass: v0.5.334 CI passed every focused coaster, precision, scale, startup and Track Core fixture. Browser smoke passed Theme Park title/New Park, saved park and portrait UI; it subsequently failed a homepage shortcut-count assertion. Corrected the authoring-only static station audit to include operational custom coaster stations, and the attendant regression to include the existing Prestige queue multiplier. Added a two-named-profile operational integration fixture (different fares, speeds, car counts, repairs, shared mesh submission and save restoration). Both distinct layouts passed actual isolated construction and circuit certification; full fixture execution and wider CI pending. No new gameplay or rendering mechanics. Real GPU/device and 1,000+ crowd FPS profiling remain outstanding.

- COASTER-06A/B — v0.5.334: reconcile precision crossing regression with measured separated/overlapping intervals; verify 32 certified circuits, 256 sections and 57,600 car-pose samples with unchanged circuit/geometry identities, local index ownership, failed edit atomicity, undo and route reconstruction. Socket, route and motion caches now also invalidate on station transform changes, preventing stale coordinates. No new simulation work, physics, clearance policy or ride mechanics. Synthetic CPU checks only; integrated browser/GPU/crowd/device profiling and full regression review remain COASTER-06C.
- 06C: integrated desktop/mobile and crowd/GPU profiling, full suite, shared lifecycle and second named operational profile verification. Do not claim measured FPS from synthetic CPU tests.

- Persist only validated compact pillar/control data, profile ID and durable construction/payment state; derive meshes, clearance index and compiled motion on load. Preserve legacy Splash and Skyloop saves unchanged. Safely resume incomplete circuits, close and drain before editing, validate demolition/relocation and access protection, and reject malformed or over-limit routes without silently losing paid progress.
- Profile short/long and multiple circuits during idle operation, cursor movement, slider drag, add/undo/edit, completion and load. Measure compile/validation time, navigation/provider rebuild counts, CPU/GPU mesh bytes, uploads, triangles, draw calls and frame/tick times on desktop and portrait mobile with representative crowds (1,000 then 2,000–5,000 as feasible). Compare against the same park without custom coasters; coordinate PERF-07A.4 rather than duplicate caches. Require zero routine track recompiles or mesh uploads while unchanged, no graph rebuild for elevated-only edits that do not change access/ground occupancy, and bounded local invalidation on actual changes. Test save/restore, invalid crossings, costs, staff repairs, closure and exact existing ride parity; report measured results and outstanding device tests before expanding scope.
- Regression gates: fixed ride extreme poses remain within the declared permanent operating box; no animation-triggered clearance rebuilds. A curved section grazing four/five cells reserves exactly the conservative touched cells (including partial contact), not free interior cells; validate shared cell intervals at multiple elevations, supports, adjacent section unions, rejected edits without mutation, undo/remove/reload ownership, and Splash legacy bridge parity. Keep coverage deterministic across LOD and save/load; report cache rebuild counts and no per-tick collision work.
- Verify two distinct compatible named coaster definitions can coexist using the same editor, construction/geometry lifecycle and save contracts (a synthetic second definition is sufficient). Retain existing stable IDs and legacy Steel Viper draft data; no additional public coaster is required. Check independent profile limits, station rotations, costs, geometry and route revisions.

##### TRACK-EDIT-01 — Shared track editing foundation (Codex)

**Implemented foundation · focused CI passed; full/device verification pending** · `track-edit-01`

- Implemented in commit 8173078: reusable live ride editing hooks select pillars or sections by stable ID, preview absolute pose/handle patches, commit with current-world validation and undo through existing paid transactions. Height, position, yaw, pitch and bank are adjustable; cubic start/end tangent lengths are independently persisted in optional sectionHandles without changing route version 1.
- Localized construction and configured-train diagnostics report the first blocking issue, section/pillar IDs and normalized intervals where available; overlap supplies the other location and support errors identify the support pillar. Draft and closed routes are supported. Existing collision indexes and unchanged section records are reused; the train sweep still checks the proposed route, not only changed spans.
- CI run 49399946833 passed the new track-edit fixture, coaster construction, clearance, operation, integration, Track Core and startup checks. Full CI failed with 67 regression groups; browser/device verification remains outstanding. See docs/ride-motion.md for the handoff. No UI overlay or drag controls delivered.

##### TRACK-EDIT-02 — Interactive custom-track editor (ChatGPT)

**Implemented · focused overlay check passed; browser/device checks outstanding** · `track-edit-02`

- Implemented in v0.5.377: in-world selection, compact pose/tangent controls, midpoint diamond drag, explicit apply and repair draft, and cached first-fault overlay. Focused overlay check passed; full browser/device and long-circuit drag performance verification pending.

- TRACK-EDIT-02 integration detail: unchanged selections retain the paid first-fault diagnostic, repeated drags retain the draft, and selecting a curve never persists implicit handle defaults. Touch add mode still requires Place Pillar; no tap-to-pay.

- TRACK-EDIT-02 — v0.5.377: select paid pillar heads or spans directly; compact pose/tangent controls and projected diamond drag edit a draft, then Apply commits through rides.coasterEditing. Overlay uses authoritative samples; green certified, red first fault (including second overlap location), grey unchecked. Explicit repair draft is available on previously train-invalid routes; geometry, costs, occupancy and operational certification remain enforced. Desktop/touch gesture integration and focused fixtures added; live browser/device and drag performance verification pending.

- Integrate the existing editor with the live rides.coasterEditing selection, preview, commit and undo hooks under the current track-edit lock. Directly pick world-space pillars and segments; use the existing compact controls for height, position, yaw, pitch and banking and bounded drag handles for cubic tangent lengths. Support desktop and portrait touch without accidental paid edits or camera conflicts.
- Show localized diagnostics on the actual sampled rail centerline, including both locations for train-car overlap. Green only for certified geometry, red for confirmed blocking intervals, neutral for unchecked/unknown sections; show the reason and relevant pillars. The current first-error API does not certify every remaining section on a failed route; extend the diagnostic query if a complete green/red map is needed. Address multi-defect repair workflow without relaxing operational safety.
- Coalesce previews on geometry changes, reuse current world/revision snapshots and static meshes, reselect after paid edits, refresh scene/occupancy revisions and preserve undo, price, save, closure and operational certification. Do not add collision work to ordinary simulation or render ticks. Verify occupied guards, invalid edits, multiple defects, valid/invalid overlay, save/load, mobile and representative long-circuit drag performance. Steel Viper pilot; compatible profiles opt in, legacy Splash/Skyloop unchanged.

### CORE-RIDE-ORG-01 — Individual ride artwork modules

**01A implemented v0.5.417:** move Cyclone and Kraken visuals to their own modules, retain shared spinner helper and original motion providers. Geometry, asset IDs, caches, construction stages and operations unchanged. Full CI/browser verification pending.

**01B implemented v0.5.421:** separate Carousel and Mini Swing Roundabout into individual visual modules using the unchanged shared spinner helper. Scene/script/cache wiring and focused regressions updated; full CI/browser verification pending.

**01C implemented v0.5.425:** independently authored railway and Skyloop artwork/circuits, registry-based motion lookup, updated scene/test loaders and preset-specific audit. Existing Skyloop module paths retained. No layout, timing, asset ID or save changes. Full CI/browser verification pending.

### CYCLONE-01 — Cyclone

**Implemented v0.5.399; device verification pending.** Tier I Thrill starter ring with eight seats, shared lift-and-tilt spinner motion, staged assembly and cached meshes. Existing queue, maintenance, staff and utility contracts reused.

### RAILWAY-01 — Little Meadow Railway

**Implemented v0.5.386; browser verification pending.** Grounded children's/family preset railway, with dedicated station, rails and rolling stock meshes, eight seats and staged Track Core assembly. Existing queue, ride, maintenance and save foundations reused; no custom track or fleet editor.

### Idea 26 — Multiple-vehicle rides & configurable operations

**Planned** · `gpt-park-extra-26`

- Build on existing rides: one reusable data-driven configuration and fleet foundation for independent vehicles (boats or trains), connected cars per train, authored physical seat slots and operating passenger limits per car/vehicle. Keep physical seat geometry separate from permitted boarding capacity. Existing rides retain their legacy defaults unless explicitly opted in.
- Three delivery packages: FLEET-01 (Codex) absorbs former FLEET-02 and the shared transaction/inspector infrastructure of FLEET-04, coordinating completion of CORE-16A–C in the same assignment; FLEET-03 (ChatGPT) absorbs former FLEET-04 ride-specific settings and adds coaster composition; FLEET-05 (verification) retains integrated checks. Former FLEET-02 and FLEET-04 are retired as separate tasks; their references mean the relevant merged scope. CORE-16A–C remain their canonical Major Plan 7 IDs, not duplicate work. FLEET-01 and CORE-16A–C shipped in v0.5.355. FLEET-03 is partial (Splash and Steel Viper implemented; Skyloop deferred at owner request); FLEET-05 remains planned.
- Reuse CORE-10 motion, CORE-13 operational state, CORE-16A–C configuration, COASTER-05 certification, existing queues, fares, maintenance, access, save and Track Core/ParkTrack caches. Coordinate FOUND/PERF track and crowd profiling. No parallel engine, per-rider path search, speculative physics or new public rides.

#### FLEET-01 — Shared ride configuration & fleet foundation (Codex)

**Implemented foundation** · `fleet-01`

- Implemented in v0.5.355. Splash can dispatch two boats independently on a certified route, with a shared FIFO and per-boat boarding limit. Cached swept spans reserve safe launch windows and the dock. The existing coaster compiler certifies variable connected-car layouts through an authoring hook. See the ride motion guide for the pilot limits.
- Prerequisites: audit the existing ParkRides, ParkRideMotion, registered track/car/boat and seat geometry, CORE-13 lifecycle, current CORE-16 status and existing inspector/save adapters. Complete only missing CORE-16A–C work in this package: validated registry descriptors, generated inspector controls, safe apply/reset/cancel, per-instance overrides and migrations. Preserve canonical CORE-16 IDs and verify their existing parity examples; do not create a duplicate settings system.
- Register stable carrier, connected-car and seat identities; immutable authored seat offsets and physical capacity, configurable boarding limit per car/vehicle, cars per train, independent carrier count, dispatch timeout and spacing with profile-defined defaults and dynamic limits. Separate requested/effective values; respect seat eligibility, accessibility, physical and station/track certification. Derive total capacity from enabled slots, not mesh edits. One queue and existing fare/refund, needs, experience, exit, maintenance, attendant and upgrade logic.
- Implement reusable independent-carrier lifecycle (boarding, departing, travelling, holding, unloading), deterministic following and one station reservation, cached conflict zones for intersections/overlapping spans/curves, exclusive ordered reservations and bounded neighbor checks. Compile feasible vehicle count, train length and spacing from route, certified geometry, station sockets and safe staging/holding; reject unsafe configurations, deadlocks and unsupported multi-train profiles. Do not recompile per tick, search all pairs, or allow overlap/overtaking. Separate train cars from independently dispatched trains; include hooks for composition-aware motion, station clearance and capacity re-certification.
- Use one compiled route and shared pose cache per carrier/car, derive seat and POV transforms, retain bounded arrays and deterministic ordering. Shared close-drain-apply transaction stops admissions, finishes/evacuates trips safely, refunds undeparted fares once, releases reservations, preserves unrelated closure/repair/retrofit/park intent and reopens only when safe. Reject without mutation; persist validated overrides only, rebuild derived caches, preserve legacy saves, moves and defaults. No live deletion or reseating, no extra public navigation rebuild, and no unchanged geometry uploads.
- Acceptance and handoff: prove a working existing Splash pilot (legacy one boat/four seats/10-second timeout, plus two feasible independently dispatched boats and a reduced boarding limit via shared inspector); prove variable connected-car composition with a certified synthetic profile or existing Steel Viper adapter and rejection of an overlong train. Test carrier identity, crossing/station conflicts, large dt, pause, closure/refunds, legacy round-trip, invalid edits and startup/script order. Document metadata, API ownership, extension recipe and focused tests; leave production ride tuning/visual integration to FLEET-03 and device scale checks to FLEET-05.

#### FLEET-03 — Ride integration & operating controls (ChatGPT)

**Implemented foundation** · `fleet-03`

- FLEET-03 (Splash Ride and Steel Viper only) — v0.5.358: shared route schedules certify up to four independent boats, with conservative route-dependent limits; Steel Viper opts into validated 1–4 connected cars, 1–4 passengers per car and dispatch settings through the existing configuration transaction. Physical seats and effective capacity remain separate. Skyloop and FLEET-05 remain planned; integrated CI/device verification pending.
- Prerequisite: verified FLEET-01/CORE-16A–C foundation. Finish production Splash opt-in: 1–4 boats limited by certified route feasibility, four existing physical seats per boat, configurable 1–4 passengers, 5–30-second dispatch timeout (default 10 before upgrades), optional 4–10 world-unit spacing never below actual certified minimum; existing 2.7 units/s speed. Each boat boards/unloads independently through the shared FIFO queue; preserve fares, patience, enjoyment, bridges and legacy one-boat default.
- Opt Steel Viper into configurable cars per single train and passenger limit per car, retaining the existing three four-seat cars and 12-seat default. Declare allowed car counts and compatible slot layout through the registered profile, certify the entire changed train against station sockets, route and clearance before applying; never promise a fourth car unless certified. Extend Skyloop with the same settings where its existing preset, platform, meshes and clearance permit; keep incompatible rides unchanged and defer multiple independent coaster trains until specifically approved and certified.
- Reuse the generated inspector for requested/effective carrier count, cars per train, physical seats, allowed passengers, live occupancy, total configured capacity, queue, timing, limits and pending/reset states. Reuse cached meshes and matching carrier/car/seat poses for riders, art and POV. Settings are per placed ride, not global; geometry remains owned by asset/model builders. New ride assets should need declarations and compatible adapter hooks, not changes to queue or inspector internals.
- Acceptance: focused tests for independent rides, defaults, reduced boarding capacity, different certified train lengths, safe apply/reset, rejection of short stations/overlap, unchanged ride and accessibility parity, save round-trip and portrait mobile inspector. Use localized asset/profile integrations and balance; if a missing engine contract is found, fix the shared foundation rather than add ride-specific workarounds.

#### FLEET-05 — Integrated safety, saves & performance verification

**Planned** · `fleet-05`

- Prerequisite: FLEET-01 and FLEET-03 delivered. Verify all carriers under shared CORE-13 admissions, closure/drain, breakdown, maintenance, hazard, retrofit, staffing, demolition, access protection and park closing. Check empty-carrier parking and restart, exact-once refunds, no stranded passengers, released reservations, invalid/cancelled edits, old saves, independent rides, route edits, short/long routes, crossings, blocked stations, 1–4 boats with 1–4 passengers and certified variable-length single coaster trains. Preserve existing guest save policy and existing ride behavior.
- Measure simulation/render CPU, frame/tick times, pose calls, geometry uploads, draw calls and navigation rebuild counts in matched warmed desktop and portrait mobile scenes with representative crowds (1,000+ where feasible). Expect one compiled route, shared cached vehicle meshes, bounded local scheduling and zero routine unchanged uploads or navigation rebuilds. Run focused regressions, full CI and actual browser/device checks where available; report real results and outstanding checks, update README, guide, roadmap and release notes. No new mechanics or speculative optimizations in verification.


### Idea 27 — Seated shows & performance stages

**Planned** · `gpt-park-extra-27`

- Introduce a reusable stationary seated show profile under Attractions > Shows, piloted by an open-air stage with 80 audience seats, three cosmetic performers, separate front entrance and exit, and shared queue, pricing, accessibility, happiness, construction and closure. Proposed footprint 12×10 tiles, build cost $6,500, ticket $4, 30-second loading timeout and 60-second show duration (balance after testing).
- Reuse the existing ParkRides dispatch lifecycle and CORE-15 recreation channels; keep catalogue classification separate from simulation capability. Begin SHOW-01–03 without waiting for CORE-16; require CORE-16A–C before adjustable saved operating settings. No second ride engine or per-frame audience pose recomputation.

#### SHOW-01 — Shared stationary seating & show lifecycle

**Implemented foundation** · `show-01`

v0.5.279: stationary motion and validated immutable seat metadata; placement-keyed pose/seat caches, existing full/timeout dispatch and completion/refund lifecycle. No public asset, actors or configurable settings. Focused synthetic lifecycle regression added; full CI and real asset/browser verification pending.

- Add an opt-in stationary motion/seat profile to the existing ride lifecycle; generate immutable seats and cached world transforms per placement, with bounded free-seat allocation and accessible positions. Preserve queue admission, fare quotes, needs, closure, refunds, egress and recreation selection. Support Attractions catalogue entries backed by shared ride records.
- Start with at least one seated guest, dispatch when all usable seats are occupied or no new successful boarding occurs for the configured timeout (reset after each admission). No boarding during a show; finish after configured duration, apply the existing completion outcome once, unload and repeat. Preserve existing rides and default 10-second timeout; use fixed show-specific definitions until SHOW-04. Avoid per-tick stationary seat pose updates, per-person route searches and extra schedulers. Test full/partial/empty audience and shutdown.

#### SHOW-02 — Open-air stage & 80-seat audience

SHOW-02 visual scale — v0.5.364: new Open-air Stage footprint 10 × 8 (80 tiles instead of 120), canopy height 4.64, chair cushion .60 × .56 and seat top .432 world units. Same 80 positions including two wheelchair spaces, price, timing and normal-sized performers. Static geometry, audience anchors, lights and front openings use the compact layout; pre-resize saved stages retain the original 12 × 10 layout through the existing asset-layout migration registry and become compact on relocation. Browser visual checks and integrated CI pending.


**Implemented foundation** · `show-02`

v0.5.284 amphitheatre layout: seven concentric widening rows (8/10/10/12/12/14/14), inward-facing chairs/guest headings, two rear accessible spaces, narrower semicircular timber apron. Preserve footprint/height, entrance/exit ports, three performers and existing show timing. Single authoritative seat layout; no extra simulation loop.

v0.5.283 visual polish: shallow curved timber apron, plank deck, brass fascia, decorative footlights, paired stairs, curtain framing and upholstered chairs. Preserve all audience/performer anchors, footprint/height, access and lifecycle. Static geometry only; no added lighting passes or gameplay logic.

v0.5.280: Open-air Stage is registered with 80 positions, separate front ports, 12×10 footprint, 5.8-unit canopy/sign height, $6,500 build, $4 admission, shared construction, 30-second dispatch and 60-second duration. Uses the shared structure inspector, catalogue and Codex; geometry and browser/device verification remain pending.

- Register one public stage under Attractions > Shows with a stable ID, measured height, description, thumbnail, shared construction, separate front queue entrance and public exit, seating and accessibility. Pilot 80 seats in eight rows of ten split by a central aisle; provide believable chairs, raised stage, canopy, lighting and clear aisles. Suggested footprint 12×10 tiles, price and cost as above. Use geometry and seat metadata from a single layout.
- Reuse the existing bottom structure inspector, price, condition (only if appropriate), occupancy, cycle status and queue/access sections through capabilities; label audience/show status accurately. Verify all rotations, construction, boarding, seating transforms, closure, safe exit, save/load, desktop/mobile and codex. No show-specific window.

#### SHOW-03 — Cosmetic performers & looping dance

**Implemented foundation** · `show-03`

v0.5.280: three automatic cosmetic actors appear at ready stages. A shared cached 32-frame four-second dance and 12-frame closing bow render in one mesh draw per visible stage; idle/reduced motion uses a single rest pose. No worker entities, payroll, needs, route or simulation changes. Review v0.5.281: requested visible poses warm the shared cache individually, avoiding a 44-mesh dispatch burst. Wheelchair spaces are reserved, and ordinary structural maintenance enables shared close/reopen. Previous SHOW-01–03 focused CI passed; review CI/device verification pending.

- Add three cosmetic stage performers using shared cached character geometry and one show clock. Repeat simple 4–8 second dances, arm waves, turns and claps with subtle phase offsets; bow at completion. Idle or hide outside performances as appropriate. Respect pause, simulation speed, reduced motion and visibility.
- Reuse existing crowd/render batches and pose templates; no real staff entities, jobs, pathing, needs, payroll or per-frame mesh creation. Keep performance presentation independent from admission and show duration; test multiple stages and device performance.

#### SHOW-04 — Adjustable show timing & inspector

**Planned** · `show-04`

- Require CORE-16A–C. Register reusable per-instance dispatch timeout and show duration configuration descriptors; proposed timeout options 10/20/30/60 seconds (stage default 30), duration 15–180 seconds (default 60). Retain existing default 10 seconds for ordinary rides. Display native controls in the existing bottom inspector with current/effective values and reset.
- Use validated shared setting transactions and persistence; changes apply to the next loading/show cycle, never interrupt a running performance or discard paid visitors. Test save/load, reset, invalid values, pause/speed, closure and unchanged legacy rides.

#### SHOW-05 — Audience reactions, aisles & scale verification

**Planned** · `show-05`

- Improve visible boarding and staggered safe unloading using shared route/seat layout and bounded local movement; avoid teleporting a full audience simultaneously where practical. Add subtle seated applause or reactions using existing pose batching, and genuine completion happiness/memory outcomes without duplicate rewards.
- Test accessibility, queued and seated closure/refunds, 80-seat full/partial cycles, repeated performances and multiple stages in populated desktop/mobile parks. Compare fixed warmed captures for tick/render cost, allocations, pose calls and draw batches; report measured results and remaining visual gaps.

#### SHOW-06 — Entertainer staffing & show quality

**Planned** · `show-06`

- After OPS-10, integrate the same hired entertainers via the existing staff catalogue, job dispatcher, welfare, payroll and optional future shift policy. Use authored performer posts and qualification-based bounded show outcomes only when real staff perform; preserve cosmetic baseline until the opt-in staffing policy is ready.
- Coordinate with staff operations and rating/review evidence; reuse shared closure, assignments, needs and quality hooks. No independent employee simulator or fictional staff performance claims. Test breaks, absence, reassignment, closure, saves and multiple stages.
- Suspend roaming influence while assigned to a show post; do not duplicate entertainer recruitment, payroll or encounter rewards.


### Idea 28 — TIME-01: Unified park time & simulation balance

**A/B implemented; C partial; D implemented in code, verification outstanding** · `gpt-park-extra-28`

- At 1×, one real second equals one simulation second and one park minute. Preserve the 0×/1×/2×/4× playback controls, physical motion, decision scheduling and existing saved park-minute values.
- TIME-01B–D implementation landed in [8bc43ee](https://github.com/ben0kay/Nexus/commit/8bc43eeb7af1c23ebf1ff79e161281ef7089a021). The temporary A-only outing balance is superseded. The push workflow reported failure; full-suite and browser/device verification are not established.

#### TIME-01A — Shared clock conversion (implemented)

**Implemented foundation; browser/device verification pending** · `time-01a`

- Calendar.js is the sole time conversion authority, 1 park minute per simulation second. App clock, research, staff payroll/work and displayed visit durations reuse the conversion.
- Physical simulation seconds, pause/speed, construction deadlines and saved absolute minutes are preserved. Regression coverage includes 1×/2×/4×, pause, rollover and saved clock values; live verification remains outstanding.

#### TIME-01B — Visitor outings, needs & arrivals

**Implemented; population balance verification pending** · `time-01b`

- Restored 6/8/8/6 park-hour age baselines, ±2-hour variation, up to 2-hour happiness extension and 12-hour cap via Calendar.toSimulationSeconds. Expanded Lab outing bounds and preserved legacy preset simulation-second values.
- Halved hunger, thirst, toilet and shared visitor/staff walking stamina rates; boredom accumulation and its happiness penalty coefficient are each halved. Existing comfort, queue, departure thresholds and physical movement/decision cadence are retained. Scenery still reduces only the boredom-related mood penalty, not accumulation.
- Arrival requests use 20 park minutes, coach interval 52 park minutes and walk-ins 5.2 park minutes. Existing admission probabilities and shared arrival architecture are retained.
- Remaining verification: compare representative full visits, departure causes, needs, occupancy, revenue and service demand. The Lab forecasts are not a substitute for full-visit simulation.

#### TIME-01C — Park operations & time-domain audit

**Partial — conversions implemented; wider audit pending** · `time-01c`

- TIME-01A covers clock/research/staff work and payroll; the follow-up fixes construction ETA conversion and aligns arrival scheduling and mechanic repair/retrofit timing fixtures with the shared clock.
- Complete the remaining time-domain audit of deterioration, weather/daylight, rating, operating samples, service throughput, daily economy and future shifts. Preserve authored park-minute durations, daily wages, paid progress and saved deadlines. Remove implicit 2:1 conversions only where they truly convert time.
- Distinguish simulation-second motion/ride/service timers, park-minute operations and real-time cosmetic/UI effects. No new scheduler or save migration unless justified.

#### TIME-01D — Guide, Lab, saves & integrated verification

**Implemented in code; full verification pending** · `time-01d`

- Guide planned-stay charts use park minutes. Lab reports/presets include the clock ratio, updated outing bounds and explicit legacy simulation-second semantics; construction countdown and script/offline cache references were updated.
- Regression source covers pause/speed conversions, calendar rollover, saved clock, all four routine-needs modes, stamina/recovery, arrival requests, legacy Lab presets and revised repair/retrofit timings. The presence of these tests does not establish that the full suite passes.
- Outstanding: resolve or separate existing CI failures, run focused/full regressions and live browser/device checks, verify daily economy and full visitor lifecycle, and compare warmed performance and balance at 1×/2×/4×.

### Idea 29 — Quality of life & management experience

**QOL-01 partial; QOL-02–09 planned.** · `gpt-park-extra-29`

- Build upon the existing game rather than recreating it. Improve how players construct, inspect, manage and navigate large parks, without adding duplicate gameplay systems. Keep all remaining convenience ideas in Major Plan 5; the existing QOL-01 dock is partial and must be reused.
- Reuse current registries, stable IDs, validated transactions, save migrations and UI controls. Coordinate OPS-08, CORE-16, RATING-03/05, OPS-05, EXPORT-01 and existing POV phases. Preserve desktop/mobile controls, offline play and performance; measure rather than assume no overhead.
- Implement one selected subphase at a time; remaining subphases are planned. Add focused tests, update documentation and release notes, and record actual browser/device verification.

#### QOL-01 — Construction shortcuts (partial)

**Partial — existing dock implemented; remaining work planned** · `qol-01`

- Already implemented in v0.5.307: independent four-icon dock, eyedropper, catalogue search, recent ten asset selections and relocated bulldozer. Reuse ui/placement/build-shortcuts.js, existing asset cards and placement registry; do not recreate them. Desktop/mobile verification remains outstanding.
- Implemented v0.5.610: automatic paid ride entrance queue/exit plaza and inspector Build more for the selected eligible asset. Remaining repeat-last shortcut and undo are separate.
- Add repeat last selected construction and a live total cost preview for single assets, path rectangles and scenery rows using existing validated placement quotes. Show affordability without charging until commit.
- Add bounded undo for eligible recent construction/demolition through authoritative model transactions. Preflight occupied rides, protected access, construction costs, staff, guests and research; reject unsafe or irreversible actions with a reason. Never restore a stale whole-park snapshot.
- Add rectangle scenery placement using the current scenery selection, variation and batch construction APIs; preview spacing, eligible cells and total cost, cap area, preserve access and rebuild only once per successful batch.

#### QOL-02 — Building management & quick access

**Planned** · `qol-02`

- Add optional per-instance building names with stable IDs, validated length and backward-compatible saves; keep asset names as defaults.
- Provide searchable/sortable building lists (profit, popularity, condition and type), using existing operating statistics and the OPS-08 management dashboard rather than a second data engine. Mark metrics unavailable when not measured.
- Pin individual buildings to a compact quick-access list; click to focus/select, remove stale references safely on demolition or map change. Preserve device-local favorites for asset types.
- Add copy/paste of supported building configuration through CORE-16 registered fields and existing setters. Validate eligibility and costs; do not copy identity, guests, staff, research, wear, queues, geometry or unpurchased upgrades.

#### QOL-03 — Shared notification centre

**Planned — QOL-03A foundation + medical pilot (regular ChatGPT); QOL-03B expansion deferred.** · `qol-03`

- QOL-03A — Shared toast foundation + medical pilot (regular ChatGPT; planned). Replace the single-message toast with one event-driven manager and compact detached side dock. Preserve toast(text) as a backward-compatible adapter without migrating existing callers. Register stable provider IDs; publish validated descriptors with source/instance key, title/message, icon, severity, duration and optional focus action. Keep manager policy independent of DOM/CSS; prefer ui/notifications/ modules with minimal app.js, index.html and offline inventory wiring.
- Maximum seven visible toasts (fewer if needed on small viewports). Default low/normal/high/critical durations: 3/5/8/12 real-time seconds in one policy table. Higher severity may displace lower severity; equal or lower severity cannot evict critical alerts. Bound pending records (e.g. 21), coalesce repeat keys, apply cooldowns, drop expired/stale records and avoid indefinite backlog. Independent expiry and dismissal, restrained right-edge slide/fade, accessible announcements, existing motion/reduced-motion settings and safe-area layout; avoid blocking management and placement controls or unrelated map input.
- Add a compact notification bell toggle in the top-right gameplay HUD alongside Save and POV, reusing the existing icon-button styling, tooltip, accessible label and pressed-state conventions. Default on; bell-off visibly indicates muted toasts. Turning off immediately dismisses active toasts, clears pending toasts and suppresses all future toast presentation (including critical and legacy messages) until re-enabled; do not replay muted notifications. Keep medical and other gameplay events, overhead status icons, and future history independent of the display toggle. Store the preference device-locally via existing settings, not per-park saves. Use the shared notification manager's enable/disable API rather than provider-specific conditions.
- Include MED-04C.2 as the first new provider: use existing medical incident lifecycle events, alert critical injuries and major injuries, keep minor injuries silent by default. Warn once on sustained unmet care or bed/dispatch blockage only when authoritative signals exist; otherwise defer. Optional click-to-focus validates the current patient or centre through existing camera/selection APIs. No changes to dispatch, movement, injury probability, overhead icons, saves or 2D map. MED-04C.1 map layer deferred.
- Acceptance: deterministic focused tests for cap, priority/preemption, bounded queue, dedupe/cooldown, expiry, dismissal, park reset, legacy adapter, bell mute/unmute and no muted backlog replay; medical event smoke test, responsive layout/motion, classic startup and cache parity. Document provider recipe. No mandatory event bus, global scans, dependencies, broad caller rewrites, notification history or category preferences in this pass.
- QOL-03B — Optional expansion (regular ChatGPT; deferred). Add bounded session history, read/unread, search, filters and preferences when needed. Connect security, construction, research, staff, finances, maintenance and weather incrementally through the same provider API; preserve research concealment and use measured conditions. Coordinate RATING-03/05, OPS-08 and OPS-05. Park-wide daily medical metrics remain optional separate follow-up work; no 2D map dependency.

#### QOL-04 — Park management overlays

**Planned** · `qol-04`

- Introduce one registry for optional data-driven overlay modes, shared legend, bounded spatial aggregation and cached rendering; compute only while enabled and refresh at a throttled cadence or relevant revision.
- Add path congestion, guest happiness, hunger/thirst demand, staff patrol/coverage, building condition and profitability overlays using actual existing data. Use accessible colour ramps and numeric legends; show unmeasured areas as unknown.
- Add cleanliness/full-bin coverage as OPS-05 LITTER phases supply the data; reuse existing cleanliness registry and path graph. Future CCTV/security coverage uses the same overlay provider contract.
- Reuse existing world batches and camera, avoid per-guest DOM markers or separate render loop; support compact mobile controls and benchmark enabled/disabled costs.

#### QOL-05 — Camera navigation

**Partial — management compass and default-view reset implemented; remaining navigation tools planned.** · `qol-05`

- v0.5.500: detached live cardinal compass, click/tap resets the original camera heading and platform-specific starting view. Uses the existing camera and frame loop; desktop/mobile visual verification outstanding.

- Add up to ten named camera bookmarks per park, entrance focus, cardinal rotation snap, and bounded history of inspected locations with invalid-target handling.
- Add a lightweight interactive minimap derived from authoritative map/land/path data; click/tap to reposition the current camera, update only on relevant revisions, avoid a second live 3D scene.
- Add third-person management-camera follow for selected guests and staff using stable IDs and existing camera focus; complement, not replace, Idea 03 POV. Restore camera and manual controls on exit, departure, hidden interiors or map change.

#### QOL-06 — Bulk park management

**Planned** · `qol-06`

- Add explicit selection/filter scope, preview and confirmation for opening/closing all eligible rides and selected subsets. Reuse existing operational state, safe closure and queue/egress rules; never bypass staffing, construction or breakdown constraints.
- Add global/category-based price tools with set/offset/percentage previews and per-building validation; reuse existing pricing setters and distinguish guest admission prices from building operating budgets.
- Add mass installation of compatible purchased upgrades through existing research/retrofit transactions, with total cost, eligibility, order, partial-failure reporting and no duplicate charges. Preserve installed prerequisites and worker jobs.
- Integrate compact batch summaries with OPS-08 and QOL-02 rather than a separate management engine.

#### QOL-07 — Save convenience & portability

**Planned** · `qol-07`

- Add configurable real-time autosave intervals and bounded rotating backups through current map slots and migrations. Never overwrite the only good save on failure; handle browser quota, disabled storage, pause/load and manual save safely.
- Add versioned portable save import/export with schema validation, migration, explicit destination and collision handling. Complement EXPORT-01 standalone game HTML; keep game source distribution separate from personal park data.
- Add optional small save-slot thumbnails captured from the existing renderer on save, and cumulative active park playtime distinct from the park calendar. Avoid recurring screenshot rendering; preserve old slots and storage budgets.

- Coordinate full simulation persistence with Major Plan 5 Idea 33 (SAVE-01/02): QOL-07 owns convenience/portability UX and consumes its shared snapshot/storage contract, not a second serializer.

#### QOL-08 — Interface customization & accessibility

**Planned** · `qol-08`

- Add device-local UI scaling, compact/ultra-compact layouts and configurable keyboard bindings through existing settings and gesture controls, with reset defaults and conflict detection.
- Offer colour-blind-friendly overlay palettes, accessible labels, keyboard focus and contrast; preserve the navy design and mobile touch target usability.
- Add optional lightweight mobile haptic placement feedback where supported, respecting device settings and reduced-motion preferences. No background polling or simulation effects.

#### QOL-09 — Presentation & park comparison

**Planned** · `qol-09`

- Add screenshot mode that hides interface chrome and captures the existing canvas without a second renderer. Keep an accessible exit and restore the prior UI state.
- Add optional cinematic park tours using existing camera movement, bookmarks and ride/POV foundation; no extra scene or simulation loop, and manual input cancels the tour.
- Add side-by-side building statistics comparisons and a configurable management dashboard using QOL-02 and OPS-08 registered metrics, panels and history. Avoid duplicate finance, rating, visitor or staff accounting.


### Idea 30 — Destination ride visitors

**Planned — depends on shared ride tiers** · `gpt-park-extra-30`

- Build upon the existing game rather than recreating it. Once shared ride tiers exist, a configurable minority of arriving guests may visit specifically to experience one eligible Tier 4 or Tier 5 ride. Choose a stable placed ride ID once at admission using existing visitor personality, age, accessibility, affordability and operational/reachable eligibility; no hardcoded ride names or additional arrivals.
- Give the guest's chosen ride a bounded priority and queue-patience bonus through the existing recreation weighting and queue-entry tolerance snapshot. Keep normal urgent needs, budget, queue capacity, safe closures and departure rules authoritative. Allow other activities and bounded retries; never force endless waiting or reserve queue space.
- Record the goal as fulfilled only after completing the target ride; use existing thoughts, memories and guest inspector to show anticipation, success or genuine disappointment if the visit ends without it. Handle closure, breakdown, demolition and unreachable targets without stale references or repeated penalties.
- Reuse the shared tier catalogue, arrival and visitor activity foundations; cache eligible landmark rides on relevant facility/network changes and sample only on admission or existing decision cadence. No per-frame scans, new navigation rebuilds or parallel scheduler. Test no eligible rides, mixed personalities, full queues, urgent needs, closure/removal and successful completion. This idea is planned only; tier assignment, general tier balancing and additional food shops are separate work.


### Idea 31 — Universal building tiers

**TIER-01A–F implemented; live verification pending** · `gpt-park-extra-31`

- Build upon the existing game rather than recreating it. Optional top-level tier metadata applies to any asset category; unranked assets stay neutral. Keep tier separate from ride type, condition, research and save state. Roll out ride effects independently; other categories opt in later.

#### TIER-01A — Universal tier foundation

**Implemented foundation** · `tier-01a`

- TIER-01A — v0.5.321: the asset registry validates optional integer `tier` (1–5) for any asset category and exposes immutable shared profiles. `ParkModel.assetTier(assetId)` resolves a profile; omitted tiers use Unranked (`tier:null`). All three effect multipliers are neutral at 1. No existing asset assignments, gameplay consumers, UI, research gates or save fields were added. TIER-01B–F are deferred.
- Validate declarations at registry initialization, resolve through the existing model and share immutable profiles. Focused tests cover all tiers, invalid values, unranked and different categories; live verification remains outstanding.

#### TIER-01B — Existing ride assignments

**Implemented** · `tier-01b`

- Implemented: Merry-go-round, Ferris wheel and Mini Swing Roundabout T1; Abyss Drop, Splash Ride and Kraken T2; Skyloop T3; Steel Viper T4. Matching legacy layouts inherit the same tiers. Tier 5 unassigned; other assets unchanged.

#### TIER-01C — Ride attraction weighting

**Implemented** · `tier-01c`

- Implemented: multiply personality-weighted ride selection by 1.2^(tier−1). Retain existing eligibility, zero-interest exclusion, repeat weighting and overall recreation channel odds; preview uses the same weight.

#### TIER-01D — Queue patience

**Implemented** · `tier-01d`

- Implemented: snapshot queue tolerance multiplied by 1 + 0.5×(tier−1), together with existing attendant modifier. Full-queue retries, capacity and abandonment rules remain unchanged.

#### TIER-01E — Ride happiness reward

**Implemented** · `tier-01e`

- Implemented: multiply the shared 28-point completion reward by condition and 1.2^(tier−1). Existing mood cap and completion rules remain unchanged.

#### TIER-01F — Tier presentation

**Implemented** · `tier-01f`

- TIER-01F — v0.5.327: player-facing Prestige I–V uses the existing optional tier metadata, with compact Roman numerals in the build catalogue and full classification in the structure inspector and Asset Codex. Unranked assets omit the label; undiscovered assets remain concealed. Prestige is independent of park stars, maintenance condition and future building ranks. No gameplay, research or save changes. TIER-01F refinement — v0.5.330: Park Guide Asset Codex cards replace the Prestige text row with a compact top-right Roman-numeral shield, steel/teal/blue/purple/gold for I–V. Native title and accessible name retain full classification. Reserve header space on narrow cards, hide emblems on secret and unranked assets, and keep build catalogue, inspector, gameplay and saves unchanged.


### Idea 32 — Utilities, Energy & Infrastructure

**Partial — demand, billing and activity foundation implemented; later infrastructure planned** · `gpt-park-extra-32`

- Build upon the existing game rather than recreating it. Introduce metered electricity and water in small independently testable passes, initially with unlimited automatic municipal supply. Keep bills separate from wages, maintenance and guest prices; physical infrastructure is an optional later layer.
- Reuse CORE-01 asset registry, CORE-03 facility providers, CORE-05 modular inspectors, shared operational state, park clock, finance, save migrations and the existing Utilities catalogue category. UTIL-01A–D were ChatGPT passes; UTIL-01E was a consolidated Codex foundation with ChatGPT documentation/review. Reserve Codex for UTIL-03 or other genuine cross-system complexity. Do not implement later phases automatically.

#### UTIL-01 — Basic utility demand, metering & billing (ChatGPT)

**Implemented — UTIL-01A–E and clock correction; full integration/device verification pending** · `util-01`

- UTIL-01A–D delivered; UTIL-01E activity foundation and UTIL-01E.1 clock correction implemented, full integration/device verification pending. Legacy profiles remain static until migrated. No shortages or gameplay restrictions until UTIL-03.

##### UTIL-01A — Shared utility manager & asset metadata (ChatGPT)

**Implemented foundation in v0.5.391 — live verification pending** · `util-01a`

- Implemented in v0.5.391: simulation/utilities/manager.js validates optional immutable asset profiles with electricityKw and waterLitresPerHour, defaults absent resources to zero and exposes stable electricity/water resource IDs. ParkModel.utilities exposes profileFor(assetId), demandFor(building), sync(builds), sample() and snapshot().
- Pilots: Garden Restaurant 18 kW / 500 L/h, Universal toilet 1.5 kW / 250 L/h, Merry-go-round 8 kW / 0 L/h, Splash Ride 45 kW / 800 L/h. Unprofiled assets and zero-use scenery are neutral. These are provisional baseline loads, not measured per-visit consumption; completed non-down buildings count even if idle or not connected to access. Construction and down states draw zero using existing operational availability.
- Existing app rebuild refreshes consumer membership; existing operating statistics cadence samples only consumers. No independent timer, per-frame visitor scans, financial charges, durable fields, utility UI, capacity or physical network. Focused regression covers validation, immutable profiles, zero defaults, state changes, placement/removal and classic script/precache registration. Live/device verification pending.

##### UTIL-01B — Populate building utility profiles (ChatGPT)

**Implemented in v0.5.397 — live verification pending** · `util-01b`

- Implemented in v0.5.397: 33 additional utility profiles bring the catalogue to 37 consuming definitions and 28 neutral definitions, including all current operational placeable families and legacy variants. The four original pilots remain unchanged. All data uses existing immutable electricityKw and waterLitresPerHour fields; no new utility engine.
- Powered rides, food vendors, toilets, staff facilities, shows, indoor exhibition, lamps and fountains have provisional baseline rates. Tennis, hedge maze, vegetation, paths, bins, seating and passive scenery remain zero. Splash and fountains use modeled makeup water only; map-owned exterior infrastructure remains outside this pass. Lamps use a static load until activity-dependent metering.
- Existing OPS-08C Finance Utilities tab receives expanded demand automatically. No billing, tariff changes, new UI, saved fields or activity tracking. Focused catalogue checks verified IDs, unchanged nonutility fields, validated profiles and aggregate demand; full integration/device verification pending.

##### UTIL-01C — Building inspector & park utility statistics (ChatGPT)

**Implemented in v0.5.414 — live verification pending** · `util-01c`

- Implemented in v0.5.414: the shared registered building inspector reads current selected-building demand via M.utilities.demandFor(b) and baseline profile rates. Electricity (kW) and water (L/h) rows are visible only for resources with a positive baseline; passive assets hide the whole card. If current demand differs, show the baseline beneath the current value, including zero demand during construction or closure.
- Keep the utility card immediately below the structure preview, in the same bounded 112px desktop / 76px mobile grid column. Preview and card use the same border-box width, with wrapping values and stacked mobile labels. No full-width utility section or change to preview sizing, selection, existing inspector controls or panel width.
- Existing OPS-08C Finance Utilities tab remains the park-wide view. No additional timer, park scan, utility engine, billing or save changes. Isolated shared-section tests verified visibility, demand changes, reselection and layout markup; inspector regression extended. Browser/device and full integration verification pending.

##### UTIL-01D — Metering, tariffs, daily bills & persistence (ChatGPT)

**Implemented in v0.5.418 — live verification pending** · `util-01d`

- Implemented in v0.5.418: aggregate kWh/litre meters, default $0.15/kWh and $2/1,000 L tariffs, separate outstanding balances and midnight settlement through ParkFinance. Old saves start at their saved time with no debt. Metering follows park time; no paused/offline accrual. Placement and existing refresh events update demand immediately; automatic state changes are sampled at park-minute boundaries. Unaffordable bills carry forward without negative cash. Finance shows today/lifetime usage, tariffs and outstanding/paid amounts; forecast remains hypothetical. No activity-aware loads or supply restrictions. Focused metering tests added; full browser and CI verification pending.

##### UTIL-01E — Activity-dependent consumption (Codex; ChatGPT review)

**Implemented — UTIL-01E.1 clock correction; full integration/device verification pending** · `util-01e`

- Implemented foundation in commit 1048ccd (Codex): validated idle/active/standby profiles, perService/perDispatch increments, night schedule, cached base/night aggregates and five pilot assets. Existing v1 meter and unlimited supply retained. UTIL-01E.1 corrects clock ordering: defer only committed future-timestamped changes, replay chronologically after the authoritative clock advances, before further frame work; suppress unchanged ride states. Isolated actual manager/ledger/calendar checks passed for midnight settlement, same-frame refresh, exact quantities, no replay and save normalization. Added service/frame-order regression and retained restaurant nonutility/geometry parity checks. Full CI, live FPS/device acceptance and remaining catalogue balance pending.

#### UTIL-02 — Consumption balancing & management presentation (ChatGPT)

**Implemented — UTIL-02A/B; measured balance and live verification pending** · `util-02`

- Requires UTIL-01. UTIL-02A expands activity profiles and the existing inspector utility card with provisional values; UTIL-02B expands Finance → Utilities with bounded metered history, actual accrued versus paid costs, current load comparisons and rate-based estimates. Full economic tuning using actual park usage and the park economy is deferred to a later balance review. Reuse existing data, accounting and settings; no new simulation loops, supplier restrictions or network mechanics.

##### UTIL-02A — Catalogue activity profiles & inspector (ChatGPT)

**Implemented — provisional values; full CI/live verification pending** · `util-02a`

- UTIL-02A — Implemented: all powered rides and shows (including saved variants) have idle/running/standby profiles; existing running baselines retained. Public toilets have 3/6/8 L per successful use, Burger and Lemonade Stands use per-service energy/water, Science Center uses a small service water increment, both lamps are night-only. Other fixed-load assets (including staff welfare/research, carnival, pumps and security) retain existing profiles; new activity hooks are outside this data-first pass. Passive objects remain neutral. Existing building utility card shows current rates, configured modes, night schedule and incremental units with three-decimal precision. Isolated manager/inspector checks passed; full CI, economic balance and live/mobile layout pending.

##### UTIL-02B — Utility management presentation (ChatGPT)

**Implemented — full CI/live verification pending** · `util-02b`

- UTIL-02B — Implemented: existing Finance → Utilities displays actual metered electricity/water and accrued versus paid utility costs in selected day/week/month/year bins with exact-value tables and explicit partial/untracked coverage. The optional v1 meter history retains 365 park days including today; old saves begin new history at their saved meter clock without losing balances or inventing data. Current category loads, estimated hourly costs and top five consumers per resource use cached rates only when the tab is visible; they are not historical building-level costs. Total owed, lifetime/period paid and 24-hour current-tariff estimate are separated from the editable hypothetical scenario. No new simulation loop, timer, tariff/profile change or supply restriction. Actual finance-panel regression and focused manager/history assertions passed in an isolated JavaScript harness; full CI, live browser/mobile and measured economic/performance balance pending.

#### UTIL-03 — Municipal supply, capacity & connectivity foundation (Codex if cross-system work is needed)

**Planned** · `util-03`

- Requires UTIL-01. Extend its supplier and availability contracts with finite configurable supply, deterministic allocation, required connections and a cached tile/network graph shared by electricity and water. Add Basic (unlimited automatic), Management (limited automatic) and Advanced (physical connections) modes; keep Basic default and old saves operational. Implement safe closure/drain/recovery through existing operational reasons, no abrupt occupied-ride stops; separate demand, actual delivery, imports and outages. Recalculate only on topology/capacity changes, with bounded work and synthetic fixtures; document hooks for placement, suppliers, overlays and visual assets. Do not add decorative infrastructure meshes or a full underground editor in this phase.

#### UTIL-04 — Underground water pipes & mains (ChatGPT after UTIL-03)

**Planned** · `util-04`

- Add a compact underground construction view, reusable pipe placement/preview/undo, municipal water connection and junction assets, building connection indicators and water overlay using the shared topology contracts. Reuse land ownership, placement transactions and existing renderer; cache overlay geometry, no fluid physics or per-frame graph traversal. Verify disconnect/reconnect, capacity, demolition, save/load and mobile controls. Add water pumps/towers as separate registered consumers or suppliers only when the underlying contracts support them.

#### UTIL-05 — Electricity poles, cables & substations (ChatGPT after UTIL-03)

**Planned** · `util-05`

- Add power poles, overhead cable spans, substations and optional underground cable assets via the same network/placement foundation. Register models and connection metadata independently of utility simulation; reuse cached geometry and shared overlays. Verify line placement, connection, removal, supply limits and save compatibility. No duplicate graph, electrical-current physics or per-building logic.

#### UTIL-06 — Generation, storage, research & integration (ChatGPT; Codex only for missing shared architecture)

**Planned** · `util-06`

- Introduce registered wind turbines, solar panels, generators, batteries and water production/storage assets in isolated content passes. Use existing weather/time, maintenance, research/upgrade and supplier hooks; generation offsets actual municipal imports, storage conserves energy/volume, and costs stay separate. Extend management overlays and efficiency upgrades without new parallel systems. Verify mixed suppliers, capacity, safe recovery, billing conservation, save/load, and integrated large-park performance before marking complete.


### Idea 33 — Full park simulation persistence

**Planned** · `gpt-park-extra-33`

- Planned only. Build upon the existing game rather than recreating it. Upgrade the named park save from a durable park/layout record to a consistent resumable simulation snapshot, so a populated park can continue from essentially the moment it was saved. Preserve all existing saved park data, old slot names, migrations and current manual save flow.
- Current baseline: ParkModel.normalize preserves buildings, land, tracks and queue layout, configuration, cash/time/weather, research, staff records and patrols, maintenance, litter/bin/toilet state, admission policy and historical counters. showPark creates a fresh visitor/ride/transport simulation and reconstructs staff workers. Current visitors, occupancy and most runtime activities are not restored.
- Deliver one substantial Codex foundation/integration package (SAVE-01) and one focused completion/verification package (SAVE-02). QOL-07 retains ownership of autosave, rotating backups, thumbnails and portable save import/export UX; use this idea's shared storage and snapshot contracts rather than duplicate them. No gameplay or save changes in this planning update.

#### SAVE-01 — Complete simulation snapshot & restoration foundation (Codex)

**Planned** · `save-01`

- Read latest main, root/local AGENTS.md, lessons learned.md and the existing persistence, model normalization, simulation and provider contracts. Audit every authoritative durable and transient state owner; document a saved/rebuilt/excluded field inventory. Reuse ParkModel, ParkMapSlots, migrations, existing simulation engines and stable entity/asset/route identities. Introduce a versioned, validated, modular snapshot registry with capture, restore and reference-resolution hooks for future gameplay modules; no duplicate simulation or ad hoc serialization of live object graphs.
- Capture each existing visitor's stable identity, appearance/age/traits/accessibility, family and arrival group membership, world position and navigation progress, stage/activity and target, needs, stamina, happiness, personal budget and spending, visit duration, thoughts/memories/experience history, queue patience, carried food/drinks/waste obligations and pending departure. Preserve exact visitor count, ID allocators, relevant timers, reservations and current-session statistics/analytics (including unmet needs, departures, demographics and activity counters), without duplicating already durable park counters.
- Capture staff identity and existing durable personal stats, exact location/heading, current activity, patrol or roaming progress, assigned post, rest/food/toilet/training progress, current work and safe job/reservation ownership, carried waste and pending departure/dismissal where applicable. Retain repair/service/retrofit progress, avoid duplicate repairs, dropped jobs, wages, training or disposal transactions. Rebuild pathfinding caches from stable references; restore valid routes or safely replan once.
- Capture live ride, attraction, shop and facility service state via shared lifecycle/provider hooks: ordered queue entries and reservations, boarded guests and seat IDs, vehicle/train/boat identity and track progress/phase, dispatch timers, station reservations, closure/drain/breakdown and refund state, occupied service spots, tables/benches/toilets/shows/sports and service timers. Preserve paid fares, pending configuration changes and in-progress operations; never double-board, double-charge, double-refund, strand or duplicate guests. Restore transport vehicles, groups, parking allocations, admission/security waiting zones, gate reservations/throughput and arrival timers, including guests not yet inside the park.
- Preserve park calendar/speed, camera position/orientation/zoom and meaningful management state; keep device-specific graphics/input preferences separate and restore free-walk/temporary editing to safe management mode. Capture relevant simulation clock accumulators, cooldowns, scheduled events and serial counters; use deterministic RNG state where owned and practical, without promising bit-identical replay of Math.random. No offline simulation advancement. Preserve existing economic, research, rating, cleanliness, weather and staff retention data.
- Capture at a consistent simulation boundary and validate the entire candidate before replacing a running park. Restore in dependency order: map/buildings and durable state, derived topology/providers, actors and identities, then occupancy/jobs/transport references, timers/counters and presentation. Resolve invalid/missing references via documented safe recovery or reject atomically; never silently discard valid current-schema state. Rebuild navigation fields, spatial indexes, meshes, GPU buffers, render caches and UI from authoritative data; do not serialize those derived structures.
- Move large named park snapshots to IndexedDB through a shared asynchronous storage adapter with atomic writes, quota/error handling, schema/version validation and safe legacy localStorage migration. Verify successful read-back before retiring any legacy copy; keep previous good saves on failure and retain old layout-only saves with their original empty-population fallback. Coordinate QOL-07 backup/import/export rather than implement a parallel slot system. Measure capture/serialization/restore time, snapshot size and memory at representative 1,000/2,000/5,000-visitor parks; no per-frame serialization or scanning for saving.
- Deliver a working end-to-end save/load of a populated park including live queues, occupied rides, a staff job, transport and outstanding service/waste obligations. Add focused regression fixtures and a documented module authoring recipe, schema, migration policy, stable references, validation/recovery invariants and extension hooks. Preserve classic browser startup, offline cache and existing public APIs; update docs/roadmap/Ideas and release notes, verify and push to main. Do not begin SAVE-02 automatically.

#### SAVE-02 — Integrated persistence coverage, recovery & scale verification (ChatGPT; Codex only for missing cross-system contracts)

**Planned** · `save-02`

- Requires verified SAVE-01. Audit every current activity, staff job, ride fleet, entrance/transport and park operation against the snapshot inventory; complete isolated missing provider hooks and restore presentation through the shared foundation. Coordinate QOL-07 autosave/backup/import/export and camera convenience without duplicating storage or save formats.
- Test real save-close-reopen round trips with busy queues, mid-ride passengers, multiple carriers, mid-service guests, families, security lines, parked vehicles, staff on jobs/breaks/training, active research, construction/retrofit, closure/drain, breakdowns, litter and waste hauling, paused/accelerated time and day rollover. Verify population/ID/seat/reservation counts, exact-once money and event effects, no stranded actors or duplicate arrivals, restored needs and statistics, valid movement and continued gameplay.
- Exercise empty/legacy saves, corrupt or incompatible snapshots, missing references, quota and failed writes, interrupted migration, multiple slots, offline/PWA startup, browser reload and desktop/mobile; preserve last good data and explain any safe recovery. Run focused tests and core/check.cjs; measure snapshot size, save/load latency, peak memory and steady-state performance at 1,000/2,000/5,000 visitors on representative hardware. Report measured results and remaining limitations before marking complete.


### Idea 34 — Rainwear, ponchos & umbrellas

**Partial — umbrella pilot implemented; ponchos and full integration planned** · `gpt-park-extra-34`

- Build upon the existing game rather than recreating it. When rain starts, visitors who own rainwear automatically use it when appropriate; those with a rainwear preference may visit a relevant shop and purchase it. When rain stops, stow the item without losing ownership, so it can be used during the next shower in the same visit. Most guests continue normally without rainwear.
- Reuse WEATHER-01, MERCH-01, shared visitor age profiles, activity selection, shop transactions, needs/urgency, character appearance/LOD and SAVE-01/02 persistence hooks. WEATHER-02A delivers daily sunny/light rain selection and a screen-space overlay; intraday intervals and weather-to-visitor equipment transitions remain prerequisites. Keep this a cosmetic and optional shopping feature initially; no forced purchases, blanket age rules, or new rain discomfort/ride closure mechanics.
- Two delivery packages: RAINWEAR-01 establishes the reusable weather-triggered item and optional shopping foundation (Codex if cross-system work is needed); RAINWEAR-02 adds the two shops, visual assets, tuning and integration (ChatGPT).

- RAINWEAR-01/02 pilot — v0.5.398: buildable Umbrella Shop (Clothing, 2×2, $850, four guests, $5 default sale) reuses indoor retail and paid merchandise. A separate weatherCarry ownership slot and one visible carry selection prioritize umbrellas over balloons during rain. Provisional 5% of under-65 guests and 10% of 65+ prefer umbrellas until ponchos are authored; preference is sampled once via an independent deterministic hash, purchases use ordinary optional browsing and capacity/price/access checks. Colors are selected on rainy re-equipment, not saved permanently or rerolled per frame. Weather transitions synchronize owned items once; shop completion synchronizes newly purchased items; unsuitable poses stow both. The cached character templates retain base/balloon meshes and retire only obsolete umbrella color variants. No ponchos, intraday weather scheduler, full visitor persistence or new per-tick search/mesh pass. Browser/full CI verification pending.

#### RAINWEAR-01 — Weather-triggered merchandise & visitor preferences (Codex)

**Partial — umbrella foundation implemented; remaining shared contracts planned** · `rainwear-01`

- Read latest main, root/local AGENTS.md and lessons learned.md. Reuse the existing registered climate/weather types and park clock. Coordinate any missing rain foundation with Major Plan 6 visual weather work: expose one authoritative precipitation/rain-active state and start/stop transitions, supporting showers within a day and paused/speed/load behavior. Keep sunny behavior unchanged; no second weather engine or independent rain timer per visitor. Add a deterministic test/debug injection for rain transitions if needed.
- Sample a stable optional rainwear purchase preference once at visitor spawn using the shared age-profile/tuning foundation. Provisional defaults: children, teens and non-elderly adults have a 5% chance to prefer ponchos; older adults/pensioners (existing elderly age groups, 65+ where applicable) have a 10% chance to prefer umbrellas. Make these probabilities configurable per age profile and permit alternate preferences later; all others have no initial rainwear shopping intent. Do not reroll each shower, decision or frame, and do not interpret these probabilities as mandatory purchases or a fixed park-wide quota.
- Register reusable weather-protection merchandise with stable item IDs, ownership separate from currently equipped appearance, deterministic color and weather/activity eligibility. Preserve ordinary clothing and carried merchandise: poncho overlays rather than replaces base clothing or purchased T-shirt; umbrella can temporarily stow incompatible held props such as balloons without destroying them. Equip at most one rain-protection item at a time, hide/stow in unsuitable indoor, ride, seated or other clearance-sensitive states, then resume when safe outdoors while raining. When rain stops, remove only the visual/equipped state and retain ownership for later showers. Do not reset purchase history or charge again on re-equipping.
- Integrate an optional rain-only shopping intent into the existing staggered activity decision cadence. Only interested guests who lack suitable owned rainwear may seek an open, affordable, reachable shop with available capacity, respecting needs, visit/departure plans, route costs and retry/cooldown limits. Use registered product/provider metadata and existing service admission/completion/payment transactions; grant item exactly once only on a successful paid purchase. If rain stops before commitment, abandon the optional trip safely; already paid items remain owned. No dedicated per-frame shop search, forced detours, duplicate purchases or global navigation rebuild. Use bounded existing decision work to avoid a rain-start purchase stampede.
- Provide a shared visual-state/appearance signature and cached CPU/GPU crowd template hooks for wearable overlays, hood hair suppression and held umbrellas. Invalidate only affected appearance variants at relevant transitions; avoid per-person meshes, extra render passes, shader systems or repeated global scans. Store preference, ownership and stable color in visit-local records now; register capture/restore hooks with SAVE-01/02 when available, derive equipment from restored weather and activity, and avoid adding a competing save format. Prove behavior with a minimal test product/provider fixture, document authoring hooks and verify purchase, weather cycling, slot coexistence, closure, budget, persistence and scale. Do not begin RAINWEAR-02 automatically.

#### RAINWEAR-02 — Poncho shop, umbrella shop & visual polish (ChatGPT)

**Partial — Umbrella Shop and canopy implemented; poncho and integrated verification planned** · `rainwear-02`

- Requires RAINWEAR-01 and an operational rain state. Add two ordinary buildable shops through the existing catalogue and shop/service definitions: Clothing → Poncho Shop and Umbrella Shop (appropriate existing retail group). Use shared construction, pricing, access, capacity, staff/maintenance and Codex contracts; choose provisional prices and footprints during implementation, not hardcode shop names into visitor decisions.
- Author an inexpensive pale whitish or off-white hooded poncho mesh, loosely draped over the torso and shoulders. The hood covers/suppresses the visible hair while equipped, retaining face, mobility equipment and underlying outfit; original hairstyle and clothing reappear unchanged when stowed. Prefer opaque or subtly shaded low-poly art rather than expensive blended transparency. Support existing age/body scale and character LODs.
- Author a lightweight open umbrella with handle and simple canopy, in several distinct deterministic colors (for example red, blue, yellow, green and purple). Keep it at a believable hand/head height, respect wheelchair and walking poses, and stow where existing clearance/activity rules require. Reuse shared appearance templates and pose/LOD caching rather than individual dynamic meshes; no extra per-frame cloth/umbrella physics.
- Verify visitors already owning ponchos/umbrellas equip on rain start, purchase candidates are a minority with the configured age bias, purchases use ordinary shop services, and rain stop hides both items without forgetting ownership. Test repeated showers, failed purchases, urgent needs, indoor/ride/queue transitions, balloons and T-shirts, family/age variation, old saves and full simulation persistence when available. Compare CPU/GPU crowd rendering and template counts on representative large rainy parks; test desktop/mobile appearance and ensure no new steady-state scanning or rendering overhead while dry. Tune price, shop size, colors and preference weights via existing definitions/Lab as appropriate; document actual verification.


#### RAINWEAR-03 — Weather-driven purchase urgency (ChatGPT)

**Implemented v0.5.404; integrated verification pending** · `rainwear-03`

- Each new rain event gives nonowners one independent 20% roll over ten simulation seconds, including new arrivals. Owned umbrellas equip immediately when poses permit. Seek the nearest reachable affordable shop ahead of ride approaches but after urgent toilet access; no queue or retry at full shops. Cancel unpaid purchases on rain stop. Existing service and ride occupants finish safely. Browser/full CI verification pending.
- Supersedes spawn-time age preference and ordinary browsing. Tune chance and window in merchandise metadata; no additional dry-weather population pass or new save fields.

Facility proximity follow-up (v0.5.405): use shared squared entrance distance for weather shops, retail browsing and need-specific facility choice; no global distance-map retention or hard radius. Preserve ordinary route reachability, urgency, family dining, and attraction selection. Integrated verification pending.

#### Environmental comfort — ENV-01A/B (ChatGPT)

**Implemented v0.5.409; integrated verification pending.** Reuse ParkNeeds environmental loss and the existing rain-event state. Configurable age bands, equipped rainwear, sheltered indoor visits and existing leaving-state freeze. Existing litter exposure remains additive. Ride and carnival exposure metadata, dedicated shelters, ponchos and temperature are deferred. No new save fields, guest scans or comfort meter.


### Idea 35 — Interactive 2D park map

**Partial — PARKMAP-01 implemented; overlays planned** · `gpt-park-extra-35`

- Build upon the existing game rather than recreating it. Provide a lightweight, interactive park overview from the right HUD, with reusable toggleable management layers. Coordinate with QOL-04, OPS-10B, SEC-03 and UTIL; the existing systems remain authoritative.

#### PARKMAP-01 — Interactive 2D park map foundation (Codex)

**Implemented v0.5.451; live verification pending** · `parkmap-01`

PARKMAP-01 — v0.5.451: the right HUD opens a maximizable read-only Canvas2D map with actual rotated footprints, category legend, public/queue paths, owned land, exterior roads/water/transport and track outlines. Pointer pan/pinch, wheel, keyboard, fit and building focus reuse the existing inspector and camera. `ui/park-map/layers.js` owns world-space geometry and optional provider contracts; `panel.js` owns event-driven drawing, cached paths and lifecycle. No map rendering while closed, new simulation, save fields or 3D scene. Staff/utility overlays remain planned. Focused tests added; live browser/device and full CI verification pending.

- Add a map icon to the right-hand HUD. Open a compact, maximizable top-down 2D map with pan, zoom, fit-to-park, close and touch controls; reuse existing HUD/window controls.
- Draw simplified live paths (public, plaza, garden, queue), land, water, roads, track outlines and actual building footprints with category colours and a legend driven by the existing asset catalogue. Tap a building to inspect it or focus the 3D camera.
- Reuse authoritative park coordinates, layout revisions and stable IDs; cache static layers and expose one lightweight layer/provider contract shared with QOL-04. Render only while open, without a second 3D scene or simulation. Verify placement/removal, rotations, expanded land, desktop/mobile and closed-map overhead.

#### PARKMAP-02 — Staff & management overlays (ChatGPT)

**Planned** · `parkmap-02`

- Requires PARKMAP-01. Add toggles for staff markers by role, assigned patrol routes and actual active coverage; use existing patrol and OPS-10B dynamic influence data, SEC-03B/C security/CCTV coverage and incidents as available. Distinguish assigned patrol areas from live influence.
- Expose existing cleanliness, congestion, happiness and facility demand data through the shared QOL-04 provider contract as available; no new per-guest calculations. Add compact legends, filtering and bounded refresh only for visible layers. Verify toggles, staff movement and inactive/off-duty coverage.

#### PARKMAP-03 — Utilities & infrastructure overlays (ChatGPT)

**Planned** · `parkmap-03`

- Requires PARKMAP-01 and the relevant UTIL network phases. Display actual power lines, water pipes, supply nodes, service coverage and disconnected/overloaded infrastructure using the same layer registry. Hide unavailable layers or label them planned until authoritative network data exists.
- Reuse utility topology and status; no duplicate connectivity, power simulation, save data or map editor. Verify network changes, layer coexistence and large-park performance.


### Idea 36 — Immersive POV building detail

Merged into [Major Plan 12](#major-plan-12--immersive-pov--playable-park-experience); historical details retained there. No separate active plan.

### Idea 37 — Visiting park inspectors & independent assessments

**Planned** · `gpt-park-extra-37`

- Build upon the existing game rather than recreating it. Visiting park inspectors are independent external guests, not hired maintenance staff or the building inspector UI. They physically enter through an operational park gate, walk to sampled buildings using existing routes and leave through a valid exit. No teleporting or fabricated findings.
- Provisional configurable baseline: five inspectors per assessment campaign, each sampling up to ten distinct randomly selected eligible buildings (up to 50 inspection visits, with cross-inspector overlap permitted). Include varied building categories and nearby paths, not just popular attractions. Schedule occasional staggered campaigns using park time; frequency, visit duration, eligibility and weights remain subject to owner balancing.
- Combine completed independent assessments into one evidence-based inspection report; integrate it with Major Plan 5 Idea 24's existing rating/reputation registry, not a second rating engine. Reuse cleanliness, condition, breakdown and facility availability records; cross-reference OPS-05 and Idea 21. No automatic fines or forced closures in the initial scope.

#### PINSPECT-01 — Physical inspector visits & sampling

**Planned** · `pinspect-01`

- Add a bounded external inspector lifecycle (arrival, gate admission, target selection, walk, inspect, next target, departure) using existing character, route and gate foundations. Inspectors are separate from paid staff and ordinary guest satisfaction/demand statistics. Use a shared configurable scheduler, cap concurrent inspectors at five initially, cache the eligible building set on relevant topology changes and sample without replacement per inspector using reproducible seeded randomness.
- Inspect only completed, reachable eligible buildings; allow closed or broken buildings to be assessed from safe accessible frontage where appropriate. Revalidate arrival and inspection, skip or replace unreachable/demolished targets within a bounded retry/time budget, and finish smaller parks with fewer samples instead of looping. Park closure, paused time, interrupted trips and save/load must not strand inspectors or fabricate completed inspections. Minimal visible inspector identity and selected-person state reuse existing character/inspection UI. No rating changes yet.

#### PINSPECT-02 — Building findings & combined park assessment

**Planned** · `pinspect-02`

- Read authoritative condition/integrity, cleanliness of the building and surrounding accessible paths, litter/bin/toilet hygiene where applicable, and observed operating readiness. Use applicable category-specific registered metrics, record evidence at the actual visit time, and distinguish unavailable/not applicable from a failed check. Initial structural integrity means existing maintenance condition, not a new engineering or damage simulation.
- Each inspector submits a bounded report with visited building references, timestamps, category scores, concrete findings and a confidence/sample count. Combine the five independent reports using configurable weights; account for repeated buildings so overlap does not disproportionately influence the park score. Normalize to 0–100; label incomplete or sparse campaigns provisional rather than assuming perfect or failed scores. Show latest combined assessment, inspector progress, categories and building findings through the existing gate Rating/management interface, with focus-on-building shortcuts and a completion notification. Keep a bounded history.

#### PINSPECT-03 — Rating integration, balance & verification

**Planned** · `pinspect-03`

- Register the combined inspection assessment as an optional evidence-based component in Idea 24 RATING-01/02/09. Use configurable modest influence and slow smoothing/expiry; do not overwrite the existing ten-star rating or count cleanliness/condition twice. Missing or stale assessments remain neutral/excluded. Reputation and arrival demand use the existing rating pipeline only; no direct attendance multiplier.
- Use shared clock, topology, rendering, event and persistence contracts; do not introduce per-frame park scans or duplicate visitor AI. Persist bounded completed reports and scheduling state through existing saves; explicitly reconcile interrupted campaigns on load. Verify five inspectors × ten targets, tiny/empty parks, duplicate samples, closures, demolition, disconnected access, reproducible sampling, evidence aggregation, save/load, rating stability and performance. Start with read-only assessments; regulatory enforcement and inspector specializations are deferred.

## Major Plan 6 — Graphics, Lighting & Visual Polish

**Planned — documentation only** · `gpt-park-graphics-overhaul`

A modular, optional graphics overhaul inspired by the smoother Sunshine Meadows concept. Keep the existing WebGL engine and mobile performance, with independently adjustable lighting, materials, shadows, terrain, models and effects.

This owns remaining park atmosphere, graphics and audio polish, not a separate renderer or new gameplay system. Existing clock tint, moving ground shadows, render resolution and motion controls remain intact. The concept is an artistic target, not a measured real-time screenshot. GFX-01 and GFX-02 shipped in v0.5.77. GFX-03 and GFX-04 shipped in v0.5.79. GFX-06 shipped in v0.5.83. GFX-07 is implemented in v0.5.130. GFX-05 and GFX-08 through GFX-10 remain planned. MUSIC-04 owns remaining soundtrack content and ambient audio using the implemented audio foundations.

### GFX-01 — Graphics settings & baseline

**Implemented in v0.5.77** · `gfx-01`

[Fixed-scene desktop and phone-layout measurements](docs/graphics-baseline.md)

- Extend the existing Settings dialog with compact graphics groups and device-local, versioned preferences; retain Low/Balanced/High render resolution and the existing time-of-day shadow toggle. Add Classic/Performance/Balanced/Enhanced presets and independent overrides as each effect becomes available; do not show nonfunctional options. Preserve current settings and defaults for existing players, with reset and safe unsupported-device fallbacks.
- Record comparable frame time, FPS, submitted triangles, draw calls and buffer memory on a small and crowded park at fixed camera, time and resolution. Test desktop and phone, including pause, title previews and offline launch. Preserve park saves and gameplay.

### GFX-02 — Directional sunlight & soft ambient shading

**Implemented in v0.5.77** · `gfx-02`

- Current scene.js bakes fixed face-direction shading into vertex colours and applies clock-driven ambient tint in its shader. Introduce reusable normal/albedo data or an equivalent compatible lighting representation; retain the classic rendering path or equivalent appearance when disabled. Add a configurable sun direction tied to the existing clock, warm direct sunlight, cool/neutral sky fill, ambient intensity and optional soft diffuse shading. Keep sun and existing projected shadows aligned; no mesh rebuild per frame.
- Expose directional sunlight, intensity and ambient fill controls with restrained defaults. Correctly transform normals for moving rides, trains, rotating props and visitors; preserve selection, water flow, construction effects, placement previews and night readability.

### GFX-03 — Shared material library & subtle reflections

**Implemented in v0.5.79** · `gfx-03`

- Build reusable material descriptors with stable IDs for painted metal, polished metal, plastic, glass-like surfaces, wood, concrete, foliage and emissive fixtures. Support albedo, roughness and affordable specular response; use a simple sky/environment approximation rather than real-time scene reflections initially. Preserve existing asset colours and batch compatibility; migrate a Ferris wheel and kiosk as visual trials.
- Expose material reflections Off/Low/Enhanced or equivalent and sensible strength control. Prevent over-glossy grass or plastic, excessive highlights and transparent sorting regressions. Avoid per-object material draw calls where possible; use shared attributes or grouped batches.

### GFX-04 — Ambient occlusion & grounded contact shadows

**Implemented in v0.5.79** · `gfx-04`

The contact pass uses cached footprints and a small guest batch. Benchmark results are in the [graphics baseline](docs/graphics-baseline.md).

- Add optional cheap contact shading under structures, fence posts, trees and guests, using cached geometry, analytical gradients or other lightweight methods. Distinguish contact occlusion from existing time-of-day projected shadows. Keep soft grounding visible in diffuse daylight without black halos or double-darkening.
- Expose ambient occlusion Off/Low/High and strength. Evaluate optional screen-space AO only after benchmarking and capability checks; require correct depth data, scaled buffers and a mobile fallback. Do not add a mandatory expensive post-processing pipeline.

### GFX-05 — Softer time-of-day shadows

**Planned** · `gfx-05`

- Extend rather than replace the existing stencil-based ground shadow pass. Offer shadow softness and strength, with an efficient hard/soft approximation and optional higher-quality shadow technique only when justified. Preserve clock-based direction and length, night fade, camera rotation and stencil-unavailable fallback.
- Avoid excessive overlap darkening, detached shadows, shadow acne and flicker. Maintain bounded shadow caster work, distance/detail limits, cached static geometry and independently switchable shadows.

### GFX-06 — Natural grass & path surfaces

**Implemented in v0.5.83** · `gfx-06`

- Replace flat-looking meadow colours with deterministic world-space low-frequency grass colour variation, subtle fine grain and naturally shaded patches; avoid prominent repeating stripes, visual noise and per-tile geometry. Add restrained stone/plaza, garden/gravel and queue surface detail while retaining clear tile boundaries and construction readability.
- Expose ground detail Off/Low/High, with procedural shading or small reusable textures, distance fade and low-cost fallback. Preserve the large land expansion, existing tile IDs, path categories, placement grid and path animations. No gameplay terrain changes.

### GFX-07 — Smooth normals & beveled model foundation

**Implemented** · `gfx-07`

Graphics settings include model detail and smooth shading for the trial assets. Zoomed-out park views use the low-detail batch, and catalogue thumbnails use the balanced profile.

- Add reusable smooth-normal curved primitives, selectively beveled boxes, rounded posts, trim and shared mesh quality options. Preserve intentionally sharp edges. Trial on Ferris wheel cabins/supports, fences, kiosk and trees; keep original IDs, footprints, seats, ports, hit testing and animations. Reuse cached model meshes and existing catalogue previews.
- Provide model detail and smooth shading options, bounded geometry budgets and lower-detail distant assets where beneficial. Do not globally increase cylinder/sphere segments or rebuild meshes every frame.

### GFX-08 — Asset & visitor visual polish

**Planned** · `gfx-08`

- Apply the shared material, lighting and geometry foundations incrementally to existing rides, shops, signs, scenery and visitors. Add readable decorative trim, rounded cabins, awnings, layered foliage and varied palettes; retain the existing visitor appearance pools, age silhouettes, staff uniforms, accessibility aids and single crowd batch. Use the concept's cheerful stylized miniature look as inspiration, not a requirement to reproduce every detail.
- Keep decorations inside intended footprints unless explicitly approved; retain path access, ride motion, construction/closure visual states and legacy saves. Compare close and normal zoom; prioritize readability over triangle counts.

### WEATHER-02A — Light rain & developer weather selection

**Implemented in v0.5.393; live device verification pending** · `weather-02a`

WEATHER-02A — v0.5.393: Sunny and Light rain have equal daily weights in all four seasons. The existing day/id save contract is unchanged; Debug → Cheats lists registered weather types and sets the current day only, then normal daily selection resumes. The HUD shows rain's icon and name. A single pointer-transparent CSS screen-space rain layer animates only in rainy parks (reduced-motion fallback); no world geometry, GPU mesh uploads, new simulation loop, lighting change, guest effects or intraday showers. RAINWEAR-01 still owns weather-triggered merchandise and any needed intraday transition support.

WEATHER-02A correction — v0.5.396: screen rain uses the existing simulation run flag for CSS animation-play-state; paused parks freeze droplets in place and resume without restarting the effect. Hidden tabs and the title menu stop animation. Reduced-motion mode lowers contrast rather than disabling rainfall. No additional render loop, gameplay or save changes. Browser verification pending.

### GFX-09 — Emissive fixtures & optional atmosphere

**GFX-09A implemented in v0.5.194.** Clock-driven emissive fixtures use the existing world mesh and material IDs. GFX-09B ground light pools shipped in v0.5.199. Optional atmosphere controls remain planned. · `gfx-09`

- Add reusable emissive material response and bounded optional glow for ride bulbs, signs and lamps, driven by existing day/night values. Keep functional park lighting and coverage mechanics separate for future gameplay; no new lighting-based needs or hazards. Consider restrained optional bloom, exposure/colour tone and vignette only if they improve readability.
- Expose separate glow/bloom and atmosphere controls. Use cheap emissive colour fallback without post-processing; if bloom is introduced, use reduced-resolution buffers, capability checks and no per-light full-scene passes. Keep daytime glow restrained and HUD crisp.

### MUSIC-04 — Soundtrack content & ambient audio

**Planned** · `music-04`

- Populate the existing soundtrack registry with supplied original or appropriately licensed MP3s; assign menu, general, themed, seasonal and event playlists as suitable. Reuse MUSIC-01–03 shuffle, transitions, screen contexts and device-local controls. Do not generate placeholder requests, invent unavailable tracks or create a second music player.
- Extend the existing positional sound mixer with restrained park ambience, ride motor/cycle cues and environmental or visitor sounds where useful. Use the shared voice budget, distance culling and category volumes; avoid per-guest audio or repetitive noise. Balance music, ambience and effects, preserve mute/pause and reduced resource use, and verify desktop/mobile autoplay, offline assets and playback. Defer media additions until suitable rights-cleared files are available.

### GFX-10 — Quality presets, performance & regression

**Planned** · `gfx-10`

- Consolidate options into compact lighting, materials, shadows, terrain, geometry and effects categories. Classic restores original look; Performance favors phones; Balanced uses measured low-cost enhancements; Enhanced is opt-in. Allow custom overrides, immediate safe preview, device-local persistence and reset without touching park saves. Retain resolution as an independent control.
- Compare the fixed GFX-01 scenes with effects individually and combined, including dense buildings/crowds, large land, night, construction, camera gestures, placement, title, catalogue previews and offline mode. Check frame-time spikes, draw calls, buffer memory, shader compile/context fallback and visual regressions. Avoid claims of speed or visual parity without measured browser/device evidence.


Catalogue layout polish (v0.5.78): grouped build categories expand upward from main toolbar to subcategory tabs to asset cards.

Placement flow polish (v0.5.80): successful single-building placement returns to the existing open catalogue rather than closing it.

Path placement (v0.5.81): two-click rectangles and straight queue segments, 64-tile side/segment limit, camera panning between endpoints, new scenery restricted to unoccupied ground; legacy overlays preserved.

Pause menu and guide (v0.5.82): reusable accessible dialog tabs, vertical pause actions, shared settings, data-driven visitor icon and building catalogue reference, mechanics and controls tabs. Future guide content should extend the shared registry-backed renderer.

Graphics settings polish (v0.5.84): keep supported dependent controls visible but disabled and dimmed when their feature is off; preserve values and device capability checks.

Build favorites (v0.5.85): ten locally persistent build shortcuts, independent star/remove controls and shared catalogue placement.

Staff management (v0.5.86): live park-wide/scoped roster, role and resting filters, stamina, individual inspector and reusable camera focus. Recruitment remains independent of workforce management.

### Arrival district and waterfront (v0.5.89)

Implemented: deeper external terrain, left-side coastal inlet and shared ARRIVAL shoreline/reserve metadata. Preserve gate, parking geometry, car/coach routes, park tile keys and ownership. Future: transport-specific parking capacity upgrades, additional coach bays, terminal/port construction and ship arrivals using the reserved district (not ordinary park land purchases).


### JANITOR-01 — Shared staff role foundation

**Implemented in v0.5.90** · `janitor-01`

Janitor recruitment, three unique applicants, green/cream uniforms, carried mops, shared navigation, patrol, needs, lounge and roster/GPS. Role IDs and candidates are catalogue-driven; legacy mechanics retain compatibility. JANITOR-02 will add toilet condition/closure jobs; later passes cover preventative cleaning, bins/litter and work zones. No cleaning jobs or new deterioration in this pass.

## Major Plan 7 — Core Foundations & Modular Architecture

Eighteen incremental technical passes to remove expansion bottlenecks and preserve existing gameplay, visuals, saves and mobile performance. CORE-01–10 establish and verify the foundations; CORE-11–18 consolidate remaining duplicated helpers and hardcoded branches. Extend existing systems rather than rebuilding; coordinate with ORG without repeating file relocation.

Use the existing Arcade Ideas plan `gpt-park-core-foundations` and stable phase IDs below. These are technical passes, not new gameplay features. No phase is marked fully complete merely because part of its foundation already exists. Keep existing behavior and compatibility; implement one phase at a time and record actual tests.

### Shared instructions for every CORE phase

Build upon the existing GPT Theme Park rather than recreating it. Preserve the current UI, visual identity, working gameplay, content, stable IDs and saved progression. Reuse and extend existing modular systems; add new components only as needed for this phase. Avoid hardcoded asset-specific gameplay, duplicated systems and unnecessary dependencies. Preserve desktop/mobile compatibility and performance.

Clean code and folder organization are mandatory deliverables of every CORE phase, not optional cleanup. Keep files focused on a single responsibility. Do not keep appending unrelated logic to oversized files such as app.js, model.js or scene.js. When working in a growing or already oversized module, extract cohesive responsibilities into clearly named, appropriately grouped feature folders and files where safe. Separate asset/catalogue data and configuration, simulation/gameplay logic, rendering/model builders, UI, and persistence as appropriate; keep entry points and shared interfaces small and easy to understand. Prefer a logical folder structure (for example assets/, simulation/, rendering/, ui/ and persistence/, with feature-specific subfolders when justified), not a flat collection of huge scripts or hundreds of tiny fragments. Reuse existing organization where it works; avoid arbitrary line-count targets, unnecessary layers, circular dependencies, and unrelated mass rewrites. Preserve script loading order, browser and offline support, cache versions, tests and save compatibility whenever files move. Update the relevant contributor documentation and file inventory so future developers and coding AIs can easily find the right module. Test the affected systems before finishing, and report structural changes, remaining oversized files or intentional exceptions, and actual verification results.

### CORE-01 — Asset & capability registry

**Implemented in v0.5.96** · `core-01`

- Extend the existing ParkModel.items catalogue into a validated asset/capability registry. Keep every current asset ID, footprint, price, category, tags, ports and behavior. Declare reusable placement, access, construction, service, maintenance and presentation capabilities instead of branching on individual asset IDs. Keep unique content values in asset definitions, not core logic.
- Migrate representative existing assets and derive build catalogue membership where practical without changing its order or appearance. Validate duplicate IDs, unknown capabilities and invalid footprints. Document how to add an asset without editing unrelated engine modules; retain compatibility adapters for later phases.

### CORE-02 — Staff roles & reusable job providers

**Implemented in v0.5.193 — reusable job providers** · `core-02`

Repair and research use the [staff job provider contract](docs/staff-jobs.md). A synthetic janitor job verifies extension without adding a live cleaning mechanic.

- Extend and verify JANITOR-01’s existing staffRoles/staffCandidates, role IDs, uniforms, recruitment, shared navigation and saves. Do not recreate these foundations. Make job-provider registration extensible beyond the existing ride repair provider; declare role eligibility, priority, target/access, safe start, duration, progress, completion and cancellation. Make repair duration policies and severity configurable, preserving existing mechanic defaults.
- Use the existing mechanic repair and janitor role as regression examples. Support future toilet work, security, research and tour jobs through the same dispatcher; do not implement new gameplay jobs in this technical pass. Preserve legacy candidate IDs, active jobs, staff needs, patrols, lounge use, roster and safe route/closure behavior. Coordinate with Major Plan 3 OPS-05.

### CORE-03 — Extensible facility & service registration

**Implemented in v0.5.97** · `core-03`

- Extend ParkFacilities’ existing common descriptors into validated provider registration with lookup, enumeration, synchronization, occupancy/reservation, admission/eligibility, routing, availability, service effects and safe cancellation/protection hooks. Reuse ride, shop, carnival and amenity implementations, not a second facility engine. Remove fixed provider-family lists where practical.
- Derive demand labels, counters and capacity aggregation from registered needs/providers rather than fixed four-need arrays. Preserve current demand statistics, guest prices, seat positions, queues and accessibility. Test an additional synthetic provider/need, close/remove behavior, no double payments or leaked reservations, and existing toilets/restaurants/benches.

### CORE-04 — Visitor activity & decision extensibility

**Implemented in v0.5.101** · `core-04`

- Build on v0.5.91’s existing ordered registerActivity provider contract and docs/visitor-activities.md. Audit remaining hardcoded stage checks, route labels, thoughts, needs activity rates, departure and cleanup hooks; delegate appropriate behavior to registered activities while leaving general park entry, walking and departure safety in the shared visitor engine.
- Preserve existing priority, cooldowns, random consumption and service/ride preferences unless a separately approved balance change is needed. Validate unique stages and provider IDs; add a synthetic activity through the public contract without modifying central decision branches. Reuse cached routes and avoid expensive per-guest scans or allocations. Test reservations, full queues, closure, departures and seeded visitor behavior.

### CORE-05 — Modular building inspectors

**Implemented in v0.5.103** · `core-05`

- Extract reusable inspector sections from the current structure UI for condition/closure, pricing, service capacity, occupancy, access, staff and ride-specific controls. Use declared capabilities or a section registry to select modules, with stable control IDs, accessible names and shared event/update hooks. Keep the current compact desktop/mobile layout and visual identity.
- Migrate existing ride, shop, carnival, toilet and staff inspectors without changing functionality. Future cleanliness, electricity or security modules should attach without adding per-building branches; do not implement those gameplay mechanics here. Test selection changes, focus, pricing, maintenance, live updates and hide/disable states; avoid rebuilding DOM each simulation tick.

### CORE-06 — Model & animation registration

**Implemented in v0.5.104** · `core-06`

- Replace the growing scene.js asset-ID rendering switch incrementally with registered model builders and optional visual/animation descriptors. Reuse existing geometry functions, material library, construction stages, seat transforms, hit testing, preview and render batching. Keep existing geometry, colors and animation behavior rather than redesigning assets.
- Migrate representative rides, shops and scenery, including legacy variants; allow an asset to register static geometry, moving parts and optional effects without modifying a central switch. Validate builder references, preserve geometry/cache keys and mobile fallback; compare draw calls, triangle counts and frame timing. Coordinate with GFX-07/08 rather than duplicating their visual upgrades.

### CORE-07 — Asset versioning & save migrations

**Implemented in v0.5.127** · `core-07`

See the [save compatibility guide](docs/save-compatibility.md) for migration rules, slot protection and rollback constraints.

- Formalize versioned asset layouts and registered migration rules around current normalization. Move existing recruitment centre, staff lounge and Ferris wheel footprint migrations into compatibility metadata while retaining their stable IDs and legacy layouts. Define explicit rules for future footprint or capability changes; never silently resize an occupied building.
- Keep save keys, map slots, visitor/staff data, tile-key mapping, routes, prices, favorites and research/upgrade records where present. Test old save fixtures, malformed/unknown versions, round-trip normalization and no destructive partial loads. Preserve the original save on failure; document migration/version conventions and rollback constraints.

### CORE-08 — Configurable maps, gates & arrival districts

**Implemented in v0.5.132** · `core-08`

See the [map configuration guide](docs/map-configuration.md) for key compatibility, entrance spans and arrival district extension points.

- Consolidate the current starter land, bounds, gate keys, frontage, parking and waterfront metadata into a validated map configuration. Derive shared geometry and navigation from the same configuration rather than repeating coordinates; preserve the current map and all legacy tile keys, ownership, road/crossing and car/coach routes.
- Define compatible extension points for map variants, multiple entrances, expanded parking and future bus/port districts. Do not add transport gameplay or alter existing land prices in this pass. Test the current map plus a small synthetic layout, connectivity, map bounds, saves and bounded route memory. Never change tile-key stride for existing maps without a tested migration.

### CORE-09 — Extensible construction & placement tools

**Implemented — registered tools use the shared placement HUD** · `core-09`

The existing building, scenery, public path, queue, custom track, relocation, land and bulldoze tools now dispatch through registered definitions. See the [placement tool contract](docs/placement-tools.md) for the extension example and gesture ownership.

- Extend the existing placement HUD and build-tool foundation into registered tool definitions with stable IDs and callbacks for preview, validation, commit, cancel/undo, rotation, input mode, status help and optional controls. Reuse the bottom-centre toolbar, existing input/gesture handling and shared build transactions rather than creating separate interfaces.
- Migrate existing single-building, scenery, two-click path/queue, custom track, relocation, land and bulldoze tools in safe increments. Preserve costs, construction, confirmation, access protection, favorites, catalogue restoration and desktop/mobile controls. Add a test-only tool to demonstrate extensibility; no new terrain/water gameplay in this pass.

### Shared ride motion

**Implemented in v0.5.200.** Ride definitions select a motion ID. Existing spinners, observation wheels, radial-wave rides, coaster cars and custom-track boats share part and seat poses with rendering and guest POV. See the [ride-motion contract](docs/ride-motion.md).

### CORE-10 — Performance, compatibility & regression verification

**Planned** · `core-10`

- Audit CORE-01 through CORE-09 for duplicated registries, remaining asset-ID branches, hot-loop allocations and accidental behavior changes. Run node core/check.cjs and focused park regressions; use seeded simulations, old/new save fixtures, placement/closure/demolition tests and fixed small/large park benchmarks. Compare frame time, draw calls, route memory and simulation costs at equivalent camera/settings.
- Smoke-test desktop/mobile, keyboard/touch controls, inspectors, offline shell, cache upgrades and live deployment when available. Document extension recipes for a building, staff role/job, facility/activity and placement tool in local contributor docs. Record measured results, remaining intentional hardcoding and unverified cases; do not mark the phase fully verified until outstanding checks are resolved.

### CORE-11 — Shared navigation & movement

**Implemented** · `core-11`

- Move the generic single-root route-map adapter out of ParkRides into the existing route-choice/navigation foundation; migrate rides, shops, carnival, amenities, staff and other actual callers while keeping compatibility exports where necessary. Preserve route topology, tie-breaking, cache lifetimes and seeded route choices.
- Consolidate duplicated local walking and tile-centre helpers into a focused shared movement module using ParkNeeds.walkingPace. Preserve each caller's epsilon, heading, animation increment, arrival snapping and staff/visitor pace semantics; keep public-path walking variation and specialist seat/track motion separate.
- Test exact route arrays and seeded movement traces, including zero-distance, arrival, staff access and cancellation; do not add per-tick allocations or route searches. Coordinate file ownership with ORG rather than repeat relocation.

### CORE-12 — Shared facility access profiles

**Planned** · `core-12`

- Extend existing ParkModel frontage/access capabilities and ParkFacilityRegistry providers with reusable connectivity and access-point resolution helpers. Migrate shop counters/indoor entries, plaza-only carnival frontage and amenity access; reuse CORE-11 navigation. Retain ride queue/exit and custom-track rules as specialized consumers.
- Keep preferred port order, centre-access behavior, occupied outlet retention, paving requirements, scenery rotation, alternate-network protection and cache invalidation identical. No pathfinding redesign or new access requirements.
- Use focused access fixtures and a synthetic facility profile to demonstrate reuse without adding asset-ID branches; verify placement, occupied facility removal and route parity.

### CORE-13 — Shared operational state

**Implemented foundation — A/B only; C/D planned** · `core-13`

CORE-13A/B — implemented foundation: `simulation/facilities/operational-state.js` owns shared shutdown flags and status precedence. `ParkModel.operationalState(build, inputs)` resolves construction, down reasons, cached connectivity, readiness, closing, boolean specialist checks and admission blockers. Unknown connectivity, ongoing work and exit permissions remain null; closure never implies unsafe exit. Facility providers may opt into `operational(record, descriptor)`; the registry adds a fresh `operational` observation for the four existing provider families without changing legacy `available`, busy, eligible, state, admit, cancel or protection behavior. CORE-12 is not yet delivered at this baseline: consume its cached access facts later, never add another path search. CORE-13C remains migration of live consumers and specialist admission/evacuation checks, including staff welfare/research/repair/retrofit; CORE-13D remains inspector consolidation and full decision/closure/refund/device parity. Do not replace provider-owned admissions or exits with one boolean, change saved fields, or mark CORE-13 complete on A/B alone.

- Extend ParkModel buildingState, isDown/downReasons and the existing facility provider contract with shared readiness/availability resolution for construction, manual closure, breakdown, hazard, retrofit and connectivity. Reuse CORE-12 access results; let providers declare specialist checks such as staffing, queue setup and evacuation.
- Consolidate duplicate availability checks and descriptor logic without flattening distinct admission, closing, occupied-exit or construction semantics. Preserve all existing status labels, safe closure order, reservation cancellation, inspector behavior and rendering hoarding.
- Test a matrix of operational states for every current provider and a synthetic facility; preserve exact guest decisions, safe evacuation, refunds and save data. Do not implement electricity, water, cleanliness or security gameplay in this phase.

### CORE-14 — Data-driven maintenance profiles

**Implemented** · `core-14`

- Extend the existing maintenance capability with validated profiles in asset definitions/registry and a shared maintenance module or the ORG-03 owner. Move current ride, carnival and ordinary maintainable wear rules, breakdown thresholds, cost policies and repair eligibility out of hardcoded family checks where safe.
- Preserve original wear coefficients, random-call order, condition thresholds, idle/occupied ride rates, durability/resistance and upgrade multipliers, carnival cost and closure behavior, repair accounting and staff repair/retrofit job contracts. Use existing maintenance and job systems, not a second lifecycle.
- Test seeded wear and repair traces, all current asset families, legacy saves and a synthetic mechanical facility profile. No rebalance, new repair jobs or live utility mechanics.

### CORE-15 — Extensible recreation decisions

**A/B foundation implemented in v0.5.262; C/D planned** · `core-15`

- A — immutable setup-time channel definitions, preserved weight formulas/order and isolated policy factory.
- B — dynamic urgency probabilities and shared Lab/population labels, existing tuning unchanged.
- C — wire per-simulation policy into offer generation, eligibility, selection, admission and destination previews. Preserve existing providers and all decision side effects.
- D — complete seeded live parity, full/closed facility, browse claim, synthetic provider integration and comparable FOUND-04D.1B performance verification. Do not mark CORE-15 complete on A/B alone.

- Extend the existing visitor activity provider and recreation-policy contracts with registered recreation channels for offer generation, eligibility, appeal/weight, selection and admission. Migrate current ride, shopping, carnival and explore outcomes, reusing shared facility providers and existing visit logic.
- Keep service/rest priority, cooldowns, existing channel IDs/order, exact probability formulas, RNG consumption, failure behavior and Visitor Lab preview parity. Derive preview labels/probabilities from the same policy; no separate debug decision engine, no per-guest registry rebuilds.
- Test seeded decisions and distributions, empty/full/closed facilities, browse claims and a synthetic recreation provider with no central channel-specific edits. Do not add actual shows, sports or exhibitions.

### CORE-16 — Extensible inspector data providers

**Planned** · `core-16`

- Extend the existing structure inspector section registration contract with focused runtime context contributions or lazy selectors. Replace the central hardcoded ride, carnival, shop, research and lounge lookups where practical using existing facility, staff and research interfaces.
- Preserve current DOM IDs, sections, summary priority, focus, controls, live metrics, thumbnail and refresh cadence, hidden discovery metadata and desktop/mobile appearance. Do not introduce duplicate inspector layouts or per-frame DOM reconstruction.
- Test selection changes, availability, pricing, staffing, upgrades and a synthetic capability section that does not require editing the central context builder; maintain compatible context adapters for existing sections as needed.
- Extend this existing inspector foundation through CORE-16A–C: one shared per-building configuration contract for opt-in settings, generated controls, validated edits and persistence. Reuse existing price, service, age, operational and upgrade APIs; coordinate CORE-07, CORE-13 and FLEET-04 rather than create parallel settings or UI systems.

#### CORE-16A — Shared asset configuration registry

**Implemented foundation** · `core-16a`

- Implemented in v0.5.355. Registered descriptors cover physical limits and settings policies. Ride age, indoor visit settings and maintenance policy use the existing model and persistence fields.
- Complete or preserve the parent CORE-16 lazy context/provider work. Define reusable setting descriptors with stable IDs, labels, units, control type, default, finite min/max/step or enum choices, applicable capabilities, effective limit and change policy. Validate definitions in the existing asset registry; asset definitions opt into registered settings, never branch on building ID. Keep immutable definitions separate from per-instance overrides and derived effective values.
- Wrap or migrate existing ride age and indoor visit capacity/duration controls as parity examples; reuse their existing authoritative model setters and save fields through adapters instead of storing duplicate values. Keep guest pricing, installed upgrades, staffing and progression effects owned by their current systems. Provide a shared resolved-settings API with bounded values, dynamic limits and explainable rejection; physical geometry, accessibility, capacity and operational safety always override requested settings. Do not activate new ride behavior yet.

#### CORE-16B — Data-driven inspector controls

**Implemented foundation** · `core-16b`

- Implemented in v0.5.355. The existing inspector generates the Splash settings and displays requested and effective counts, reset, pending cancellation and validation feedback.
- Add a compact Operating configuration section through the existing registered inspector sections and CORE-16 context contributions. Generate labelled native controls (stepper, slider, select or toggle) only for supported settings, with defaults, limits, units, tooltips, effective values, disabled/pending reasons and reset. Preserve existing inspector section layout, discovery secrecy, keyboard focus and portrait mobile ergonomics; do not add a separate inspector or duplicate controls.
- Build controls only when selected asset/settings schema changes; update values and availability at the existing UI cadence without replacing focused inputs or reconstructing the DOM per frame. Use explicit Apply for changes requiring safe shutdown and confirmation; live-safe changes use the authoritative setter. Verify switching between different assets, multiple instances, invalid values and synthetic new setting registration without editing the central inspector.

#### CORE-16C — Safe application, persistence & compatibility

**Implemented foundation** · `core-16c`

- Implemented in v0.5.355. Settings use one close-drain-apply transaction with scoped refresh, saved overrides and pending edits, existing fare refunds, and legacy defaults.
- Use one model-level validated setting transaction with explicit live-safe, empty/idle-only and close-drain-apply policies. Coordinate CORE-13 operational state: stop new admissions, let dispatched riders finish, refund undeparted riders when applicable, preserve unrelated manual/breakdown/hazard/retrofit closure reasons, and reopen only when safe and consistent with previous operating intent. Reject invalid edits without mutation or payment; avoid ejecting passengers or changing physical seats mid-cycle.
- Persist compact validated per-instance overrides through existing save, migration and relocation contracts; missing settings use legacy defaults, unknown or malformed values normalize safely, and derived caches are not saved. Define deterministic cancellation/resume for pending edits and preserve any paid work. Invalidate only affected ride/settings caches on committed change; no global navigation or mesh rebuild for ordinary settings edits. Cover old saves, round trips, moves, reset, independent buildings, closure and no-op settings; document the configuration and inspector extension standards. FLEET-04 is the first new ride configuration consumer.

### CORE-17 — Registry validation & legacy asset metadata

**Implemented foundation** · `core-17`

- Replace the fixed five-model alias whitelist in assets/registry.js with structural validation plus authoritative cross-reference validation by the existing visual registry when its builders are available. Preserve script initialization order and fail on unknown/missing builders; do not create a parallel model registry.
- Replace the four explicit legacy relocation ID conversions in model.js with validated replacement metadata in the existing asset layout/migration foundation. Preserve all original IDs, footprints, relocation targets, prices, upgrade compatibility and saved records; never resize on load or silently discard paid work.
- Test known/unknown and duplicate model registrations, legacy recruitment/lounge/Ferris/Kraken relocation, failed moves and saved-layout round trips; demonstrate a synthetic alias/replacement without adding new central branches.

**CORE-17A — Model alias validation:** Implemented foundation.

**CORE-17B — Legacy replacement metadata:** Implemented foundation.

**CORE-17C — Save and relocation regression verification:** Regression coverage implemented; full-model CI and browser verification outstanding.

CORE-17A/B — v0.5.286: `assets/registry.js` checks model key syntax; `assets/models/registry.js` resolves actual registered builders and rejects missing or duplicate models when the families are available. `assets/layouts.js` remains the single source of historical layout ownership; `persistence/migrations.js` validates and compiles the reverse relocation map once (including ambiguity, invalid versions and chained targets). `model.js` delegates explicit moves to `relocationId`; existing footprint, progression, pricing, configuration and paid-upgrade safeguards are unchanged. No new scripts, runtime tick work, save schema or asset changes. Focused isolated registry and migration checks; CORE-17C full integration regression and browser/device verification remain outstanding.

CORE-17C — v0.5.288: Added `tests/test-gpt-theme-park-legacy-relocation.cjs` with the real ParkModel transaction across the four historical assets and all four rotations. It checks nonmutating previews, blocked footprint/access/outside moves, free relocation, legacy/current save round trips, preserved prices/condition/closure flags, attached queue removal, attendant assignment remapping and compatible/paid/incompatible upgrade handling. CORE-17A/B registry, original save-migration and upgrade-state regressions passed in the previous CI run. New full-model fixture is added; its CI result and browser/device verification remain outstanding. Existing unrelated CI failures remain separate. No production engine or layout data change.

### CORE-18 — Foundation regression & extensibility verification

**Planned** · `core-18`

- Audit CORE-11–17 alongside CORE-10 and ORG-05; reuse their fixtures and avoid duplicate implementation. Check for remaining duplicated helpers, asset-ID branches, circular dependencies, hidden registry coupling and unnecessary hot-loop allocations; document deliberate specialist exceptions rather than abstracting every constant.
- Verify seeded before/after movement, access, closure, maintenance, visitor decisions, inspectors and legacy moves; demonstrate synthetic assets, recreation providers and inspector sections through existing extension contracts. Preserve saves, exact behavior and visuals; measure equivalent route memory, simulation and rendering costs.
- Run node core/check.cjs and relevant focused regressions, browser/mobile/offline checks and profiler comparisons where available. Update AGENTS.md/extension contracts and README with authoritative owners and extension examples; report actual checks, CI and outstanding validation. Do not mark unverified work complete.

Building tag guide (v0.5.99): public classification follows catalogue category/group, with shared definitions and current examples in the Guide. Retain internal gameplay categories and legacy IDs.

### Visual model refactor — VIS-01–04 (implemented v0.5.102)

VIS-01 shared geometry/material palette; VIS-02 tree/flower/shrub families; VIS-03 furniture and decor; VIS-04 shops and facilities including legacy models. Preserve mesh parity, construction stages, thumbnail and world dispatch, caching and saved assets. CORE-06 delivered the VIS-05 ride geometry extraction and placeable registration. VIS-06 terrain/transport and the remaining VIS-05 custom-track geometry are implemented in v0.5.106. VIS-07 visitor/staff models are implemented in v0.5.109; VIS-08A camera extraction is implemented in v0.5.111; VIS-08B shader/lighting/shadows implemented in v0.5.113; VIS-08C1 GPU buffer lifecycle implemented in v0.5.122; VIS-08C2–F are integrated. GFX-07/08 own geometry and visual polish.

Ride tag simplification (v0.5.105): omit the Flat ride label from the shared public tag registry and Guide; preserve existing ride types, appeal and catalogue groups.

Former Major Plan 8 — Final Renderer Modularisation — retired from active Ideas. All seven VIS-08 passes are implemented: VIS-08A camera/projection (v0.5.111), VIS-08B shaders/lighting/shadows (v0.5.113), VIS-08C1 GPU buffer lifecycle (v0.5.122), VIS-08C2 vertex packing (v0.5.136), VIS-08D crowd rendering (v0.5.137), VIS-08E construction/overlays/previews (v0.5.138), and VIS-08F integration (v0.5.139). VIS-01–07 remain completed foundations. Do not repeat extraction. Preserve model registries, rendering module ownership, the ParkScene facade, resource lifecycles, existing saves and focused regression tests. Live desktop/mobile, GPU/fallback and offline rendering verification remains outstanding; retain these checks in normal graphics/performance validation, not a duplicate implementation plan. GFX and PERF remain active.

### Scenery catalogue organization (v0.5.107)

Ten groups: Trees, Flowers, Shrubs, Furniture, Lighting, Water, Fences & Walls, Structures, Decor and Theming. Existing assets retain their stable IDs, geometry, costs, footprints and functionality. New content is represented by generic disabled catalogue placeholders, not registered buildings. This is catalogue organization only; functional lighting, fences, water and themed asset expansion remain separate future passes.

Continuous queue placement (v0.5.108): retain the committed queue tail as the next segment's start, anchor blue access shortcuts immediately, preserve straight-line validation, cost and busy-ride safeguards, and continue until Done or stationary RMB. Public path rectangles and camera gestures are unchanged.

Queue/access shortcut polish (v0.5.381): double-click an existing queue's public tail to resume the same chain and anchor plaza paving immediately on a ride's exit tile or warning. Preserve shared placement validation, queue occupancy checks, pricing, ownership and length limits.

Desktop placement controls (v0.5.110): wheel always zooms, middle-button horizontal drag rotates the preview in 90° steps using the existing orientation capability, and MMB does not pan during placement. Left-drag pan, right-drag orbit, existing selection gestures and mobile controls remain intact.

<a id="major-plan-9--foundational-performance--engine-simplification"></a>

## Major Plan 9 — ASTRA Performance & Scalability

**ASTRA-PERF-01 — completed read-only audit, 15 December 2026.** [Full independent audit: benchmarks, source locations, risks, validation protocol and original Codex prompts](docs/ASTRA-PERF-01.md). Replaces FOUND as the active plan; earlier implementation history remains below. No gameplay or FPS claim from this planning change.

**Current measured baseline (16 December 2026):** [ASTRA-BL-20261216: three device profiler captures](docs/ASTRA-PERF-01.md#device-baseline--2026-12-16-visitor-brain-abc). Astra OFF / Original, ON / Original, ON / Optimized (5 Hz), about 2,100 guests and 1,972 buildings. Optimized needs calls fell 82.7% (81.8% per visitor update), but visitor + activity CPU was unchanged (~4.80 ms/frame) and FPS did not improve. Critical/closing forced updates, movement and remaining per-step overhead are the next visitor priorities; repeat matched warmed captures before claiming gains. Read the baseline before further visitor optimization.

Astra’s independent audit supersedes FOUND as the active performance plan. Preserve Original movement and existing simulation/visual quality; eliminate redundant work and measure each independently reversible phase.

Build upon the existing game rather than recreating it. Read latest main, root/local AGENTS.md, lessons learned.md, relevant runtime/delivery standards, and games/gpt-theme-park/docs/ASTRA-PERF-01.md. Keep Original movement, current 2D thresholds, optional needs modes, spatial indexes, GPU crowd system, saves, provider ownership, deterministic RNG, mobile fallback and simulation semantics. Implement only the selected phase. Use matched warmed A/B tests; distinguish CPU callback, GPU execution and presented FPS. No new persisted state, release dependency or permanent per-frame diagnostics. Reject gameplay divergence or regressions; report actual checks and limitations.

### Shared validation and ordering

**Master A/B contract:** all ASTRA-PERF runtime optimizations must use the single existing `astraOptimization` profiler flag (default on); off restores their prior behavior. Keep 02A capture/diagnostic machinery independent so both modes are measurable. Use existing flag state and shared simulation/render plumbing, not per-phase controls or persistent save state.

- Begin 02A, 02B, 02C. For crowded parks prioritize 03A/04B according to traces; for edit stalls move 04A immediately after 02A. Otherwise follow Astra's order. Each phase independently testable and reversible.
- Follow section 5 of the audit: immutable small/large mixed saves, 1,000/2,000/5,000 guests plus disposable 10,000/20,000 harness runs; matched cameras at 25%, 5.6%, 4.4% and both directions at 5%; Original movement, fixed needs mode, active/paused, churn, path edits, zoom, CCTV and POV. Warm 60 seconds; at least five paired AB/BA trials for important comparisons; separate detailed capture and browser trace. Actual desktop/phone where available; no headless-to-device FPS claim.
- Record CPU/frame and per-step, P50/P95/P99/max intervals, missed refreshes, GPU validity, population/stage counts, uploads, memory, allocations and parity. Preserve queue order, needs, decisions, RNG, routes, economy, incidents, saves and presentation. Include outstanding PERF/FOUND and LITTER-06 validation as relevant; no parallel engine/profiler.

**Focused visitor/crowd diagnostics (v0.5.627):** Debug → Profiler → Recording scope offers Full (default), Visitor logic, Crowd rendering and combined. Focused captures pass only the selected sinks, skip unrelated timing calls, automatically enable rotating 1-in-32 visitor detail and exact decision counters when selected, retain exact forced needs counts and sampled routine integration by cause; externally triggered flushes are counted but not individually timed. Crowd breakdown adds reconciliation, CPU mesh submission and GPU instance packing; breakdown rows may nest and must not be summed. GPU queries are omitted in visitor-only capture and whole-scene in crowd/full. Unmeasured categories are omitted (UI dash); other includes unmeasured callback work. Full mode remains comparable at the top-level. No gameplay or save changes. Focused synthetic checks; browser and overhead validation pending. Read ASTRA-BL-20261216 before testing; prioritize visitor logic and crowd rendering. Capture matching Full and focused runs separately to measure instrumentation overhead.

**Focused diagnostics review (v0.5.629):** CPU crowd mesh submission and GPU-failure recovery are explicitly attributed in focused captures. Live updates avoid repeated mechanics aggregation; final reports retain detail. Full mode preserves historical top-level categories. v0.5.627 targeted CI checks passed; broad regression count stayed at 85. Device validation pending.

### ASTRA-PERF-02A — Capture attribution & profiler accuracy (Codex)

**Implemented — Codex commit `c63eb83` (15 Dec 2026); focused CI passed, full CI and device validation outstanding.** · `astra-perf-02a`

Implementation review: reportVersion 3 / frameAttribution version 2 adds nearest-rank `p99FrameMs` over unique drawn callback timestamps, five slowest CPU callbacks and five longest drawn intervals with preceding callback counters, optional exact mechanics diagnostics and separate post-boundary work. Basic capture adds simulation slices, admitted/departed and added/removed counts, crowd reconciliation, atlas pruning/upload, CPU fallback, HUD refresh and rebuild counters. The existing default-off Detailed simulation mechanics capture adds node/activity decisions, provider/recreation/ride/shop/carnival candidates, unchanged queue-distance samples, population changes and cache reconciliation. No new population sweep, per-visitor clock or movement-frequency change; lightweight optional instrumentation call sites remain in normal play. Queue geometry is still sampled, by design; 02B owns optimization.

Verification: [Codex commit](https://github.com/ben0kay/Nexus/commit/c63eb833a8d13a973e79015f781d4b0442f42b2c) and [CI run 1044](https://github.com/ben0kay/Nexus/actions/runs/49704486135). Focused performance and SIM-PROF-01/02 tests pass, including P99, duplicate/paused callbacks, missing counters, unsupported GPU and identical seeded visitor state/RNG across all nine off/basic/detailed × absent/no-op/normal thought-listener combinations. Compared the Theme Park regression log with parent run 1043: the same 113 test files failed, no newly failing files identified by that comparison; full CI remains red. The optional `node tests/test-gpt-theme-park-sim-prof02.cjs --bench` fixture measures three paired headless trials at 600 initial guests; numerical results were not present in the inspected CI log and browser/phone capture overhead is unverified. Candidate counters are scoped to their documented call sites (shop candidates after preliminary filtering, not all eligibility work). Missing basic counters are null, not evidence of zero; rendered intervals are callback gaps, not GPU or presentation latency or proof of cause. Final callback post-boundary work is excluded from the already-built report. No FPS gain claimed. Next: ASTRA-PERF-02B.

- Prerequisites: Existing SIM-PROF; ASTRA-PERF-01. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A11, A01).
- Extend debug/performance.js with nearest-rank P99 drawn intervals and existing per-callback visitor steps, population changes, atlas prune/upload, fallback, HUD and rebuild data on slow rows. Preserve exclusive nesting, sample labels, postFrame boundaries and unsupported GPU behavior.
- No new population scans, always-on timers or gameplay changes. Optional capture-only counters for node decisions, provider candidates and unchanged queue samples at existing call sites. Compare off/basic/detailed and Chrome traces with identical seeds; isolate thought subscription using matched controls. Do not scale raw sampled timings into exclusive costs.
- Test duplicate timestamps, paused callbacks, missing counters, profiling off, RNG parity and paired overhead; no extra work outside capture beyond existing guards.

### ASTRA-PERF-02B — Stationary queue pose optimization (ChatGPT)

**Implemented — master switch and shared stationary queue pose reuse; focused regression added, CI/device validation pending.** · `astra-perf-02b`

Debug → Profiler → Diagnostic switches → **Astra Optimization** (default on) selects all implemented ASTRA-PERF runtime optimizations together, independent of recording/live profiling. Off uses original lane sampling; toggles safely discard/recreate the transient weak cache at the next visitor tick. No per-phase switches. The existing debug reset restores on; no save fields or persistent state. Existing non-Astra optimizations, movement frequency and 02A diagnostics are independent. Future ASTRA-PERF changes must respect this same flag; no new global or per-phase settings. Capture start/end diagnostics and slow rows include the master state. Counts `visitor.stationary-queue-samples` (actual stationary samples) and `visitor.stationary-queue-skipped` (avoided); sum is total stationary opportunities. Cache keyed by occupant, validated against lane identity, distance and exact authoritative x/z/heading; reentry, boarding, abandonment and closure invalidate it, lane replacement or external pose changes force resampling. Patience, feedback, movement, admission, boarding and evacuation remain on their existing path. No FPS claim.

- Prerequisites: 02A; existing ride queue ownership. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A03).
- Extend simulation/rides/rides.js advanceQueue. Skip geometry sampling only for unchanged queue distance with a known valid pose on the same lane. Invalidate on entry, lane replacement, redirect or external pose reassignment. Consider segment cursor only if moving lanes still dominate.
- Preserve patience rolls, feedback, order, admission, spacing, boarding, evacuation, accessibility and Original movement.
- Compare seeded straight and winding full queues step by step: position, heading, wait, RNG, accessible seats, forced exits, abandonment and dispatch. Report eliminated samples and callback tails.

### ASTRA-PERF-02C — Ordered building animation candidates (ChatGPT)

**Implemented — ordered animation dispatch candidates via master Astra switch; focused regression added, CI/device validation pending.** · `astra-perf-02c`

A scene-local candidate index (rendering/static-chunks.js, separate from static mesh ownership) refreshes during scene synchronization on build array identity/length, scene revision or layout revision; no additional full-building scan on stable draws. It conservatively retains every constructing record and every record with a registered motion provider, in original order. Current construction state, operational eligibility, activity, highlights, POV outlines, diagnostic ride toggle and cosmetic visibility remain evaluated by the unchanged draw body. The same master flag reaches the main scene and CCTV capture even with the profiler closed or desktop diagnostics unavailable; off uses the original full list and clears the transient index. Menu/context loss clears it. Selection, water, static meshes, upgrades, growth, shadow and barrier passes retain their existing paths. Construction starts are published through scene rebuilds; completed candidates are harmless until refresh. Capture-only totals and slow rows expose animationDispatchChecks, animationDispatchSkipped and animationCandidateSyncChecks (including the one-time synchronization work); no separate toggle or new clocks. Focused 325/2,000/5,000-record ordered-dispatch regression, invalidation and source wiring checks added. Full WebGL output, separate pass timings and paired browser/device CPU measurements remain outstanding; no FPS claim.

- Prerequisites: 02A; existing scene synchronization. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A08).
- In rendering/scene.js and static-chunks.js, build an ordered list of construction and motion candidates during existing synchronization. Read current activity, highlights and eligibility at draw time. Avoid per-draw passive scenery and paving checks.
- Profile selection, path effects, carnival animation and shadows separately. Consider conservative whole-object bounds only if chunk submission matters; preserve cached geometry, water and sun shadows.
- Compare 325/2,000/5,000 records with matched motion counts; verify completion without placement, upgrades, CCTV, previews, linked selection, water, shadows and day/night; fewer checks at 2,000 builds and identical output.

### ASTRA-PERF-03A — Visitor bookkeeping & allocations (Codex)

**Implemented — movement record reuse (Original needs only); broader hypotheses deferred, focused CI passed. Device performance validation pending.** · `astra-perf-03a`

Commit `47cbb26` (16 Dec 2026): reuse the synchronous outside destination point when no movement session exists, and reuse each guest's weak waypoint cache record across arrivals without retaining the old graph/point. Do not mutate point objects held by movement cadence. This optimization is deliberately gated by `astraOptimization && !requestedHz` (Original needs frequency); 5/10 Hz and other batched needs modes retain the previous path even with Astra on. OFF restores original allocation behavior. Thought accessors, departure allocation changes, timer writes and cleanliness/dryness snapshot changes were not landed; retain as deferred hypotheses, not implemented savings. CI test `test-gpt-theme-park-astra-visitors.cjs` passed 900-step paired runs for each of Original and 10 Hz needs, including live switching, 15 Hz movement interval, saved guest restoration, direct thought writes, notifications, weather/litter, departure, save and RNG parity. Commit and parent both had 101 failing Theme Park tests, with no new failing files identified. No numerical allocation, CPU or mixed-park tail results in inspected CI logs; verify with matched captures before claiming speedup.

- Prerequisites: 02A; existing visitor factory and walking-frequency harness. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A01).
- Compare identical seeded visitors with no subscriber, no-op onThoughtChange and normal change listener. Profile allocations around checkDeparture and move with instrumentation off; verify attribution before changing code.
- Only if confirmed, test shared accessor pair or prototype preserving direct provider writes, own-field enumeration, backing value, change ordering, save compatibility and removal. Independently test skipping redundant clean/dry snapshots and inactive timer writes only with proven invariants. Keep tile-entry exposure, critical timing, Original movement, time and needs semantics; no broad state skip.
- Report matched allocations and CPU, failed hypotheses, seeded state and notifications. Accept only better mixed-park P95 without shifting cost.

### ASTRA-PERF-03B — Destination selection & candidate lists (Codex)

**Implemented — ordered service candidates and fused ride filtering; focused CI passed. Broader decision optimizations and device validation pending.** · `astra-perf-03b`

Commit `5269546` (16 Dec 2026): shop sync builds an ordered all-service list and per-need lists of structural candidates; master switch changes rebuild or discard the index. Live eligibility, price, carrying, reachability, capacity, family override, weighting and ties remain evaluated at decision time. Default-predicate single-need searches fuse filter/nearest; custom predicates retain the two-stage path. Destination selection reuses computed squared entrance distances (single family override preserved). Ride selection fuses suitability/reachability filters without changing order or weighted selection. OFF uses original selection. Visitor Lab uses same provider logic. No seat-result reuse or further amenity/urgency refactoring landed. CI `test-gpt-theme-park-astra-destinations.cjs` passed ordered choices, Lab preview, live visitor state, demand, events and RNG at 1/16/64/128 shops with price/closure, disconnected path, reorder/removal and live toggle. Earlier 02B/02C/03A checks also passed. Parent and commit each had 97 failing Theme Park tests; asset-height-audit newly appeared in parsed failing file set, cause not established. Latest reviewed main run 49807717242 had 81 failures and both new Astra tests passed. Optional `--bench` measures paired headless shop-choice CPU/P95/P99; numeric results not present in CI logs. Real mixed-park allocation and desktop timing validation outstanding.

- Prerequisites: 02A; 03A baseline; existing provider registry. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A04).
- Maintain ordered service candidate lists during existing sync, indexed by static effects where useful. In built-in-activities.js, shops.js, amenities.js, rides.js and urgency.js, fuse equivalent filters and reuse a no-seat result within the same decision only if eligibility and retry semantics match.
- Keep live price, inventory, capacity, reservations, weather, family overrides, nearest ties, weighted rides, demand accounting, RNG and channel order. No globally cached final eligibility or nearest-only shortcuts. Measure calls and candidate counts before adding an index.
- Compare Visitor Lab and live seeded plans, RNG, demand misses and destinations with 1/16/64/128 providers and blocked paths.

### ASTRA-PERF-04A — Pathfinding rebuild spikes (Codex)

**Planned** · `astra-perf-04a`

- Prerequisites: 02A; may move immediately after 02A for edit stalls. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A02).
- Reuse visitors.js graph and route-choice.js. Cache ordered adjacency once per graph identity after auditing consumers for mutation. Initially retain traversal per distinct root and measure duplicate roots separately. Do not persist caches or retain obsolete graphs.
- Keep canonical next hops, sparse equal choices, previous-map reuse, precise waypoints, gate order, providers and synchronous safety. No cross-park cache or publishing invalid routes.
- Compare complete distance, next, reachability and equal choices for 1/16/64/128 destinations on fresh and retained graphs, append, split, disconnect, reopen, demolish and load. Report cold sync P95 and retained bytes.

### ASTRA-PERF-04B — Population changes & cache reconciliation (Codex)

**Planned** · `astra-perf-04b`

- Prerequisites: 02A; existing visitor/staff lifecycle. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A05).
- Start with app.js worldPeople. Eliminate repeated concatenation on unchanged staffed draws without new membership sweeps. Preserve visitor-first order, same-ID replacement, hidden people, picking, CCTV, save reload and removal. Keep renderer fallback reconciliation.
- Independently audit every writer of gone before conditional cleanup; retain final sweep if coverage is incomplete. Later feed exact add/remove changes into existing caches with fallback on reset/ownership change. Measure before changing atlas pruning.
- Test no-staff, hire/fire, expulsion, medical removal, families, simultaneous replacement, CCTV and load. Report churn P99, allocations, prune passes, bytes and retaining paths; no stale identities.

**Visitor Brain Simulation (v0.5.618):** The optimized visitor loop handles ordered terminal cleanup when signaled. The staffed draw and renderer cache work above remains planned. Routine needs run at staggered 5 Hz with event-boundary flushes and timestamp-based clocks. Batched mood can differ slightly at thresholds, so some seeded decisions can diverge. Initial device captures are recorded in [ASTRA-BL-20261216: three device profiler captures](docs/ASTRA-PERF-01.md#device-baseline--2026-12-16-visitor-brain-abc); overall net CPU improvement remains unproven.

### ASTRA-PERF-04C — Crowd rendering & camera transition spikes (Codex)

**Planned** · `astra-perf-04c`

- Prerequisites: 02A; 04B baseline where applicable. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A07).
- Instrument rendering/crowd.js, characters/templates.js and gpu-crowd.js for template misses, new appearances, partial/singleton pages, eviction, compaction, group churn, upload and CPU fallback. Correlate slow callbacks.
- Run warm hold, dense pan into unseen arrivals, overview return and park swaps. Reuse candidate arrays by group only if allocation evidence justifies it. Prefer lifecycle retirement over atlas flushing at every zoom; verify retained CPU references separately from texture bytes; no assumed leak.
- Lower zoom P99 without missing bodies, selection changes or fallback regression; report matched CPU/GPU, upload and retention metrics.

**ASTRA-PERF-04C.1 — Retained GPU batch membership (v0.5.631):** ASTRA-04C.1 retains ordered visible GPU batch/page/slot membership when the same people, templates and pose eligibility are submitted. Replaces grouping and assignment on stable frames with a single comparison; changed frames rebuild using the original path (not yet per-character event-driven membership). Population/appearance retirement, atlas settings, renderer clear, capture views, unsupported poses and bounded compaction preserve their existing invalidation or fallback. Failed allocations retry. Master Astra OFF restores the original path. Character templates, simulation, draw frequency, GPU instance packing, visibility and LOD unchanged. Focused reports include gpuBatchReuseFrames, gpuBatchRebuildFrames and gpuBatchReusedInstances. Actual device savings pending. Compare crowd-only captures with Astra on/off from the same camera and warmed save. Prior focused capture (16 Dec, 579 frames, 2,097 visible, 41 batches) measured GPU grouping 0.58 ms and assignment 0.30 ms/frame; packing 1.26 ms remains out of scope. Do not claim the entire 0.88 ms as savings. Incremental per-character membership and template/instance caching remain separate follow-ups if reuse is low or CPU costs remain high.

**Targeted crowd preparation follow-up (planned):** 04C.2–04C.4 separate stable visual state, visibility/LOD and dynamic GPU instance updates. Execute 04C.2 first; stop or defer later work if paired measurements do not justify it. Preserve 04C.1 implementation history, existing appearances and all other phase IDs. No gameplay or version changes from this plan.

#### ASTRA-PERF-04C.2 — Persistent character template references (ChatGPT)

**Planned** · `astra-perf-04c-2`

- Build upon the existing game rather than recreating it. Read root/local AGENTS.md, relevant lessons and ASTRA-PERF-01 finding A07; inspect assets/models/characters/templates.js, body.js, rendering/crowd.js and gpu-crowd.js. Implement only this phase; use the existing Astra master A/B switch, no new toggle, save fields or renderer.
- Baseline: December 16 paired 10-second captures with Astra ON and Original movement showed 1.29 ms/frame template + LOD preparation with Original brain and 1.74 ms with Simplified brain; the latter ended with 1,880 visible people, 49 GPU batches, 145 population reconciliations and 6.14 ms combined crowd CPU. Populations/churn differ, so this is a target, not proof of a template-generation bottleneck or projected savings.
- First distinguish actual mesh generation, cached lookup, LOD selection, dynamic pose/attachment resolution and retirement with capture-only counters at existing owner boundaries. Do not confuse all crowdTemplates time with cache misses. Use the existing ordinary-visitor shortcut in guestTemplate as the starting point, not a parallel cache.
- Retain the resolved mesh reference for each ordinary person's current visual state and LOD within existing template/renderer ownership. Stable walking, position, heading and walk animation must reuse it without resolving full appearance or constructing cache keys. If safe event/version coverage is incomplete, use a small explicit eligibility guard and original resolver fallback; do not replace work with per-frame deep comparison, signatures, strings, object allocations or a second population scan.
- Audit all actual visual writers before choosing invalidation: spawn and same-ID replacement, appearance/scale/mobility, uniform, garment and carried merchandise, weather equipment and color, seated/standing/lying or medical pose, ride/accessibility/indoor transitions, sickness, staff mop/gesture animation, selected high detail and LOD changes. Keep dynamic/special poses on the existing resolver until verified. Do not reduce appearances, quantize colors or merge distinct character models.
- Keep the CPU template owner authoritative and GPU retirement coherent: obsolete references must not survive pruning, merchandise retirement, renderer clear, park reload or context reset. Preserve main-view LOD history across CCTV, POV and fallback passes; no retained obsolete guest identities or unbounded variants. Reuse existing GPU batch-membership logic (04C.1); do not change batching, visibility or instance layout in this phase.
- Acceptance: stable ordinary walkers with unchanged detail resolve at most once per valid template state, even across many frames; no new template creation, retirement or full resolution on a stable cached path. On every supported visual change output must match the reference path; verify staff/ride/medical/merchandise, selected detail, overview return, camera zoom, same-ID replacement, despawn, live Astra switching, CPU/GPU fallback and CCTV. Add a focused regression with resolver/build/hit/miss/retirement counters and bounded-resource assertions.
- Measure warmed crowd-focused and Full captures separately, fixed camera/settings/population, Original movement and same brain mode; Astra OFF/ON and repeated paired trials at 1,000/2,000/5,000 guests. Report template-resolution calls, real mesh builds, crowdTemplates ms, total exclusive crowd CPU, GPU validity, P95/P99, resource monitor and regressions. Accept only measurable net benefit with visual parity; revert/defer if savings are negligible. Do not claim the full 1.74 ms as removable.

#### ASTRA-PERF-04C.3 — Retained visibility and LOD decisions (ChatGPT)

**Planned** · `astra-perf-04c-3`

- Prerequisite: 04C.2 measured; inspect rendering/crowd.js, rendering/camera.js, rendering/scene.js, existing LOD epoch/hysteresis and active membership handling. Keep the existing render pipeline, Astra master switch and CPU fallback. Start with current visibility and LOD scopes; do not change template ownership or GPU buffer format.
- Separate stable orthographic camera/scale/selection LOD inputs from actual movement and render eligibility. Reuse existing camera-level LOD epoch and history, avoiding repeated projected-size and selection decisions for unchanged inputs; retain 100 ms zoom sampling, transition budget, hysteresis and protected selected detail. Perspective/POV/CCTV retain conservative reference behavior unless equivalence is proven.
- Keep hide/show and frustum correctness authoritative: building entry/exit, unloading, screen edges, camera pan/rotate/zoom/resize, moving guests, accessibility and carried items. Retain ordered eligible references only when lifecycle invalidation is reliable, with a conservative fallback for unknown changes. For visibility, trial cheap conservative interior/edge handling or bounded reuse only if profiler confirms a benefit; no global stale visible list, no per-frame spatial index rebuild, no simulation changes and no missing visible people.
- Acceptance: unchanged camera and stable visible states perform measurably less preparation; moving characters appear/disappear correctly immediately at service transitions and camera bounds. Preserve stable draw order, identity replacement, selected overrides, all LODs including forced 2D, CPU fallback, CCTV and live Astra switch. Focused tests compare exact visible IDs and chosen detail/geometry against the original on stationary, churn, camera changes and boundary fixtures; allow only conservative extra submissions if justified, never false negatives.
- Measure matched warm static and dense pan/zoom captures at 1,000/2,000/5,000 people. Record crowdVisibility, crowdTemplates, LOD transitions, eligible/culled/visible counts, total crowd CPU, valid GPU and P95/P99. Baseline simplified capture visibility was 1.47 ms/frame, not guaranteed savings. Retain the simpler path if cache maintenance offsets the benefit; no new permanent scans or timers.

#### ASTRA-PERF-04C.4 — Efficient GPU instance updates (Codex or ChatGPT)

**Planned** · `astra-perf-04c-4`

- Prerequisites: measure 04C.2 and 04C.3 (deferred phases may be skipped with evidence). Read rendering/gpu-crowd.js, its shader/instance layout and buffer owner, and existing 04C.1 retained page/slot membership. Begin with measurement, not a wholesale GPU rewrite. Baseline simplified capture: gpuInstancePack 1.58 ms/frame, 6.71 MiB/s instance upload, 0.0245 ms/frame measured upload CPU; bandwidth itself is not established as the bottleneck.
- Audit writeInstance fields and distinguish per-frame dynamic position, orientation, animation and ride/medical transforms from stable template/atlas addressing, scale, pose flags and other fields that only change with authoritative visual or membership transitions. Keep actual shader requirements authoritative; do not assume all scale or flags are immutable.
- First reuse static calculations and retained batch/slot metadata during stable membership while still updating moving instances every rendered frame. Avoid unnecessary trig or repeated packing of unchanged stationary records only when measured and safe. Maintain contiguous existing buffer layout if that is cheaper. Trial separate static/dynamic storage or dirty-range uploads only if the benchmark demonstrates net benefit including additional binds, draw calls, copies, synchronization and GPU time; no requirement to split buffers if it makes the engine worse.
- Keep retirement, allocation retries, atlas compaction/reassignment, pose changes, hide/show, fallback, park/context resets and Astra OFF coherent. Preserve existing draw ordering, geometry, color, shadows, lighting, animation, interpolation, wheelchair/seat bases, POV/CCTV and CPU reference path. No new renderer, dependencies or simulation edits.
- Acceptance: stable unchanged instance fields are not recomputed unnecessarily; moving and animated fields remain current, and all invalidation paths rebuild correct bytes. Compare reference instance data or shader-visible output and mock GL state/calls for stable, churn, compaction, singleton pages, unsupported GPU and CPU fallback. Bound retained memory; ensure buffers/textures are released or reused on reset and resource counts stabilize.
- Measure matched warmed full/crowd-focused A/B at 1,000/2,000/5,000 people, stationary queues, walkers, dense churn, camera movement and overview return. Compare gpuInstancePack, gpuPrepare, total exclusive crowd CPU, upload bytes/calls, draw calls, valid GPU times, frame P95/P99 and resource monitor. Reject cost shifting or visual regression; document actual net savings, or defer the more complex approach. No claim of guaranteed FPS improvement.

### ASTRA-PERF-05 — Overview rendering & periodic work (Codex)

**Planned** · `astra-perf-05`

- Prerequisites: 02A; 04C when relevant. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings A06, A09).
- Measure actual offscreen marker share before projected-extent culling; protect minimum size, pose and selected guests. Cache decoded RGB only if supported by sampling. If upload-bound, trial shared instanced quad with compact position/scale/colour and existing fallback. Keep 4.5%/5.5% hysteresis and simulation.
- Trace periodic tasks for 60 seconds including panels, maintenance, incidents, rollover and construction. Offset only independent cosmetic/UI refresh if coincidence is confirmed; preserve economic timestamps, approval, completion, dispatch, pricing and safety.
- Compare CPU, valid GPU, bytes, image edges, rotation, 4.4/5.0/5.6% transitions, staff, selected guests, merchandise, mobile and unsupported WebGL; preserve simulation hashes.

### ASTRA-PERF-06 — Experimental large-population architecture (Codex)

**Planned** · `astra-perf-06`

- Prerequisites: Earlier phases measured; 10,000+ still fails. Read games/gpt-theme-park/docs/ASTRA-PERF-01.md (findings Long-term experiment).
- Prototype compact numeric storage for one proven hot field group or off-thread immutable routing only if measurements justify it. Preserve renderer, activity ownership, simulation and RNG.
- Routing experiment: versioned graph snapshots, typed results, stale revision rejection and synchronous fallback; include serialization, transfer, sync, duplication and wait costs. Do not move mutable visitor loop to worker or rewrite engine.
- Accept only net main-thread savings with seeded, save and mobile parity; retain simpler path if inconclusive. No release dependency or permanent experimental diagnostics.

## Historical performance plan — FOUND (superseded by ASTRA-PERF)

Former Major Plan 9 retained for implementation history, benchmark evidence and stable phase anchors/cross-references. Remaining FOUND proposals are no longer active assignments. FOUND-04E validation transfers to the ASTRA validation protocol; FOUND-04D.2, FOUND-03 and FOUND-05 are deferred unless evidence and owner approval justify revival. Existing implemented work and experiments remain intact.

Replace avoidable work at its source before adding optimization layers. Five ordered passes target atlas allocation, crowd preparation, contact shadows, visitor simulation and genuinely shared geometry. Aim toward 5,000 visitors at 60 FPS on desktop without sacrificing appearance, gameplay or mobile compatibility; measure rather than promise.

Build upon the existing GPT Theme Park. Read the current implementation and previous PERF benchmark history first. Prefer removing redundant work, simplifying existing algorithms and reusing foundations over adding caches, schedulers, migration layers or parallel systems. Preserve gameplay, deterministic decisions, stable IDs, saves, character variety, poses, accessibility, lighting, close-up detail, desktop/mobile and offline behavior. Keep files organized by responsibility and preserve CPU fallback and appropriate device memory limits. Implement only the selected phase. Use existing diagnostics and controlled warmed A/B captures at matching population, park, camera, viewport, graphics and speed. Measure CPU costs, frame intervals, uploads, memory and draw calls; do not confuse CPU submission with GPU execution. Keep reversible experimental comparisons until validated; remove redundant paths only when evidence supports removal. Update relevant docs, tests and offline versions, report actual checks and unresolved verification.

### FOUND-01 — Correct atlas allocation at the source

**Implemented foundation v0.5.243 — controlled device validation pending** · `found-01`

Existing allocator grows compatible pages progressively (8/16/32/64/128, or selected cap), using existing page sizes rather than new-arrival count alone. No additional cache, full-page merging or migration engine. Existing sparse-page compaction remains useful for departures in the fixture; full source pages are skipped. New page-size histogram reports actual distribution and effective power-of-two capacity. Original mode and non-debug/mobile allocation remain unchanged. Mock-GL gradual-arrival A/B against previous optimized allocator: 200 compatible characters, 25 → 5 pages/batches, 200 → 248 slots, 19,200 → 23,808 bytes, all GPU accepted. Focused tests passed for batch arrivals, departures, zoom retention, byte and texture limits, allocation failure and reset; actual GPU/browser, context-loss event and fixed-camera 5,000-visitor captures remain outstanding.

- Inspect rendering/gpu-crowd.js and the latest atlas counters. Replace small-page allocation driven only by newly missing templates with demand-aware progressive capacity per compatible geometry group (for example 8/16/32/64/128), bounded by the selected page capacity, actual texture dimensions and total memory budget. Avoid over-reserving rare groups; retain existing exact templates and single instance upload.
- Prefer straightforward allocation and reuse rather than adding full-page migration or merging. Reassess existing sparse-page compaction and remove it if controlled arrival/departure/zoom tests show it is redundant; keep it only if evidence justifies the cost. Avoid a second atlas or per-visitor renderer.
- Test gradual arrivals as well as batch arrivals, departures, LOD changes, fallback, allocation failures, reset/context loss and mobile limits. Compare warmed 5,000-visitor captures at 256 MiB with fixed camera; measure actual page capacity distribution, groups, occupancy, GPU/CPU instances, draw calls, upload calls, memory and frame times.

### FOUND-02 — Simplify shared crowd preparation

**Implemented foundation v0.5.247 — controlled device validation pending** · `found-02`

Use the existing active membership collection as an identity map, checked in the visibility pass; only prune on actual membership change, including same-ID replacement. POV subject exclusion no longer evicts templates. Avoid unchanged LOD history writes, unprofiled tier counters and fallback filtering when all people are accepted. GPU packed-entry hits reuse the first lookup and the page's existing array holds flat person/slot pairs, avoiding temporary instance objects. Existing geometry, atlas policy, order, GPU/CPU comparison modes and simulation are retained. No extra persistent geometry cache or scheduler. The report adds nested `crowdBreakdownMs` (visibility/lifecycle, LOD/templates, fallback selection, CPU packing, GPU prune/group/assign) and population-change/prune counts, without double-counting frame time. Focused mock tests verify stable frames, ID replacement, hidden/POV lifetime, packed byte parity and existing GPU atlas/fallback behavior; real GPU, context loss and fixed-camera 5,000-person A/B remain outstanding.

- Inspect rendering/crowd.js, rendering/gpu-crowd.js and assets/models/characters/templates.js. Profile the existing shared crowd work separately from actual CPU fallback geometry; the 4.82 ms crowd metric includes visibility, active IDs, LOD, template lookup and fallback filtering, not just mesh packing.
- Eliminate redundant population traversals, repeated template/entry lookups, needless allocations and unconditional statistics where safe. Reuse existing visibility/LOD and lifecycle data; tie pruning to actual population/object identity changes where reliable. Do not add a parallel cache or scheduler merely to hide duplicate work.
- Preserve conservative culling, protected detail, hysteresis and transition budget, active/offscreen template lifetime, CPU/GPU parity, simulation independence, draw order and paused/reset behavior. Verify departures, ID reuse, seated/riding guests, staff, mobility aids and failed GPU draws. Measure individual stages with existing profiler and compare warmed captures.

### CHAR-GEO-01 — Character geometry reduction (independent visual pass)

**Implemented v0.5.249 — device validation pending.** Keep the existing character builders, silhouette dimensions, appearance pools, mobility/pose rules, world primitives by default, LOD thresholds and renderer paths. Omit redundant sphere pole triangles only for characters; modestly reduce high head/curve rings and medium rod sides. Regular standing H/M/L averages 310.55→250.60, 232.15→189.80, 167.50→142.70 triangles. Full unweighted visitor standing/seated fixture totals H/M/L 874528→686464, 557600→444288, 380992→312896 (21.5%, 20.3%, 17.9%). Do not force a literal 20% reduction on already minimal low-detail shapes. Existing visual fingerprint intentionally revised after checking old baseline; compare actual device captures and close-up screenshots. FOUND-03 remains planned.

### FOUND-03 — Reuse visitor contact-shadow geometry

**Planned** · `found-03`

**Deferred at owner request (v0.5.250):** visitor contact shadows are now completely off during normal play on desktop and mobile, day and night. The existing desktop debug switch is optional comparison only, defaults off and resets off. No per-person shadow geometry, buffer upload or draw in default play. Preserve world contact/sunlight shadows, character lighting and ground-light pools. Do not implement the instancing proposal below unless the owner later requests visitor shadows again. Proceed to FOUND-04 for further simplification.

- Inspect rendering/shadows.js, scene.js and shared mesh-buffer/shader contracts. Separate guest contact-shadow work from static contact and sun shadows. Verify the repeated six-vertex patch generation, packing and upload cost before changing it.
- Replace repeated guest patch geometry with a reusable quad and compact instance position/size/weight data using the existing instancing and buffer foundations where supported. Preserve exact patch coordinates, stencil/blend/depth ordering, contact strength, sun-pass exclusion and eligibility. Retain a compatible fallback; do not introduce a new shadow engine or change visual quality.
- Test visible/hidden/riding/seated/elevated characters, staff, lighting, quality presets, camera edges, desktop/mobile and unsupported GL. Compare shadow CPU time, uploaded bytes, draw calls and screenshots; the existing 4.12 ms includes other shadow work and is not a guaranteed saving.

### FOUND-04 — Reduce unnecessary visitor simulation work

**In progress — A–C.1 implemented; D.1B experimental v0.5.256; D.2/E deferred or planned** · `found-04`

- Inspect simulation/visitors/visitors.js, shared needs, activity/provider, routing and movement foundations. Measure real 5,000-guest work, including substeps, activity lookups, cooldown updates, departure checks, repeated array filtering/allocation and transport group checks; avoid optimizing speculative hotspots.
- Simplify redundant operations in existing loops, reuse resolved activity data when valid and avoid unnecessary allocations/whole-population scans. Preserve tick semantics, RNG call order, decision timing, provider ownership, needs, pathing, queues, spending, departures and staff interactions. Do not add multithreading, new AI scheduling or caches without evidence.
- Use seeded behavior and lifecycle regressions plus identical-population simulation-only and full-render captures at matching speed and conditions. Compare CPU per simulation step as well as per frame; distinguish simulation substep workload from rendering FPS. No balance or gameplay changes.

#### FOUND-04A — Visitor simulation profiling

**Implemented foundation v0.5.251 — device validation pending** · `found-04a`

- Measure arrival/transport, activity ticks, visitor loop and cleanup separately; report simulation substeps and visitor updates per capture. Sample individual visitor cooldown, needs, departure, movement/decision and thought costs using the existing profiler, without changing update order or RNG. Distinguish sampled CPU timings from full-frame timings and keep profiling inactive outside diagnostics.

#### FOUND-04B — Remove redundant visitor processing

**Implemented foundation v0.5.251 — device validation pending** · `found-04b`

- Skip zero cooldown writes, avoid allocating a replacement population array when nobody leaves, reduce repeated transport membership scans, and replace temporary need lists with direct comparisons. Preserve existing activity order, tie-breaking, RNG, provider ownership, path movement and departure semantics.

#### FOUND-04C — Simplify shared needs calculations

**Implemented foundation v0.5.251 — device validation pending** · `found-04c`

- Reuse immutable balance constants and the current personality/profile values; avoid calculations whose result is already known, without caching mutable visitor tuning or changing arithmetic, rates, elapsed time, service events or shared staff needs. Verify exact seeded needs and visitor lifecycle parity.

Implementation notes (A–C): zero cooldown writes skipped, stable population arrays retained, transport group set lazy per step and invalidated on unload, direct stable-priority need comparisons, single-pass stats, immutable rate bindings and zero wait/boredom work skipped. No provider timing or RNG changes. Nested coarse `visitorBreakdownMs` and raw rotating 1-in-32 `visitorSampledMs` with exact step/update/sample counts; no extra time added to the top-level timing report. Seeded isolated loop with mocked collaborators and real needs arithmetic matched pre-change fingerprints, including profiling on/off. Full park/provider CI and actual 5,000-visitor captures still required. D intentionally not implemented.

#### FOUND-04C.1 — Isolate profiler overhead and refine transport checks

**Implemented foundation v0.5.253 — device validation pending** · `found-04c-1`

- Keep coarse visitor timings and update counts in all captures; make rotating detailed per-visitor timing an explicit default-off debug switch. Avoid clock calls for individual visitors when disabled. Compare identical warmed captures with detailed profiling off and on before changing brain frequency.
- Keep transport membership checks tick-local. Use the original short-circuit search for a single query and build a membership snapshot only if another query is needed; invalidate on unload. Preserve seeded visitor state, provider ordering and RNG.
- Move the existing GPU character atlas budget to persistent device-local Graphics settings, default 256 MiB on all devices. Preserve allowed budget choices, validation, actual allocation limits, CPU fallback and existing atlas reuse/shrink behavior. Graphics presets must not overwrite the independent budget; Reset Settings restores 256 MiB. Keep page capacity in Debug. No staggered brain updates in this phase.

Implementation: Settings → Graphics owns the validated atlas budget; old debug budget was transient and needs no save migration. Graphics presets leave it unchanged, Reset Settings restores the default, and debug page capacity remains independent. Default-off detailed samples return null timing fields when absent; coarse timings and counts remain. Latest owner capture before C.1: 5,018 visitors, 40.22 FPS / 22.95 ms CPU, visitor logic 9.69 ms (63,356 sampled visitor updates), 181.66 MiB atlas / 256 MiB cap, two CPU fallback characters. Repeat warmed captures with detailed profiling off, then optionally on. D remains planned.

#### FOUND-04D — Experimental staggered brain updates

**D.1 implemented as an opt-in experiment v0.5.254 — D.2 deferred; device validation pending** · `found-04d`

- D.1 / D.1B — Owner-approved experimental Debug selector: Original (every simulation step, default), 20 Hz, 10 Hz and 5 Hz for every existing visitor needs profile. Stagger by stable visitor ID and simulation elapsed time. Preserve full-rate movement, staff, service/ride effects, thought and departure timers, and decision rules. Flush accrued needs using their previous profile before profile changes, decisions, thoughts, due departure checks, shared needs events, removal and mode changes; use weighted scenery exposure. Preserve null profiles and immediate critical needs and closure behavior. Report actual needs calls, flushes and deferred updates.
- D.2 — Defer any routine destination reconsideration throttling until D.1 device captures and gameplay checks justify it; preserve immediate critical events, queue/admission/boarding/service transitions and existing provider ownership. No permanent frequency change until FOUND-04E validation.

The experiment batches only unowned wandering needs; managed activities retain original timing and staff are untouched. Linear needs totals conserve accrued time; nonlinear mood, threshold crossings and stamina-dependent movement may differ slightly. Pending time is applied before a decision or mode reset; no saved scheduling fields or new RNG draws. Isolated 64-person fixture at 60 updates/sec: 7,680 original needs calls versus 2,602 (20 Hz), 1,333 (10 Hz), 698 (5 Hz) over two seconds, before the final reset flush. This is a synthetic workload, not a park FPS result. Owner C.1 baseline: 53.38 / 50.48 FPS, 17.44 / 18.41 ms CPU and 7.05 / 7.25 ms visitor logic at 5,000 visitors. Use matching camera, population, speed and settings with detailed profiling off; compare `visitorNeedsCalls`, `visitorNeedsFlushes`, `visitorNeedsDeferred`, CPU/frame and p95. Deferred counts may include later same-step flushes. The selected rate is a target constrained by simulation steps and immediate flushes, not a hard cap.

#### FOUND-04E — Controlled behavior and performance validation

**Planned** · `found-04e`

- Compare seeded behavior, queue waits, service choice, satisfaction, spending, departures, staff interactions and closure safety across speeds and desktop/mobile. Measure 2,000 and 5,000 visitors with matching park/camera/settings, simulation-only and full rendering; report CPU per step and per frame. Keep or reject experimental staggering based on actual results.
- LITTER-06 handoff: include a matched warmed park with active takeaway waste, overlapping litter/full-bin influence, working janitors, recycling delivery and toilet sanitation at 1,000 visitors first, then 2,000–5,000 as stretch cases. Measure actual desktop/mobile CPU/frame and FPS using existing profiler tools; compare against the same clean-park scenario and unchanged needs mode. Record exposure/needs, waste scan/route work and device limitations; do not add another litter development phase.

#### FOUND-04F — Configurable visitor movement frequency & interpolation

**Implemented experiment in v0.5.368 · device validation pending** · `found-04f`

- Codex owner — single-pass implementation/verification handoff. Read latest main, root/local AGENTS.md, lessons learned.md, this phase and docs/visitor-walking-frequency.md. The experimental implementation already landed in v0.5.368; audit and reuse it, fix only proven gaps, and complete the remaining verification. Do not recreate the feature or begin FOUND-05.

- 1 — Debug controls: retain Debug → Profiler Visitor Movement Frequency: Original (existing frame-driven steps, default) / 30 / 20 / 15 Hz and independent Movement Interpolation On/Off (enabled by default for reduced modes). Verify live switches and Restore Defaults without restarting. Keep the existing visitor needs frequency selector independent. Do not reduce main simulation or render frequency, visitor thinking/decisions, needs, staff, transport, gate/security/departure or managed queue/service/ride motion.

- 2 — Movement scheduling: audit simulation/visitors/visitors.js, walking-frequency.js, shared ParkMovement helpers, stage transitions and frame-loop. Accumulate eligible public walking in simulation seconds and preserve distance, stamina-dependent pace, route and elapsed time; stagger by stable visitor ID without extra RNG, per-guest allocation, duplicate movement engine or additional population traversal. Bound catch-up work, distinguish target from effective cadence, and do not silently lose valid elapsed time. Reconcile at waypoint arrivals, reroutes, path edits, gate admission/payment, facility/queue entry, boarding and departure; preserve immediate critical transitions, valid targets and existing provider ownership. Never replay walking through removed paths or stale reservations; document any bounded timing or seeded-behavior differences.

- 3 — Visual interpolation: retain one shared bounded render-only presentation pose for positions, headings and walking animation, consumed by CPU/GPU crowd preparation, contact shadows, held items, selection/picking, markers and thought bubbles. Authoritative coordinates drive gameplay and template identity. No interpolation across teleports, boarding/unboarding, new/removed guests or route discontinuities. Reset/reconcile on pause/resume, frequency/speed changes, hidden-tab recovery, network edits and load/reset. Preserve the exact Original path apart from live-switch reconciliation; no save fields, forced 30 FPS cap, extra per-frame geometry rebuilds or GPU upload passes.

- 4 — Profiler: verify selected/effective movement cadence, actual/deferred walking calls, immediate boundary flushes, accumulated eligible time, movement CPU and interpolation CPU in the existing copyable report. Keep timing/counters lightweight and capture-scoped. Report sampled estimates accurately; do not assume fewer calls guarantee net CPU or FPS improvement.

- 5 — Verification: run node tests/test-gpt-theme-park-walking-frequency.cjs --scale and focused lifecycle, movement, CPU/GPU, startup and save regressions. Check walking speed/distance, corners, admissions, queue and ride transitions, closure/exit, demolition/rerouting, pause, acceleration, low FPS, live switches, hidden-tab recovery, Original parity and backward saves. Use FOUND-04E warmed matched 1,000/2,000/5,000-visitor cases, Original vs 30 Hz first, then 20/15 Hz and interpolation on/off; hold park, camera, viewport, speed, needs mode and graphics constant. Record actual FPS, p95 frame interval, CPU/frame and movement/interpolation cost, desktop/mobile visual continuity where accessible. Distinguish headless workloads from device captures; do not claim FPS gains or unperformed checks.

- 6 — Delivery: preserve modular shared contracts, performance and existing game behaviour. Document any verified fixes and reusable hooks in README, AGENTS.md and the walking experiment guide; keep roadmap and Arcade Ideas aligned, add one in-game release note, run focused checks and node core/check.cjs, verify CI and push to main without force. Keep Original default until real performance and visual evidence supports a change. Leave device validation pending if inaccessible; do not begin FOUND-05.

Implementation: only visitors wandering between public waypoints participate. Each existing simulation step accumulates distance at the current stamina-dependent pace and flushes immediately at a waypoint. Gate, departure and managed movement stay at the original cadence. Invalidated segments are cleared rather than replayed through removed paths. Presentation may lag by one sampling interval and snaps on discontinuities. See the [walking experiment guide](docs/visitor-walking-frequency.md).


### FOUND-05 — Evaluate genuinely shared character geometry

**Planned** · `found-05`

- Audit per-visitor baked mesh templates in assets/models/characters/templates.js and body, hair, clothing, staff and equipment builders. Quantify unique geometry families, duplicated geometry/colour data and potential savings after FOUND-01–04.
- Prototype shared compatible geometry with per-instance appearance parameters for colours, scale and proportions where exact or acceptable verified parity is achievable. Reuse current builders, shader/material contract and buffer lifecycle; preserve individual hairstyles, clothing, body shapes, close-up detail, mobility aids, seated/ride poses and staff uniforms. Do not quantize appearances or pad geometry blindly.
- Compare memory, template generation, batch count, GPU/CPU time and screenshots against the existing exact-template path. Proceed with replacement only if measured gains justify architectural complexity; otherwise retain the simpler existing renderer and document findings. Keep WebGL/mobile fallback and save compatibility.

### FOUND-06 — Localized construction & placement

**Implemented v0.5.349 — full CI and controlled device validation pending.** · `found-06`

FOUND-06 (v0.5.349) — Localized construction and placement, one consolidated pass. Owner capture: 1,000 guests, 1,943→1,945 objects, two placements rebuilt all 86 static chunks each (1,295.4 ms total, 708.9 ms peak; 883.6 ms max frame). Decouple static layout identity from ride revision; compare geometry, paving and queue snapshots on ordinary edits, force reset only on park replacement. Reuse existing per-ride motion meshes with identity/signature checks; append-only non-path placements and completion preserve graph identity. Fixed ride records remain unchanged for ordinary non-ride append, custom coaster clearance still validates. Facilities, staff patrols and welfare reuse route arrays only for the identical path graph and destination; full provider/staff reconciliation and occupancy-dependent track/apron details remain conservative. No new saves or graphics settings. Isolated 86-chunk and graph-route regression checks pass; full repository and actual device tests pending.

Re-run the same Enhanced, fixed world-LOD-off, 1,000-guest profiler with two ordinary building placements, construction completion, ride and queue changes, demolition and park reload. Compare static chunks rebuilt, peak upload, placement stages and maximum frame interval; typical small placement target 1–4 chunks, not a measured FPS claim. Preserve active guests, staff and custom coaster clearance. No additional implementation subphases.

### Latest owner benchmark (FOUND-01, v0.5.245 startup fix)

5,000 visitors, 4,998 visible, 1,880 objects, Enhanced, 256 MiB budget, 128-template cap: 38.79 FPS / 24.82 ms CPU, 4,992 GPU / 6 CPU characters, 169 GPU batches, 69 geometry groups, 193 pages (69×8, 51×16, 27×32, 19×64, 27×128), 75.97% occupancy, 240.52 MiB atlas, 4.73 ms shared crowd, 2.69 ms GPU prep, 1.89 ms GPU submission, 4.28 ms shadows, 7.46 ms visitors. Owner reports 60 FPS with people rendering off. LOD distribution differed from previous capture; not controlled A/B. Compare the new nested CPU timings at the same camera, population and graphics.

### Earlier owner benchmark (v0.5.239 batching foundation)

5,000 visitors, 4,997 visible, 1,879 objects, Enhanced, 256 MiB budget, 128-template cap: 37.39 FPS / 25.11 ms CPU, 4,987 GPU / 10 CPU characters, 642 GPU batches, 67 geometry groups, 649 pages, 5,256 slots, 95.8% occupied, 158.5 MiB atlas, one instance upload/frame (0.04 ms), 2.48 ms GPU draw submission, 4.82 ms shared crowd, 2.73 ms GPU prep, 4.12 ms shadows, 7.91 ms visitors. Prior 96 MiB/256 MiB captures used different camera/park conditions; no controlled speedup claim. Preserve old benchmark protocol below. Target 16.67 ms CPU and GPU frame budgets; GPU execution is unmeasured.

## Major Plan 10 — Wild Ideas

**Concepts only — deferred, no implementation scheduled** · `gpt-park-wild-ideas`

Optional end-game concepts for after the existing core, performance and management foundations are mature. Unscheduled ideas, not implementation commitments or active priorities.

Build upon the existing game rather than recreating it. Reuse mature shared systems, preserve saves and the desktop/mobile performance targets. Scope and order each idea only when approved.

### WILD-01 — Themed districts

**Planned concept** · `gpt-park-wild-themed-districts`

- Create distinct themed lands with coherent architecture, scenery, attractions and optional immersion bonuses; build on existing scenery and park rating systems.

### WILD-02 — Destination resort

**Planned concept** · `gpt-park-wild-resort`

- Extend the park with hotels, overnight stays, water parks and entertainment districts using shared visitor, budget and service foundations.

### WILD-03 — Regional competition

**Planned concept** · `gpt-park-wild-rivals`

- Introduce lightweight simulated rival parks competing for attendance, reputation, tourism and annual industry awards.

### WILD-04 — Ride heritage

**Planned concept** · `gpt-park-wild-heritage`

- Let attractions gain reputations, become beloved classics, receive landmark status and undergo refurbishments over multiple seasons.

### WILD-05 — Interactive dark rides

**Planned concept** · `gpt-park-wild-dark-rides`

- Create indoor narrative rides with modular scenes, animated props, synchronized lighting and audio, and optional first-person rider experiences.

### WILD-06 — Multi-park empire

**Planned concept** · `gpt-park-wild-empire`

- Operate parks across different regions with distinct climates, markets and operating costs; simulate inactive parks using low-frequency summaries.

### WILD-07 — Grand spectacles

**Planned concept** · `gpt-park-wild-spectacles`

- Design scheduled parades, fireworks and nighttime shows with reusable performance cues, crowd viewing areas and seasonal event calendars.

### WILD-08 — World-class destinations

**Planned concept** · `gpt-park-wild-world-expo`

- Create monumental signature attractions and themed exhibitions that attract international tourism and unlock prestigious long-term milestones.

### WILD-10 — Internal park transportation

**Planned concept** · `gpt-park-wild-internal-transport`

- Build functional monorails, cable cars, miniature railways and shuttle boats with player-authored routes and stations. Guests choose transport when it improves travel to distant destinations; reuse the shared track, navigation, capacity, boarding, ticketing and safe egress contracts. Keep routing bounded and separate from exterior arrivals.

### WILD-12 — Returning visitors & loyalty

**Planned concept** · `gpt-park-wild-visitor-loyalty`

- Allow guests and families to return over multiple visits, retain favourite attractions and memories, and earn loyalty or buy annual passes. Reuse companion, admission, budget and experience systems; keep a bounded, compact persistent visitor history rather than simulating absent guests.

### WILD-14 — Backstage operations & logistics

**Planned concept** · `gpt-park-wild-backstage-logistics`

- Add warehouses, delivery vehicles, shop inventory, maintenance yards and staff-only service roads. Use shared staff jobs, finance, service capacity, utilities and transport reservations; keep stock and deliveries lightweight, with clear shortages and optional logistics difficulty.

### WILD-17 — Play as a visitor

Merged into [Major Plan 12](#major-plan-12--immersive-pov--playable-park-experience); historical details retained there. No separate active plan.

## Major Plan 11 — Shared Visual Asset Library & Refactor

**Planned — architecture-only refactor; visual parity required** · `gpt-park-visual-asset-library`

Audit and extract repeated model-construction logic across the entire park, for management models and immersive POV alike. Preserve existing appearance, geometry, gameplay, performance and authored variants. Architecture-only migrations, not a visual overhaul.

Build upon the existing game rather than recreating it. Read latest main, root/local AGENTS.md, lessons learned.md, docs/building-creation.md and relevant rendering/runtime standards. Preserve the exact existing output wherever possible: dimensions, positions, silhouettes, materials, normals, vertex order, UVs where applicable, shadows, animation pivots and construction/preview variants. Preserve distinct chair, fence, tree and sign styles. Do not alter asset IDs, placement, seat anchors, nav, simulation, balance, saves, camera eligibility or graphics defaults. Reuse the existing geometry, material, model-detail, model registry, batching and IPD attachment contracts; no second renderer, scene graph or asset catalogue. Extract only repeated meaningful patterns, not every box or bespoke ride. No claim of faster FPS from source deduplication alone. Codex handles the architecture and difficult shared migrations with focused checks; regular ChatGPT handles independent migrations, detailed parity audits and documentation. Each phase is separately reviewable and reversible. All phases planned; no authorization to implement until requested.

### VAL-01A — Full visual asset audit & parity baseline (Codex)

**Planned** · `val-01a`

- Read-only inventory of all registered model families and existing shared helpers under assets/models/, including buildings, shops, facilities, rides, scenery, furniture, environment, transport, construction/ghost/thumbnail paths, character props and existing immersive details. Trace aliases, model detail profiles, part-specific builders, transforms, motion anchors, static batches and special-case dependencies. Start with facilities.js, shops.js, rides/stage.js, rides/kraken.js, rides/coaster.js, trees.js, furniture.js, geometry.js and registry.js; verify actual consumers rather than assume every example shares geometry.
- Produce a prioritized source-to-family extraction matrix: current file/function and consumers, repeated construction logic, exact preset parameters, visual/animation/access constraints, whether an existing helper suffices, risk, migration owner and proposed parity fixtures. Record intentional differences (garden dining chairs vs open-air lounge seats; Kraken vs Skyloop railings; restroom signs; varied tree forms). Include candidates for later shared fixtures, text/icon signs, machinery, decorative trims and environmental structures. Keep bespoke silhouettes bespoke.
- Establish or reuse a focused deterministic mesh snapshot harness for subsequent phases: baseline hashes/arrays, vertex/triangle count, bounds, colors/materials/normals and vertex order; include rotated instances, all model quality/smoothing profiles, construction stages, previews and motion anchors where applicable. Save compact representative fixture expectations rather than massive duplicate mesh files. Define matched profiler and desktop screenshot protocol; report unavailable visual/device checks. Do not change production models, signage or runtime behavior in the audit.

### VAL-01B — Shared model library contract & parity pilot (Codex)

**Implemented in v0.5.502** · `val-01b`

- Use the audit to choose the smallest useful library under assets/models/library/ (or established equivalent). Define pure geometry emitters receiving existing geo and explicit validated local dimensions, colors/materials, detail settings and style parameters. Separate reusable structure from consumer-owned authored presets; support exact legacy primitive order, transforms, per-part emission, normals and surface response. No independent mesh buffers, per-frame registrations or new simulation state.
- Extract the shared WC strokes for Universal Toilet, Outhouse and Premium Restroom, preserving exact emitted geometry. Establish focused parity tests, readable authoring example, stable helper ownership, classic script/CommonJS load order, service worker and standalone-export compatibility. Do not build speculative empty families or change visual styling.

### VAL-01C — Seating & furniture migration (ChatGPT)

**Implemented in v0.5.504** · `val-01c`

- Migrated Garden Restaurant dining chairs/tables, both stage chair presets, Staff Lounge sofas/tables, Premium Restroom and railway station block benches, and park/iron benches and picnic furniture through `assets/models/library/furniture.js`. Retained distinct authored recipes, accessibility pads, seat anchors, primitive order and existing title bench reuse. Bespoke moving ride seats and pool-table game equipment remain with their owners. 156 direct before/after mesh captures matched exactly; full CI and live visual checks pending.
- Keep all gameplay seating slots, orientation, capacity, ride/visitor poses and path access exactly unchanged. Compare actual mesh streams and rendered views at existing settings. A common family does not require the same chair preset.

### VAL-01D — Signage, symbols & mounting geometry (ChatGPT)

**Implemented in v0.5.505** · `val-01d`

- Migrated restroom pictograms/pylon, shared welfare and lemonade 3×5 glyph data with distinct drawing styles, recruitment/Security/Skyloop/Splash rod lettering, and framed panels through `assets/models/library/signage.js`. Retained authored font paths, mount positions and existing price keys. 336 direct before/after mesh/delay captures matched exactly; full CI and live visual checks pending. Bespoke emblems and unique sign silhouettes remain with their owners.
- Explicit visual parity gate: do not add male/female icons to buildings that do not already have them, replace WC text, or redesign existing icons during this refactor. Shared symbol availability enables a separate owner-approved consistency/art pass later. No new text rendering pipeline or unbounded dynamic mesh variants.

- Owner-approved separate art follow-up (v0.5.520): Premium restroom and Outhouse now use shared restroom pictograms with intentionally different scales, spacing and colors. Universal Toilet and staff WC remain unchanged. Historical VAL-01D parity excludes this later approved sign change; verify non-sign geometry and current icon fixtures separately.

- Owner-approved premium restroom redesign (v0.5.523): twin pitched-roof wings, recessed taller lobby and large individual pictogram panels. Shared single/pair symbol geometry, unchanged 6×5 footprint and service contract. This is new approved art, not historical parity; other public toilets remain unchanged.

### VAL-01E — Fences, railings & structural trim (ChatGPT)

**Implemented in v0.5.508** · `val-01e`

- Migrated Kraken and Skyloop fence spans/posts/caps, stage and railway rod railings, tennis cross-braced fencing and Recycling Centre pickets through `assets/models/library/railings.js`. Preserved local endpoints, opening geometry, materials, spacing, corner/deduplication behavior and construction-delay ownership. 144 direct before/after fence fixtures matched exactly, including representative Skyloop panel delays; full model/CI/live validation pending. Curved queue rails, title-film bay ordering and permanent perimeter walls stay with their specialized owners.
- No new collision, fence placement rules, queue/path blocking or access geometry. Preserve assembly animation and construction/preview parts; do not replace bespoke fences with visually different generic ones.

### VAL-01F — Vegetation & natural structure migration (ChatGPT)

**Implemented in v0.5.512** · `val-01f`

- Migrated reusable tapered trunk/crown assemblies, planter pairs, foliage rows, stems/leaves/blossoms and flowering shrubs through `assets/models/library/vegetation.js`, including park and title trees, flower beds, hedges, pond vegetation, recruitment/research/trauma planters and Skyloop/railway planting. Pine, birch, palm and other distinctive recipes retain the existing primitive calls. 672 direct before/after captures matched exactly; full CI/live validation remains pending.
- Preserve each tree species, canopy shape, trunk and branch silhouette, scenery variants, seeded random draw sequence, growth transforms, visual bounds, shadows and placement. No changes to scenery scoring, collision or density.

### VAL-01G — Building fixtures & remaining shared families (ChatGPT)

**Implemented in v0.5.515** · `val-01g`

- Migrated repeated framed windows (22 fixed styles), picture/station panels, doors/leaves (11 styles), ribbed shutters, solid wall/plinths, flat roofs/eaved gables, pergolas, vent units, service counters and kiosk lamps through four focused modules in `assets/models/library/architecture/`. Facility, restaurant, kiosk and Skyloop station consumers retain their exact authored dimensions, colors, parts and access. 864 direct before/after captures matched exactly. Unique segmented walls, bare glazing, complex dome/barrel roofs, bespoke shelves/cabinets and equipment remain with their owners where no meaningful shared assembly was established; full CI/live checks remain pending.
- Reuse exact legacy presets and parity fixtures. If a proposed extraction requires substantial cross-system changes, isolate a Codex foundation rather than forcing broad migration. No new content, decorative additions, material redesign or global rendering changes.

### VAL-01H — Immersive POV library integration (ChatGPT)

**Implemented in v0.5.516** · `val-01h`

- Migrated the Lemonade Stand's dispenser, drink supplies, register, wall shelves, stock and fruit crate to the general-purpose props library; mounted menu and fascia reuse shared signage. 60 direct before/after mesh streams matched exactly, including all six geometry profiles, all five detail layers, three price strings and base construction parts. No new immersive library, content, renderer or gameplay; unique attendant/serving pose and prep geometry remain local. Full CI and live acceptance pending.
- Verify management and CCTV exclusion, rest poses, price changes, rotated copies and geometry budgets. Link Major Plan 12 Phase 5 (IPD-03) content expansion to this integration and VAL-01I acceptance. Separate cosmetic-character, lighting/transparency and scalability architecture remains in the IPD roadmap and is not implied by this extraction.

### VAL-01I — Final parity, organization & performance audit (ChatGPT)

**Planned** · `val-01i`

- Reconcile the audit inventory with actual migrated consumers; remove superseded duplicate helpers only after checking all call sites and standalone/browser dependencies. Confirm stable IDs, saves, placements, preview/ghost/thumbnail/title behavior, animation and material/quality parity. Compare deterministic mesh streams (byte-for-byte where feasible); investigate every difference and stop or obtain owner approval for unavoidable visual deviations. Do not change appearance to make tests pass.
- Run focused tests, startup/offline and catalogue/roadmap checks, then core/check.cjs; compare existing failing tests against baseline. Where possible inspect matched desktop screenshots and profiler captures with identical park, camera, settings and population: mesh build/rebuild CPU, allocations, draw calls, triangles, uploads, memory, frame time. No increase in runtime overhead accepted without explicit review; report measured benefits only. Document final helper catalogue and authoring examples, unresolved validation gaps and any deferred extractions. Release IPD-03 content work only after owner acceptance of the parity refactor.


## Former Major Plan 9 — Large Crowds & Rendering Performance — retired from active Ideas

Measured PERF passes for crowds, rendering and construction responsiveness. PERF-01–06 foundations implemented; device/visual validation remains open. Prioritize PERF-07A construction and placement hitch reduction before PERF-07 controlled scale validation. Target 1,000 visitors at 60 FPS first, then explore 2,000–5,000.

Retired by owner request on 2026-12-13; retained as historical scope and evidence, not an active implementation queue. Existing implemented foundations remain in place. Unfinished PERF-07A.3/07A.4 and remaining device/scale checks are deferred, not marked complete.

Build upon the existing GPT Theme Park rather than recreating it. Preserve gameplay, saves, stable IDs, close-up character geometry, appearance variety, mobility aids, seating and ride poses. Follow the existing modular renderer, model and simulation contracts. Keep normal desktop/mobile behavior, offline caching and reduced-motion support. Do not introduce per-guest draw calls or a second gameplay engine. Measure each change in the existing desktop profiler with identical settings, camera, population and simulation conditions. Keep a reversible comparison path for experimental rendering, preserve WebGL fallback and report actual measurements and verification limitations. Do not reduce character triangles globally or optimize visitor AI speculatively. Keep documentation, cache versions and tests current.

### Benchmark evidence and test protocol

Historical PERF-01 captures (Performance preset, quality 0.75, viewport 2552 × 922, speed 1, 161 placed objects; shadows and directional sunlight off):

| Capture | People (end) | Character triangles | CPU ms/callback | Crowd geometry ms | Crowd upload ms | Visitor + activity ms | Upload MiB/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All switches on | 500 | 161,810 | 15.89 | 13.31 | 1.38 | 0.27 | 788.85 |
| Walking off | 500 (474 submitted) | 154,066 | 20.66 | 18.06 | 1.12 | 0.40 | 589.62 |
| People rendering off | 383 (started 453) | 0 | 0.57 | 0 | 0 | 0.15 | 0.03 |

The first capture spent 92.4% of measured CPU processing on crowd geometry and upload. The walking-off capture did not improve timings; do not infer walking causes or cures the slowdown from one comparison. The people-off capture had fewer guests by the end but still strongly implicates rendering. Old FPS (60.87 / 47.60 / 240.01) and interval percentiles disagreed due to duplicate callback/submission accounting and are not corrected performance baselines. GPU execution was not measured. These are historical user measurements, not new benchmark results.

Next action: reload v0.5.166 or later, spawn 500 guests, maintain a comparable population, fix camera/viewport/settings and warm up. Record 10 seconds with Optimized CPU crowd OFF, then ON, all other switches enabled. Repeat if population or configuration drifts. Require reportVersion 2 and zero duplicate callbacks/submissions. Compare CPU time, frame intervals, character triangles, uploads and draw counts; report population differences. Use the same protocol after each phase. Existing debug spawn limit is sufficient for 500; introduce an explicit bounded stress-harness extension before attempting larger populations. Do not change the normal traffic cap for benchmarking.

### PERF-01 — Desktop profiler (implemented v0.5.164)

**Implemented v0.5.164; GPU execution timing outstanding** · `perf-01`

- Already implemented: use debug/performance.js and the existing desktop Cheats/Profiler panel. Record ten-second CPU captures with frame intervals, subsystem timings, people, triangles, draw calls, GPU buffer memory and uploaded bytes. Keep the diagnostic switches and copy report action; do not rebuild the interface.
- Capture with all systems enabled, walking disabled, and people rendering disabled. Separate CPU submission time from actual GPU execution; use asynchronous GPU timer queries only where supported, never gl.finish or blocking readbacks.

### PERF-01A — Frame scheduling & reliable statistics (implemented v0.5.166)

**Implemented v0.5.166; on-device verification outstanding** · `perf-01a`

- Already implemented: prevent duplicate requestAnimationFrame scheduling when invalidate() runs inside a frame; keep one RAF/wake owner. Report v2 distinguishes unique timestamps, raw callbacks and render submissions, duplicates and consistent FPS/frame intervals.
- Verify duplicate callbacks and duplicate submissions are zero in a running park. Compare FPS to the reciprocal of mean frame interval; check paused/idle behavior, tab visibility and mobile wake scheduling. Do not use pre-v2 FPS or percentile figures as the corrected baseline.

### PERF-02 — CPU crowd pipeline (implemented v0.5.166)

**Implemented v0.5.166; corrected on-device A/B captures pending** · `perf-02`

- Already implemented: rendering/crowd.js caches per-template walking weights, hoists visitor animation/pose calculations, specializes unlit walking/still loops and reuses scratch arrays/sets; retains templates while guests are temporarily hidden. Optimized CPU crowd is enabled by default; uncheck it in Profiler to compare the original path.
- Run warmed ten-second A/B captures at approximately 500 visitors with all other switches enabled, identical camera/preset, stable population and viewport. Compare CPU crowd ms, upload ms, total CPU time and FPS; verify identical packed geometry, appearance, lighting, mobility and seated poses. No global triangle reduction. Upload volume per rendered frame is still largely unchanged.

### PERF-03 — Off-screen character culling

**Implemented v0.5.171; on-device A/B verification outstanding** · `perf-03`

- Use the existing rendering/camera.js projection/frustum and conservative world-space bounds for visitors, staff, mobility aids and elevated/rotated ride passengers. Cull off-screen meshes before template packing or GPU submission; keep simulation, selection and route logic independent. Avoid per-vertex culling and visible popping at screen edges.
- Keep caches for off-screen guests and prune departed guests only. Report eligible, frustum-culled and submitted people and character triangles. Add reversible comparison toggle if useful. Validate all zooms, orientations, camera motion, portrait and future POV compatibility; measure overview and zoomed-in captures.

### PERF-04 — GPU instancing foundation

**Implemented experimental foundation v0.5.176; real GPU/browser verification outstanding** · `perf-04`

- Introduce an experimental GPU crowd backend using supported WebGL instancing (WebGL 1 ANGLE_instanced_arrays or an appropriate supported WebGL 2 path). Keep optimized CPU renderer as fallback and comparison. Reuse character templates, mesh-buffer ownership, lighting and camera transforms; cache geometry on GPU and upload compact per-instance pose data, rather than rebuilding the entire vertex buffer.
- Start with a representative repeatable character batch, group compatible meshes and avoid per-person draw calls. Measure instance bytes, draw calls, static GPU memory and CPU time; verify buffer cleanup, context loss, shader/extension support, desktop/mobile and fallback. Do not silently replace distinct appearances with identical clones.

### PERF-05 — GPU animation & character appearance parity

**Experimental implementation v0.5.178; real GPU/visual parity verification outstanding** · `perf-05`

- Extend GPU backend to reproduce standing, walking bob/leg phase, seated and ride-basis transforms, directional normals, reduced motion, character body/scale, clothing, hair, colors, staff uniforms and accessibility equipment. Use compatible template groups and per-instance parameters where valid; preserve all existing variants or fall back to CPU for unsupported cases.
- Keep shader/instance packing and cache lifecycle modular. Benchmark identical original/optimized CPU/GPU scenes with stable populations, verify no passenger drift, flicker or lighting regressions, and compare upload bandwidth. Enable by default only after measured parity and performance; retain fallback.

### PERF-06 — Distance-based character LOD (implemented v0.5.187)

**Implemented; device validation pending** · `perf-06`

- Introduce high/medium/low character model detail profiles based on projected screen size with hysteresis. Preserve current close-up models, visible selected guests, ride passengers and accessibility cues; simplify distant silhouettes and animation only where indistinguishable at normal viewing distance.
- Reuse shared character geometry and model cache; avoid changing simulation, appearance identity or global graphics quality. Verify smooth transitions, camera zoom, mobile, selection and performance, with separate per-LOD counts and triangle totals. Make thresholds configurable and benchmark against full detail.

### PERF-07A — Construction & placement optimization

**Planned** · `perf-07a`

- Address placement hitches independently of crowd performance. Current source inspection shows one global park revision invalidates large static meshes, ride and water meshes, access markers, navigation and facility/staff synchronization; completing staggered placement effects can also rebuild the static batch. Treat these as measured hypotheses, not confirmed device timings.
- Preserve immediate placement transactions, pricing, occupancy, undo, saves, visitor routing, queue connectivity, construction and cosmetic animations. Keep modules isolated and execute the four sub-phases in order before final PERF-07 scale validation. Compare identical small and populated parks; record single trees, staggered rows, plaza/garden/queue paths and Splash Ride extensions with motion on/off.

#### PERF-07A.1 — Scoped invalidation & placement profiling

**Foundation implemented v0.5.190 — device validation and remaining profiling coverage pending** · `perf-07a-1`

- Instrument placement transactions outside the frame loop and render-side rebuilds separately: model validation/commit, occupancy, graph and facilities/staff synchronization, queue/access updates, static mesh generation/packing/upload, moving ride and water mesh generation. Report per-event duration, rebuild counts, bytes uploaded and maximum/p95 frame intervals; avoid overhead when diagnostics are disabled.
- Replace unnecessary global invalidation with explicit shared change domains and revisions. Scenery placement updates occupancy and local scenery influence without rebuilding unchanged public navigation or ride meshes; only resync dependent systems when their inputs change. Track/path changes still invalidate all truly dependent queues, facilities and routes. Preserve synchronous gameplay correctness, reset/load/relocate/demolish/construction completion and fallback behavior.
- Add focused tests proving unrelated revisions do not advance, required dependencies do advance, and routing, access, staff, saves and animation behavior remain intact. Capture before/after single and row placements; report actual measured results.

#### PERF-07A.2 — Chunk-based static mesh caching

**Foundation implemented v0.5.192 — device validation and tuning pending** · `perf-07a-2`

- Introduce a reusable spatial static-mesh cache with bounded chunk size and dirty-chunk tracking; reuse the registered placed-model builders and existing buffer lifecycle. Rebuild and upload only chunks affected by placement, removal, relocation, completion or dependent neighboring geometry; handle multi-tile footprints, queue/access geometry, selection, shadows and detail-profile changes conservatively.
- Keep moving meshes and temporary placement effects separate. Preserve world transforms, lighting, material attributes, render ordering and appearance; dispose invalid GPU resources on load, menu, context loss and quality changes. Avoid one draw call per asset and tune chunk size against draw-call, CPU, upload and memory measurements.
- Verify geometry and shadow parity, boundary-spanning assets, path connectivity visuals and repeated edits. Benchmark the same single-tree and path edits in small and large parks, including zoom changes and mobile.

#### PERF-07A.3 — Scenery & path animation completion

**Planned** · `perf-07a-3`

- Keep existing growth/drop/path animations, staggered timing, reduced-motion behavior and positional audio. Reuse cached temporary meshes and shader/pose updates; do not regenerate unchanged geometry each animation frame.
- Transfer completed scenery and path effects into affected static chunks only, coalescing dirty updates within the same frame where safe. Prevent full-park rebuilds when individual staggered trees or path batches finish; ensure no missing/duplicate geometry, flashes, delayed gameplay occupancy or stale buffers.
- Test single/row planting, long paths, queue paths, overlapping effects, paused parks, motion toggles and load/reset. Measure placement frame spikes and completion frame spikes independently.

#### PERF-07A.4 — Custom track meshes & preview caching

**Planned** · `perf-07a-4`

- Cache Splash Ride channel, support/bank and water geometry by stable ride identity, route revision, model detail and relevant neighboring occupancy/path changes. Rebuild only affected custom rides; do not regenerate unrelated ride meshes or static chunks. Reuse shared track/model builders and preserve intersection handling, bridges, water flow, station/queue connections, undo and completion.
- Cache identical track placement previews by ride/route revision, target tile and relevant occupancy/path state; reuse route validation and preview results while the cursor remains on the same tile. Invalidate whenever an input changes; keep preview and committed geometry consistent.
- Benchmark short and long custom tracks with repeated cursor movement and segment additions, undo, intersections and path crossings. If intersection geometry remains expensive, profile it before introducing spatial acceleration. Validate correct meshes, water direction, ride behavior, desktop/mobile controls and save/load.

### PERF-07 — Measured follow-up & scale validation

**Planned** · `perf-07`

- Repeat controlled 500/1,000 visitor benchmarks; target 60 FPS on desktop at 1,000 with close-up quality intact, then explore 2,000–5,000 as stretch tests, not guaranteed results. Measure CPU, frame intervals, upload bandwidth, draw calls and GPU timing when available. Compare camera overview/close-up, populated rides, shadows, daytime/night, graphics presets and phone.
- Optimize contact shadows, thought bubbles, buffer management or simulation only when corrected profiler captures justify them. Preserve current visitor logic: historical captures showed visitor + activity simulation below 0.5 ms, versus crowd geometry 13–18 ms. Keep test-only population controls separate from ordinary guest cap; expand stress harness deliberately.
- Run focused regressions and node core/check.cjs; verify real browser desktop/mobile, context-loss recovery, offline startup, saves, and no material visual regression. Publish measured before/after results and unresolved bottlenecks; retire experimental/reference code only after validation.

## Asset Codex — staged development

Reuse the existing Guide dialog and asset/model registry. Do not maintain a separate asset list, metadata database or visual model. Preserve stable IDs, current gameplay, main/pause menu behavior, responsive layout and offline caching. Keep codex UI in `ui/codex/` and validate new content with registry-driven regression tests.

### CODEX-01 — Guide access and catalogue foundation

**Implemented in v0.5.112** · `codex-01`

Main-menu Guide opens the same dialog as Pause → Park Guide. Assets tab derives every public catalogue category, subgroup and registered build item, displaying name, tile footprint and base cost. Native expandable categories; existing catalogue icons only. Include empty groups as empty states; exclude planned names and save-only legacy variants. No duplicate definitions or runtime mutations.

### CODEX-02 — Asset metadata

**Implemented in v0.5.118** · `codex-02`

All 46 asset definitions (43 public, three legacy) contain descriptions. The registry validates supplied descriptions and positive finite heights; optional missing values are omitted. The codex displays description, shared tags, footprint, base cost and declared height. The selected-structure inspector reads the same description below the tags. New authored assets must declare a meaningful description; model thumbnails remain CODEX-03. Existing asset values and saves are unchanged.

### CODEX-03 — Automatic asset previews

**Implemented in v0.5.120** · `codex-03`

Use `ParkScene.preview` to centre and fit existing registered geometry. `ui/asset-thumbnails.js` caches static images by stable asset ID (96-entry session LRU), shared with the existing build catalogue thumbnails. Only intersecting codex cards schedule previews, at most one per animation frame; icons remain for unavailable rendering and nonvisual tools. Queue preview uses the same path builder with standalone sample links. No external images, extra WebGL contexts or simulation changes. Interactive rotation remains CODEX-06.

CODEX-03 polish — v0.5.388: every disclosed asset card shows a triangle count derived from its existing normal-detail rest-pose preview geometry. Counts share the session thumbnail cache and visible-only scheduling; land purchase shows zero, unavailable geometry remains unreported, and undiscovered cards remain concealed. No additional mesh generation, GPU uploads, gameplay or saved state. Counts are representative, not live scene totals (custom tracks, installed upgrades, dynamic occupancy and render passes may differ).

### CODEX-04 — Browsing and filtering

**Partial — organization implemented; search/filter and cost sorting planned** · `codex-04`

CODEX-04 partial — v0.5.390: developer-oriented Assets organization offers default Categories, name A–Z, triangle count and footprint area (width × depth), both numeric directions, alphabetical ties and unavailable counts last. Alternate modes use one flat grid; restoring Categories preserves group expansion. Explicit triangle sorting measures only uncached disclosed geometry without rendering thumbnails, and keeps scalar counts for the session. Hidden research stays anonymous; no gameplay/save changes. Future player-facing unlock codex remains a separate design; search/filter and cost sorting remain planned.

Dynamic category/subcategory filters, search names/descriptions/tags, sort by name/cost/size, display counts and keep desktop/mobile browsing compact. Preserve keyboard access and avoid repeated expensive preview generation.

### CODEX-05 — Detailed asset information

**Planned** · `codex-05`

Capability-based details such as capacity, need relief, construction timing, access, age limits, durability and accessibility; reuse existing registry and model helpers. No per-asset UI branches or live park mutations.

### CODEX-06 — Interactive 3D previews

**A/B implemented in v0.5.282; C planned** · `codex-06`

- CODEX-06A — Clickable known physical asset thumbnail opens a full-screen viewer over the existing Guide without changing scroll/tab state. Static thumbnails and hidden research remain unchanged. Capture and upload one actual registered rest-pose model only after clicking; retain static fallback, dispose resources on close.
- CODEX-06B — Mouse/touch orbital rotation, wheel/pinch zoom, keyboard/button camera controls and reset. Draw on invalidation only; no preview context or continuous RAF while browsing or closed. Preserve park pause and save state. Browser/device verification pending.
- CODEX-06C — Optional ride animation and lighting inspection; planned. No animation in the current viewer.

CODEX-04 retains its existing browsing/filtering scope and ID.

Placement rotation sensitivity (v0.5.114): require 144 CSS pixels of horizontal middle-button drag per 90° step, including reverse turns, rather than 48. Preserve the anchored preview, four-direction snap, camera and touch controls.

Continuous public paving (PATH-CONTINUE-01): retain the last endpoint after each successful line or rectangle; preserve retries, camera gestures and existing validation. Done or stationary right-click exits.

Path placement help (v0.5.116): use clear stage-specific click/tap instructions for public paths and continuous queues; retain cost, tile count and validation feedback.

Visitor walking balance (v0.5.119): retain full baseline pace at 50% stamina or higher, then interpolate to 80% pace at zero. Use the shared pace function for all visitor activities; staff select their unchanged movement profile. No navigation, age profile, stamina rate or save changes.

Construction completion audio (v0.5.133): original short rising chime on actual construction deadline crossings, shared positional mixer, one simultaneous completion voice, independent of placement animations. No past-event replay or construction timing changes.

### NATURE-01 — Natural scenery placement growth

**Implemented pilot — v0.5.134** · Nature tag for trees, shrubs, flowers and grass; Shade Tree only opts into the reusable cosmetic growth effect. Existing placement-motion and reduced-motion preferences respected. Further plant or rock animation profiles are optional future content; browser visual verification outstanding.

Construction completion sound refinement (v0.5.135): replace the melodic notification-like chime with a short mechanical fastening sequence, rising motor sweep and definitive steel-lock impact. Existing cue timing, spatial audio, voice limit and save behavior are unchanged.

NATURE-01 follow-up (v0.5.141): explicit placement-motion preference, first-frame start, bounded elapsed steps and a more visible 1.4-second growth curve. Shade Tree remains the only animated nature asset; visual device verification outstanding.

### NATURE-02 — Shared placement animation defaults

**Implemented v0.5.142** · Registry resolves explicit override before tag/category defaults. All 15 Nature-tagged scenery assets inherit `grow`; `none` opts out. Existing cached growth, timing and placement-animation setting retained. Browser visual verification outstanding.

### CONSTRUCT-01 — Default construction profiles

**Implemented v0.5.144** · Operational catalogue assets default to assembly (4+4 park minutes, 2.4 lift). Explicit track profile (6+10, 5.4 lift) and timing/lift overrides resolve once in the asset registry. Existing construction schedules, office/shop lifts, nature effects and save-only instant records remain unchanged. Skyloop declares track rather than being selected by ID in the construction renderer. Generic construction geometry and reusable track impact audio are later phases; browser visual verification outstanding.

### CONSTRUCT-02 — Universal assembly

**Implemented v0.5.145** · New assembly models default to generic pad/scaffold geometry, scaled to the rotated footprint and declared height, with cached full-model rise and scaffold removal. Existing authored models explicitly retain custom stages; track requires custom stages. No save fields, simulation changes or per-frame mesh rebuilding. Focused regression added; browser visual verification outstanding.

### CONSTRUCT-03 — Track construction

**Implemented v0.5.151** · Named authored preset registry shares each compiled placement timeline between rendering, per-vertex segment delays and positional contact cues. Validated preset references, configurable groups/stagger/duration, existing shader timing and mixer. Skyloop retains its 24 groups and exact animation; Splash Ride stays on its player-built route workflow. Synthetic second preset regression; live browser/audio verification outstanding.

### CONSTRUCT-04 — Placement profiles and integration

**Implemented v0.5.153** · Shared cosmetic placement scheduler now supports a 650 ms full-size drop and settle for non-Nature scenery, 1.4 s Nature growth unchanged, explicit grow/drop/none overrides and existing staggered rows. Cached temporary meshes retain paved-scenery elevation; existing settings, paths, construction, occupancy and saves remain independent. Focused regression added; live desktop/mobile visual verification outstanding.

Locked asset catalogue polish (v0.5.147): shared locked-card presentation and hover/focus requirements tooltip, with nested ALL/ANY logic, blueprint/research/milestone labels, unchanged click/tap and favorites behavior.

### UI — Delayed asset hover (v0.5.150)

Ground selection — v0.5.313: shared camera picker uses ordinary assets' rotated ground tile footprint, not their full physical/operating height. Hover, inspection, eyedropper and single-object demolition share the picker; path fallback and the permanent entrance's map selection envelope remain intact. Physical clearance, track reservations, height metadata, placement, saves and simulation are unchanged. Focused camera regression covers empty space behind Skyloop, rotated footprints, four camera headings and desktop/phone viewports; live browser verification pending.

Implemented: 500 ms desktop mouse dwell and projected asset name using shared inspection picking. No hover effects during placement, gestures or touch.

Asset hover (v0.5.287): retain the existing cyan mesh tint during an ordinary left-button press and transfer to the selected mesh on release. Cancel the tooltip dwell separately; clear hover for camera drags, other buttons, touch, placement and cancellation. Existing static vertex-range tint, selection outline, geometry and simulation are unchanged. Focused pointer lifecycle regression; browser/device verification pending.

Asset hover (v0.5.285): immediate pointer-movement cyan mesh tint replaces the hover footprint outline. Static chunks retain per-object vertex ranges at upload and split only the hovered batch into at most three draw ranges; no hover-driven geometry upload, chunk rebuild or shadow rebuild. Moving parts and temporary scenery reuse the selected tint; click selection and delayed 500 ms name tooltip remain unchanged. No gameplay or saves changed. Browser/device verification outstanding.

Building creation standard consolidation (v0.5.154): documented the current asset definition fields, capability/group values, automatic profiles, progression gates and authoring examples in the existing single standard. No new feature or gameplay changes.

Kraken (v0.5.159): 10×10 radial-wave thrill ride, eight moving arms, 16 seats, shared passenger/mesh pose, counter-rotating head, front entrance and rear exit, research blueprint and staged construction. Browser and balance verification outstanding.

Temporary desktop debug tools (v0.5.161): isolated debug.js panel, cash grant, staggered ordinary guest injection, all public asset grants; no mobile panel, normal traffic limit unchanged. Remove after testing.

PERF-01 (v0.5.164): desktop-only live CPU profiler, capture/report and temporary diagnostic switches. Measure first; GPU execution timing not implemented. Further optimization pending measured captures.

PERF-01A / PERF-02 (v0.5.166): single-owner RAF scheduling, unique frame interval statistics with duplicate counters, optimized CPU crowd packing and reference toggle. No triangle reduction; focused parity tests. PERF-03 off-screen culling, PERF-04 GPU instancing foundation, PERF-05 GPU animation/appearance, PERF-06 LOD, PERF-07 measured follow-up remain planned.

PERF-03 (v0.5.171): conservative orthographic character culling before template lookup/packing/upload, off-screen cache retention, zero-survivor upload skip, profiler switch and counters. No simulation or shadow changes; PERF-04 remains planned. Focused projection and buffer regression passed; real device tests outstanding.

PERF stress harness (v0.5.172): desktop Cheats expands staggered arrivals to 500/1,000/2,000/5,000, bounded to 5,036 active guests, progress and cancel; normal arrival cap and simulation unchanged. Use for PERF-04–07 benchmarks. Large crowd throughput and memory remain unverified on device.

PERF-04 (v0.5.176): optional WebGL1 instanced crowd atlas, exact per-template position/color, compact 32-byte instance records, bounded 96 MiB atlas, ambient-only standing/walking support, CPU fallback, profiler counters. No default renderer change. Real browser validation and PERF-05 pose/lighting expansion pending.

PERF-05 (v0.5.178): full pose basis instances, seated/ride support, POV projection, shared lighting shader, adaptive bounded atlas pages and cold-page eviction; CPU fallback preserved, opt-in pending device testing. PERF-04 user captures: CPU 1,000 visitors 41.02 FPS / 22.47 ms / 1062.25 MiB/s; GPU 1,179 visitors at end, 1,101 of 1,149 submitted on GPU, 59.98 FPS / 6.16 ms / 95.89 MiB/s, atlas 60.18 MiB. Different visitor/building counts, not controlled A/B; GPU execution time unavailable. PERF-06 remains planned.

Follow-up (v0.5.181): GPU crowds default on, per owner request, with capability/pose/cache fallback and comparison switch. PERF-05 Enhanced benchmark: 2,000 visitors, 1,958 of 1,988 visible on GPU, 59.68 FPS / 11.07 ms CPU / 95.97 MiB atlas; Performance preset: 2,000 visible, 1,997 GPU, 59.98 FPS / 8.14 ms CPU / 67 MiB atlas. GPU time unmeasured; mobile and visual parity still need verification. Separate movement change: cached equally short public path choices with Debug toggle. PERF-06 remains planned.


PERF-06 (v0.5.187): shared high/medium/low character templates, projected-height hysteresis, protected selected/riding/accessibility characters, shared CPU/GPU inputs, full-detail diagnostic switch and per-tier counters. Device validation and controlled captures remain open for PERF-07.


PERF-06 follow-up (v0.5.189): cap ordinary camera-driven character mesh transitions at 12 per rendered frame, preserve immediate protected detail, and continue pending transitions in paused parks. Profile total/peak changes and pending count. This does not change world-detail batch invalidation or first-visible template allocation; verify zoom hitches on device before further optimization.


PERF-07A.1 (v0.5.190): append-only passive scenery bypasses public graph and provider/staff resync; path/queue/track scoped invalidation separates moving rides, water, queue links and access markers from static revision. Out-of-frame placement stages and render rebuild timings included in profiler. Full/destructive operations remain conservative. Full static batch still rebuilds; placement/animation capture, device validation, chunk caching and custom track caching remain open.


PERF-07A.2 (v0.5.192): owner Enhanced baseline 911→928 objects, 14 guests, 12 static rebuilds totaling 6167.8 ms (peak 617.1 ms), max frame 666.9 ms; no ride/queue/access/water rebuilds. Cache 8×8 tile static object chunks, retain unchanged buffers, include visual dependency signatures and profile/full-edit invalidation, draw the same chunks in the sun pass, separate path FX and track/apron batch scheduling. Profiler includes chunk counts and separate detail/FX times. Full/unknown operations and zoom profile changes still invalidate all chunks; independent track geometry caching and animation refinements remain planned. Device verification outstanding.


PERF-07A.2 follow-up (v0.5.195): placement capture validated 59.98 FPS (904→940 objects, 0 guests), peak static 18.1 ms. Zoom capture (1426 objects, 2035 guests) exposed 56 simultaneous chunk replacements, 426.7 ms static peak and 466.8 ms maximum interval. Budget ordinary profile-only replacements at one chunk per render, keep previous meshes until replacement, handle zoom reversal and immediate content edits, continue paused scheduling, and defer profile-only detail batch to a separate frame. Full-layout invalidation remains immediate. GPU atlas saturation is separate PERF-07 validation work. Device zoom validation outstanding.


PERF GPU batching follow-up (v0.5.239): 256 MiB capture 32.23 FPS, 4,950 GPU / 19 CPU people, 1,030 GPU batches, 190.73 MiB atlas; camera differed from prior capture. BATCH-01 consolidated upload, BATCH-02 adaptive 32–256 template capacity, BATCH-03 visible/full-page preference and bounded sparse-page migration. Original A/B retained. Compare warmed fixed-camera captures at 256 MiB; no measured improvement claimed yet. Geometry-family padding deferred.

PERF atlas experiment (v0.5.236): owner 5,004-guest capture at 8.07 FPS showed 95.98/96 MiB atlas, 955 GPU and 1,350 CPU instances. Add temporary desktop budget selection (64–1024 MiB), retain 96 MiB default for mobile/non-debug, preserve cached pages on increases and clear over-budget pages on decreases. Compare warmed 96/256/512 MiB captures at the same camera and population; actual performance remains unverified. Other fallback reasons remain possible.

PERF-07A.2 optional world LOD (v0.5.196): owner zoom capture with 904 objects and 2000 visitors showed 54.79 FPS, 83.3 ms maximum interval, 72.1 ms peak static rebuild, 111 profile replacements at maximum one per frame. Automatic static geometry LOD is now an opt-in Debug/Profiler switch, off by default; fixed graphics profile avoids zoom-triggered mesh regeneration. Preserve chunk cache, character LOD and staggered opt-in behavior. Compare fixed and dynamic world detail with identical camera movement and populated park before further optimization.


PERF-07 scale follow-up (v0.5.202): optimize thought bubble presentation independently of gameplay. Use optional visitor change/removal notifications, active registry, 100ms candidate discovery, pooled elements and shared camera projection. Preserve existing timing, selected guest, desktop/portrait caps and hidden/always/change modes. Report candidate and projection workload; compare 4× ~2000-visitor capture against prior 2.26ms thoughts baseline. Device verification pending.


Guide maintenance (v0.5.207): refreshed existing Park Guide Mechanics cards against live gameplay through RES-08, including queue patience, mechanic dispatch, scientist lab work, secret discoveries, one-time blueprints, per-building Skyloop retrofits, milestones, calendar/lighting, POV and thought display. Documentation only; no new mechanics or performance phase completion implied.


Guide accuracy pass (v0.5.208): verified live mechanics against gameplay sources and inspector controls, refined scenery mood penalties, carnival plaza access and capacity, queue/dispatch/closure behaviour, repair and retrofit timing, funding and research checkpoints; added service, closure and time cards. Corrected stale scientist recruitment copy. No gameplay changes.


### Visitor Behaviour Lab

- VISITOR-01 — implemented v0.5.212: shared age, personality, arrival, needs, departure, queue and decision balance settings; preserve existing numeric defaults apart from new recreational choices.
- VISITOR-02 — implemented v0.5.212: essential services and rest first, weighted available ride/browse/carnival/explore offers, bounded browse claims and decision interval. Initial weights need owner testing.
- VISITOR-03 — implemented v0.5.213: expanded desktop Debug Visitors lab with hypothetical needs/budget/mobility, age profile and recreational channel tuning, read-only actual available-offer next-choice distributions and four-age comparison; explicit session-only Apply, revert and defaults draft. No background sampling; device verification pending.
- VISITOR-04 — implemented v0.5.223: bounded seeded population forecasts, scenario presets, active/draft comparison, cumulative queue estimates, named browser-local presets, validated JSON import/export, reset, explicit apply and Info. Full competing-guest visits remain outside scope. Browser/device verification pending.

VISITOR-03 review (v0.5.214): focused real-engine and browser regressions, debug scroll reset on switching tabs, preserve normal HUD and mobile visibility. No new gameplay or balance changes. CI verification pending at commit time.

Shared gameplay limits (v0.5.215): centralized opt-in registry, total 64-tile per-ride queue cap and unchanged public-path selection dimensions. Keep older over-limit saves valid, block extensions, derive messages and guide text from the rule. Add future limits only where a feature explicitly opts in.

Shared limit UI (v0.5.216): optional queue total / maximum on the existing cursor hint and touch placement status, red overflow and authoritative commit rejection.

VISITOR-03 queue tuning (v0.5.217): add Queues subtab with shared draft settings and read-only actual threshold/per-check forecasts for each age and selected ride. Session-only apply; existing queued thresholds preserved. No default balance change.

VISITOR-04 partial (v0.5.219): explicit copy/export report for draft and active visitor balance, hypothetical scenario and actual policy forecasts. Population sampling, presets and import remain separate planned work.


### ATTR-01 — Shared indoor attractions & Space Science Center

**Implemented v0.5.360 — full CI and live verification pending.** · `attr-01`

ATTR-01 (v0.5.360) — Shared indoor attractions and Space Science Center. Register `service.recreation:'exhibition'` or `'experience'` on an indoor attraction with empty need effects, positive attractiveness and `activity:'indoorAttraction'`. Shared browse claims, entrance routing, hidden occupancy, quoted fee, closure and egress remain authoritative. Separate age-tuned recreation weights and facility pools exclude exhibitions from shopping. Science Center: 8×6 tiles, $6,500, 80 capacity (adjustable to 120), 45–75 park-minute baseline (60 default), $8 admission, Prestige II (base +10 happiness ×1.2 = +12), 15 visit relief, all ages, generic assembly construction, static dome/rocket/Saturn model. No new save fields, interior rendering, staffing requirement or scheduled events. Full CI and browser/device verification outstanding.

Future indoor exhibitions and experiences are asset/model additions through the same registry. Scheduled events and active/outdoor experiences remain separate future mechanics; no parallel indoor simulation.


### DEV-TUNE-01 — Developer balance controls

**Implemented v0.5.560 — focused checks; full CI/live browser verification pending.** Settings Developer tab uses `ParkSettings.developerFields` and normalized device-local `developerTuning` preferences. Staff-only continuous drain/recovery and hunger/thirst/toilet multipliers default to 1×. New and loaded parks use the same device preference getter, no saved park fields. Independent reset and global Defaults restore neutral tuning. Extend registry and the owning simulation hook for future mechanics; do not create additional polling or duplicate settings panels. Before shipping a player-only release, remove/hide the Developer controls and neutralize persisted developer overrides as appropriate; not a multiplayer/security boundary.


### DEV-TUNE-02 — Developer categories and visitor needs

**Implemented v0.5.564 — focused regression coverage; full CI/live verification pending.** Generate one category button and grouped controls per distinct developer registry group. Staff and Visitors retain independent 0–3× rates and category/all reset; prior staff preferences migrate by stable IDs. Visitor tuning affects continuous needs in the same shared integrator, including original and staggered profiles; pending elapsed time retains its former tuning snapshot until flushed. No new visitor scan or scheduler. Future categories use the same registry and explicitly connect their controls to the appropriate engine.

### BAF-01–04 — Building Authoring Foundations

Build upon the existing game rather than recreating it. Extend the visual asset library and authoring tooling, not the simulation/renderer. Preserve existing gameplay and model parity in migrations. Each reusable addition has a real registered consumer and focused tests.

- **BAF-01 — Shared lighting fixtures and layout recipes (implemented, integrated verification pending; Codex/ChatGPT):** BAF-01 — v0.5.605: shared pure layout spans/perimeters with port openings and alternating fixture selection, named fence-cap/garden-lantern/tall-park-lamp fixture styles, source generation and emissive-cap material helpers. Skyloop layout is authoritative for ports, fence panels and all 20 cyan sources; both lamp models and definitions use named fixture styles. All three raw definitions and the original panel sequence matched exactly; six lamp geometry-command comparisons matched. No new renderer, tick, utility demand or save field. Focused Node/CI and live visual verification pending.
- **BAF-02 — Architectural styles and material palettes (partial; ChatGPT):** extend existing architecture, material and geometry modules with reusable human-scale roof, canopy, column, storefront and theme presets when real assets require them; no forced uniform aesthetic.
  - **BAF-02A — Shared construction scaffolding (implemented v0.5.607; integrated verification pending):** extract bounded perimeter scaffold geometry from the construction renderer and migrate Skyloop's paired station scaffold and material stacks to a pure model library. Partial sides and narrow/tall footprints use the same recipe; existing generic and Skyloop primitive commands matched in 76 isolated comparisons. Foundation, stage timing, cache lifecycle, motion and saves unchanged. Remaining BAF-02 architecture/material work is planned; full Node/CI and live visual checks pending.
- **BAF-03 — Interior layout and mechanical animations (planned; Codex foundation, ChatGPT consumers):** reuse the walkable-shop contract, shared layout/collision, cached prop meshes and existing motion hooks. Establish reusable fixture footprints and rigid poses only where needed.
- **BAF-04 — Asset authoring automation (planned; Codex):** development-only scaffolding, registration/script/precache updates and focused validation; preserve stable IDs, current catalogue and loader. Split the mandatory authoring workflow from specialist reference reading where useful.

## Major Plan 12 — Immersive POV & Playable Park Experience

**Partial — core foundations delivered; expansion planned** · `gpt-park-immersive-pov`

One plan for managing the park from above and experiencing the same live world from within. IPD and WILD-17 are merged; preserve all historical IDs and completed work. POV-06, ride POV, WILD-05, ORG-ASSET and VAL remain referenced, separate foundations.

Build upon the existing game rather than recreating it. Read latest main, root/local AGENTS.md and relevant standards. Reuse existing cameras, visual/interaction registries, service and ride systems. No separate renderer, simulation or catalogue. Implement only the requested phase.

### Phase 1 — Core POV foundation (POV-06)

**Implemented; live acceptance pending** · `imp-01`

- Retain free walking, public paths/queues, existing camera controls and ride POV. No repeat implementation.

### Phase 2 — Immersive rendering foundation (IPD-01/02/04/05)

**Implemented foundation; live acceptance pending** · `gpt-park-extra-36`

- Retain additive detail, quality/cache budgets, shared props and employee buffers, live service poses and Park Guide preview. Lemonade, Burger and Water Blaster art already exists. Replacement meshes not implemented.

### Phase 3 — Player interaction foundation (WILD-17A)

**Implemented foundation; live acceptance pending** · `gpt-park-wild-play-as-visitor`

- Retain desktop E prompts, provider/session lifecycle, $50 session wallet, golden tickets and Water Blaster pilot. WILD-17B aiming and shot feedback remains planned in Phase 6.

### Phase 4 — Advanced immersive foundations (Codex)

**Foundation and scoped pilots implemented in v0.5.574; live acceptance pending** · `imp-04`

- Water Blaster Race uses a fixed station with bounded look. The automated walkable fixture covers the counter and exit. The moving fixture follows actual Ferris Wheel seat poses with an upright camera. Ride boarding and detailed interiors remain expansion work.
- Review 69482ba: targeted visitor-play and startup CI tests passed; 24 isolated actual-source checks across four rotations passed. Overall CI failed, Pages deployment passed. Current walkable API is one flat rectangular local floor with rectangular obstacles; polygon/grid and multi-floor support, nested interaction sessions, separate session render intent and replacement shells are deferred. Shared frame/pose/look/bounds validation was subsequently added; invalid spaces are rejected before session admission or payment. See the focused regression. Existing free-walking render intent remains; interior art must work with the normal shell and all quality tiers. See [authoring guardrails](docs/building-creation.md#imp-04-authoring-and-review-guardrails-v05574). No live FPS/browser acceptance yet.

- 4A — Extend existing interaction sessions and local anchors. Optional independent fixed, walkable and moving modes; authored local position, rotation/elevation, look limits, entry/exit/return anchors and eligibility. Press E to enter, Escape/Done to return. Fixed mode snaps to a position, disables translation, permits look/input; no interior needed. Buildings can offer multiple interaction points, including inside walkable areas. One active session, safe cancellation, closure/removal/move handling and validated public return; no failed-entry charges/rewards.
- 4B — Walkable areas: building owns optional local floor polygon/grid, simple walls/obstacle bounds, entrance/exit and counter anchors. Garden Restaurant example: enter, walk among tables to the counter, look around and leave; kitchen/staff-only zones blocked. E-based entry acceptable initially; seamless doors later. Bounded local collision for one active player only, reuse existing transforms and movement, no physics engine or NPC routing changes. No runtime cost outside active player session.
- 4C — Fixed pilot: Test Your Strength example, E snaps player to authored station, allow look and gameplay input, return to safe exterior on completion/cancel. Reuse Water Blaster as proof if simpler; actual strength gameplay belongs to Phase 6. Prove walkable mode with minimal Garden Restaurant or fixture. Moving mode consumes existing seat poses; actual boarding requires safe capacity/admission and may be deferred to Phase 6 if cross-system integration is not minimal.
- 4D — Rendering/performance: additive by default; optional replacement/split-shell support only when a pilot needs it and safe without global static batch rebuilds. Explicit live session render intent, keep management/CCTV/Guide isolation. Essential geometry and boundaries remain valid at every quality tier. Lazy cached art, bounded resources, no inactive session processing. Profile cache churn/dense parks and repeated entry/exit; optimize only with evidence. Document asset-local authoring and focused lifecycle/rotation/closure/return tests. Minimal end-to-end pilots, no bulk art or minigames.

### Phase 5 — Immersive building expansion (IPD-03)

**Partial; remaining content planned** · `imp-05`

- IMP-05 Garden Restaurant interior (v0.5.586): hollow shell retains existing roof, footprint, terrace and exterior palette; central doorway is open. Static family canteen adds two tables/eight chairs, five stools, service bar, menu panels, pendants and potted plants. One authored local layout drives model positions and flat collision across terrace and hall. `ParkModelVegetation.indoorPlants` / `indoorPlant` provide leafyFloor, tabletop and floweringPot presets; reusable `hollowWall` and `barStool` recipes added. The stationary cosmetic worker uses `attendantBodyBuilder` with sharedMesh and a separate uniform/idle arm; appears on enabled immersive tiers, not Off. No staff entity, animation, purchase or NPC service changes. Geometry and collision remain visible at all quality levels; static mesh grows from 10,194 to 20,934 vertices at medium/smooth (CPU captures, not FPS). 206 isolated actual-source checks, including all rotations, 156 finite mesh captures and shared worker/plant envelopes, passed; restaurant-only intentional geometry fingerprints updated. Full CI, live visuals and FPS pending.

- After Phase 4 and relevant VAL reuse/acceptance, expand shops, rides, facilities, attractions and scenery in small asset-local batches. Reuse props, uniforms, articulation and animations. Keep ORG-ASSET migration separate. Walkable areas and interactions remain optional.

### Phase 6 — Playable attractions and services (WILD-17B onward)

**Partial — first public fixed and walkable pilots implemented; live acceptance pending** · `imp-06`

- IMP-06 Strength mini-game (v0.5.581): desktop player aims the actual cursor at the existing hammer and holds LMB; shared projected handle/head hit target, pointer capture, cycling 0–100% charge (2.4 simulation seconds per cycle), release locks score and triggers the hammer strike, puck and bell. Existing 82% target, configured fee, one golden ticket, safe return and NPC rounds preserved. Twenty-second pre-strike timeout, cancellation without strike, one release per round. Pointer lock is suspended for the active mini-game; drag elsewhere to look. Asset-local provider owns controls, shared carnival simulation owns timing/scoring, renderer reuses hammer mesh. 24 isolated actual-source assertions with fixture dependencies passed; focused regressions added; full CI and live mouse/visual testing pending.

- IMP-06 first public content pass (v0.5.579): Test Your Strength uses real carnival admission and rounds, one timed Space strike, the existing score meter and bell, configured price and one golden ticket for meeting the score target. Garden Restaurant offers free entry to the existing open terrace, flat collision and a menu price action, with no access to the solid dining hall, NPC capacity changes or meal transaction. Asset-local interaction modules are explicitly registered in app.js. No new meshes, saves or mobile interaction changes; focused tests added, 14 isolated provider/session assertions passed, live verification pending.

- Complete Water Blaster aiming/feedback, then Test Your Strength, shop purchases, restaurants, arcade/carnival games and moving rides. Use actual pricing, admission, capacity, ride/queue/service lifecycle and safe exits. No bypassing admission for ride teleport. Session wallet/tickets remain provisional. ChatGPT content; Codex only for unresolved ride/admission foundations.

### Phase 7 — Immersive atmosphere (former IPD-04 proposal)

**Partial; remaining ambience planned** · `imp-07`

- Reuse Water Blaster ambience, shared audio and motion settings. Add bounded nearby sound, cooking effects, water, machinery and lighting only for real consumers. No offscreen loops.

### Phase 8 — Optimization, mobile and integration

**Planned** · `imp-08`

- Verify dense-park frame times, cache eviction, resource release, management parity, mobile Guide and eventual playable controls, startup/offline and full regression. Focused checks throughout earlier phases; existing live and CI gaps remain open.

### Historical IPD / WILD-17 records (not active tasks)

Earlier dates, paths and status wording are historical. The phases above govern future work; no delivered functionality is to be repeated.

#### Idea 36 — Immersive POV building detail

**Partial — IPD-01/02 implemented; desktop visual acceptance pending; expansion planned** · `gpt-park-extra-36`

- IPD-01 and IPD-02 implemented (v0.5.484 / v0.5.487); desktop visual acceptance pending; IPD-03/04 planned. Additive local static and cosmetic animated layers are eligible only for live visitor walking POV and free-walking POV; management, staff, ride, indoor/seated tracking, CCTV captures, title, previews, thumbnails and map retain base visuals. Alternate base meshes, object-level occlusion culling and global static chunk culling are deferred. No new gameplay, staffing, collision, navigation or park save fields.

##### IPD-01 — Shared immersive detail foundation (Codex)

**Implemented in v0.5.484; live verification pending** · `ipd-01`

Review of v0.5.484 (08db4388): the dedicated immersive detail and startup/script-cache tests passed in CI run 49579910507. The independent Theme Park suite still reports the same 95 failing test files as the preceding commit (run 49577307215); full CI is not green. Actual WebGL appearance, simultaneous live CCTV, device FPS and dense-park resource measurements remain unverified.

- Current implementation: Low is the default (12-tile static range, no animation); Medium/High use 24 static and 12 animated tiles. The renderer shares one local mesh per layer descriptor, with one-tile exit hysteresis, frustum rejection before lazy upload, tier budgets and eviction. Candidate refresh scans the building array on layout/source changes, camera travel of two tiles, or movement of at least one world unit after 150 ms; it is not a spatial index. Per-frame traversal of the nearby candidate list is not itself capped by the visible-object budget. No object-level occlusion; ordinary depth testing hides overlapping surfaces.
- IPD-02 authoring: use the existing immersive descriptor on the Lemonade Stand model family (assets/models/shops.js); use local world coordinates about the footprint center, +Z frontage, conservative bounds enclosing animated travel, instance-independent mesh builders and read-only visibility/elevation/pose hooks. The current animated contract supports one rigid layer and local x/y/z/yaw offset, not skeletal or articulated worker motion or transaction-event dispatch. Add a small reusable extension only if the pilot needs it; never read per-building price/state inside a shared static mesh builder. Oversized/empty layers are cached as non-drawable until eviction or reset; keep mandatory props within Low's 3,000-vertex per-layer budget or design an explicit quality fallback. Test animation on Medium/High; no simulated staff.

- Read latest main, root/local AGENTS.md, lessons learned.md, building-creation and runtime standards, Idea 36, existing assets/model registry, static-chunks, mesh-buffers, rendering/scene.js, rendering/pov/perspective-camera.js, rendering/pov/feed-target.js, ui/pov/walking-view.js and free-walk.js. Audit actual camera session identity and simultaneous CCTV capture path; reuse current render ownership, geometry/material builders, GPU buffer lifecycle and camera state. Do not infer eligibility from perspective projection alone.
- Register opt-in providers by stable asset ID/capability, with asset-local static detail builders, optional bounded cosmetic animated builders and optional replacement mesh support (only if the existing base can be safely suppressed per eligible pass without rebuilding global static chunks; otherwise document as deferred). Use authoritative building ID, position, rotation, height and visual/layout revisions; gate details on construction completion and appropriate operating state. No asset-ID branches in the scene or second asset catalogue.
- Use an explicit render-pass/camera intent contract: live walking visitor POV and free-walk opt in; all other modes and offscreen CCTV captures opt out even during immersive POV. Preserve the ordinary model, projection, state and shadow/GL restoration. No duplicate scene, global camera mutation, separate simulation or permanent per-building geometry. Keep details absent from thumbnails, previews, title, map and management.
- Select nearby eligible buildings through existing spatial/layout infrastructure where suitable, at a bounded cadence with hysteresis and conservative view culling. Initial configurable trial distances in tiles: animated detail within 12, static within 24; outside use base only. Use shared/cached geometry and materials, lazy creation, bounded pooled or reusable resources, activation/build budgets and cold eviction; avoid full-park scans per frame, global static chunk rebuilds on camera motion, per-frame uploads of static detail, and updates for inactive animations. Handle mode exit, pause/reduced motion, move/rotate, removal, construction, closure, load/reset and context disposal. Reuse profiler counters or add capture-scoped active meshes, builds/uploads, CPU cost and resource counts.
- Add device-local Immersive POV Detail Off/Low/Medium/High through the existing graphics settings; choose conservative defaults and document tier budgets. Off and excluded passes incur no detail preparation or draw work. Preserve mobile controls, PWA/script order, CommonJS tests and settings compatibility. Provide a minimal existing-asset pilot on the lemonade stand (one simple counter prop, optionally a bounded idle transform) to prove the full path; defer detailed interior, worker art and purchase animations to IPD-02.
- Document the provider authoring recipe, coordinate/visibility contracts, lifecycle, resource limits and how future service events can drive cosmetic animations without gameplay mutations. Add focused regressions for eligible/excluded modes, simultaneous CCTV, distance hysteresis, limits, rotation/placement lifecycle, disabled/reduced-motion behavior, cleanup, repeated entry/exit and base parity. Run focused checks and node core/check.cjs; compare matched management/POV profiler captures and browser desktop/mobile where available; report actual tests and device gaps. Update roadmap, Ideas, README, scoped instructions and game release notes. Do not begin IPD-02.

##### IPD-02 — Lemonade stand immersive pilot (ChatGPT)

**Implemented in v0.5.487; visual refinement v0.5.489; live desktop verification pending** · `ipd-02`

IPD-02 visual refinement v0.5.489: rendered actual model meshes using the existing 58-degree visitor perspective projection in an isolated depth-buffered software preview, front and angled (not a live WebGL game test). Added legible LEMONADE fascia, finished jambs, larger menu lettering, rear shelves, spare cups, bottles, fruit crate and folded cloth; adjusted tray, cup stack and facial details. All five layers fit the existing 3,000-vertex Low limit, full/station/track base geometry is byte-identical, and isolated IPD regression/actual-art checks passed. Prior v0.5.487 CI passed the IPD tests; full suite had 95 failures. Live browser lighting, motion and FPS remain pending.

Implemented in v0.5.487; desktop visual/performance acceptance pending. The existing Lemonade Stand gains a detailed dispenser, drip tray, cups, straws, register, lemons/prep board, hanging menu with actual price, and a cosmetic attendant in eligible POV only. A reusable rest-capable attachment/price-variant contract keeps Low static and enables shoulder motion on Medium/High. The real successful service completion timestamp drives a short serving gesture; unavailable shops hide the attendant. No independent worker simulation, gameplay/save changes, whole-model replacement or new occlusion pass. Actual art generation fits the Low tier's per-layer budget; fixture and integration checks do not establish live WebGL appearance.

- IPD-01 foundation is implemented; start with live appearance and resource checks on the existing fixture. Use the documented current provider limitations and tier budgets; a shared event/pose extension for articulated workers or real purchase reactions may be required. Do not recreate the rendering foundation.

- Requires verified IPD-01 provider contract. Preserve the existing lemonade stand exterior, placement and service access; use the registered local detail layer to furnish the serving counter with lemonade dispensers/liquid, paper cups, lemons, preparation surface, shelves, cash register and a menu board showing the authoritative price.
- Add one cosmetic shop attendant behind the counter using shared character primitives and cached templates. No recruitment, payroll, needs, pathfinding, independent AI or gameplay staff requirement. Use subtle idle movement and bounded serving animation driven by real successful lemonade transactions where supported; no fake transactions, offscreen animation work or simulation effects. Closed/unavailable shops should show appropriate inactive detail.
- Check close-up first-person composition, rotated copies, construction/closure, toggling POV and graphics tiers, CCTV exclusion and matched management/POV CPU, frame times, triangles, draws and memory on desktop/mobile where available. Adjust detail budgets using evidence before wider rollout.

##### IPD-03 — Immersive asset expansion (ChatGPT)

**Planned** · `ipd-03`

- Dependency: complete the shared visual asset library parity refactor (Major Plan 11, VAL-01A–I) and obtain owner acceptance before expanding IPD content. Reuse its shared prop/signage helpers; other proposed IPD architecture extensions remain separate.

- Requires IPD-02 visual and performance acceptance. Add localized providers incrementally for burger stand (grill, cook, ingredients), balloon shop (racks and assistant), restaurant (visible furnishings), carnival games (prizes/operator), ride stations (controls), and selected facilities such as Trauma Centre, research centre and security office (interiors only in eligible player POV). Reuse shared prop/character libraries, never add bespoke global render logic.
- Keep all additions optional, bounded and cosmetic; respect the existing footprint, access, operations and state. Use alternate visual mesh only when necessary and supported by IPD-01. Test each asset independently and monitor aggregate budgets in dense parks.

##### IPD-04 — Immersive atmosphere (future ChatGPT)

**Planned** · `ipd-04`

- After the pilot and asset expansion, consider nearby spatial ambience (grills, machinery, shop activity), small animated machinery and environmental effects. Reuse existing audio mixer, positional audio if available, motion settings and IPD lifecycle/budgets. Limit concurrent emitters and update only eligible nearby assets; exclude CCTV and management, clean up on exit and preserve gameplay, saves and controls. Any actual playable visitor interactions remain WILD-17, not this visual system.

#### WILD-17 — Play as a visitor

**WILD-17A implemented in v0.5.566** · `gpt-park-wild-play-as-visitor`

- WILD-17A adds desktop Play as a Visitor, the shared interaction HUD and the Water Blaster Race pilot.
- WILD-17B adds aiming and shot feedback to the Water Blaster Race provider. Planned.

- Extend the existing POV and free-walking camera into an optional controllable guest mode: explore the live park, buy food, queue, board rides and play carnival games through the normal activity, admission and transaction systems. Return safely to management view; preserve simulation, saves and desktop/mobile controls.


### DEV-TUNE-03 — Wider gameplay balance controls

**Implemented v0.5.582 — focused regression coverage; full CI/live verification pending.** Add 12 registry descriptors, retaining all 10 previous IDs and defaults. Staff/visitor continuous mood and boredom rates use the existing needs tick; arrival wallet and ride rewards/queue tolerance are event-time effects. Maintenance multipliers use existing per-minute wear and hazard calculations; hazard zero does not override safety closure. Research output/odds apply in advance and read-only snapshot; zero output pauses progress and charges; caps, setback limit, seeded checkpoints and funding rules retained. No added per-frame UI, scheduler or population scans. Category buttons wrap responsively. Further parameters must have a genuine existing engine hook and tests, not inert sliders.

## Major Plan 13 — AI Development Optimization

**Planned — all seven phases; execute only on owner request.** · `gpt-park-ai-development-optimization`

Reduce ChatGPT and Codex context, discovery and verification overhead through concise scoped instructions, task-specific skills, accurate source maps and risk-based checks. Development workflow only; no gameplay changes.

**Build upon the existing game rather than recreating it.** Reuse existing instruction owners, agents/ roles, registries and tests. Keep source/gameplay, saves, existing roadmap IDs and runtime versions unchanged during instruction-only work. This is separate from ASTRA runtime performance.

### AI-OPT-01 — Instruction and context audit (ChatGPT)

**Planned** · `ai-opt-01`

- Planned. Prerequisites: None.
- Inventory root/local AGENTS.md, existing agents/ roles, lessons learned, authoring standards, roadmap and copy prompts. Measure file sizes and mandatory read chains; identify repetition, stale links and common unnecessary source searches. Record representative visual, UI and simulation task baselines where usage metrics are available.
- Produce a concise ownership and routing proposal; preserve mandatory safety, save, performance, reuse and delivery requirements. Audit only; do not restructure runtime code.

### AI-OPT-02 — Condense core instructions (ChatGPT)

**Planned** · `ai-opt-02`

- Planned. Prerequisites: AI-OPT-01.
- Keep root and game AGENTS.md concise, retaining universal invariants and clear task routing. Move specialist detail to its canonical owner and replace blanket document reading with targeted links where safe.
- Verify all critical rules still have an authoritative location, nested instruction scope is correct, and copied Ideas prompts avoid redundant reads.

### AI-OPT-03 — Task-specific development skills (ChatGPT; Codex only if needed)

**Planned** · `ai-opt-03`

- Planned. Prerequisites: AI-OPT-02.
- Extend existing platform-neutral agents/ roles rather than duplicating instructions. Pilot visual changes with concise source-discovery, reuse, scope and focused-check guidance; then add building, immersive POV, UI, visitor, staff, coaster, performance, documentation and testing roles only where responsibilities differ.
- Provide thin Codex SKILL.md wrappers in a supported .agents/skills location where appropriate; validate discovery and explicit invocation. For other AI environments use direct role paths. Skills load on demand; permissions and core AGENTS.md remain authoritative.

### AI-OPT-04 — Targeted source navigation (ChatGPT)

**Planned** · `ai-opt-04`

- Planned. Prerequisites: AI-OPT-01–03.
- Create concise verified ownership maps for asset registry and model folders, shared visual/lighting components, simulation, rendering, UI, tests and authoring contracts. Prefer existing registries, relative links and current source over duplicate inventories.
- Pilot a visual-only edit discovery path without reading unrelated simulation. Check paths and update maps when owners move; expand investigation when actual dependencies require it.

### AI-OPT-05 — Modular lessons and standards (ChatGPT)

**Planned** · `ai-opt-05`

- Planned. Prerequisites: AI-OPT-02–04.
- Separate universal lessons from domain-specific guidance; consolidate duplicated rules into their existing canonical standards or roles. Keep historical incidents available without mandatory full-history reading.
- Preserve authoring gates, reusable foundations, compatibility and regression lessons. Verify links and prevent conflicting instructions.

### AI-OPT-06 — Risk-based verification workflow (ChatGPT)

**Planned** · `ai-opt-06`

- Planned. Prerequisites: AI-OPT-03–05.
- Map task categories to focused syntax, model/geometry, UI, simulation, save and integration checks. Limit redundant reads and verbose command output; defer nonessential documentation only when explicitly permitted.
- Retain required delivery gates and expand tests for shared or high-risk changes; do not suppress failures or claim unrun checks. Separate heavy device/scale verification from small isolated changes when permitted.

### AI-OPT-07 — Benchmark and maintain (ChatGPT)

**Planned** · `ai-opt-07`

- Planned. Prerequisites: AI-OPT-01–06.
- Compare matched before/after tasks: visual tweak, inspector change and visitor logic change; record available input/output/reasoning tokens, tool calls, files read, elapsed time and correctness. Distinguish measured usage from estimates and plan limits.
- Review missed dependencies, test coverage, instruction drift and maintenance cost. Keep only proven useful instructions; report limitations and no invented savings.

## Major Plan 14 — Perchance Plan

**In progress — 01A implemented, verification pending; 01B–01D and 02–05 planned. Execute only on owner request.** · `gpt-park-perchance-performance`

Independent, measured performance experiments inspired by Isopark Tycoon. Select Regular or Perchance 30 Hz before creating/loading a park. Both use the same authoritative game state, saves, providers and renderer; only their simulation execution strategies differ. Preserve Regular and Astra as comparison baselines; retire Simplified Visitor Brain only after the new engine is safely integrated.

**Build upon the existing game rather than recreating it.** Reference: owner-supplied Isopark Tycoon standalone HTML, reviewed December 17, 2026. Its fixed 1/30-second step, 110-slot routine budget, 40 flagged updates, 6,400 preallocated records, cached flow fields and two visitor instanced meshes are design observations, not measured GPT Theme Park gains. Its urgent scan and adaptive graphics are not requirements to copy. Preserve existing plan IDs, defer speculative ASTRA work, and retain Astra and Regular as baselines. This revision authorizes planning only; each implementation subphase requires owner request.

### PERCHANCE-01 — Selectable simulation engines and fixed 30 Hz foundation (ChatGPT)

**Partial** · `perchance-01`

- Partial: 01A implemented; verification pending. Prerequisites: none. Implement 01A–01D in order, one approved subphase at a time. ChatGPT is the recommended implementation owner; Codex is optional only for unresolved cross-system complexity.
- Build upon the existing game rather than recreating it. Regular is the default frame-driven baseline; Perchance is an independent 30 Hz execution strategy selected before creating/loading a park. Use a common engine registry/interface and shared authoritative gameplay/state; do not fork the whole game, introduce a second authoritative clock, or scatter experimental mode conditions throughout existing systems.
- Keep renderer, UI, buildings, providers, transactions, gameplay records and save compatibility shared. No live engine switching; only one active engine per session. Preserve Astra independently and retire the Simplified Visitor Brain only after safe replacement in 01C. Keep the first experiment timing-only; defer intelligence/routing and crowd work to 02/03.
- Acceptance: all subphases complete with focused verification, Regular remains available and unchanged except necessary integration/approved obsolete-brain cleanup, and matched baseline captures recorded. No runtime or default change until the applicable implementation is explicitly requested.

#### PERCHANCE-01A — Shared engine boundary and Regular adapter (ChatGPT)

**Implemented foundation — isolated checks passed; full CI/browser pending** · `perchance-01a`

- PERCHANCE-01A — v0.5.652: implemented the shared simulation engine registry/session and Regular frame-driven adapter. The app calls the existing authoritative gameplay step once per running frame, with the original speed-scaled delta, legacy HUD checkpoint, event ordering and brain/Astra options. Debug tick, rendering, camera, overlays and ordinary audio remain outside the engine. Session lifecycle resets on valid park replacement, title return, pause and hidden document. No 30 Hz engine, selector, save-schema or deliberate gameplay change. Focused isolated source/adapter/lifecycle checks passed; full repository CI and live browser/device verification pending. Original scope: Prerequisites: none. Read latest main, root/local AGENTS.md, lessons learned, the current app frame loop/frame lifecycle, visitor/ride/staff/clock owners and startup/offline contracts. Inventory authoritative simulation calls, dt units, ordering, real-time versus simulation-time callbacks, lifecycle resets and profiler boundaries.
- Create a small engine registry and shared execution contract in simulation/engines/ (proposed registry.js and original.js; choose names consistent with existing owners). One active engine per park session. Inputs: elapsed frame time, speed/pause/lifecycle and existing world references/diagnostics; outputs: mutations of the existing authoritative state, invalidation/events and read-only timing/pose diagnostics. Share gameplay transactions and providers, not a second world or copied visitor/staff systems.
- Extract only the necessary authoritative simulation step boundary and adapt the current frame-driven behavior as Regular. Preserve existing dt, operation order, render/HUD/audio/UI cadence, existing brain/Astra/needs/movement options, RNG ordering as far as extraction permits and all saves. Leave current Simplified Visitor Brain behavior untouched for now. No public selector, no fixed-step engine or gameplay optimization in this phase.
- Acceptance: Regular remains the only public/default engine and has equivalent ordered calls, elapsed time, pause/speed behavior, save/load, admissions and charges. Add focused adapter/ordering/lifecycle fixtures; validate script order, standalone export, service-worker precache and browser startup. Document contract and ownership for 01B.

#### PERCHANCE-01B — Independent fixed 30 Hz engine (ChatGPT)

**Planned** · `perchance-01b`

- Planned. Prerequisite: 01A verified. Add simulation/engines/perchance/engine.js and scheduler.js (or equivalent focused modules) behind the shared registry. Reuse the shared authoritative gameplay step; do not duplicate app.js, visitor records, staff, ride controllers, access providers, economy, clocks, navigation or save formats.
- Use a fixed 1/30 simulation-second accumulator. At 1x target 30 steps per real second; accumulate elapsed time scaled by game speed, so faster speeds consume more steps subject to the explicit catch-up limit. At pause no authoritative steps; at resume/load/reset/tab suspension discard stale backlog safely. Cap elapsed input/backlog and per-frame catch-up, distinguish deferred and dropped simulation time, and expose step counts and effective Hz. Never silently simulate the same elapsed time twice.
- Advance the entire coupled gameplay pipeline coherently (visitors including rides/arrivals, crew, research, park clock, utilities, wear/construction and economic effects). Start with existing intelligence and gameplay rules; audit frame-sensitive probabilities, event crossings and elapsed-time rates rather than simply halving movement. Keep rendering, camera, UI and real-time presentation independent. Reuse existing pose interpolation or a bounded previous/current pose contract only if needed; never mutate gameplay from rendering.
- Acceptance: deterministic scheduler fixtures for 30/60/120 Hz render input, jitter, low FPS, pause, speed and stalls; compare equal elapsed simulation time and provider transaction counts against Regular. Exercise via tests/internal injection only until 01C. No public mode change, Simplified Brain removal or future budgeted intelligence yet.

#### PERCHANCE-01C — Main-menu engine selection and lifecycle (ChatGPT)

**Planned** · `perchance-01c`

- Planned. Prerequisites: 01A and 01B focused checks pass. Reuse the existing main-menu controls to offer Regular (default) and Perchance 30 Hz (experimental), before New Park map selection or Load Park saved-map selection. Use stable registry IDs and concise descriptions, keyboard/touch support and compact layout. A device-local remembered preference is optional only if existing settings ownership supports it; unknown/legacy choices fall back to Regular.
- Bind the chosen engine once when the park session is created/loaded; no live switching and no second engine ticking in parallel. Return to main menu to change engines. In-game Load Park uses the active engine; restarting or returning to menu disposes/reset transient engine state. The same save must load with either engine without changing the park schema or persisting engine-specific transient state. Show active engine in the existing profiler/HUD where appropriate.
- Regular keeps its established frame-driven behavior and existing original/optimized brain and Astra settings. Perchance initially uses shared baseline visitor mechanics and supports Astra off independently; test Astra on without forcing it or changing its default. Existing movement/needs overrides remain intact in Regular; define and report which are applicable in Perchance and avoid nested schedulers.
- Once the replacement is operational and tested, remove the obsolete Simplified Visitor Brain controls, exclusive implementation branches and counters in both entry points; preserve shared scheduler/provider helpers and safely ignore legacy preference values. This explicitly approved retirement is not a rewrite of Regular or removal of Astra. Verify New/Load/Back, in-game load, pause/resume, return to menu, both engine choices, saved parks and no duplicate charges/admissions.

#### PERCHANCE-01D — Profiler, regression checks and baseline comparison (ChatGPT)

**Planned** · `perchance-01d`

- Planned. Prerequisites: 01C verified. Reuse the existing profiler and Record 10s reports; identify engine ID, Astra state, requested/effective simulation Hz, render Hz, steps per frame, catch-up/deferred/dropped time, simulation CPU per second and per frame, p95/p99 frame times and GPU timing where available. No permanent population scans or allocations solely for profiling.
- Add focused regression coverage for Regular parity, engine selection/lifecycle, authoritative ordering, clock and speed, visibility/tab suspension, save compatibility, admissions, purchases, rides, staff, construction, research and utilities; validate classic script startup, offline/precache, standalone export, core checks and browser smoke. Record actual results and limitations, not assumed success.
- Compare warmed copies of the same park at 1,000/2,000/3,000 visitors (5,000 optional), same simulation speed, camera, graphics, display settings and capture scope. Regular is frame-driven, not guaranteed fixed 60 Hz; record its actual cadence. Compare Regular Astra off/on and Perchance Astra off/on where supported. Ben supplies real-device profiler captures; distinguish CI checks from device measurements. Record gameplay outcome parity and any deliberate timing deviations.
- Do not promote Perchance to default or start PERCHANCE-02 until the isolated 30 Hz baseline and relevant correctness checks are recorded. No guaranteed FPS gain; keep Regular available.

### PERCHANCE-02 — Perchance-only budgeted visitor intelligence and direct routing (ChatGPT; Codex optional)

**Planned** · `perchance-02`

- Planned. Prerequisite: PERCHANCE-01 baseline measured. Extend only the Perchance engine's internal intelligence/routing strategy through the shared visitor hooks, not Regular or a third selectable engine. Reuse the established brain/activity/provider interfaces and shared gameplay rules; preserve the option to compare with the timing-only Perchance baseline through a scoped diagnostic or recorded baseline.
- Reference Isopark's 110 routine slots per 30 Hz tick, 6,400 slots and up to 40 flagged updates (about 1.94 seconds per slot, not 110 decisions per visitor). Do not copy its urgent pool scan. Use active stable IDs, bounded fair round-robin/due work and an event-driven urgent queue with deduplication, priority and measured maximum delay. Start around two simulation seconds per routine decision, with shared budget calibrated to population; never silently starve visitors.
- Keep inexpensive time-based needs integration at simulation cadence initially; schedule heavier happiness/environment, departure, destination and other routine decisions. Cache committed destinations and route directions; use existing flow/next-hop maps on each tile without invoking full intelligence unnecessarily. Keep arrival, closure, demolition, disconnected routes, queue admission/exit, medical/security and mandatory transitions safe. Bound route rebuild work using existing revision owners; no second pathfinder.
- Preserve providers, access/exit contract, actual needs, purchases, queue/service behavior, staff duties and inspector consistency. Document deliberate accuracy differences and measure routine/urgent work, queue delay, decisions, needs, route rebuilds and CPU against 01; test fair progress under churn and 3,000+ visitors. Regular behavior remains unchanged.

### PERCHANCE-03 — Shared-geometry instanced crowd experiment (ChatGPT; Codex optional)

**Planned** · `perchance-03`

- Planned. Prerequisite: matched baseline from PERCHANCE-01; independent of PERCHANCE-02 so CPU and rendering gains remain attributable. This is a renderer strategy, not a simulation engine; it must be independently selectable/testable with Regular and Perchance via the same shared pose/state interface.
- Reference Isopark's two shared visitor meshes (capsule body and low-poly sphere head), preallocated instance slots, per-instance colors/scales/transforms and direct matrix writes. Prototype lightweight crowd presentation in the existing WebGL renderer and reusable character geometry, not Three.js migration, a second simulation or replacement of standard assets.
- Use separate skin/head and clothing/body geometry/color, preserve age scale, role distinctions, visibility/selection, ground/ride pose and camera correctness. Use a small bounded number of reusable instance groups with stable slot ownership and direct packed attributes; avoid per-person templates, atlas membership work and allocations where possible. Keep detailed selected/POV/CCTV fallback and existing automatic/forced 2D LOD. People rendering off still wins.
- Compare normal, shared instancing, forced 2D and people off with the same engine, zoom/population, then cross-check both engines. Measure triangles, draw calls, CPU preparation, uploads, GPU time, memory and camera movement spikes. Keep normal rendering reversible; promote only if proven.

### PERCHANCE-04 — Stable records and change-only uploads (ChatGPT review; Codex optional)

**Planned** · `perchance-04`

- Planned. Prerequisites: PERCHANCE-01 and PERCHANCE-03 measurements. Audit before changing allocation lifecycles; reuse existing registries, stable IDs, retained buffers, shared engine output/revisions and resource monitor. Keep simulation-side experiments Perchance-scoped; renderer improvements must consume the shared state/pose interface and work with either engine.
- Borrow fixed/reusable slots, dirty appearance attributes and simulation-revision-based transforms. Keep gameplay IDs independent of render slots, handle arrivals/departures and save/load without stale references, use bounded capacity with safe growth/overflow rather than a hard 6,400 visitor cap. Avoid inactive-slot drawing/scanning where active indexes can be used. Do not pool gameplay objects unless allocation profiling demonstrates benefit.
- Upload only changed appearance data; skip unchanged transform uploads when neither simulation nor presentation pose changes. Interpolation between 30 Hz steps, animated rides, selected characters and view-dependent billboards must still update correctly. Track instance writes, upload bytes, allocations/releases and retained capacity. Use spatial indexing/bounded neighbor queries only where existing mechanics need them; no unrelated collision avoidance.

### PERCHANCE-05 — Matched benchmarks and decision gate (ChatGPT)

**Planned** · `perchance-05`

- Planned. Prerequisites: each implemented experiment has focused checks and comparable captures; benchmark after every phase, not only at the end. Select engine at main menu and load matched copies of the same save; never switch live.
- Compare Regular/Astra off, Regular/Astra on, Perchance/Astra off and Perchance/Astra on where compatible. Isolate fixed 30 Hz, later intelligence changes and independent rendering strategies before combined runs. Same warmed save, population, park time, camera zoom/pan route, viewport, graphics, simulation speed and profiler overhead; prevent adaptive quality changes. Record FPS, CPU/GPU p95/p99, simulation CPU per second, actual simulation Hz, missed steps, visitor decisions/latency, throughput, frame spikes and long-session resources at 1,000/2,000/3,000 (optional 5,000) visitors.
- Compare needs/happiness, arrivals/departures, spending, queue/ride/service throughput, staff response and lifecycle transitions. Separate observed FPS from estimated work reduction. Isopark's smaller world, simple art and adaptive resolution/shadows mean its reported FPS is not equivalent.
- Keep Regular and Astra available; do not delete Astra or change its default without explicit owner approval. Keep the main-menu engine choice; no automatic default promotion. Retire redundant experiments only after evidence and approval; record winning settings and regression results.
