# GPT Theme Park | ASTRA-PERF-01

## Independent performance and scalability audit

15 December 2026 · Read-only · [ben0kay/Nexus main at dfc255a828f81c2f3bc524a0d9ef5bafc96b9d85](https://github.com/ben0kay/Nexus/tree/dfc255a828f81c2f3bc524a0d9ef5bafc96b9d85/games/gpt-theme-park)

**Final main check** · [dba80e49bcf289ba091bebb10000fb0b6dbeb266](https://github.com/ben0kay/Nexus/commit/dba80e49bcf289ba091bebb10000fb0b6dbeb266). Two commits landed during the audit. The [comparison](https://github.com/ben0kay/Nexus/compare/dfc255a828f81c2f3bc524a0d9ef5bafc96b9d85...dba80e49bcf289ba091bebb10000fb0b6dbeb266) leaves the measured modules and walking test unchanged. The new IMP-05A walking surface discovers nearby providers during free walking (ui/pov/walking-view.js 115–134 and ui/pov/visitor-play.js 126–146 on the newer revision). Include restaurant and carnival entry in the POV test. This does not add discovery to the overhead guest loop. Timings and other line references use the original pin.

**Build upon the existing game rather than recreating it.** All source locations below are relative to `games/gpt-theme-park/` unless marked repository root. No source, save, roadmap or branch was changed.

### Decision

Keep Original movement and the existing visual thresholds. Prioritize two distinct workloads. During normal play, diagnose visitor bookkeeping and remove repeated work for stationary queues and unchanged populations. During edits, reduce repeated breadth-first route construction. A path edit can invalidate hundreds of routes even when the renderer rebuilds only one chunk. Optimizing those edits will not explain a hitch while watching an unchanged park.

A 60 Hz display gives 16.67 ms between presentations. In the supplied 53.18 FPS run, 15.71 ms of measured callback work left just 0.96 ms of nominal headroom before browser work. The 5.29 ms visitor loop accounted for 97% of the 5.43 ms visitor category. In the reported 32.9 ms callback, visitors plus crowd accounted for 21.7 ms, assuming the current exclusive categories. Either could cause a miss. The second run's GPU P95 of 17.05 ms also exceeds one refresh. CPU and GPU overlap. The captures differ in movement, instrumentation and workload, so their difference cannot be assigned to movement.

**Confidence boundary.** The new measurements below establish where this build spends time in isolated workloads. They cannot certify 60 FPS on the i7-6700K and GTX 1080 or attribute a historical spike to garbage collection. No representative park save or matching GPU was available. Git clone authentication failed. I retrieved pinned files through GitHub, including the focused test and its dependencies. I did not run the full browser game, mobile checks, repository-wide CI, or a full mixed park benchmark.

Reviewed the root and local AGENTS guidance, lessons learned, runtime and delivery standards, visitor and facility contracts, README and ROADMAP performance sections including PERF-04/06/07, FOUND-04, SIM-PROF, VIS-PERF and RED. The implementation governs the findings below.

## 1 | New measurements

### Visitor simulation only

Node 24.24.0 on a shared Xeon Platinum 8573C environment. Each cell shows **ascending / descending population order** from separate processes. Times are elapsed milliseconds per call, including any scheduling delays. P95 and P99 use nearest ranks. Heap is the ascending run's process-wide used JS heap after forced collection before and after the timed interval, excluding external buffers.

| Guests | Mean ms | Median ms | P95 ms | P99 ms | Max ms | Heap MiB before → after |
|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 0.77 / 1.54 | 0.67 / 1.23 | 1.34 / 3.16 | 2.09 / 3.91 | 3.47 / 6.29 | 14.16 → 14.18 |
| 2,000 | 2.06 / 3.25 | 1.48 / 2.64 | 4.62 / 6.41 | 9.57 / 12.01 | 16.08 / 33.32 | 18.23 → 18.24 |
| 5,000 | 6.50 / 6.39 | 6.01 / 6.18 | 9.05 / 8.15 | 11.70 / 10.04 | 59.33 / 15.73 | 26.10 → 26.18 |
| 10,000 | 34.31 / 14.07 | 33.85 / 13.44 | 72.17 / 19.14 | 130.75 / 25.53 | 227.59 / 30.69 | 41.64 → 41.85 |
| 20,000 | 35.99 / 24.95 | 32.55 / 20.63 | 63.26 / 46.26 | 98.48 / 61.86 | 138.96 / 119.29 | 70.68 → 71.25 |

Reproduction from the game directory with Node --expose-gc. Use the modules from the walking-frequency test. Reset the seed and park for every size. Run 360 warm-up steps, call global.gc(), then time 300 individual calls with performance.now(). Collect again only after the timing window.

```js
let seed = 1977
const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296)
const park = M.defaults()
M.placePaths(park, 'plaza', {x:10,z:15}, {x:22,z:39})
const sim = Visitors.create({random, cap:count, park})
sim.updateNetwork(park.builds)
sim.spawnGuests(count,count)
const step = () => sim.tick(1/60,null,true,false,5,0)
```

All guests were inside at the end of the ascending runs. This fixture has 325 paving records, no service demand destinations, no staff, no renderer, no UI thought subscriber, no injected transport or live cleanliness service. It exercises walking, decisions and simulation plumbing. It emphasizes walkers and omits much of a real park. At 5,000 the mean took about 39% of a 60 Hz interval here. Both 10,000 runs missed that budget at P95. The large order effect prevents inferring a precise capacity or a complexity discontinuity.

### Focused tests and diagnostics

- **Passed** repository-root `node tests/test-gpt-theme-park-walking-frequency.cjs` and its `--scale` mode. The suite covers movement parity, switching, corners, admission, departures, saves and profiler metrics. Scale mode uses constant .43 randomness, Original needs, random routes off, 260 warm-up and 120 timed steps with a counting stub. One run per setting, in fixed order. These means are separate from the preceding table.

| Guests | Original | 30 Hz off / on | 20 Hz off / on | 15 Hz off / on |
|---:|---:|---:|---:|---:|
| 1,000 | 1.60 | 1.54 / 1.92 | 1.59 / 1.47 | 1.62 / 1.32 |
| 2,000 | 2.49 | 2.96 / 3.27 | 3.07 / 3.96 | 6.02 / 2.72 |
| 5,000 | 6.00 | 6.53 / 12.18 | 9.72 / 16.21 | 13.08 / 7.22 |

Off / on means interpolation. At 5,000 and 15 Hz, 408,637 of 600,000 movement opportunities deferred, yet neither variant beat Original in this run. No general slowdown factor follows from this noisy test.

- **CPU sampling** on the first fixture at 5,000 over a separate 600 steps yielded 3,281 V8 samples. Self hits included step 1,048, tick 506, move 452, walkDistance 176, checkDeparture 161, waypoint destination 159, accumulateRoutine 108, needs tick 67 and GC 62. Inlining can charge work to callers. This supports looking inside the loop before changing any one formula.
- **Allocation sampling** with Node Inspector HeapProfiler, 16 KiB sampling interval including reclaimed objects, 5,000 guests over 300 steps, returned 19,108 samples and about 300 MiB estimated allocation across the interval. V8 attributed about 159 MiB to checkDeparture, 44 MiB to move, 22 MiB to hypot and 17 MiB to filter. checkDeparture contains no obvious equivalent large object creation. Investigate numeric boxing and optimized caller attribution in Chrome before changing it. Small post-GC heap growth in these short runs cannot rule out long-session retention.
- **Profiler perturbation** at 2,000 with a no-op thought subscriber, same seed, 300 measured steps per trial, simulated callback timestamps, and no GPU. Mean elapsed ms in order were off 3.50, basic recording 6.44, both detail flags 4.96, both 4.36, basic 3.48, off 3.23. Final RNG state matched. This measures collection and periodic summaries, excluding the final 10-second report. Variation is too large to subtract a constant profiler tax.

- **Thought subscription** in a separate 2,000-guest run, profiler off, otherwise identical fixture. Mean ms with the subscriber absent were 3.05, 2.98, 3.02 and with a no-op subscriber were 4.78, 3.50, 3.60 in ABBAAB order. Final RNG state matched. A subscriber changes the guest object itself. Test this separately from the bubble DOM before drawing conclusions.

### Destinations and network rebuilds

Synthetic topology, no placement validation. On a 40×40 grid in row-major order, use plaza tiles for x=0, z mod 3=2 or z=39. Use the first N remaining odd x below 39 on rows divisible by three below 38 as rotation-zero Lemonade Stand origins. Build Visitors.graph(paths) outside timing. There were 586 reachable nodes. Call sim.shops.sync(buildings,net), then repeat with identical objects. For serviceChoices use the first gate node, x=39, z=79, money 100, stamina 100, hunger and toilet zero. Time 25 batches of 100 calls to serviceChoices(g,false,true), discard five and use the lower median.

| Shops | First sync ms | Same graph ms | 100 choices, thirst 0 ms | 100 choices, thirst 95 ms |
|---:|---:|---:|---:|---:|
| 1 | 4.62 | 0.06 | 0.027 | 0.033 |
| 16 | 41.92 | 0.31 | 0.276 | 0.290 |
| 64 | 136.14 | 0.26 | 0.490 | 0.859 |
| 128 | 235.69 | 0.28 | 0.863 | 1.192 |

A second 128-shop run alternated fresh graphs of identical topology and immediate reuse. Fresh sync took 244.71, 238.35, 218.90, 145.09 and 85.86 ms. Reuse took 0.54, 0.38, 0.25, 0.36 and 0.29 ms. All 128 route arrays were distinct. The fresh graph simulates invalidation. These timings exclude graph creation itself and do not represent total placement time. The choices test returned zero or N records respectively. Actual decisions per callback remain unknown.

### Overview packing only

Called the actual rendering/crowd.js upload path on stable synthetic walkers with #adcbef shirts, unit scale, no selection, directional light or interpolation. A buffer sink recorded byteLength and a throwing template stub verified that no ordinary 3D template was requested. 100 warm-up and 300 measured calls. No GL driver, GPU, real projection or presentation is included.

| People | Mean ms | P95 ms | P99 ms | Bytes per draw |
|---:|---:|---:|---:|---:|
| 1,000 | 0.254 | 1.621 | 2.594 | 168,000 |
| 2,000 | 0.643 | 2.591 | 4.376 | 336,000 |
| 5,000 | 0.839 | 2.555 | 3.574 | 840,000 |
| 10,000 | 1.889 | 3.655 | 4.693 | 1,680,000 |
| 20,000 | 2.930 | 5.118 | 6.549 | 3,360,000 |

At 20,000 visible markers and 60 submissions per second, this would send 192.3 MiB/s of vertex payload. That is arithmetic, not measured GPU bandwidth. The larger synthetic tails may include scheduling noise.

## 2 | What runs when

| Trigger | Work and boundaries |
|---|---|
| Animation callback | runtime/frame-loop.js tick 8–15 skips hidden documents and caps elapsed time at .35 s. app.js frame 1597–1615 runs visitors only when running and enabled, then staff, research, clock, construction and utilities. The visitor simulation switch alone leaves other systems running. |
| Simulation slice | simulation/visitors/visitors.js tick 837–848 caps input at 1.5 s, slices at .1 s and can split at midnight. Each step 635–669 advances admission, demand, weather, security, incidents, transport, sickness and registered activities before the guest loop. Long callbacks or higher speed can multiply sweeps. |
| Every guest per slice | Lines 674–725 update up to six cooldowns, resolve stage/profile, check comfort, refresh exposure, apply dirty memories and accrue or tick needs. Medical and gone exits come afterward. Screening tracks elapsed time and critical needs separately. Inside guests check incident deadlines, rain response, closure, departure, entertainment deadlines and waste at 726–788. |
| Managed versus walking | Activity-owned non-heading stages stop at 789 after shared processing. Queues, seats and service positions can already have advanced in providers. Other guests validate targets, retry, move and decrement thought time at 790–806. Original bypasses cadence scheduling. A reached node flushes pending needs, handles recovery and service transitions and chooses a next hop at 500–544 and 590–607. |
| Staggered or triggered | needs.js accumulateRoutine 155–174 distributes 64 starting phases, integrates elapsed exposure and flushes on profile, entertainment, tuning or deadline changes. Urgent, closing or departing visitors bypass normal deferral. checkDeparture 619–634 maintains critical duration each step but selects service and rolls decisions when due. Thoughts recalculate every .9–1.8 s for guests reaching that branch. Providers also write thoughts directly. |
| Rendering | app.js 1621–1637 draws on dirty state including active people, camera or effects. Simulation and visibility are independent. Paused callbacks may expire thoughts without a WebGL submission. CCTV can request a second scene at 1660. |
| Periodic and lifecycle | app.js 491–498, 515–525, 1613–1616 runs HUD at roughly 500 ms, wear and utility sampling at integer minute changes and operating statistics every four elapsed park minutes or on explicit refresh. Layout edits use scoped invalidation. |

## 3 | Prioritized findings

Classification applies to the identified work. Severity reflects exposure to the workload. Complexity and risk are implementation estimates. Unless a count or measurement is stated, a defensible FPS benefit is unknown.

### A01 · High · Probable bottleneck requiring measurement

**Shared visitor work still scales with the full population.** simulation/visitors/visitors.js step 674–805, checkDeparture 619–634, make 339–369, needs.js 146–174 and environment-exposure.js 8–46.

At 20,000 guests and 60 single-slice callbacks there are 1.2 million guest visits per second. Five Hz batches part of needs integration. It leaves stage lookup, rate checks, accumulation, movement and much deadline bookkeeping live. The measured heap attribution and thought subscriber trials make object layout worth testing. In particular, make installs a fresh accessor pair on each subscribed guest. The actual app subscribes. Hiding rendered thoughts alone does not test the cost of those accessors.

First isolate a shared prototype or shared accessor pair with unchanged own-field enumeration, backing value and exact change notification semantics. Compare against the current subscriber using an identical sink. Separately try skipping redundant clean/dry snapshot writes and inactive timer writes only where an invariant establishes equivalence. Keep tile-entry snapshots and exact critical timing. A state-wide skip would be unsafe because queues still need patience, departures, illness, memories and mood.

**Complexity medium · risk medium to high · confidence high on work, moderate on cause.** Check seeded state and notification sequences, direct writes, serialization and restored guests. Compare V8 allocation stacks, CPU self time and P95 in mixed and walking parks. Discard any variant that just shifts cost.

### A02 · High during edits · Confirmed inefficiency

**Graph rebuilds repeat neighbor construction for every destination.** simulation/visitors/visitors.js graph 31–35 and updateNetwork 409–415, maps/configuration.js adjacentKeys 36–44, simulation/visitors/route-choice.js build 6–21 and routeMap 33–38, simulation/facilities/shops.js sync 197–206, simulation/rides/rides.js sync 121–154, simulation/placement/change-scope.js 4–14.

A fresh graph invalidates previous maps by identity. Each destination BFS redoes coordinate conversion, map/filter arrays and path membership. The tested 128 roots × 586 connected nodes imply 75,008 neighbor visits. Precompute ordered adjacency once per graph or memoize lazily on the graph, auditing mutating callers first. Keep fresh traversal per distinct root initially. A per-graph shared root map only helps duplicate access points. Amenities already share within sync at amenities.js 43–57. Each retained next array costs 72,554 × 4 bytes on the tested map, about 35.4 MiB for 128 before sparse ties. Avoid retaining obsolete graphs.

**Complexity medium · risk medium · confidence high.** Compare full distance, next, reachability, equal-route choices, gate order and every provider after append, split, demolition and load. Measure cold path edit and same-graph sync separately. Do not defer publishing an invalid route.

### A03 · High in busy queues · Confirmed inefficiency

**Stopped guests repeatedly sample the same lane.** simulation/rides/rides.js sample 29, advanceQueue 392–401, board 409–417 and tick 532–549. simulation/visitors/queue-patience.js enter 29–36.

Each waiting rider computes pace, scans lane points from the start, constructs a pose, computes heading and assigns it even when clamped to the same distance. Worst-case segment tests scale with queue length times lane points. Skip pose sampling on unchanged distance only with a valid prior pose for the same lane and occupant. Initialize on entry, invalidate on lane rebuild, external pose writes and redirects. Preserve patience, order, feedback and boarding every step. If moving lanes still dominate, test a segment cursor.

**Complexity low to medium · risk medium · confidence high on repeated work.** Compare position, heading, wait, RNG, accessible seats, forced exits, abandonment and dispatch times every step on full straight and winding queues. Count stationary samples eliminated. No savings for empty rides.

### A04 · High in service-heavy parks · Architectural scalability concern

**Decision work multiplies by providers.** simulation/visitors/built-in-activities.js decisionPlan 216–222 and startRecreation 240–262, simulation/facilities/shops.js 186–196 and 247–280, amenities.js 71–96, simulation/rides/rides.js 262–273, simulation/visitors/urgency.js 22–49.

A decision can copy and filter shops, compute distances, evaluate rides, inspect seats and audit unmet demand. With no seat, seek can call restOffer again. Rides build two pools. Family checks can inspect occupants. The shop microbenchmark confirms work even when no service is wanted. This cost depends on decisions, not every guest every frame.

Maintain ordered service candidate lists during existing sync, indexed by static effects where useful. Carry a valid no-seat result through the same decision only if eligibility and retry semantics match. Fuse ride filters. Keep live price, inventory, capacity, reservations, weather, family overrides, nearest ties, weights and channel order. Avoid nearest-only shortcuts for weighted rides. Retain Visitor Lab parity.

**Complexity medium · risk high · confidence high on scaling, moderate on typical contribution.** Compare plans, RNG consumption, demand misses and destination IDs across 1/16/64/128 providers and blocked paths. Measure calls and candidates per slow frame before adding a spatial index.

### A05 · High during churn · Confirmed inefficiency

**Departures, staff and rendering trigger separate population passes.** simulation/visitors/visitors.js recordDeparture 608–618 and cleanup 819–823, app.js worldPeople 952 and sceneArgs 1596, rendering/crowd.js upload 203–218 and uploadOverview 155–186, assets/models/characters/templates.js prune 99, rendering/gpu-crowd.js prune 107–113.

Even a no-removal step ends with some over guests. Removal adds filter with extensive lifecycle cleanup. A staffed draw allocates a concatenated population array. Rendering checks membership during visibility, then a single replacement can rebuild the active map and prune all cached templates and atlas entries. A burst of arrivals can trigger pruning despite no departure. These are plausible crowd spikes, not proven causes of the historical 11.5 ms.

First replace concatenation on stable draws with a shared combined view keyed by actual visitor and staff membership changes, preserving order and same-ID replacements. Avoid rebuilding a second authoritative registry. Independently verify every writer of gone, including providers and restore, before using a removal signal. Preserve the final sweep if writers cannot be proved complete. Later pass exact add/remove information to existing caches, with fallback reconciliation on reset or ownership change.

**Complexity medium to high · risk high · confidence high on passes.** No-staff, hire/fire, expulsion, medical removal, car families, simultaneous replacement, CCTV and load tests must match. Record population changes, prune passes, bytes, P99 and retaining paths after several cycles. At most one concatenation per sceneArgs call is avoided.

### A06 · High at extreme zoom · Confirmed inefficiency

**2D is a real early return with a remaining linear cost.** rendering/crowd.js overviewDetail 9–16 and uploadOverview 151–203, rendering/scene.js draw 549–575, rendering/mesh-buffers.js 5 and 22–29.

The main orthographic view enters at ≤4.5% and exits at ≥5.5%. Ordinary markers bypass 3D template selection, LOD changes, GPU atlas preparation and instanced drawing. Selected people retain high detail through CPU packing. Overview deliberately disables frustum testing, reports zero culled people and reparses shirt colors before writing six 28-byte vertices per eligible marker. It retains the atlas until return or clear. There is no simulation shortcut.

First measure how many markers are really outside the screen at supported aspect ratios. Cull only when savings exceed the test, using projected marker extents including minimum size, pose and protected selection. Cache decoded RGB against actual color only if sampling supports it. If upload-bound, trial a shared quad with compact instanced position, scale and color, retaining the current fallback. This reduces duplicated data, with no guarantee of faster frames.

**Complexity low for culling, high for instancing · risk medium · confidence high.** Compare edge pixels, camera rotation, 4.4/5.0/5.6% crossings, staff, selected guests, merchandise, mobile and unsupported WebGL. Compare bytes, P95, GPU and simulation hashes.

### A07 · Medium to high · Probable bottleneck requiring measurement

**3D preparation and cold appearances can cluster.** rendering/crowd.js upload 208–279, assets/models/characters/templates.js guestTemplate 48–99, rendering/gpu-crowd.js 99–144, 166–253 and 255–304.

Culling precedes template lookup. Cached overhead size and the 12-transition limit help known characters. First appearances lack history. GPU preparation still clears candidate collections, resets pages, groups visible templates by vertex count, resolves slots and forms batches. Groups or pages with fewer than two eligible occupants can leave CPU fallback. Enhanced templates use another texture row. A 16-float pose is 64 bytes. Optimized batching can combine instance uploads. Packing can compact up to eight moves every 30 prepare calls. Cold eviction under pressure examines pages at least 120 prepare frames old and can scan group entries repeatedly. Atlas capacity and partial pages do not measure usable slots for each geometry group.

During overview GPU prepare does not run. Old atlas entries can retain departed guest references until a return to 3D or clear, subject to atlas budget. Empty crowds, configuration changes and explicit clear release resources. Verify retained CPU references separately from texture bytes. The current code does not prove an unbounded leak.

**Complexity medium · risk medium · confidence moderate on spikes.** Run warm hold, pan into unseen arrivals, zoom back from overview, and swap parks. Correlate new templates, partial and singleton pages, compaction, upload bytes and fallback counts with slow callbacks. Reuse candidate arrays by group only if allocation traces justify it. Prefer lifecycle retirement over flushing the atlas on every zoom.

### A08 · Medium · Confirmed inefficiency

**Static meshes are cached but the animation dispatch loop visits every build.** rendering/scene.js draw 326–371, 397–405, 434–439, 496–508 and 520–544, rendering/static-chunks.js sync 26–47 and draw 48–75.

Every draw checks construction and motion metadata for every record including paths and passive scenery. Cosmetic motion can be culled, while static chunk submission iterates chunks without a per-chunk frustum gate here. Changed build keys also revisit occupancy, paving and JSON signatures across builds. Selection contributes to the key. Only changed geometry needs upload. Optional world detail changes are budgeted, ordinary dependency changes are synchronous. Water follows its own rebuild and animation path. Sun shadows can replay static geometry. Chunk batching and vertex attributes already reduce the need for individual static draw calls.

Build an ordered list of construction and motion candidates during existing synchronization. Read current activity, highlights and eligibility at draw time. Separately profile selection, path effects, carnival animation and shadow passes. Add conservative whole-object bounds only if zoomed-in chunk submissions matter. Anchor tiles alone miss large rides and overhangs.

**Complexity low to medium · risk medium · confidence high.** Sweep 325/2,000/5,000 records with matched motion counts. Verify completion without placement, upgrades, camera feeds, water, previews, linked selection, shadows and day/night. Expected dispatch checks fall from all records to candidates. No measured ms saving.

### A09 · Medium · Probable bottleneck requiring measurement

**Periodic tasks can coincide.** app.js frame 1613–1616, refreshOperatingStatistics 491–498, advanceResearch 1416–1422, updateParkAudio 39–48, simulation/staff/staff.js dispatch 400–472 and tick 716–770, simulation/utilities/manager.js 62–100.

Payroll, welfare, movement and influence update workers. Dispatch has a .5 s sweep plus request wakeups. Coordinated maintenance can rank multiple mechanic candidates. HUD refresh is on wall time, wear and demand on park minutes and facility statistics on a four-minute interval. Research advances funded work with cash and checkpoint constraints. Utilities integrate a current demand snapshot, scanning known consumers at sample time. Finance entries are committed through simulation/finance/ledger.js change 53 onward. Audio emitter discovery is throttled to 100 ms when running. An open panel or simultaneous construction completion can add work.

**Complexity low for diagnosis · risk low for observation, high for rescheduling · confidence moderate.** Trace 60 s with panels closed/open, maintenance teams, active incidents, daily rollover and project completion. Offset only independent UI paints if coincidence is visible. Keep economic timestamps, approval, completion, pricing, dispatch priority and service safety unchanged. The supplied 0.12 ms staff average gives little reason to redesign dispatch.

### A10 · Medium · Already optimized — no action required

**Preserve existing spatial, event and detail boundaries.** simulation/visitors/scenery-influence.js 5–29 and environment-exposure.js 8–46 sample a field at physical tile entry. Same-tile scenery and rubbish snapshots deliberately persist. RED-05 keys weather and eligibility changes. simulation/influence/dynamic.js 59–125 maintains staff buckets. entertainment.js observeDue 104–118 and visitors.js 758–776 gate encounters by deadlines, traits, weather and carried waste. simulation/security/incidents.js advance 136–165, simulation/medical/incidents.js 14, 77–103 and 193–197 and simulation/visitors/sickness.js advance 40–55 use request or incident/event collections. No case for a second park-wide proximity index.

rendering/scene.js setPerspective 209–212 and draw 499–503 gate immersive rendering by camera intent. rendering/pov/immersive-detail.js 20–36 and 85–102 clears, selects nearby buildings on revision or movement, applies visibility and budgets uploads. Inactive overhead views avoid this draw work. Script definitions can still be resident. ui/visitors/thought-bubbles.js 22–47 and 60–89 pools DOM nodes, throttles discovery and positioning, and handles change notifications. app.js 932–938 caps normal guest bubbles at 24 desktop and 12 phone.

**Complexity none · risk of replacement high · confidence high on control flow.** Recheck zero inactive immersive counters, exits to overhead, repeated park swaps, active incident count, thought listener cleanup and mobile caps. Preserve these optimizations.

## 4 | A11 · High diagnostic priority · Architectural scalability concern

**The profiler measures enough to identify a subsystem, with limited evidence for a rare cause.** debug/performance.js exclusive 19–24, summarize 39–86, begin/finish/postFrame 92–118 and record 125, debug/simulation-profile.js 61–110, rendering/gpu-timer.js 5–84, app.js 1597, 1635 and 1660–1674.

- Exclusive callback categories subtract activities from visitors, crowd/upload/GPU draw/shadows/immersive detail from scene, GPU preparation from crowd and instance upload from GPU draw. VisitorLoop and its sampled children are nested. Never add them to their parents. Negative residuals and clamping can hide overlap. Main CPU numbers are elapsed wall time and include stalls.
- Visitor detail rotates one in 32 per step. Mechanics samples by callback and can repeat an offset over several slices. The walking mark uses the incremented index, while detail uses the earlier index. Walking estimates scale sample mean by average attempts. VisitorSampledMs and sampled mechanics totals are raw observed costs. A rare decision missed by sampling is invisible. Multiplying everything by 32 cannot reconstruct a slow callback. Detailed scopes also include timer overhead.
- The loop is timed end to end, but timers, branch overhead, missed samples, provider work and nested node decisions do not form an exclusive partition. For example, movement timing can include chooseNext, needs flush and a full decision. A large gap after subtracting raw samples is expected. Its true unexplained share cannot be derived from the historical summaries.
- finish polls GPU and closes measured CPU before summaries, live UI and final scheduling. postFrame measures the later tail except the already-built final report. Recording forces callbacks even when paused. FPS uses intervals between distinct drawn callback timestamps. It does not count displayed frames. Browser layout, GC outside the callback, compositor and monitor presentation need a browser trace.
- The WebGL timer uses asynchronous EXT_disjoint_timer_query with a 16-query pending bound, validity checks and disjoint rejection. Check status, valid/attempted, backpressure and discarded pending results. A partial sample may underrepresent slow draws. It excludes CCTV, browser composition and presentation. Aggregate GPU peaks cannot be paired with one CPU callback without a query ID.

**Proposed diagnostic** · Low to medium complexity, low risk, high confidence in these limitations. Reuse the capture registry. Add P99 from existing intervals and attach existing per-callback population changes, slices, upload counts, prunes, fallback and maintenance/HUD flags to the slowest rows. In a second optional run count node decisions, provider candidates and unchanged queue samples. Prefer counters at existing call sites, no new sweeps or guest clocks. Compare off/basic/detailed with Chrome traces and identical seeds. Remove exploratory instrumentation after the investigation.

## 5 | Reproducible Chrome validation plan

Use the pinned build and then each candidate independently on the i7-6700K, GTX 1080 8 GB and 32 GB RAM. Record Chrome version, GPU backend, driver, hardware acceleration, monitor refresh, browser zoom, device pixel ratio, canvas backing size, foreground tabs and power mode. Match 2552 × 922 where possible. Start with Performance, dynamic shadows off, speed 1×, Original movement, interpolation off, 5 Hz needs, random routes fixed, thought display Change, same weather, time, staff and camera. Record actual settings because debug/performance.js freshFlags 16 defaults needs and movement to Original. Include an untouched-default run.

1. Prepare two immutable base saves with the same connected core and fixed entrances. Use a small park near 325 records and a large one near 1,970–2,000. Log path, passive, ride, service, seat and staff counts separately. Add a passive-only expansion to isolate static cost, then a provider-heavy version. Include full queues, rest areas, food, toilets, entertainment, cleaners, mechanics and security. Keep an untouched backup.
2. For each save target 1,000, 2,000, 5,000, 10,000 and experimentally 20,000. The live stress spawner in debug/debug.js 6 and 69–88 supports additions through 5,000 and caps stress spawning at 5,036 total people. The Visitor Lab size list is separate. For 10,000 and 20,000 use a disposable local harness calling visitors.spawnGuests(delta,target) at visitors.js 437–452 and record admitted versus outside counts. Do not remove arrival or service logic. Capture actual start/end guest counts and stage proportions. Reload the starting snapshot for every trial. Use the injected seeded random stream for a harness. Where browser inputs are unseeded, record that limitation and compare matched populations over repeated runs.
3. Warm 60 real seconds and let pending LOD settle. Use fixed overhead cameras centered on the same plaza at 25%, 5.6% and 4.4%. At 5.0% approach once from each side to compare 2D and 3D at identical projection via hysteresis. Check lodUltraPeople. Repeat each with active time and paused time. Paused idle measures idle cost. Use the same recorded pan in both paused and active runs to force comparable draws. A paused idle park has no meaningful target draw FPS.
4. At 2,000 and 5,000 repeat Original and 15 Hz with interpolation off, then 15 Hz on as a diagnostic only. Hold needs fixed. Repeat Original needs separately. Run a 60 s stress sequence with 10 s each of stationary view, pan into a dense area, zoom crossing, steady overview, return to 3D and steady close view. In separate captures test mass arrivals, closing, rain onset, construction completion, a path connecting two districts and a passive decoration. Compare selected visitors, walking POV, CCTV and ordinary overhead separately.
5. Use at least five paired trials per important comparison, alternating AB and BA. Collect quiet 10 s in-game recordings with detailed switches off, then a matching detailed set. Use a separate 60 s Chrome Performance trace with game profiler off for long frames and presentation. Compare at least 600 intervals by pooling raw intervals where available. Do not average percentiles. Report per-run spread. For mobile repeat 1,000 and 2,000 at native resolution on an actual phone including touch, orientation changes, background and resume.
6. Report mean presented FPS, drawn callback FPS, P50/P95/P99/max intervals, fraction over 16.67 and 33.33 ms, main-thread callback and tail, visitor slices, stage counts, activities, staff, HUD, scene, crowd, GPU preparation/draw submission, valid GPU timings and sample coverage. Use browser frame timestamps for missing P99. Inspect allocations in a separate sampling run. Snapshot heap and ArrayBuffers after warm-up and after ten load, churn, overview and exit cycles. Track GL buffer bytes, atlas usage and texture deletion separately. Compare live retained objects after collection. Do not force GC in timed windows.
7. Accept an optimization only if targeted cost and tails improve beyond run-to-run spread without shifting work to other frames. For steady play track the share of missed refreshes alongside the 16.67 ms target, allowing for timestamp quantization. Compare seeded per-step state, RNG order, routes, queue order, prices, needs, incidents, payment totals, save round-trips and camera output. Reject any gameplay divergence or mobile regression.

## 6 | Proposed ASTRA-PERF roadmap

Each row is an independent change or experiment. Keep the former path available in the test harness and revert a failing change independently. No new persisted state, release dependency or permanent per-frame diagnostics.

| Phase | Scope | Exit check |
|---|---|---|
| 02A · Diagnostics | A11 slow frames and P99, then A01 subscription control | No extra work outside capture beyond existing guards, matched RNG, attributable slow rows |
| 02B · Quick win | A03 skip stationary lane pose work | Fewer samples with identical queue, boarding and exit traces |
| 02C · Quick win | A08 ordered motion candidates | Fewer per-draw checks at 2,000 builds, identical output |
| 03A · Visitor hot path | A01 address verified accessor or allocation cost, one variable per experiment | Better mixed-park P95 and unchanged thought events |
| 03B · Decisions | A04 provider lists and equivalent one-pass selection | Identical Lab, live choices, demand and random draws |
| 04A · Edit spikes | A02 graph-local adjacency, then measure duplicate roots | Lower cold edit latency, equal routing and bounded heap |
| 04B · Population spikes | A05 remove repeated copies, then conditional cleanup and selective cache retirement independently | Lower churn P99 and no stale identities |
| 04C · Camera spikes | A07 isolate template misses, eviction, group churn and fallback | Lower zoom P99 with matching selection and no missing bodies |
| 05 · Medium-scale improvements | A06 benchmark overview culling or instanced quads if upload-bound. A09 split cosmetic refresh only if traced | Compare CPU, valid GPU, bytes, image edges and phone fallback |
| 06 · Long-term experiments | If 10k+ still fails, prototype compact numeric storage for one proven hot field group or off-thread immutable routing | Net main-thread savings including copies, sync and fallback. Keep the simpler version if inconclusive |

For a park builder experiencing path-edit stalls, move 04A immediately after 02A. For crowded live parks, begin with 02A and whichever of 02B, 03A and 04B matches the trace.

### Copy-ready implementation prompts

**02A · Capture attribution**

> Build upon the existing game rather than recreating it. Read latest main, root and local AGENTS and SIM-PROF. Extend debug/performance.js capture summaries with nearest-rank P99 drawn intervals and existing per-callback visitor steps, population changes, atlas prune/upload, fallback, HUD and rebuild data on slow rows. Preserve exclusive nesting, sample labels, postFrame boundaries and unsupported GPU behavior. No new population scans, always-on timers or gameplay changes. Test duplicate timestamps, paused callbacks, missing counters and profiling off. Report paired overhead.

**02B · Stationary queue poses**

> Extend simulation/rides/rides.js advanceQueue. Avoid redundant geometry sampling only for unchanged queue distance with a known valid pose on the same lane. Preserve every patience roll, feedback, queue ordering, admission, spacing, boarding, evacuation and accessibility rule. Invalidate on entry, lane replacement or pose reassignment. Compare seeded straight and winding full queues step by step. Report sample counts and callback tails. Do not change movement frequency.

**03A · Visitor cost isolation**

> Use the existing visitor factory and walking-frequency harness. Compare identical seeded visitors with no subscriber, no-op onThoughtChange and the normal change listener. Profile allocations around checkDeparture and move with game instrumentation off. Only if confirmed, test a shared accessor implementation preserving direct provider writes, enumeration, change ordering, save compatibility and removal. Keep Original movement, time and needs semantics. Report both matched results and any failed hypothesis.

**04A · Graph rebuilds**

> Reuse visitors.js graph and route-choice.js. Cache ordered public adjacency once per graph identity after auditing consumers for mutation. Keep canonical next hops, sparse equal choices, previous-map reuse, precise waypoints and synchronous safety. Do not persist caches. Compare 1/16/64/128 destinations on fresh and retained graphs, then append, disconnect, reopen, demolish and load. Record route parity, cold sync P95 and retained bytes. Avoid a cross-park cache.

**04B · Stable population**

> Start with app.js worldPeople and the existing visitor/staff lifecycle. Eliminate repeated concatenation on unchanged staffed draws without a new membership sweep. Preserve visitor-first order, replacement at equal count, hidden people, picking, CCTV, save reload and removal. Keep renderer fallback reconciliation. Test staff churn and simultaneous guest removal/addition. Measure allocations and P99 before changing atlas pruning.

### Work to decline for now

- Lowering movement frequency by default, skipping offscreen simulation, or relaxing queue, medical or departure accuracy.
- Replacing shared BFS with per-visitor A*, building a second influence index, globally caching final eligibility, or recomputing scenery effects every frame.
- Replacing every Map, hardcoding provider IDs, pooling every short-lived object, trimming another handful of character triangles, increasing atlas budget blindly, or rebuilding all cached meshes when zoom changes.
- Moving the visitor loop to a worker now. It shares mutable claims, prices, callbacks, RNG and service state. A future routing experiment could transfer a versioned graph snapshot and typed results, discard stale revisions, and fall back synchronously on unsupported browsers. Include serialization, transfer, memory duplication and wait time before deciding. No current evidence warrants an engine rewrite.

---

## Device baseline — 2026-12-16, visitor brain A/B/C

**Baseline ID: ASTRA-BL-20261216.** Three owner-supplied SIM-PROF-02C reports (reportVersion 3; attribution version 2), supplied after v0.5.622 visitor route cleanup. The captures do not include a build SHA/version; v0.5.622 ([ab70da6](https://github.com/ben0kay/Nexus/commit/ab70da65692e967e6582dec3f65e14610db4eb49)) is the conversation's implementation reference, not a verified client build. Preserve the December 15 original audit above as historical evidence. This is the current follow-up baseline, not a replacement for matched testing.

### Setup and source mapping

| Capture | Original uploaded filename | Astra master | Visitor Brain Simulation |
|---|---|---|---|
| A | Pasted text (3).txt | OFF | Original |
| B | Pasted text (2)(3).txt | ON | Original |
| C | Pasted text (3)(1).txt | ON | Optimized (5 Hz) |

All three record 10.01 s, speed 1, Original movement (selectedHz 0; effective interpolation false despite the diagnostic preference being true), performance graphics preset, quality 0.75, 2552 × 922 viewport, 1,972 buildings, shadows off, character LOD on, world LOD off, random routes on, GPU crowd and optimized GPU batching on, 128 atlas page size, 256 MiB atlas budget, thought display change, detailed visitor and mechanics profiling off. No recorded placement events or static chunk rebuilds. Settings and diagnostics were unchanged between capture start and end. Each capture uses a different starting population and activity mix; the save, camera and warm-up protocol are not independently recorded. Single trial per configuration.

### Recorded results

Times are milliseconds unless stated; CPU categories are exclusive callback averages (not GPU or presentation timing). Movement is a sampled estimate within visitor CPU, not an additional category. Counts are totals unless labeled per frame.

| Metric | A: OFF / Original | B: ON / Original | C: ON / Optimized |
|---|---:|---:|---:|
| Guests start → end | 2,111 → 2,094 | 2,133 → 2,126 | 2,076 → 2,052 |
| Rendered frames / callbacks / visitor steps | 594 | 594 | 582 |
| Reported FPS | 59.27 | 59.27 | 58.07 |
| P95 / P99 drawn interval | 16.8 / 33.3 | 16.8 / 33.4 | 16.9 / 33.5 |
| Mean callback CPU | 12.37 | 12.37 | 12.47 |
| Slowest recorded CPU callback | 29.0 | 29.0 | 21.7 |
| Visitor CPU mean | 4.1714 | 4.2862 | 3.9625 |
| Visitor CPU P95 | 5.6 | 6.0 | 4.5 |
| Visitor CPU peak | 8.6 | 9.4 | 12.4 |
| Activities CPU mean | 0.7463 | 0.5120 | 0.8340 |
| Visitors + activities mean | 4.9177 | 4.7982 | 4.7965 |
| Movement estimated CPU/frame | 1.83 | 2.00 | 1.98 |
| Visitor cleanup mean (rounded) | 0.06 | 0.06 | 0.01 |
| Crowd CPU mean | 2.1660 | 2.1785 | 2.3692 |
| Scene CPU mean | 1.6359 | 1.6131 | 1.4978 |
| GPU execution mean | 9.1616 | 6.9183 | 8.6209 |
| GPU execution P95 | 13.3816 | 12.0648 | 14.5582 |
| Visitor updates | 1,248,644 | 1,264,434 | 1,201,415 |
| Needs calls | 1,090,198 | 1,143,854 | 197,388 |
| Needs forced flushes | 0 | 0 | 135,094 |
| Needs deferred | 0 | 0 | 660,577 |
| Needs calls per visitor update | 0.8731 | 0.9046 | 0.1643 |
| Visitor CPU µs/update (derived) | 1.9844 | 2.0135 | 1.9196 |
| Crowd population changes / GPU prune passes | 16 / 16 | 7 / 7 | 24 / 24 |
| Animation dispatch checks / skipped | 1,171,368 / 0 | 15,444 / 1,155,924 | 15,132 / 1,132,572 |

GPU execution is main-park WebGL timer-query time, not CPU submission, and may overlap CPU. Optimized C has 581 valid GPU samples out of 582 attempted; B has 593/594. All three are single short captures, not proof of a causal change in FPS or peak latency.

### Optimized needs calls by cause (C)

| Cause | Count |
|---|---:|
| Scheduled (calls minus forced flushes) | 62,294 |
| Critical | 107,377 |
| Closing / departing | 15,848 |
| Decision | 8,062 |
| Boundary | 1,805 |
| Managed | 1,425 |
| Event | 423 |
| Thought | 109 |
| Departure | 45 |
| Switch / removal | 0 / 0 |
| Total forced | 135,094 |
| Total calls | 197,388 |

**Interpretation:** Compared with B, C performed 82.7% fewer needs calls (946,466 fewer; 81.8% fewer per visitor update), yet visitor CPU fell only 7.6% raw or approximately 4.7% per visitor update. Visitor + activity CPU is essentially unchanged (4.7982 vs 4.7965 ms); total callback CPU and reported FPS did not improve. Visitor P95 improved, but visitor peak increased. Forced calls represent 68.4% of C's needs executions; critical calls are 79.5% of forced calls. The engine is still doing substantial full-frequency work around critical thresholds and departures. Movement remains approximately half of measured visitor CPU in C. The reduced cleanup mean and animation dispatch counts are promising, not isolated measurements of causal savings. Do not conflate the UI thought-icon CPU category with routine visitor thought decision CPU.

### Follow-up work, in priority order

1. Inspect `simulation/visitors/visitors.js` and `brain.js` critical and closing force reasons. Determine whether 5 Hz integration plus exact threshold-crossing/elapsed critical-duration accounting and explicit event flushes can preserve recovery, critical timing, arrival grace, closure and service admission while eliminating repeated full-rate needs integration. Do not remove safeguards blindly.
2. Measure remaining bookkeeping, property accessors and environmental cache checks using the existing mechanics profiler in a separate diagnostic capture; preserve the basic baseline. Consolidate existing work rather than add a parallel scheduler. Investigate movement (about 1.98 ms/frame sampled in C) separately, retaining Original movement.
3. Review legacy numeric needs-frequency callers before removing the old accumulator; preserve test and save compatibility. Environmental tile/weather/activity/protection invalidation remains a potential follow-up, not a completed event-only system.
4. Continue ASTRA-04B/04C population/render cache work: churn-linked prune passes remain visible; no full-population reconciliation on unchanged frames where avoidable. No inference of GC causality from these reports.
5. Repeat A/B/C from the same warmed saved park, same camera and settings, equivalent population/stage mix, fixed simulation rate and alternating order, ideally five paired trials. Compare CPU per step and per visitor update, visitor+activity CPU, frame P95/P99, GPU coverage, needs calls/forced causes and gameplay parity. Retain only measured net improvements. Keep the existing master and brain switches; no new settings or scheduler.

**Handoff:** Future ChatGPT/Codex sessions should read this section via Major Plan 9 before proposing further Astra visitor optimizations. Append dated baselines rather than overwriting historical results. The source reports themselves remain conversation uploads; this checked-in summary preserves the main configuration, counters and conclusions, not every raw slow-frame record. No runtime changes, device retest or new CI pass are asserted by this documentation update.
