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
