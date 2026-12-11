# GPT Theme Park — flexible development roadmap

Status: v0.5.8. This is a living plan, not a fixed feature contract. The Arcade card's Ideas → Major Plan 1 — Living Theme Park mirrors these phases; stable IDs keep existing local completion marks. Repo status below reflects implementation, not manual checkbox state.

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

Implemented v0.3: road arrivals, shared gate-connected path graph, individual ages, gender, access needs, hunger, thirst, toilet, energy, mood and boredom; wander and leave, with thought icons and inspection. v0.5.6: nonmodal live corner inspector and animated route visualization using existing next-hop maps. Live visitors regenerate after loading a park. Admission, spending and destinations follow in Phases 4–5 and 8.

### Phase 3.1 — Ride placement & queue construction

**Implemented — browser verification outstanding** · `gpt-park-031`

Implemented: reusable rotated building footprints and entrance/exit ports; merry-go-round previews; automatically select the queue tool; straight single-width ride-owned chains, curved corners, no branches/crossings, and public-paving connections. Queue service and visitor decisions remain Phase 4.

### Phase 4 — Working rides & queues

**Implemented — browser verification outstanding** · `gpt-park-04`

Implemented v0.4: eight seat slots, spinning carousel, random reachable ride destinations, FIFO spaced queue movement, ticket prices and income, condition foundation, close/open controls and reusable structure inspector. Shared path placement effects and FPS/triangle metrics. Future ride catalogue, real maintenance/staffing and needs fulfillment remain separate passes.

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

**Planned** · `gpt-park-06`

Improve rounded cartoon art, playful animations, scenery, ambient audio and day/night lighting. Add decorative variations and a coherent visual identity.

### Phase 7 — Staff & maintenance

**Planned** · `gpt-park-07`

Introduce janitors, mechanics, litter, cleaning and basic breakdowns. Give rides and staff simple inspection panels.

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

### Scenery expansion — Grand decorations

**Implemented** · `gpt-park-grand-scenery`

Implemented v0.5.3: five larger scenery assets — 2×2 Grand fountain, Flower island and Garden gazebo, 2×1 Long hedge, and 3×2 Lily pond. Existing groups, model previews, rotation, footprint validation, public-paving overlays and saves are reused. Water and furniture remain decorative.

### Phone installation and compact controls

**Implemented in v0.5.8.** Standalone Android browser installation, game-scoped offline caching, condensed portrait stats and a single build toolbar with expandable view controls.
