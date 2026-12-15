# OPS-10C entertainer encounters

The Recruitment Centre offers five qualifications through the shared staff catalogue. The entertainer role's `entertainment` profile owns wages, range, happiness, boredom relief, age appreciation, falloff and encounter timing. The existing crew owns hiring, payroll, roaming, assigned patrols and welfare. Only employees on connected public paving and free of welfare travel, other jobs, suspension and dismissal contribute. The live gate state disables coverage during closure.

Each available entertainer occupies one OPS-10B bucket. The worker's current qualification selects both channel profiles. The strongest positive happiness signal wins, with lexical employee ID resolving ties. Boredom relief comes from that same employee at the same distance. Walking and welcome encounters settle deferred needs first, increase mood within 0–100, and remove the configured number of boredom points from the underlying exploration clock. Visit duration and other needs continue normally.

The normal visitor departure-decision cadence also checks for entertainment. A newly admitted visitor can receive a welcome immediately or within the first 15 park minutes while still near their admission tile. Welcomes, walking encounters and queue entertainment share one cooldown of 45 park minutes per visitor. Ride queue encounters require physical proximity to the mouth and an entertainer whose existing public route reaches that mouth within the configured maximum influence reach. A queue encounter reduces only the waiting mood penalty for up to eight park minutes, within the shared 60% cap and the source's distance- and age-scaled happiness budget. The existing queue patience, abandonment and operations continue independently.

## Outcome contract for OPS-10D

Read `visitors.entertainment.recent()` for chronological snapshots of the latest 64 encounters. An inactive park with no encounters returns an empty list. Each row contains these fields.

| Field | Meaning |
| --- | --- |
| `id` | Stable encounter identity within this park session |
| `entertainerId` | Stable staff employee ID from the shared influence service |
| `visitorId` | Visitor ID in the current park session |
| `type` | `walking`, `welcome` or `queue` |
| `happinessRestored` | Actual mood increase after clamping, or actual waiting mood loss avoided so far for a queue encounter |
| `boredomRelieved` | Actual boredom points removed. Queue entertainment contributes zero. |
| `parkTimestamp` | Park minute when the encounter began |

Queue rows accumulate only delivered relief and can initially be zero. Consumers can identify the same encounter by its session ID. Repeated reads return fresh snapshots. The ring, cooldowns and temporary queue relief are session-derived. They add no saved fields or permanent accounting. OPS-10D.1 reads delivered increments directly and keeps the ring for diagnostics.

## Review and OPS-10D integration requirements

Source review of v0.5.452: dedicated entertainer, dynamic influence and CCTV fixtures passed in CI run 883; the broader Theme Park suite reported 89 failures, unchanged from run 882. Full FOUND-04 mode coverage, live device checks and scale measurements remain outstanding. Implemented does not mean fully verified.

The current qualification values and timing are in `assets/staff/catalogue.js`. The falloff is `1 - distance / (radius + 1)` inside the inclusive radius, so the edge still has a positive effect. Queue eligibility requires the guest within 1.5 tiles of the connected queue mouth; the source must reach it within the maximum seven path steps. The initial queue outcome may remain zero; `Needs.tick` accumulates only actual avoided mood loss. The session ring can evict encounters before a consumer reads them, and is not a complete daily ledger. `hasStaffSources` is a cheap registered-source gate, not an authoritative active coverage count; queries recheck eligibility.

Do not calculate daily totals by polling recent() (64-row diagnostic ring). Extend the existing encounter owner with synchronous, bounded delivered-outcome notifications and stable encounter identity; count only meaningful delivered benefits, distinguish start from incremental queue relief, and deduplicate unique visitors by staff and park day. Attribute queue increments to the day delivered, handle midnight, dismissal and session reset, and label session-only data honestly. Do not fabricate or backfill unavailable history.

Reuse the implemented PARKMAP-01 provider/layer registry when adding optional selected-entertainer coverage to the 2D map; coordinate with PARKMAP-02 and SEC-03B without implementing their unrelated layers. Read authoritative active source eligibility and qualification radius; distinguish active coverage from saved patrol geometry.

Before presenting outcomes, verify full/zero mood and boredom encounters, saturated boredom elapsed, cooldown overlap, deferred queue relief at transitions, and active-source eligibility. Preserve OPS-10C balance unless a demonstrated defect requires a focused correction. Add focused tests including more than 64 encounters and repeated reads.


## OPS-10D.1 management

`simulation/staff/encounter-statistics.js` owns delivery accounting. `begin(staffId, type)` returns a session handle. `deliver(handle, visitor, minute, happiness, boredom)` consumes each positive increment once and returns whether it was the first real benefit of the encounter. `read(staffId, minute)` returns a detached daily snapshot. Per-visitor identity tracking is weakly held and only two day buckets are retained to allow a pending queue needs batch to settle across midnight. An encounter that delivers on both days contributes once to each day. Dismissal retains results already earned during the session. Loading a park starts fresh counters.

`visitors.entertainment.coverage(worker, out?)` reads live eligibility and the qualification radius from OPS-10B. The selected-staff overlay and PARKMAP layer both use it alongside the crew's existing compiled patrol. Optional planned coverage follows that route. Memories and thoughts appear on the first real benefit of an encounter through the shared visitor cooldown and history.

## OPS-10D.2 cosmetic presentation

`assets/staff/catalogue.js` declares four costumes selected deterministically at worker creation by employee ID, without gameplay randomness or save changes. `assets/models/characters/staff.js` owns costume accessories and gesture arms; `body.js` reuses the staff torso and legs. `templates.js` caches neutral and at most six gesture meshes per high/medium detail. `rendering/crowd.js` selects the pose for visible active entertainers in a 2.4 park-minute window every 14 park minutes, staggered by employee identity, with D.1 coverage eligibility. Both CPU and GPU paths consume the same template; low detail, inactive staff and reduced motion use neutral poses. No visitor searches or qualification-based appearance. D.1's dedicated regression passed in CI run 886; the broader suite reported 90 failures. The patrol fixture now targets the correct world/routes group. Browser/device checks and scale measurements remain outstanding.

## OPS-10E.1 — Burst smoothing

OPS-10E.1 — Stagger first entertainment checks over five park minutes in 50 stable visitor-ID phases; repeat checks keep the existing mood-based intervals and 45-minute cooldown. Admission welcomes use the same schedule. No visitor capacity cap or balance changes. A fixed diagnostic ring, early channel rejection and a cheap non-performer render guard reduce work. Isolated actual-module stress fixtures at 500/1,000/2,500/5,000 co-located visitors reduced peak encounters per 0.1 simulation-second slice from 500/1,000/2,500/5,000 to 10/20/50/100 with identical delivered totals. This is an operation-count result, not measured FPS. Debug captures include query, candidate and encounter counts and frame peaks. Full park/device profiling and balance remain open.

The index updates only on authoritative tile changes; the selected circle is presentation. The crew still checks source eligibility as part of its simulation lifecycle. `observeDue` uses a session-only visit-clock timestamp, no RNG or saved fields; initial phase is `(visitorId - 1) % 50`. It does not queue delayed rewards: every due check resolves current position, source availability and gate state. A guest may miss a short pass between samples. Debug captures export `entertainmentQueries`, `entertainmentCandidates`, `entertainmentEncounters`, `entertainmentPeakQueriesPerFrame`, and `entertainmentPeakEncountersPerFrame`. No cap on recipients. `recent()` remains chronological and bounded at 64.
