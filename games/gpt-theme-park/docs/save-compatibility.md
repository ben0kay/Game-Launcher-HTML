# Park save compatibility

The park payload is currently version 3. The existing browser storage keys and named-map array format are part of the compatibility contract. Keep favorites and settings in their existing keys. Staff records, saved prices, route points, progression, statistics and weather continue through the existing park normalizer. Legacy saves without a population snapshot still begin with no ordinary guests. New named saves include the optional versioned population described below.

## Version an asset layout

Record historical layouts in [assets/layouts.js](../assets/layouts.js). A missing layout marker means layout 1. When a footprint, port, or saved capability contract changes incompatibly, assign the new layout a higher integer. Preserve each previous layout under a stable, save-only asset ID in the asset registry and register its number against the current asset ID. Keep its matching geometry, access rules and service capabilities. Changes such as copy edits or cosmetic model improvements can keep the existing layout number.

The current Recruitment Centre, Staff Lounge, Ferris wheel and Kraken write layout 2. Historical layout 1 resolves to each asset's existing legacy ID at the original coordinates and rotation. Kraken layout 1 resolves to `kraken_legacy` (10×10) with its original ports and pose envelope; both layouts use the updated size-aware visual model. Canonical legacy records keep their existing IDs without a version marker. Unknown or malformed layout numbers reject the park. Never expand a historical building in place. Any future opt-in conversion must validate the new footprint, access, routes and occupancy before changing the park.

## Migrate a park format

[persistence/migrations.js](../persistence/migrations.js) owns supported payload versions and historical asset resolution. Version 1 restores the park clock, cash and speed with an empty build list. Version 2 queue tiles migrate to plaza paving because they predate owned queues. Add explicit transitions for future schema revisions. Resolve historical asset IDs before asking [model.js](../model.js) to validate the world. The normalizer constructs a separate state and publishes it only after validating land, occupancy, tracks and queues. Keep source records immutable during normalization. Preserve coordinates, tile keys, owner references and progression IDs.

## Save slots and rollback

[persistence/map-slots.js](../persistence/map-slots.js) lists compatible parks for loading. A save writes only its target slot and carries every other stored slot forward, including unreadable entries and their metadata. An unreadable target reserves its name. If the entire map list is unreadable, writes fail and the original value stays in browser storage. Loading never writes back a migration. The legacy single-save entry stays available independently of the named map list.

Keep regression fixtures for the old and current formats, unknown versions, footprint conflicts and failed writes. Preserve backups when rolling back across format changes. A build from before CORE-07 can discard slots it cannot read when it rewrites the map list. Avoid saving with such a build if newer or unreadable slots are present.

Optional `sceneryVariant: {yaw, height}` stores a cosmetic angle in [0,360) degrees and height multiplier in [0.9,1.1] for eligible square Scenery-tagged assets. Missing, malformed or ineligible variants are omitted on normalization; old saves retain original geometry. Moving eligible scenery preserves its variant. No payload or asset layout version bump is required.

RES-07D adds optional per-building `installedUpgrades` and `upgradeWork: {id,paidCost,duration,elapsed}`. Missing fields preserve old records exactly; valid IDs are deduplicated and sorted, and paid work retains its original cost and duration. Known compatible acquired designs, installed dependencies and exclusive groups are validated before publishing a restored park. Invalid or unknown paid upgrade state rejects loading rather than silently deleting purchases; a move that cannot preserve the state is rejected. The current version remains 3 because the fields are additive; do not save a park with upgrades using older builds that ignore these fields. RES-08 resumes paid work through mechanic dispatch after load. Assignments are runtime-only. Active paid work derives the retrofit closure, blocks relocation and demolition, and has no cancellation or refund action. Completed upgrades move with their building.

OPS-01 adds optional park-wide payroll: {paid,credit,suspended}. Paid is cumulative whole dollars; credit is unused prepaid wages in [0,1), and suspended records funding status. Missing fields are legacy zero-cost history, malformed ledgers reject rather than discard payments. Format remains version 3. Credit survives dismissal and reload; no wall-clock or retroactive accrual.

OPS-02 reuses the existing optional staff hunger, thirst, toilet, stamina and mood fields. Facility claims, destinations and break progress are runtime-only. On load employees re-evaluate their saved needs and claim a new slot if appropriate.


RATING-00B: optional `introCoachPending:true` is written only when the player starts a new park. Current-format normalization preserves only literal true; missing or malformed values mean no starter gift. The flag is removed when the starter coach successfully unloads. A save during inbound travel or blocked admission retains intent, and reload retries through the ordinary transport lane. A save after unload does not recreate the coach, consistent with transient visitors/vehicles. No payload version bump or storage-key change.


RATING-01: optional `ratingFeedback` is an array of up to 32 recent completed-visit mood scores (finite 0–100). Normalize to integer values, ignore malformed entries and omit empty history; older saves remain unrated until enough new feedback. Rating, components, stars and live guest samples are derived and are not saved. No schema version bump.


GATE-02: optional `entrancePrice` is a whole dollar 1–1000, missing/invalid or zero is free. Optional `statistics.ticketRevenue` and `ticketTurnaways` normalize to nonnegative bounded values; ticket income is a subset of gross sales, not additional income. Quotes and decisions are transient with visitors. No payload version bump.


CORE-17B: each historical ID in `assets/layouts.js` has its current layout owner as its explicit-move replacement. `ParkSaveMigrations.create` validates layout references and compiles `relocationId(id)` once. Duplicate ownership by different current IDs, current IDs used as legacy IDs, malformed version keys and public legacy catalogue targets are rejected. Loading still restores the original footprint; only the existing validated move transaction can convert a legacy asset. No new saved fields, version bump, automatic relocation or changes to installed/paid upgrade protection.


CORE-17C regression coverage: `node tests/test-gpt-theme-park-legacy-relocation.cjs` exercises the actual model transaction for all four legacy layouts and rotations, rejected occupied/access/outside moves, free successful conversions, queue removal, assignment remapping, lifecycle and price preservation, completed upgrades and blocked paid retrofit work, and save round trips. No runtime schema changes.


LITTER-02A: optional per-building `wasteFill` is an integer waste-unit count on registered waste-disposal assets. Missing or noninteger values mean empty, integer values clamp to [0,capacity], zero is omitted, and other assets discard the field. Normalization does not mutate input; relocation copies fill into the replacement build. Access indexes and visitor/worker claims are derived/transient. No layout or payload version bump; older builds do not preserve this new field.


Ground mess saves in optional `groundMess` records with `tile`, `type` and `id`. Normalize known types and valid public path tiles. Retain existing mess on temporarily disconnected paths; graph sync removes records only when the public tile is demolished. New placement still requires a reachable public tile. Bin `wasteFill` remains independent. Live visitor waste, retries and routes are transient.


LITTER-04B/C: Saved waste loads contain an ID, janitor owner if employed, amount and safe tile. Dismissal clears ownership so another janitor can recover the load. Toilet cleanliness and receiver totals are optional building state; cleaning requests, routes and local observations are derived.

LITTER-04B/C implementation: optional `wasteLoads` rows have positive stable integer `id` and `amount`, valid `tile`, and one employed janitor `owner` or null for recovery. Normalize duplicate/invalid IDs and ownership; bound saved loads to 64 and preserve valid disconnected recovery tiles. `wasteLoadSerial` prevents ID reuse. `wasteReceived` is a nonnegative safe-integer cumulative receiver total; `toiletCleanliness` is independently normalized to 0–100, with missing state clean (100), and `sanitationClosed` is derived from the registered threshold. Manual closure remains independent. Relocation copies recognized building state. Never persist route arrays, discovered work, claims or toilet request sets.

PATROL-01: optional `staff[].patrol` remains an ordered array of valid tile keys; the accepted length expands from exactly two to 2–12 distinct points. Existing two-point records retain their original meaning. Invalid arrays are omitted as before; temporarily disconnected valid tile keys retain intent and recompile when the public network is restored. Route maps, goal indices, colours, draft edits and overlay state remain derived/transient. No save payload version bump or new storage key.

OPS-06G: existing optional `staff[].retention` (`tenure`, `lowMinutes`) remains the sole durable retention state. The response window is derived from the configured warning and response durations; no offline catch-up or new stored deadline. On resignation the existing safe exit transaction removes the employee record and payroll liability immediately, retaining the transient worker only for safe job/facility egress. Legacy records without retention start at zero.


OPS-08A: optional `finance` ledger version 1 stores tracking start minute, opening cash in cents, categorized lifetime credit/debit pairs and at most 365 ordered park-day rows. Normalization validates and copies it without mutating the source; missing legacy history is valid, starts when the park opens, and does not invent prior payments. Existing statistics/payroll and actual cash remain authoritative. Old payload version remains 3. No utility liabilities are stored by this foundation.


GATE-06B.2 adds optional `transportSites` records to the existing payload. A completed purchase stores `{id}`; active construction also stores `startedAt` and `completesAt` on the saved park clock. Missing records leave expansions unpurchased. Linked bridge state derives from the parent parking purchase. Normalization validates purchased IDs, dependencies, and deadlines, restores elapsed work at the saved clock, and retains the original deadline. Loading never charges again or advances work using wall time. Unknown, duplicate or bridge IDs, malformed timestamps and unsatisfied prerequisites are rejected by the existing normalizer; an elapsed deadline is restored as a completed `{id}` record. No payload-version bump or separate storage key. Site selection, purchase UI, marker/highlight state, animation pose and transport claims are transient; derive visual progress from the saved deadlines rather than persisting a second construction timer.

GATE-09A (v0.5.435): vacant security scanner slot IDs are accepted by the same transportSites ownership/deadline normalizer. Starter slots cannot be purchased or added as records. Pending scanners remain sealed and unavailable; completed scanners restore as installed lanes in the transient FIFO runtime. No extra payment or payload migration is required. Existing saves without scanner IDs still start with two scanners.


## Population snapshot (POP-SAVE-01)

Named saves capture the optional `population` version 1 field through `persistence/population.js`. Compact value rows retain admitted guest IDs, public-path coordinates/next hop, personal needs, visit duration, money, appearance inputs, personality, lifetime traits and merchandise; staff retain their roster, needs and valid public-path poses. Public walking resumes from the saved position. Ordinary indoor visits, queues, rides and staff job claims are not serialized: managed people are placed on a valid nearby access/path or the gate fallback and reacquire work/activities through existing providers. Medical cases retain the separate durable medical contract and are excluded from ordinary snapshots; carried staff waste restores through its existing recovery contract. Arriving/outside guests, vehicles, active security claims, carried food waste and transient effects are not saved. Loading does not replay admission payments or increment lifetime admissions. Validate against the restored public-path grid and employee roster; skip malformed rows, reject unsupported population versions or oversized arrays. No new storage key or per-tick work. Browser quota failure retains existing slot data. Old builds that omit this field must not overwrite populated saves.


## OPS-04I — Breakdown incidents and repair payment

Version 3 remains unchanged. For a broken mechanically maintainable ride, optional `breakdownIncident: {id,severity}` stores a positive integer incident ID and a registered severity (`breakdown`, `major_breakdown`, `critical_breakdown`). Critical incidents add a fixed integer `quote`, `approval` (`pending`, `declined`, `approved`) and `paid`. `condition.js::copyBreakdown` accepts valid ride incidents only; approved state requires the saved paid amount to equal the quote. Otherwise normalize to pending or declined; pending/declined critical work cannot restore repairWork. Valid approved and major repairs retain bounded existing `repairWork` (0–1). Missing/invalid incident metadata falls back to the existing ordinary broken state; no random roll or charge on load. Never persist live job objects, team routes, slot claims or crew references. On reload the existing staff engine assembles a reachable full crew again; the separate population checkpoint does not promise exact active job restoration. The maintenance ledger and paid amount preserve the one-time parts expense; completing a repair must not charge again. Do not use earlier versions to resave a park with a paid/team incident because older code does not understand the metadata. Test coverage and remaining removal/refund and multi-team cases are in OPS-04I/K.
