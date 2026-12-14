# COASTER-01A — Physical asset height inventory

**Complete — inventory only.** Baseline: `f60e1e69949ede33ab210ca5cec22a565beb1352` (2026-12-13). Parent COASTER-01 remains incomplete until measurement, corrections, validation and standards are delivered. This report records existing metadata, not verified collision bounds. No runtime code, definitions, geometry or saves changed.

## Coverage

| Scope | Definitions | Positive finite height | Missing |
|---|---:|---:|---:|
| Public physical | 47 | 41 | 6 |
| Legacy save-only physical | 4 | 4 | 0 |
| All physical | 51 | 45 | 6 |
| Nonphysical tools | 1 | N/A | N/A |

All 52 raw asset definitions are classified exactly once. Declared coverage is 88.2% of physical definitions. No supplied heights are nonfinite or nonpositive. **None of the declared heights is newly certified by this inventory.** Six physical definitions have no height; their unknown bounds must not be interpreted as zero. No public fence/wall asset is currently registered; fences embedded in assets count toward their owners.

Units: Y-up world units (wu), two wu per tile. Footprints identify assets, never derive height. Source: [assets/definitions.js](../assets/definitions.js). The [asset registry](../assets/registry.js) currently rejects supplied invalid heights but permits missing heights. The [visual registry](../assets/models/registry.js) requires physical model builders and exempts the land-purchase tool.

## Static physical models (39)

| Asset ID | Name | Footprint (tiles) | Existing height (wu) | Scope | Measurement still required |
|---|---|---:|---:|---|---|
| `carnival_water_blaster` | Water Blaster Race | 4×3 | 4.7 | Public | Static mesh and operating/visible game parts |
| `staff_lounge` | Staff Lounge | 5×3 | 3.9 | Public | Static full mesh; roof/signs and installed physical extras |
| `staff_lounge_legacy` | Staff Lounge | 2×2 | 2.9 | Legacy save-only | Static full mesh; roof/signs and installed physical extras |
| `recruitment` | Recruitment Centre | 5×3 | 4.5 | Public | Static full mesh; roof/signs and installed physical extras |
| `research_centre` | Research Centre | 6×4 | 5.5 | Public | Static full mesh; roof/signs and installed physical extras |
| `staff_canteen` | Staff Canteen | 4×3 | 3.72 | Public | Static full mesh; roof/signs and installed physical extras |
| `staff_restroom` | Staff Restroom | 2×2 | 3.18 | Public | Static full mesh; roof/signs and installed physical extras |
| `recruitment_legacy` | Recruitment Centre | 2×2 | 3.15 | Legacy save-only | Static full mesh; roof/signs and installed physical extras |
| `lemonade` | Lemonade stand | 2×2 | 4.52 | Public | Static full mesh; roof/signs and installed physical extras |
| `restroom` | Universal toilet | 2×2 | 5.31 | Public | Static full mesh; roof/signs and installed physical extras |
| `restaurant` | Garden Restaurant | 9×6 | 4.75 | Public | Static full mesh; roof/signs and installed physical extras |
| `balloon_shop` | Balloon gift shop | 2×2 | 4.25 | Public | Static full mesh; roof/signs and installed physical extras |
| `burger` | Burger stand | 2×2 | 3.52 | Public | Static full mesh; roof/signs and installed physical extras |
| `tree` | Shade tree | 1×1 | **Missing** | Public | Static mesh; saved height variation and paving offset |
| `flower` | Flower bed | 1×1 | **Missing** | Public | Static mesh; saved height variation and paving offset |
| `bench` | Park bench | 1×1 | **Missing** | Public | Static mesh; saved height variation and paving offset |
| `pine` | Pine tree | 1×1 | 3.7 | Public | Static mesh; saved height variation and paving offset |
| `birch` | Birch tree | 1×1 | 3.6 | Public | Static mesh; saved height variation and paving offset |
| `maple` | Autumn maple | 1×1 | 2.9 | Public | Static mesh; saved height variation and paving offset |
| `palm` | Palm tree | 1×1 | 3.4 | Public | Static mesh; saved height variation and paving offset |
| `roses` | Rose planter | 1×1 | 0.68 | Public | Static mesh; saved height variation and paving offset |
| `tulips` | Tulip bed | 1×1 | 0.65 | Public | Static mesh; saved height variation and paving offset |
| `sunflowers` | Sunflower bed | 1×1 | 1.25 | Public | Static mesh; saved height variation and paving offset |
| `shrub` | Rounded shrub | 1×1 | 0.9 | Public | Static mesh; saved height variation and paving offset |
| `hedge` | Trimmed hedge | 1×1 | 0.92 | Public | Static mesh; saved height variation and paving offset |
| `topiary` | Topiary | 1×1 | 1.85 | Public | Static mesh; saved height variation and paving offset |
| `ornamental_grass` | Ornamental grass | 1×1 | 0.8 | Public | Static mesh; saved height variation and paving offset |
| `iron_bench` | Ornate bench | 1×1 | 0.85 | Public | Static mesh; saved height variation and paving offset |
| `picnic` | Picnic table | 1×1 | 0.85 | Public | Static mesh; saved height variation and paving offset |
| `bin` | Park bin | 1×1 | 0.82 | Public | Static mesh; saved height variation and paving offset |
| `lantern` | Garden lantern | 1×1 | 2.7625 | Public | Static mesh; saved height variation and paving offset |
| `tall_lamp` | Tall park lamp | 1×1 | 4.98 | Public | Static mesh; saved height variation and paving offset |
| `fountain` | Stone fountain | 1×1 | 1.55 | Public | Static mesh; saved height variation and paving offset |
| `statue` | Star monument | 1×1 | 2.4 | Public | Static mesh; saved height variation and paving offset |
| `grand_fountain` | Grand fountain | 2×2 | 2.8 | Public | Static mesh; saved height variation and paving offset |
| `flower_island` | Flower island | 2×2 | 0.9 | Public | Static mesh; saved height variation and paving offset |
| `garden_gazebo` | Garden gazebo | 2×2 | 3.4 | Public | Static mesh; saved height variation and paving offset |
| `hedge_row` | Long hedge | 2×1 | 1.1 | Public | Static mesh; saved height variation and paving offset |
| `lily_pond` | Lily pond | 3×2 | 1 | Public | Static mesh; saved height variation and paving offset |

## Moving ride assemblies (9)

| Asset ID | Name | Footprint (tiles) | Existing height (wu) | Scope | Measurement still required |
|---|---|---:|---:|---|---|
| `coaster` | Skyloop | 12×12 | 15 | Public | Preset rails/supports, train and passenger sweep |
| `abyss_drop` | Abyss Drop | 8×8 | 30 | Public | Tower, carriage full travel and passengers |
| `kraken` | Kraken | 12×12 | 9 | Public | Head, eight arms, pods and passengers across full motion |
| `kraken_legacy` | Kraken | 10×10 | 7.2 | Legacy save-only | Head, eight arms, pods and passengers across full motion |
| `ferris_wheel` | Ferris wheel | 8×4 | 14.9 | Public | Wheel, rotating gondolas and passengers |
| `ferris_wheel_legacy` | Ferris wheel | 6×4 | 11.3 | Legacy save-only | Wheel, rotating gondolas and passengers |
| `mini_roundabout` | Mini Swing Roundabout | 3×3 | 3.2 | Public | Canopy/base, rotating seats and passengers |
| `carousel` | Merry-go-round | 4×4 | 5.5 | Public | Canopy/base, rotating seats and passengers |
| `splash` | Splash Ride | 6×4 | 5.8 | Public | Station, route, bridge/channel, boat/passenger envelope |

## Paths and queues (3)

| Asset ID | Name | Footprint (tiles) | Existing height (wu) | Scope | Measurement still required |
|---|---|---:|---:|---|---|
| `garden` | Garden path | 1×1 | **Missing** | Public | Paving surface; headroom separately |
| `plaza` | Plaza paving | 1×1 | **Missing** | Public | Paving surface; headroom separately |
| `queue` | Queue path | 1×1 | **Missing** | Public | Surface, rails and entrance arch; headroom separately |

## Nonphysical tools (1)

| Asset ID | Name | Footprint (tiles) | Existing height (wu) | Scope | Measurement still required |
|---|---|---:|---:|---|---|
| `land` | Buy land | 3×3 | N/A | Tool | Exempt: ownership transaction, no physical model |

## Measurement work queue

- Static geometry: reuse CPU model pipeline in [rendering/placed-models.js](../rendering/placed-models.js) and [model mesh fixtures](../../../tests/test-gpt-theme-park-model-meshes.cjs). Measure completed highest Y across supported detail profiles and orientations, including aliases and legacy variants. Record actual values and mismatches. Construction scaffold/wall/confetti effects are not permanent model height; define temporary obstruction policy later.
- Scenery: base height is distinct from saved variation (0.9–1.1 multiplier) and paved base offset (+0.14 wu with existing vertex rules). Future clearance resolver must incorporate these rather than alter model scaling. Include relevant installed physical upgrades, water ornaments and occupied seats. Rapid-loading currently changes boarding speed; inspect any added visual geometry separately.
- Paths: [environment/paths.js](../assets/models/environment/paths.js) builds garden paving to 0.150 wu and plaza paving joints to 0.165 wu. Queue walkway top is 0.125 wu, with rails and optional entrance arch as separate obstacles. These are source observations, not final audited values. Measure straight, curved, terminal and entrance configurations. Pedestrian headroom is separate from actual surface; account for rails and arch.
- Moving rides: verify static and full swept operating envelopes, including vehicles, seat transforms, passengers and orientation where relevant. Sample real motion and use analytical bounds where necessary; stationary previews are insufficient. Splash has a player-defined route with bridges/channel, so station metadata alone cannot certify all placed route sections. See [ride motion fixtures](../../../tests/test-gpt-theme-park-ride-motion.cjs).
- Map infrastructure: permanent main gate is not a catalogue placeable. [Gate selection](../simulation/transport/gate.js) declares 10.6 wu selection height, not a verified physical clearance bound. Map perimeter, entrance, roads, parking and other infrastructure belong to later clearance ownership review, not the 51-definition denominator. Land purchase is a nonphysical ownership operation and sole catalogue exemption.

## Height consumers to review before corrections

Codex and inspector display; selection and camera targeting; generic construction scaffolding (existing clamp) and cosmetic central celebration origin; attendant post metadata validation; saved scenery scale and paved base elevation in the placed-model pipeline.

## Handover

1. Static measurement: implement reusable authoring/test-time mesh audit, measure missing static heights, compare existing values and document mismatches. Never measure meshes during gameplay.
2. Motion verification: conservative full operating bounds for all nine ride definitions, including both legacy variants, and contextual route/queue cases.
3. Metadata enforcement: update verified values only; document the contract and exemption in AGENTS.md and building-creation.md; add registry validation and regression tests; review consumers and remaining exceptions. Preserve existing placement.
4. Existing COASTER-01B (shared vertical clearance, station and track profiles) begins after the entire parent COASTER-01 is complete. Do not reuse its ID for static measurement.

Inventory validation: all 52 source IDs unique and represented, 45 positive finite physical heights, six missing physical heights and one explicit nonphysical exemption. No geometry measurements or live browser testing performed.

## COASTER-01A.2 — Development audit utility

The read-only authoring tool is `node games/gpt-theme-park/tools/audit-asset-heights.cjs` (add `--asset tree` or `--json`). It uses the same CPU mesh initialization pattern as the model mesh regression, checks all six detail profiles and cardinal rotations, and compares actual maximum Y with declared height (tolerance 0.000001 wu). It reports missing, match, below-mesh, above-mesh, contextual-path, deferred-motion and exempt statuses. Scenery reports the raised paving/max saved scale separately. Queue topology reports rail and entrance arch geometry separately; its surface/headroom contract remains pending. Moving rides are deferred, and booth effects/installed upgrades/contextual geometry still require review. It never writes definitions or runs in gameplay. No height changes have been made. Isolated logic, catalogue coverage with synthetic meshes and browser isolation checks passed; the added full source-mesh regression must still run in Node/CI before recording verified measurements.

## Revised COASTER clearance handover (planning only)

The 52-definition table is a historical baseline, not the current asset count; re-enumerate the live registry, including newly introduced shows, before verification. COASTER-01A.3 now checks full XYZ operating containment against the permanent rotated footprint × verified height, not just maximum Y. Fixed rides and custom-track stations use a single conservative box; custom routes use individual intersected tile cells with section-specific vertical intervals. Review animated/passenger envelope exceedances in development; no runtime mesh scanning or automatic footprint changes. COASTER-01A.4 records verified metadata and enforces the creation contract. COASTER-01B adapts existing track coverage and occupancy caches: reserve every touched cell for new profiles initially; COASTER-04 enables height-separated use only after validation. Existing Splash saved routes, channel crossings and bridges remain compatible. See the updated [roadmap](../ROADMAP.md) for requirements and tests. No implementation beyond the existing authoring utility is claimed here.

## COASTER-01A.3 — Operating box audit utility (verification in progress)

Run `node games/gpt-theme-park/tools/audit-ride-boxes.cjs` (`--asset kraken`, `--json`, `--strict`, `--steps 128`). Reuses the A.2 CPU scene initialization; captures registered static meshes and motion.draw CPU templates without GPU or runtime simulation. Checks six detail profiles, all static cardinal rotations and deterministic motion/seat samples in local axes. Continuous bounds use unrestricted yaw/radial extrema, analytic pitch interval extrema, wheel radius, drop endpoints, the stage's finite frame bank and a conservative orthonormal sphere around the preset coaster centerline. Passenger cuboids conservatively cover current character dimensions, max age scale, canes, wheelchairs and the crowd +0.10 origin; bounds may overestimate actual geometry. Splash station is measured independently; its boat/passenger sphere and center offset are route-profile evidence, not a complete route clearance certificate. Channel/bridge and exact section occupancy are COASTER-01B work. Installed upgrade art is not certified by a base-asset audit. `mesh-escape` means sampled actual mesh leaves the box; `envelope-review` means a conservative bound escapes (not necessarily a real collision); `contained` means checked base envelope fits. `--strict` rejects unresolved fixed envelopes. No height, footprint or motion edits. Full source-mesh run and review of reported exceptions remain required; initial isolated analytical checks passed.

### COASTER-01A.3 — Initial source measurements and exception register

Audit commit `795cf17043e6b88d72e73559cba3ef9234d271d6`; production ride model builders, shared motion poses and actual CPU vertices were exercised with a focused model/footprint adapter, six geometry profiles, four static cardinal orientations and 16 moving-time subdivisions plus extrema/finite stage frames. The continuous bound uses analytic extrema or a conservative enclosing sphere, not a claim that all possible sampled transforms were observed. Separate production-model Node regression (`tests/test-gpt-theme-park-ride-boxes.cjs`, 32 subdivisions) and existing static height regression both passed on GitHub Actions run 49175807220. The overall CI was red; the parent commit already had failing Theme Park, portal and browser checks. Installed upgrade variants and all route-section/bridge configurations are not certified by this baseline audit.

| Asset | Declared box half X × Y × half Z (wu) | Static/moving/combined envelope Y max | Result |
|---|---|---|---|
| Kraken | 12 × 9 × 12 | 8.832000 | Contained; max horizontal extent 11.88 (static); moving mesh sampled to 10.24 |
| Legacy Kraken | 10 × 7.2 × 10 | 7.018324 | Contained |
| Abyss Drop | 8 × 30 × 8 | 30.000000 | Contained; carriage sampled max 27.4 |
| Ferris wheel | 8 × 14.9 × 4 | 14.592504 | Contained |
| Legacy Ferris wheel | 6 × 11.3 × 4 | 11.092504 | Contained |
| Mini Swing Roundabout | 3 × 3.2 × 3 | 2.760000 | Contained |
| Open-air Stage | 12 × 5.8 × 10 | 5.800000 | Contained; finite actor frame bank sampled, actor max 2.712401 |
| Merry-go-round | 4 × 5.5 × 4 | 5.550000 | Actual base +X 4.15 (0.15 outside), actual top +Y 0.05 above declared height |
| Skyloop | 12 × 15 × 12 | 15.430084 (conservative) | Actual static +Z 12.101 (0.101 outside); static max Y 13.188956, sampled car mesh max Y 14.135633. Sphere envelope additionally flags X min/max, Y min/max. Refine basis/segment bounds and passenger evidence before declaring a real moving escape or changing height. |
| Splash Ride station | 6 × 5.8 × 4 | 5.727500 | Station contained; boat + conservative passenger radius 1.999856 about pose origin, pose offset +0.34 above sampled track. Section/bridge clearance remains separate. |

**Next review:** adjust Carousel base geometry within unchanged footprint and review verified height correction; move Skyloop overhanging station detail within its existing footprint, refine continuous train/passenger envelope rather than blindly increasing height. Do not silently enlarge footprints, change saved tracks or clip animation. Audit currently passes execution/coverage, not strict all-box containment; COASTER-01A.4 and COASTER-01B remain blocked by unresolved evidence. No runtime changes were made.

### Targeted fixed-box corrections (v0.5.291)

The earlier exception measurements above are historical. Carousel's decorative lawn was shifted inward from +0.30/+0.25 to +0.10/+0.15; its finial was lowered 0.06 wu. Its resulting conservative local envelope is X [-3.8,3.95], Y [0.043,5.49], Z [-3.8,3.85] within 4 × 5.5 × 4 half-width/height/half-depth bounds. Skyloop's marquee was inset 0.17 wu, roof edging narrowed, and temporary site front supports moved inward. Its completed static extents are ±11.98 X/Z; site front maximum Z is 11.93. Track geometry, seat offsets and timing are unchanged. The new interval audit encloses normalized interpolated tangent/side frames over every segment subinterval, using a local sphere fallback near degeneracy. Focused source checks (six detail profiles, four static rotations, 32 motion subdivisions) give Skyloop combined X/Z ±11.98 and max Y 15.257484 (sampled passenger cuboid max 15.07537, sampled car mesh max 14.135633). Increase the authoritative height from 15 to 15.3 wu (0.042516 margin); no visual scaling. The previous global sphere was overly broad horizontally and below ground. Both base operating boxes now fit; strict regression requires no exceedance and tests all construction parts plus 8192 interpolated track samples. Full Node/CI and browser checks pending. Installed upgrade variants and unrelated assets still require A.4 review. No runtime audit or collision engine changes.

### COASTER-01A.4 measurements and COASTER-01B foundation (v0.5.292)

The current registry contains 53 assets, including 52 physical definitions and one land tool. Physical height coverage moved from 46/52 to 52/52. The positive finite requirement now applies at registration. These values describe base geometry before saved scenery scaling or the paved offset.

| Asset | Old height | New height (wu) |
|---|---:|---:|
| Garden path | — | 0.150 |
| Plaza paving | — | 0.165 |
| Queue path (highest entrance arch) | — | 2.220 |
| Shade tree | — | 2.420 |
| Flower bed | — | 0.525 |
| Park bench | — | 0.810 |
| Birch | 3.600 | 3.640 |
| Maple | 2.900 | 2.960 |
| Roses | 0.680 | 0.710 |
| Tulips | 0.650 | 0.660 |
| Flower island | 0.900 | 1.180 |
| Garden gazebo | 3.400 | 3.620 |

The observed horizontal overhang of the queue, restaurant, shade tree, maple and palm is 0.035, 0.10, 0.05, 0.03 and 0.18 wu respectively. Their authored clearance padding rounds upward to 0.04, 0.11, 0.06, 0.04 and 0.19 wu per side. Fixed ride footprints remain unchanged. The current strict audit reports nine contained fixed rides and a contained Splash station at 5.7275 wu against 5.8 wu. Splash route motion is represented separately by the conservative 2 wu carrier radius and the existing 0.34 wu vertical origin offset. Installation-specific upgrade art and any future profile-specific geometry remain a separate clearance check before enabling strict placement for a playable profile.

`simulation/tracks/profiles.js` supplies validated metadata and the existing Splash compatibility profile. `track-core.js` supplies sampled pillar geometry with a conservative cubic inter-sample error bound. `clearance.js` resolves fixed volumes and indexes immutable track sections by tile with support records and disjoint height intervals. Validation can reject a draft without changing committed coverage. Legacy flat placement uses the same 0.79 wu channel radius and existing save representation. The foundation does not yet attach a playable custom-coaster station or strict occupancy to live placement, relocation and load. A profile must supply confirmed station sockets, support and train envelopes and its authoring adapters before activation.


### COASTER-01B.5 — Draft steel coaster profile

COASTER-01B.5: validated draft custom_steel_coaster profile (shared station/socket data, 3 cars/12 seats, 3–18 wu spans, 1–36 wu height, ±60° pitch, ±65° bank, 128 pillars, provisional $110/wu and $65/support). Conservative 2.7 wu envelope is a provisional carrier/passenger allowance, not certified production clearance. Profile remains outside live builtins until B.6; Splash and Skyloop unchanged.
The provisional train box half-width 0.9, half-length 1.15 and max above 2.1 wu yields a radius of about 2.56 wu; 2.7 wu bounds arbitrary orientation of that assumed box. Verify actual train art, maximum passenger geometry and station lane/roof/column clearance before activation. Station sockets use +X travel at both ends; entry is the returning rail and exit is the outgoing rail. Editor bounds constrain endpoints; intermediate curve grade, bend radius and ground clearance remain COASTER-04 validation work. Cost fields are draft rates, not charged by this phase.

### COASTER-01B.6 — Live station and draft transactions (v0.5.296)

The production CPU station audit across six detail profiles and four rotations reports a static maximum of 5.193569 wu against the declared 5.3 wu. Rails terminate at the shared sockets at local X ±8, Y 1.05 and Z −1.3, with gauge 0.86. The two front access ports line up with the ramps. The booth sits farther from the exit corridor; the roof supports remain outside the nominal train lane. These checks cover the station and its nominal lane. Passenger reach, train sweep at the portals, production rails/supports, and their interaction with the booth and roof require the actual production meshes.

The station costs $6,500. `ParkModel.coaster.plan(park, station, route)` validates a full version-1 draft. `edit` replaces that draft atomically, charging or crediting the change in sampled track length and supports. `undo` reverses the most recent revision after validating against current occupancy and cash. A route has ordered stable pillar IDs and a `closed` flag; start and end sockets come from the station, not user-provided coordinates. Only draft geometry and the already-settled park cash serialize. Removing the station releases its track and supports. Relocating a station with track is rejected until that track is removed. Existing Splash saves retain their independent format.

The strict index is consulted during edits and placement, with curved section coverage reused where endpoints and their poses are unchanged. Nearby tiles at a shared pillar or the station socket can overlap. Elevated crossings are deferred. Geometry creation and train clearance are provisional and no visitor operations are registered. Browser, device and full-suite checks remain pending.


### COASTER-04 — Construction-only elevated clearance (v0.5.316/317)

The preceding draft/foundation notes are historical. The live construction profile now uses vertical occupancy for track sections while support bases and protected access remain conservative. The 2.70 wu provisional carrier sphere grows to 2.85 wu with margin; static ground clearance uses 0.60 wu plus cubic deviation. Fixed volumes include 2.5 wu pedestrian headroom and conservatively reserved supported upgrade attachments (machinery 0.49 wu radius / 0.67 wu height; roof beacon 0.24 wu radius / 0.42 wu height). v0.5.317 corrects the helper export so these volumes can actually be resolved. Minimum bend radius 1.50 wu, grade limit tan(60°), bank-rate limit 30°/wu. This is not a measured certificate for production vehicles, riders, station portals or every possible art variant. COASTER-03 static mesh checks and COASTER-05 production train sweep verification remain separate. See README/ROADMAP for synthetic test evidence and outstanding device checks.


### COASTER-05A — Steel Viper train development art

The car builder uses the existing 3-car, 12-seat profile (2.65 wu car spacing, half width 0.9, half length 1.15, above 2.1 and below 0.3). These are provisional combined carrier/passenger bounds; a static car check alone does not certify rider geometry or swept clearance. Station loading stop centres the complete train in the 16 wu rail lane. The new world-space circuit compiler includes that lane and reuses Track Core lookup tables. Part B must certify actual swept vehicle/passenger geometry, ground/support/station clearances and shared lifecycle before enabling guest operation.


### COASTER-05B — Operational envelope

The v0.5.323 profile declares combined car/passenger halfWidth 0.84, halfLength 1.13, below 0.19, above 2.02 and supportGap 0.32 wu. Station runningLane declares halfWidth 1.12, left 3.7, right 6.3, floor 0.31, ceiling 3.38 and roof 5.3 wu. The focused operation fixture checks authored train, representative seated character styles, station triangles and a certified circuit, and rejects a tight legacy circuit without deleting it. This is game-specific certification, not exhaustive testing of every character variant or possible layout. Live device tests remain outstanding.
