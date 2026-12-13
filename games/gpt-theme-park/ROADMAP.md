# GPT Theme Park — flexible development roadmap

## Shared instructions for every development phase

Before making any changes, read and follow the repository-root AGENTS.md and games/gpt-theme-park/AGENTS.md. Read any relevant standards and scoped AGENTS.md files referenced by those instructions, inspect the latest existing code, and follow their requirements throughout implementation and verification.

This instruction precedes every Arcade Ideas prompt, including the specialized CORE and VIS preambles. Existing plan-specific requirements still apply.

Status: v0.5.205. MENU-FIX-02 removes the conflicting menu motion veto, isolates the title frame branch and restores original walker appearance. LAND-VIS-03 fixes the ground-detail override using a separate unowned meadow material. MENU-FIX-01 makes title walkers more visible and separates menu motion from in-park decorations. MENU-01–04 enrich the existing title diorama with ambient rides, visitors, arrivals, scenery and motion-aware rendering. LAND-VIS-02 darkens and further desaturates unowned grass. LAND-VIS-01 distinguishes unowned muted meadow from the original bright owned grass. QUEUE-01 tolerance increased by 50%. QUEUE-01 implements actual-wait patience and individual queue abandonment. VISITOR-11 implements the simplified scenery enjoyment phase. KRAKEN-VIS-04 joins the tentacles to the enlarged mantle and replaces the deck with a recessed abyss and spiked enclosure. KRAKEN-VIS-03 enlarges the central Kraken head by 60% while preserving both footprints and motion. KRAKEN-VIS-02 rebuilds the Kraken as a menacing 12×12 sea-monster ride with save-safe compact legacy art. PATH-HINT-01 adds a compact desktop cursor hint for shared path placement; no placement or save changes. PATH-CONTINUE-01 extends public paving from each successful endpoint until Done or right-click. SCENERY-RANDOM-01 adds an optional square-scenery rotation and height variation mode with saved per-object appearance. All Fields — Random research mode implemented, using shared per-field work and weighted eligible candidates. RES-HIDE-01 hides undiscovered research and assets until revelation. RES-UI-02 adds a blueprint-style reveal, discovery sound, unread badge and acquisition history. RES-UI-01 adds visual research field cards, live progress and centre-screen discovery notifications. Asset hover labels add delayed registry-backed names and a softer shared selection outline. SCENERY-LINE-01 adds held straight-row scenery placement, rotated spacing, valid-slot previews and staggered Nature growth. NATURE-02 assigns the existing growth animation to all Nature-tagged scenery via a shared registry default; per-asset overrides remain available. NATURE-01 growth visibility fix honors the explicit placement preference and starts the longer timeline at the first presentation frame. SCIENTIST-01 enables scientist recruitment and shared staff behavior ahead of RES-03–05; actual lab work and wages remain planned. MUSIC-01–03 adds the empty soundtrack foundation and settings; MP3 content is deferred. Major Plan 3 RES-01 through RES-06 are implemented, including category discovery, funding and manual blueprint acquisition. RES-07 and RES-08 are implemented. RES-09–10 remain planned. WEATHER-01 implements calendar-driven seasons, a sunny-only weather registry, daily weighted selection, persistence and a compact HUD indicator; later weather visuals and gameplay remain deferred. CODEX-03 adds lazy registry-model thumbnails shared with the build catalogue. CODEX-02 adds asset metadata and shared selected-structure descriptions. Repeating 365-day park calendar starts May 1; future seasons and climate can consume the shared date fields without resetting elapsed simulation time. Connected ride queues display an automatic entrance arch at the guest-facing end; this is visual-only. CODEX-01 adds the main-menu Guide and registry-backed Assets tab. Ten Scenery catalogue groups and shared planned cards are implemented; existing scenery visuals and mechanics remain unchanged. Attractions catalogue groups and planned-item placeholders are implemented; only the existing carnival game is buildable. Shop catalogue groups (Food, Drink, Sweets, Clothing, Gifts, Photo Shops, Premium Luxury) are implemented; empty groups are reserved for future content. Facilities catalogue groups and reusable planned-item cards are implemented; planned services remain unimplemented. Ride catalogue groups (Scenic, Thrill, Gentle, Children) are implemented; Scenic is reserved for future assets. Existing ride mechanics are unchanged. This is a living plan, not a fixed feature contract. The Arcade card's Ideas → Major Plan 1 — Living Theme Park mirrors these phases; stable IDs keep existing local completion marks. Repo status below reflects implementation, not manual checkbox state.

## Inspiration

Bullfrog's Theme Park World (1999 / Sim Theme Park): expressive cartoon worlds, accessible management, guest happiness and attraction-level exploration. Original artwork and code only; take inspiration from the experience, not a direct recreation. Wobble Park's existing rectangle-path interaction informed Phase 2.1.

References: https://www.gamespot.com/articles/theme-park-world-ready-to-amuse/1100-2450701/ ; https://en.wikipedia.org/wiki/Theme_Park_World

## Loose roadmap

### Phase 1 — Main menu & park UI

**Implemented** · `gpt-park-01`

Create a standalone browser game with a colorful Theme Park World-inspired title screen, New Park, Continue (disabled until a save exists), Settings and a return-to-menu flow. Build a small angled 3D park preview and a compact in-game HUD with icon-based build categories, cash, guest count and time controls. Clearly distinguish working controls from future placeholders.

### Phase 2 — Camera & construction

**Implemented** · `gpt-park-02`

Add responsive pan, rotate and zoom controls and a reusable catalogue for placing paths, one ride, one shop and scenery. Validate footprints and deduct construction costs.

### Phase 2.1 — Path editor & portrait play

**Implemented — device testing outstanding** · `gpt-park-021`

Drag a rectangle to lay paths, show an edit grid and live cost, and animate the tiles into place. Keep single-tap placement, pinch/pan navigation and touch-friendly portrait UI; preserve existing saves. Implemented v0.2.1; v0.5.7 adds focused placement with the bottom footer hidden, compact floating controls and expanded portrait viewport. Actual phone and browser testing remains outstanding.

### Phase 3 — Visitor foundation

**Implemented — device testing outstanding** · `gpt-park-03`

Implemented v0.3: road arrivals, shared gate-connected path graph, individual ages, gender, access needs, hunger, thirst, toilet, stamina, mood and boredom; wander and leave, with thought icons and inspection. v0.5.6: nonmodal live corner inspector and animated route visualization using existing next-hop maps. Live visitors regenerate after loading a park. Admission, spending and destinations follow in Phases 4–5 and 8.

### Phase 3.1 — Ride placement & queue construction

**Implemented — browser verification outstanding** · `gpt-park-031`

Implemented: reusable rotated building footprints and entrance/exit ports; merry-go-round previews; automatically select the queue tool; straight single-width ride-owned chains, curved corners, no branches/crossings, and public-paving connections. Queue service and visitor decisions remain Phase 4.

### Phase 4 — Working rides & queues

**Implemented — browser verification outstanding** · `gpt-park-04`

Implemented v0.4: eight seat slots, spinning carousel, random reachable ride destinations, FIFO spaced queue movement, ticket prices and income, shared full-train or last-boarding dispatch (v0.5.20), condition foundation, close/open controls and reusable structure inspector. Shared path placement effects and FPS/triangle metrics. Future ride catalogue, real maintenance/staffing and needs fulfillment remain separate passes.

### Phase 4.1 — Expanded grounds & compact navy UI

**Implemented — browser verification outstanding** · `gpt-park-041`

Implemented: 9× landscape, original starter plot surrounded by tall perimeter walls, public road and coach bay, parking frontage, dark compact UI and full-landscape overview. Expansion purchases and vehicle simulation remain future work.

### Phase 4.2 — Coaster prototype & construction polish

**Implemented — browser verification outstanding** · `gpt-park-042`

Implemented: static preset 12 × 12 looping coaster, rotated shared access ports, reusable closed centreline, one vertical inversion, station and parked train; right-click cancel, selected object highlight, and connected paving aprons. Coaster operation and animation are deferred.

### Phase 4.3 — Skyloop operation & ride inspector

**Implemented — browser verification outstanding** · `gpt-park-043`

Implemented: themed named station, operating 12-seat train following the closed 3D track, ride-specific seat transforms, extendable connected queues, model-derived thumbnails and improved management console. Full browser verification outstanding.

### Phase 4.4 — Player-built Splash Ride

**Implemented** · `gpt-park-044`

Place a station, draw and undo track points, then close the circuit at the return socket. Rounded channels and four-seat boats share the same route. Public paving added afterward lifts the water channel into a bridge, with level pedestrian access below and pitched boats on the ramps. A circuit can cross itself at grade. Open banks merge the water at the crossing while the boat stays on its authored route.

### Phase 4.4 — Day & night atmosphere

**Implemented — browser verification outstanding** · `gpt-park-044`

Implemented: smooth ambient colour and brightness transitions driven by the saved park clock; warm sunset, cool readable nights, and a reusable night-strength value for future lamps and building emissive details. No changes to building meshes, operation, pathfinding or clock speed.

### UI refinement — Park personality

**Implemented — browser verification outstanding** · `gpt-park-ui-personality`

Implemented v0.4.7: colourful category accents, illustrated build cards, tactile hover/press feedback, animated changes to cash/guest/mood values, sun/moon clock icon and collapsible park guide. Navy base, existing game controls and portrait layout retained. No simulation or renderer changes.

### Phase 4.8 — Road frontage & visitor transport

**Implemented — browser verification outstanding** · `gpt-park-road-arrivals`

Implemented: continuous road and coach lay-by, clear bay markings, improved parking entrances and 72 shared parking stalls, cars with family groups, coach drop-offs, exterior pedestrian routes and family return-to-car departures. Vehicle and visitor capacity limits preserve mobile performance. Future work: traffic yielding, pickup schedules and transport demand simulation.

### Phase 5 — Shops & visitor needs

**Implemented foundation** · `gpt-park-05`

Lemonade stands snap to public paving, match the path at their foundation and serve thirsty guests through short walk-up lines. Guests reroute to another reachable stand when one is busy and lose happiness when they cannot get a drink. Food, toilets and rest service remain planned.

### Phase 6 — Park atmosphere

**Started — optional time-of-day shadows and HUD transitions in v0.5.71** · `gpt-park-06`

Improve rounded cartoon art, playful animations, scenery, ambient audio and day/night lighting. Add decorative variations and a coherent visual identity. The optional shadow pass follows the park clock, with longer shadows near dawn and sunset.

### Phase 7 — Staff & maintenance

**Planned** · `gpt-park-07`

Introduce janitors, mechanics, litter, cleaning and basic breakdowns. Major Plan 4 owns the detailed staff rollout and reuses Major Plan 2’s visitor needs and facility foundations.

### Phase 8 — Economy & progression

**Planned** · `gpt-park-08`

Introduce admission and ride prices, operating expenses, a compact finances view, park happiness and achievable milestones. Reward expansion and research without excessive micromanagement. Implemented land expansion: purchase adjacent 3 × 3 plots under Manage using large rectangular drags or freehand brush shapes, with combined cost preview, to extend construction, guest routing and the perimeter. The main gate and public frontage stay in place.

### Phase 9 — Attraction catalogue & themes

**Planned** · `gpt-park-09`

Expand rides and shop types in small batches. Explore distinct fantasy, spooky and space-themed asset sets while reusing existing construction and service systems.

### Phase 10 — Explore your park

**Planned** · `gpt-park-10`

Experiment with a visitor-level camera and riding selected attractions, inspired by Theme Park World. Keep management controls accessible and treat this as optional.

### Phase 11 — Scale, mobile & polish

**Planned** · `gpt-park-11`

Profile larger parks and crowds on desktop and portrait phones. Optimize mesh batches, rendering resolution and simulation scheduling; improve touch controls, save reliability and accessibility.

## Development approach

Keep passes small and modular; no required backend or bundler. Preserve local save compatibility. Test each change on desktop and portrait phones when possible; use batching and lower render resolution before reducing visual identity. Phase order may be adjusted as features develop.

### Scenery refinement — Public paving

**Implemented** · `gpt-park-scenery-overlays`

Implemented v0.5.1: trees, benches and flower beds can share public path tiles. The path remains navigable, scenery is removed first, and queue lanes, ride ports and gate access remain clear.

### Scenery expansion — Asset families

**Implemented** · `gpt-park-scenery-collection`

Implemented v0.5.2: 21 buildable scenery assets (18 new), in Trees, Flowers, Shrubs, Furniture and Decor. Compact nested category buttons, cached model-derived thumbnails, public-paving placement and original save IDs. Lamps, bins, seating and fountains are decorative only for now.

### Scenery placement — Randomize

**Implemented — browser verification outstanding** · `SCENERY-RANDOM-01` · Toggle full-circle cosmetic yaw and ±10% height variation for square Scenery-tagged assets, including rows. Store per-instance values without changing grid footprints or prices. Shared mesh transforms and bench seat poses follow the variation.

### Scenery placement — Drag rows

**Implemented — browser verification outstanding** · `SCENERY-LINE-01` · Hold and drag to preview up to 24 grid-aligned scenery placements; release to build the clear slots with one payment. Existing rotated footprints and validation govern spacing. Growth staggers in drag order. Touch camera mode and two-finger gestures remain available.

### Scenery expansion — Grand decorations

**Implemented** · `gpt-park-grand-scenery`

Implemented v0.5.3: five larger scenery assets — 2×2 Grand fountain, Flower island and Garden gazebo, 2×1 Long hedge, and 3×2 Lily pond. Existing groups, model previews, rotation, footprint validation, public-paving overlays and saves are reused. Water and furniture remain decorative.

### Phone installation and compact controls

**Implemented in v0.5.8.** Standalone Android browser installation, game-scoped offline caching, condensed portrait stats and a single build toolbar with expandable view controls.


## Major Plan 2 — Visitor Life, Families & All-Ages Park

**In progress — 14 phases** · `gpt-park-visitor-life`

A deeper, semi-realistic visitor simulation in 14 small passes, from shared happiness and age profiles to seating, restaurants, family outings and park-wide demand. Make a successful park welcoming to different ages and personalities without forcing the player to micromanage individual guests. Builds on the current visitor, ride, shop, transport and navigation foundations.

The existing Major Plan 1 remains intact. Its Phase 5 delegates detailed visitor needs and facility work to this plan, and its later economy, attraction and performance phases consume the shared systems here. Existing visitors, lemonade, working rides, car/coach arrivals, route visualization and saved parks form the starting point. Each phase below shows its implementation status.

### Phase 1 — Shared needs & happiness

**Implemented in v0.5.10** · `gpt-park-visitor-01`

Shared rules now drive bounded needs, comfort recovery, boredom and wait discomfort. Rides and completed shop service apply one-off effects through the same module. A resting rate is available for Phase 6 seating.

- Extract reusable, tunable visitor need and mood rules from visitors.js and existing ride/shop effects. Keep hunger, thirst, toilet need, stamina, boredom and happiness on 0–100 scales; comfortably satisfied needs gradually improve happiness, while unmet needs and prolonged discomfort reduce it. Apply time-based rates appropriately while walking, waiting, riding and resting; avoid double-counting service bonuses.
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

### Phase 12 — Queues, value & memorable visits

**Partially implemented** · `gpt-park-visitor-12`

- **QUEUE-01 — Implemented:** actual queue timing, preference-adjusted individual patience, probabilistic abandonment, sad face, safe return and same-ride cooldown. Estimated wait prediction is deferred; actual wait tolerance and full-queue retry baseline increased by 50%.

- Introduce age/personality-sensitive wait tolerance, estimated waits and fair value judgments based on price, enjoyment and service quality. Guests can abandon long queues safely, choose alternatives or revisit favourites without repeatedly failing at the same facility.
- Track a small set of memorable positive/negative experiences, e.g. enjoyed Skyloop, relaxed in a garden, could not find a toilet. Display concise thoughts and mood reasons; keep numbers bounded and avoid expensive long-term personal histories.

### Phase 13 — Guest management dashboard & all-ages demand

**Planned** · `gpt-park-visitor-13`

- Add compact management tabs for age mix, average happiness, unmet needs, facility usage, departure reasons and activity demand. Show counts and percentages by age group and optionally access needs; provide readable map overlays for service shortages or comfort coverage.
- Let players choose a family-focused, thrill-focused, relaxed or mixed park through building choices. Show practical feedback such as many tired guests or too few gentle activities, rather than mandatory age quotas. Link satisfaction to future demand and reputation carefully, with no runaway feedback loop.

### Phase 14 — Balance, scale & regression testing

**Planned** · `gpt-park-visitor-14`

- Run seeded small and expanded park scenarios with sparse vs well-equipped facilities, varied age profiles, groups, rides and long walking distances. Check need recovery, realistic activity mixes, seating turnover, happy and unhappy exits, affordability, accessible service use and absence of stuck guests.
- Benchmark increasing guest counts up to a 500-visitor stress target on representative maps; track decision time, path queries, FPS, triangles and memory on desktop and phone separately. Use shared routes, bounded reservations and staggered updates; keep all features fun at normal game speed and avoid increasing live visitor limits before measured performance supports it. Verify save compatibility and offline/mobile play.

## Major Plan 3 — Research, Upgrades & Park Progression

**RES-HIDE-01 — implemented; browser verification outstanding.** Derive unknown/revealed/available presentation from existing research and asset gates. Anonymous dark circular padlocks replace all names, artwork, costs and metadata for undiscovered catalogue entries and codex cards, including favourites. Research shows anonymous project rows and progress; discovery toast and Discoveries reveal the asset. Redact unknown dependency titles. Keep milestone-only locks visible and preserve purchase/placement validation and saves.

**RES-UI-01 — Implemented; browser verification outstanding.** Icon field cards, model thumbnails, live progress while viewing and a large queued discovery toast with a link to Discoveries. RES-UI-02 — implemented; browser verification outstanding: blueprint silhouette-to-model reveal, finite celebration effects, UI sound, per-park unread badge and acquired-design history. RES-VIS-01 (lab visuals) and RES-UI-03 (branching visual tree) remain planned.

**7 of 10 phases implemented** · `gpt-park-research`

A park-specific progression system for autonomous scientific discovery, one-time blueprint acquisition, milestones and individual building upgrades. Players fund a research category, never an individual technology. Qualified scientists discover designs through steady work and increasing breakthrough chances; the player then decides which blueprints to purchase. Ten ordered phases reuse existing staff, facilities, assets and progression foundations.

### Phase 1 — Universal unlock requirements & progression foundation (RES-01)

**Implemented** · `gpt-park-research-foundation`

- Create a data-driven progression foundation for every asset category, not just rides. Add optional `unlockRequirements` to the existing asset definition; omitted or empty requirements mean available from the start. A requirement may reference a completed research project or an achieved milestone by stable ID. Support explicit `all` and `any` groups, including combinations, with a single validated evaluator returning availability and unmet requirements. Do not store a hardcoded locked flag or duplicate the asset catalogue.
- Example: Aquarium requires both `research:unlock_aquarium` and `milestone:peak_visitors_1000`; a decoration may require only a milestone, and a new ride may require only research. Allow several assets to share one requirement. Research project prerequisites use the same evaluator; validate unknown IDs, invalid groups and circular dependencies, and ensure the starter economy, Recruitment Centre and Research Centre are not gated behind their own research.
- Store park-specific completed research, achieved milestone IDs and permanently granted asset IDs in normalized save data; never derive unlock status from device-local favorites or mutate shared definitions. Once legitimately earned, an asset remains available even if attendance, cash or rating later falls. Preserve every existing asset ID and existing starter availability; do not retroactively lock existing builds or prevent loading, moving or demolishing them. Enforce locks in the authoritative new-placement path, including favorites, bulk tools and direct placement calls; loading and relocating already-owned assets must use a distinct trusted path rather than a generic bypass.
- Use focused modules under `assets/progression/` for definitions and `simulation/progression/` for shared requirement evaluation and save state. Keep the model facade small. Test research-only, milestone-only, combined all/any, invalid references, old saves, independent parks and placement bypass attempts. No live research or asset locks need to be enabled yet.

### Phase 2 — Milestones & park statistics (RES-02)

**Implemented** · `gpt-park-research-05`

- Add a reusable milestone registry and cached park-statistic providers. Distinguish concurrent visitors currently inside the park, peak concurrent visitors, lifetime admissions, completed operating assets, cumulative sales/profit and other future metrics. Define precisely what each metric counts; do not count people outside the gate, staff or total lifetime visitors toward a concurrent-visitor target.
- Persist historical peaks, cumulative counters and achieved milestone IDs; update from existing simulation events or bounded aggregate updates, not per-asset or per-visitor polling each frame. Support target thresholds, prerequisite milestones and one-time rewards. Examples: reach 100 concurrent visitors, reach 1,000 concurrent visitors, operate one gentle and one thrill ride, or reach a future park-rating threshold. Display progress as current/best versus target, with explanatory labels and a completed state.
- Keep milestone unlocks independent of the Research Centre and research funding. Reuse the requirements evaluator so milestones can unlock buildings directly, unlock research projects, or combine with research. Optional one-time funding rewards must be idempotent and saved; no double reward after reload.
- The 1,000-concurrent-visitor example is a future stretch milestone, not an immediately attainable live goal: current visitor limits and the Plan 2 performance benchmark must be respected. Do not raise caps or gate starter content behind unreachable targets. Pilot reachable thresholds and validate milestone tracking across save/load, visitor departures, demolition, pauses and accelerated time.

### Phase 3 — Research tree, category selection & discovery UI (RES-03)

**Implemented** · `gpt-park-research-01`

The flask opens the shared panel. Fields without registered technologies show their unavailable state. RES-05 supplies live technologies and research work, and RES-06 enables blueprint purchases.

- Add a compact flask/test-tube management button opening a shared Research Centre panel with Research Tree, Discoveries, Upgrades and Milestones views. Generate a large scrollable, category-filtered dependency tree from stable research definitions and prerequisites; do not duplicate the asset catalogue or hand-author a parallel tree. Reuse existing previews, focus and scrolling patterns, with readable mobile navigation and a list fallback.
- Allow the player to choose a research field only, never a specific building, upgrade or technology. Initial configurable fields: Rides, Commercial, Scenery & Theming, Facilities, Engineering and Infrastructure. Show empty fields as unavailable with a reason. Nodes are inspectable, not selectable as research targets. Show funding, team capacity, effective output, progress, breakthrough chance and waiting reasons; wire actual work in RES-05, not fake progress.
- Distinguish prerequisite-blocked, eligible undiscovered, researching, discovered but not acquired, acquired with unmet additional requirements, and available. Provide a discovery inbox with preview, prerequisites, blueprint acquisition fee and separate construction/installation cost. Blueprint acquisition is a player action enabled by RES-06, not automatic spending. Scientists can continue working while discoveries wait for purchase.
- Keep implemented locked items in their correct build category, with real model previews, name, footprint, construction cost and unmet requirements. Clicking opens node or milestone details, not placement; favorites honor the same locks. Distinguish locked implemented assets from Coming later placeholders. Reuse the Assets Codex and all/any evaluator; main-menu Codex shows static requirements without invented park state. Refresh in place after discovery, acquisition or milestone updates; preserve existing starter availability.

### Phase 4 — Research Centre & scientist recruitment (RES-04)

**Implemented** · `gpt-park-research-centre`

Placeable building/model delivered in v0.5.140. In v0.5.143, hired scientists automatically take reachable posts in completed Research Centres. Lab work advances discoveries in RES-05. Recurring wages await the shared staff finance system.

- Reuse the existing placeable Research Centre (stable asset ID research_centre, 6×4 tiles, Facilities → Staff, always available). Its model, description, frontage, construction and maintenance are already implemented; do not recreate them or change its footprint. Add three scientist posts through existing facility, staffing and inspector contracts. The inspector shows assigned scientists, occupied posts, qualifications and operational status; it opens the same global Research panel as the flask button.
- Reuse SCIENTIST-01 recruitment already enabled in v0.5.129: five stable applicants covering all qualification levels, hiring costs, distinctive uniforms, shared roster, needs, walking, lounge and persistence. Add qualification-linked recurring wages through the shared staff finance system when available; no separate payroll or duplicate recruitment. Scientists physically occupy valid lab posts before contributing in RES-05. Reuse existing job reservations and path graph; coordinate with Major Plan 4 Phase 6C.
- Keep Recruitment Centre and Research Centre free of research or milestone gates. Support multiple centres with one shared active research field and one active discovery per park initially. Extra occupied posts contribute to the common effort, not duplicate research. Validate construction, frontage, safe move/deletion, recruitment, saves and desktop/mobile placement. This phase establishes building and recruitment only, not actual research work.

### Phase 5 — Category research, funding & random breakthroughs (RES-05)

**Implemented** · `gpt-park-research-work`

The Ferris wheel is the first discoverable technology, in Rides. Existing placed wheels remain usable. RES-06 enables paying the blueprint acquisition fee for new construction.

- Define discoverable technologies by stable ID, title, description, field, optional subcategory, difficulty/work requirement, selection weight, discovery prerequisites, acquisition fee and rewards. Automatically select an eligible undiscovered technology within the chosen field using weighted randomness; players cannot choose individual targets or reroll them. Persist the selected target and work. On discovery, automatically continue to another eligible technology even if earlier blueprints remain unpurchased. Pause with a clear reason when a field is exhausted or prerequisites are unmet; never rediscover the same ID.
- Accumulate research points from elapsed park time and scientists physically working at completed, connected, operational centres. Sum eligible occupied-post contributions with illustrative five-level skill multipliers 0.70, 0.85, 1.00, 1.25, 1.50. More scientists and better qualifications advance progress and the breakthrough curve faster. En-route, absent or resting staff contribute nothing; reuse shared assignments, reservations and breaks and coordinate with Major Plan 4 Phase 6C.
- Introduce adjustable recurring funding, separate from wages and later blueprint fees: Off/Low/Standard/High/Intensive, illustrative daily costs $0/$50/$150/$300/$600 and output multipliers 0/0.65/1/1.30/1.60. Costs and multipliers are tunable. Prorate funding over actual funded working park time with a saved accumulator and existing finance integration; do not charge idle or exhausted fields, double-charge on reload, overspend cash or silently research for free. Pause if unfunded or unaffordable. No mandatory upfront fee to start scientific discovery.
- Combine steady research points with increasing probability of an early breakthrough, using a configurable bounded curve with zero or very low chance early and guaranteed discovery at full work. Roll only at persisted funded-work checkpoints, e.g. one cumulative funded working park day with positive work, not per frame or on load. Persist checkpoint index and deterministic per-park random state; switching fields, funding, speed or saving/loading cannot create extra rolls. No offline wall-clock research.
- Allow field changes while retaining each field's selected technology, accumulated work and checkpoint state; resume when returning, never reroll. Keep one active field/discovery initially. Paused clock, no staff, loss of operational access, no funds or lab demolition stop work without loss. Store discovered IDs separately from acquired blueprint IDs; preserve existing completed research semantics or explicitly migrate legacy state without revoking legitimate permanent grants. Discovery alone cannot grant build rights for a paid blueprint.
- Keep definitions in assets/progression/ and work, funding, selection and breakthroughs in focused simulation/progression/ modules. Use bounded event/elapsed-time updates and shared model facade; no per-frame research scans. Test weighted selection, exhaustion, multiple labs, qualification/funding rates, no staff/funds, field switching, seeded checkpoints, guaranteed completion, save/load and accelerated time.

### Phase 6 — Blueprint acquisition & first discoverable assets (RES-06)

**Implemented** · `gpt-park-research-02`

v0.5.148 delivers Ferris wheel acquisition, reusable purchase requirements, permanent grants and shared UI. Additional milestone-only and combined live assets remain content additions; the generic rules are covered by test fixtures.

- Implement the second stage: the player may Acquire Blueprint after discovery, paying a one-time park-wide fee for engineering plans, manufacturing rights and supplier arrangements. Validate discovery, any declared purchase prerequisites and available cash; deduct exactly once and persist the acquired ID atomically. Explicit zero-cost blueprints are supported; default acquisition is manual, not automatic spending. Unpurchased discoveries can wait indefinitely while research continues.
- Use the shared requirement evaluator’s explicit acquired-blueprint references, e.g. blueprint:unlock_ferris_wheel, distinct from research discovery. Preserve existing research reference semantics or migrate with compatibility tests. Discovery prerequisites may depend on earlier discoveries; build availability may require acquired blueprints, independent milestones or all/any combinations. Keep permanent grants, acquisition, operational status and construction affordability distinct.
- Enable acquisition for the discoverable Ferris wheel ($1,200 blueprint, $4,200 construction). Verify milestone-only and blueprint-plus-milestone rules with test assets; leave additional live gated content for later catalogue expansion. Allow one blueprint to grant several assets. Preserve all existing starter assets; acquired designs allow repeat construction at the normal per-building price, not a free building. No shipping delay initially. Reuse real models, registry and shared capabilities.
- Connect tree/inbox purchases, locked build cards and Codex to authoritative purchase and placement validation. Test purchase before discovery, insufficient cash, repeated clicks, saves, independent parks, shared blueprints, milestone-only and combined gates, direct/favorite/bulk placement bypasses and permanent availability after lab removal or falling attendance.

### Phase 7 — Upgrade discoveries, blueprint registry & building inspector (RES-07)

**Implemented** · `gpt-park-research-upgrades`

Implementation subpasses (installation execution and first live content remain in RES-08):
- **RES-07A — Implemented:** validated upgrade registry, compatibility, prerequisites, additive levels, exclusive groups and stat/capability/visual descriptors; no active content.
- **RES-07B — Implemented:** effective-stat and functional capability handlers with deterministic stacking, handler-key/asset validation, and shared wear, breakdown, loading and service consumers.
- **RES-07C — Implemented:** registered optional visual attachments, footprint lighting, material finishes, shared moving attachments, previews and revision-driven cache invalidation.
- **RES-07D — Implemented:** building inspector, redacted discovery status, shared research links and validated per-building installed IDs and active installation persistence.

- Apply the same two-stage research lifecycle to upgrades: scientists discover a design in Engineering or another declared field, the player acquires its blueprint once per park, then pays to install it on each eligible building. No targeted upgrade research or duplicate research engine. Define stable upgrade IDs, compatible assets/capabilities, acquisition reference, milestone requirements, installation cost, duration, effects and mutually exclusive groups in assets/progression/upgrades.js. Reserve explicit park-wide scope for later.
- Expose an Upgrades section in the existing building inspector with undiscovered, discovered/not acquired, acquired/other requirement unmet, available, installing and installed states. Show current/proposed stats and separate blueprint and installation prices; link to shared tree or discovery inbox. Save installed IDs and active work per building and preserve during relocation. Acquisition is reusable, installation affects only that building.
- Use a shared effective-stat calculation over existing ride/service/maintenance definitions. Validate effect keys and compatibility, keep baseline assets, prices and old buildings unchanged, and apply effects only when installation completes. Test eligibility, persistence, duplicate acquisition/installation, same-type building independence, incompatible choices and no premature stat effects.

### Phase 8 — First discovered retrofit & mechanic installation (RES-08)

**Implemented in v0.5.206** · `gpt-park-research-03`

- **08A** — Autonomous Engineering discovery of Rapid loading controls (4,200 work points), a $1,400 blueprint per park and a separate $950 installation per Skyloop. A completed installation gives 1.2× loading speed, reducing dispatch wait without changing walking speed or ride duration.
- **08B** — The Upgrades inspector requests paid work and derives a retrofit shutdown from the saved job. Existing ride evacuation finishes active cycles and clears the queue before mechanic work begins.
- **08C** — The shared mechanic provider uses ride access and exclusive building reservations with repair jobs. Inspectors and entrance markers show progress. Effects apply after the mechanic exits and only the retrofit shutdown is removed.
- **08D** — Saved work retains payment, duration and progress. Breakdown, lost access and reassignment can interrupt work without a second charge. Active paid work blocks relocation/demolition and has no cancellation action. Completed upgrades survive relocation.

### Phase 9 — Research branches, meaningful choices & advanced prerequisites (RES-09)

**Planned** · `gpt-park-research-04`

- Expand the tree with branching discovery prerequisites and alternatives such as reinforced machinery reducing wear versus faster boarding, plus optional food service or seating improvements. Players choose broad research fields, inspect branches and choose which discoveries to purchase or incompatible upgrades to install; they never target individual discoveries.
- Use the shared all/any evaluator for staged discovery chains, acquired-blueprint and milestone gates; declare dependency type explicitly. Validate cycles and dead ends and distinguish prerequisites from operating conditions and affordability. Optional park-wide improvements require explicit global scope and shared modifier API, not accidental stacking.
- Use visitor demand from Major Plan 2 to recommend broad fields and already-discovered blueprints, without auto-spending or changing the player's field. Reserve scientist specializations, laboratory equipment/capacity upgrades and multiple simultaneous research fields for future extensions. Test branching, exhaustion, meaningful choices and balanced effects.

### Phase 10 — Signature discoveries, economy balancing & verification (RES-10)

**Planned** · `gpt-park-research-06`

- Add signature late-game technologies such as a lantern-lit garden railway through a category discovery chain, one-time blueprint acquisition and suitable milestone. Expand real content across rides, scenery, facilities, shops, attractions and infrastructure through the shared registries. Balance scientist wages, recurring funding, difficulty, breakthroughs, acquisition, construction/installation, operating costs and land expansion; all sample values are tunable.
- Review attainable milestones against actual visitor limits before enabling stretch targets such as 1,000 concurrent guests. Ensure starter parks can earn money and hire scientists without unavailable assets. Compare low/high funding and small/large teams; avoid indefinite waits or runaway costs. Preserve discoveries, acquired blueprints and permanent availability through attendance drops, demolition, future catalogue changes and old saves.
- Run seeded end-to-end checks for weighted discovery, qualification, funding and probability curves, guaranteed completion, checkpoint replay, category switching, discovery backlog, acquisition/construction/installation separation, duplicate charge/reward prevention, combined requirements, refit safety, breaks, pause/speed, independent parks, desktop/mobile and offline reload. Document recipes for fields, technologies, blueprints, milestones, asset requirements and upgrades. Report measured performance and browser verification; keep unimplemented phases planned.

## Major Plan 4 — Staff, Facilities & Park Operations

**Planned — 10 phases** · `gpt-park-staff`

Hire janitors, mechanics and scientists, and give them the staff facilities they need. Reuse Major Plan 2’s needs, happiness, routing and service foundations.

This expands Major Plan 1’s staff and maintenance phase. Staff use their own roles and schedules with the shared simulation rules from Plan 2. Basic worker assignments and rest can start now. Later staffing passes extend Plan 2’s facility registry, reservations and service access rules as those parts land.

### Phase 1 — Staff foundation and starter crew

**Started — mechanic-first hiring, inspection and patrols in v0.5.18** · `gpt-park-staff-01`

- Begin with an empty, paused park. Build the Recruitment Centre and hire a mechanic. Add ride attendants and work posts in a later pass. Give workers stable IDs, roles, qualification levels and states for walking, working and taking a break. Use the existing path graph and park clock.
- Use Major Plan 2 Phase 1’s shared needs and happiness rules with staff-specific activity rates. Show hunger, happiness, walking pace and patrol status in a corner inspector. Add stamina, rest and work assignments in later passes.

### Phase 2 — Staff Lodge and rest breaks

**Implemented — staff stamina, lounge breaks and early return in v0.5.22** · `gpt-park-staff-02`

- Build a small Staff Lodge with four staff-only seats. Tired workers finish their current task, walk to a free seat, recover stamina, then return to their assignment. Show occupancy and who is on break.
- Reuse Plan 2’s resting activity, shared facilities and seat reservations as they become available. Keep the Lodge’s seat data compatible with that interface. A full or disconnected Lodge should prompt a clear warning and a retry without stranding workers.

### Phase 3 — Recruitment Office and qualifications

**Started — mechanic applicants in v0.5.18; six recruitment role tabs and portraits in v0.5.28 (janitors enabled in v0.5.90; scientists in v0.5.129; other roles remain previews)** · `gpt-park-staff-03`

- Add a Recruitment Office with a short applicant list. Show role, trainee or qualified status, hiring cost and wages. Recruit ride attendants, janitors, mechanics and scientists. Explain which tasks each qualification unlocks.
- Recruit into the same roster used by the starter crew. Save hires and budgets, prevent double charges, and keep onboarding playable from a new or existing park.

### Phase 4 — Staff toilets and welfare

**Planned** · `gpt-park-staff-04`

- Add a Staff Facilities block with a staff-only toilet and handwashing area. Use the same need-relief service contract as Plan 2 guest amenities, with staff eligibility and separate occupancy.
- Workers use a reachable facility between safe tasks, relieve toilet need and return to work. Show whether the issue is full facilities, disconnected access or too much walking.

### Phase 5 — Shifts, end-of-shift and coverage

**Planned** · `gpt-park-staff-05`

- Start with two simple shift presets. At shift end, workers finish safely, check out at the Staff Lodge and leave through the gate. Stagger breaks and show upcoming coverage gaps in the Staff roster.
- An unattended ride finishes its current cycle and suspends admissions if staffing is enabled on that ride. Restore normal operation when qualified coverage returns. Handle route loss and save/load during handovers.

### Phase 6A — Janitors and park cleaning

**Started — JANITOR-01 recruitment and shared staff foundation in v0.5.90; cleaning jobs pending** · `gpt-park-staff-06`

- Use the shared Waste disposal tag to find bins visitors can reach. Once the disposal mechanic is enabled, guests can leave litter when they cannot reach a usable bin. Give janitors litter collection, overflowing-bin emptying and public toilet cleaning jobs. Start with automatic assignment to reachable jobs. Add optional work zones once the basic loop works.
- Use one shared job list with a reservation per task, route checks and reassignment after breaks or path changes. Surface neglected areas in the roster. Reuse Plan 2’s comfort and happiness effects for dirty guest areas.

### Phase 6B — Mechanics, construction and breakdowns

**Started — automatic ride breakdown repairs in v0.5.87** · `gpt-park-staff-construction`

- Mechanics build placed buildings and rides. Pilot with Skyloop’s existing staged construction, then extend it through the same construction jobs. Show assigned crew, progress and why work is waiting. Keep the existing timed flow for parks with staffing disabled.
- Mechanics also inspect, maintain and repair facilities and rides. Prioritize breakdowns over new work, finish or safely resolve any active ride cycle before repairs, and reopen only if the ride was previously open and has valid access. Preserve unfinished jobs on shift changes and save/load.
- Use a Maintenance Depot for dispatch once the work loop is stable. Reuse the same jobs to install Major Plan 3 ride refits.

The shared staff dispatcher reserves reachable breakdown jobs, routes mechanics through ride queues after evacuation, and preserves repair progress in park saves.

### Phase 6C — Scientists and the Research Lab

**Planned** · `gpt-park-staff-research`

- SCIENTIST-01 recruitment foundation is implemented in v0.5.129. Coordinate with Major Plan 3 RES-04 and RES-05 for the remaining Research Centre and shared job provider, using existing scientists, routing, reservations and lounge/break systems. Integrate and verify the same implementation rather than creating a second lab, recruitment system, panel or research engine.
- Only eligible scientists physically occupying posts at connected operational centres contribute to the single active category-based discovery effort. Use RES-05 qualification rates, funding, breakthrough checkpoints and saved targets rather than a second project engine. Preserve work across breaks, access loss, removal, field switching and saves. Default gameplay requires staffed research; an explicit staffing-disabled mode may offer a deliberate alternative. RES-06 owns blueprint acquisition; discovery alone does not grant build rights for paid blueprints.

### Phase 7 — Staff happiness and development

**Planned** · `gpt-park-staff-07`

- Build on Plan 2’s shared happiness effects. Rest, manageable workloads and good facilities help staff recover. Repeatedly missed breaks or heavy workloads lower happiness gradually. Show the main reason in the worker inspector.
- Try one Training Centre course that promotes a trainee to qualified. Keep the first consequences to visible work and retention trends with a grace period before a worker resigns.

### Phase 8 — Staff dashboard and balance

**Planned** · `gpt-park-staff-08`

- Add compact views for staffing coverage, wages, happiness, queues for staff facilities and overdue jobs. Use a small set of practical alerts for the player to act on.
- Test a small starter park and a larger mixed park. Exercise full facilities, disconnected paths, removal of a workplace, shift handovers, pause and speed changes, saved assignments and mobile/offline play. Stagger worker decisions and reuse route caches.

### Skyloop perimeter & scenery polish

**Implemented — browser verification outstanding** · v0.5.11

Low safety fence panels follow the existing footprint with port-aligned openings; panels and modest planting beds join the staged track build. Existing route, footprint, rotations and saves remain unchanged.


### Structure relocation and direct removal

Implemented in v0.5.14. The regular-mode inspector can move or trash placed objects. Moves preview before committing and reuse construction validation. Ride stations relocate with fresh track and queue layouts. Public paving stays in place, and in-use visitor facilities remain protected.

### Balloon gift shop — asset foundation

**Implemented model and construction only** · v0.5.15

Buildable walk-in souvenir shop with stable tags, shared path-facing placement, staged shell/roof/ornament construction and existing save compatibility. Future visitor-life phases will add shopping preferences, entry/exit and balloon carrying with happiness effects; no retail service is active yet.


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

### MUSIC-04 — Soundtrack content

**Planned** · Import MP3s, assign playlists, balance loudness and verify desktop/mobile playback.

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

Natural personalities (v0.5.54): continuous bounded ride preference distributions with rare extreme tails; ride selection weighting and admission suitability remain separate follow-up work.

### Universal restroom and reusable indoor service queues

**Implemented v0.5.56.** Need-driven indoor service, FIFO optional waiting capacity, repeated visits, eligibility metadata, 2×2 universal toilet asset and shared construction/pricing. Separate gendered queues and larger restroom layouts are future work.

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

## Major Plan 5 — Expanded Park Life & Attractions (POV planning)

The full ideas list remains in the Arcade catalogue. Idea 03 — Selected person POV camera contains five ordered subphases. POV-01 shipped in v0.5.175 and POV-02 was completed in v0.5.184.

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

Idea 04 (improved ride cameras) should reuse this foundation.

## Major Plan 6 — Graphics, Lighting & Visual Polish

**Planned — documentation only** · `gpt-park-graphics-overhaul`

A modular, optional graphics overhaul inspired by the smoother Sunshine Meadows concept. Keep the existing WebGL engine and mobile performance, with independently adjustable lighting, materials, shadows, terrain, models and effects.

This elaborates Major Plan 1 Phase 6 (Park atmosphere), not a separate renderer or new gameplay system. Existing clock tint, moving ground shadows, render resolution and motion controls remain intact. The concept is an artistic target, not a measured real-time screenshot. GFX-01 and GFX-02 shipped in v0.5.77. GFX-03 and GFX-04 shipped in v0.5.79. GFX-06 shipped in v0.5.83. GFX-07 is implemented in v0.5.130. GFX-05 and GFX-08 through GFX-10 remain planned.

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

### GFX-09 — Emissive fixtures & optional atmosphere

**GFX-09A implemented in v0.5.194.** Clock-driven emissive fixtures use the existing world mesh and material IDs. GFX-09B ground light pools shipped in v0.5.199. Optional atmosphere controls remain planned. · `gfx-09`

- Add reusable emissive material response and bounded optional glow for ride bulbs, signs and lamps, driven by existing day/night values. Keep functional park lighting and coverage mechanics separate for future gameplay; no new lighting-based needs or hazards. Consider restrained optional bloom, exposure/colour tone and vignette only if they improve readability.
- Expose separate glow/bloom and atmosphere controls. Use cheap emissive colour fallback without post-processing; if bloom is introduced, use reduced-resolution buffers, capability checks and no per-light full-scene passes. Keep daytime glow restrained and HUD crisp.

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

Ten incremental technical passes to remove expansion bottlenecks and preserve existing gameplay, visuals, saves and mobile performance. Extend the current foundations rather than rebuilding; staff roles and visitor activity providers already have working first passes.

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
- Use the existing mechanic repair and janitor role as regression examples. Support future toilet work, security, research and tour jobs through the same dispatcher; do not implement new gameplay jobs in this technical pass. Preserve legacy candidate IDs, active jobs, staff needs, patrols, lounge use, roster and safe route/closure behavior. Coordinate with Major Plan 4 and JANITOR-02.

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

Building tag guide (v0.5.99): public classification follows catalogue category/group, with shared definitions and current examples in the Guide. Retain internal gameplay categories and legacy IDs.

### Visual model refactor — VIS-01–04 (implemented v0.5.102)

VIS-01 shared geometry/material palette; VIS-02 tree/flower/shrub families; VIS-03 furniture and decor; VIS-04 shops and facilities including legacy models. Preserve mesh parity, construction stages, thumbnail and world dispatch, caching and saved assets. CORE-06 delivered the VIS-05 ride geometry extraction and placeable registration. VIS-06 terrain/transport and the remaining VIS-05 custom-track geometry are implemented in v0.5.106. VIS-07 visitor/staff models are implemented in v0.5.109; VIS-08A camera extraction is implemented in v0.5.111; VIS-08B shader/lighting/shadows implemented in v0.5.113; VIS-08C1 GPU buffer lifecycle implemented in v0.5.122; VIS-08C2–F are integrated. GFX-07/08 own geometry and visual polish.

Ride tag simplification (v0.5.105): omit the Flat ride label from the shared public tag registry and Guide; preserve existing ride types, appeal and catalogue groups.


### Scenery catalogue organization (v0.5.107)

Ten groups: Trees, Flowers, Shrubs, Furniture, Lighting, Water, Fences & Walls, Structures, Decor and Theming. Existing assets retain their stable IDs, geometry, costs, footprints and functionality. New content is represented by generic disabled catalogue placeholders, not registered buildings. This is catalogue organization only; functional lighting, fences, water and themed asset expansion remain separate future passes.

Continuous queue placement (v0.5.108): retain the committed queue tail as the next segment's start, anchor blue access shortcuts immediately, preserve straight-line validation, cost and busy-ride safeguards, and continue until Done or stationary RMB. Public path rectangles and camera gestures are unchanged.

Desktop placement controls (v0.5.110): wheel always zooms, middle-button horizontal drag rotates the preview in 90° steps using the existing orientation capability, and MMB does not pan during placement. Left-drag pan, right-drag orbit, existing selection gestures and mobile controls remain intact.

## Major Plan 8 — Final Renderer Modularisation

Seven staged VIS-08 passes after VIS-01–07 and CORE-06, with C split into lifecycle and packing. A, B and C1 are implemented; C2–F are integrated. Preserve appearance, input, GPU performance and working saves. No new visual features.

Build upon the existing GPT Theme Park rather than recreating it. Preserve the current UI, visual identity, working gameplay, content, stable IDs and saved progression. Reuse and extend existing modular systems; add new components only as needed for this phase. Avoid hardcoded asset-specific gameplay, duplicated systems and unnecessary dependencies. Preserve desktop/mobile compatibility and performance.

Clean code and folder organization are mandatory deliverables of every VIS phase, not optional cleanup. Keep files focused on a single responsibility. Do not keep appending unrelated logic to oversized files such as app.js, model.js or scene.js. When working in a growing or already oversized module, extract cohesive responsibilities into clearly named, appropriately grouped feature folders and files where safe. Separate asset/catalogue data and configuration, simulation/gameplay logic, rendering/model builders, UI, and persistence as appropriate; keep entry points and shared interfaces small and easy to understand. Prefer a logical folder structure (for example assets/, simulation/, rendering/, ui/ and persistence/, with feature-specific subfolders when justified), not a flat collection of huge scripts or hundreds of tiny fragments. Reuse existing organization where it works; avoid arbitrary line-count targets, unnecessary layers, circular dependencies, and unrelated mass rewrites. Preserve script loading order, browser and offline support, cache versions, tests and save compatibility whenever files move. Update the relevant contributor documentation and file inventory so future developers and coding AIs can easily find the right module. Test the affected systems before finishing, and report structural changes, remaining oversized files or intentional exceptions, and actual verification results.

### VIS-08A — Camera & projection (implemented v0.5.111)

**Implemented; browser verification outstanding** · `vis-08a`

- Already implemented: inspect rendering/camera.js and the existing ParkScene facade; do not repeat the extraction unless a verified regression needs fixing. Keep camera state, pan, orbit, zoom, fit, overview, entrance and focus easing, screen/world projection, structure picking and title framing together.
- Keep pointer, touch, placement and keyboard gestures in app.js; keep viewport sizing and WebGL resource ownership in scene.js. Preserve CSS-pixel picking versus drawing-buffer aspect, camera limits, all four rotations, portrait sizing and the exact existing focus behavior.
- Verify project/pick round trips, camera cancellation, structure hit tests, title/park projection uniforms, desktop/mobile controls, and existing renderer parity fixtures. Future visitor/ride POV is a separate feature, not this refactor.

### VIS-08B — Shaders, lighting & shadow systems

**Implemented v0.5.113; browser verification outstanding** · `vis-08b`

- Extract shader source/compilation into rendering/shaders.js and deterministic day/night, sun direction, ambient and ground noise into rendering/lighting.js. Keep shader material initialization correct and existing enhanced/fallback program contracts. Preserve uniform names, shader math, stencil capability checks, optional graphics settings and texture lifecycle.
- Extract shadow/contact geometry and projection helpers into rendering/shadows.js only where ownership is clean; retain pass order and WebGL state transitions. If shader and shadow changes are too coupled, implement B1 (shader/lighting) then B2 (shadow/contact) as separate commits and test each. No new shading or graphics features; GFX phases own those.
- Compare shader sources/uniforms, day/night samples, texture noise, projected and contact shadow traces across Classic/Enhanced, with and without stencil. Verify fallback and mobile startup, no increased per-frame work.

### VIS-08C1 — GPU buffer lifecycle (implemented v0.5.122)

**Implemented; browser verification outstanding** · `vis-08c`

- Already implemented: use rendering/mesh-buffers.js for per-context buffer creation, upload, replacement, release and uploaded-byte accounting. Keep revision caches, GL context and draw scheduling in scene.js. Do not repeat the extraction unless fixing a verified regression.
- Preserve the original static/dynamic usage, buffer reuse, auxiliary-buffer disposal, draw calls and byte totals. No pooling, vertex packing changes or performance feature additions in this pass.
- Verify the buffer lifecycle regression, unchanged-frame cache reuse, resource release, desktop/mobile and shader fallback rendering; real GPU/browser verification remains outstanding.

### VIS-08C2 — Vertex packing & mesh preparation

**Implemented v0.5.136; live-browser verification outstanding** · `vis-08c2`

- Build on VIS-08C1: move existing vertex packing, octahedral normal encoding, material attributes and auxiliary construction-delay/water-distance data into rendering/mesh-buffers.js. Reuse ParkGeometry's vertex sink and existing model registry motion preparation; do not duplicate mesh pipelines.
- Preserve packed byte layout, typed-array reuse, existing static/dynamic buffer semantics, revision caches, construction timing, water flow and render statistics. Leave crowd transforms and batch scheduling for VIS-08D. No speculative optimization.
- Compare packed bytes, uploads, draw counts, resource disposal and unchanged-frame zero reuploads against the latest pre-pass baseline. Include graphics modes, moving rides, construction, selected buildings, crowd and custom water tracks.

### VIS-08D — Batched crowd renderer

**Implemented v0.5.137; live-browser verification outstanding** · `vis-08d`

- Extract crowd batching, visible-guest filtering, world transforms, seated/ride basis, walking animation, normal packing and reusable typed arrays into rendering/crowd.js. Use the existing character template cache and buffer module; leave guest decisions, appearance profiles and staff behavior untouched.
- Retain exactly one crowd batch, cache pruning/clear on menu/empty crowd, hidden/resting/shop rules, mobility aids, reduced motion and passenger alignment. Avoid per-guest draw calls or extra allocations in the hot loop.
- Compare actual packed crowd buffers and draw/upload counts for moving, seated, wheelchair, hidden, staff and ride-passenger fixtures. Benchmark small and large seeded crowds; do not claim GPU speedups from mock GL timings.

### VIS-08E — Construction, overlays & thumbnails

**Implemented v0.5.138; live-browser verification outstanding** · `vis-08e`

- Extract construction/hoarding geometry and cache lifecycle into rendering/construction.js; move selection outlines, placement ghosts, facing/access markers and other overlay builders into rendering/overlays.js; move thumbnail projection/rasterization into rendering/preview.js. Use the existing visual registry, model builders and geometry context. Do not duplicate building or track model geometry.
- Keep existing construction stages, animation lifts and delay attributes, closure safety walls, selection/ghost tint, preview framing, queue/path/land/demolition markers, and reduced-motion behavior. Keep GPU pass scheduling coordinated with scene.js and use clean callbacks rather than a circular dependency.
- Compare staged construction, reversible walls, valid/invalid placement, rotated assets, thumbnails, custom tracks and overlay draw order. Verify unchanged revisions avoid unnecessary mesh rebuilds. Split E internally if needed.

### VIS-08F — Final integration & regression verification

**Implemented v0.5.139; live-browser verification outstanding** · `vis-08f`

- Audit VIS-01–08 and CORE-06 together: preserve the existing registry and ParkScene API, remove only genuinely dead code, document model/rendering/simulation ownership and extension recipes. Keep scene.js a readable coordinator, not an arbitrary line-count target. Resolve remaining explicit dependency or cache-lifecycle issues without rewriting the engine.
- Run node core/check.cjs plus focused camera, character, environment, visual-registration, construction, graphics, save, offline and desktop/mobile regressions. Compare real or mocked packed buffers, draw calls, triangles, buffer bytes and uploads to a pinned pre-pass baseline; measure warmed CPU/GPU/frame timings separately where supported.
- Exercise actual desktop and portrait/mobile browser rendering, pointer/touch controls, rides, construction, preview, quality presets, WebGL fallback/context loss and offline reload when available. Fix relevant regressions, document blocked checks honestly, update roadmap and in-game release notes. Do not mark verified completion without evidence.


## Major Plan 9 — Large Crowds & Rendering Performance

Measured PERF passes for crowds, rendering and construction responsiveness. PERF-01–06 foundations implemented; device/visual validation remains open. Prioritize PERF-07A construction and placement hitch reduction before PERF-07 controlled scale validation. Target 1,000 visitors at 60 FPS first, then explore 2,000–5,000.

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

### CODEX-04 — Browsing and filtering

**Planned** · `codex-04`

Dynamic category/subcategory filters, search names/descriptions/tags, sort by name/cost/size, display counts and keep desktop/mobile browsing compact. Preserve keyboard access and avoid repeated expensive preview generation.

### CODEX-05 — Detailed asset information

**Planned** · `codex-05`

Capability-based details such as capacity, need relief, construction timing, access, age limits, durability and accessibility; reuse existing registry and model helpers. No per-asset UI branches or live park mutations.

### CODEX-06 — Interactive 3D previews (optional)

**Planned** · `codex-06`

Reuse the actual registered models and motion descriptors for rotate/zoom and optional ride animation inspection. Keep preview state isolated, dispose GPU resources, respect reduced motion and retain a static fallback.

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

Implemented: 500 ms desktop mouse dwell, projected asset name and cached subtle footprint outline using shared inspection picking. No hover effects during placement, gestures or touch; actual browser verification outstanding.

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


PERF-07A.2 optional world LOD (v0.5.196): owner zoom capture with 904 objects and 2000 visitors showed 54.79 FPS, 83.3 ms maximum interval, 72.1 ms peak static rebuild, 111 profile replacements at maximum one per frame. Automatic static geometry LOD is now an opt-in Debug/Profiler switch, off by default; fixed graphics profile avoids zoom-triggered mesh regeneration. Preserve chunk cache, character LOD and staggered opt-in behavior. Compare fixed and dynamic world detail with identical camera movement and populated park before further optimization.


PERF-07 scale follow-up (v0.5.202): optimize thought bubble presentation independently of gameplay. Use optional visitor change/removal notifications, active registry, 100ms candidate discovery, pooled elements and shared camera projection. Preserve existing timing, selected guest, desktop/portrait caps and hidden/always/change modes. Report candidate and projection workload; compare 4× ~2000-visitor capture against prior 2.26ms thoughts baseline. Device verification pending.


Guide maintenance (v0.5.207): refreshed existing Park Guide Mechanics cards against live gameplay through RES-08, including queue patience, mechanic dispatch, scientist lab work, secret discoveries, one-time blueprints, per-building Skyloop retrofits, milestones, calendar/lighting, POV and thought display. Documentation only; no new mechanics or performance phase completion implied.


Guide accuracy pass (v0.5.208): verified live mechanics against gameplay sources and inspector controls, refined scenery mood penalties, carnival plaza access and capacity, queue/dispatch/closure behaviour, repair and retrofit timing, funding and research checkpoints; added service, closure and time cards. Corrected stale scientist recruitment copy. No gameplay changes.
