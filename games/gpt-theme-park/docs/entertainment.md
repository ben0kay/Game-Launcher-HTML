# OPS-10C entertainer encounters

The Recruitment Centre offers five qualifications through the shared staff catalogue. The entertainer role's `entertainment` profile owns wages, range, happiness, boredom relief, age appreciation, falloff and encounter timing. The existing crew owns hiring, payroll, roaming, assigned patrols and welfare. Only employees on connected public paving and free of welfare travel, other jobs, suspension and dismissal contribute. The live gate state disables coverage during closure.

Each available entertainer occupies one OPS-10B bucket. The worker's current qualification selects both channel profiles. The strongest positive happiness signal wins, with lexical employee ID resolving ties. Boredom relief comes from that same employee at the same distance. Walking and welcome encounters settle deferred needs first, increase mood within 0–100, and remove the configured number of boredom points from the underlying exploration clock. Visit duration and other needs continue normally.

The normal visitor departure-decision cadence also checks for entertainment. A newly admitted visitor can receive a welcome immediately or within the first 15 park minutes while still near their admission tile. Welcomes, walking encounters and queue entertainment share one cooldown of 45 park minutes per visitor. Ride queue encounters require physical proximity to the mouth and an entertainer whose existing public route reaches that mouth within the configured maximum influence reach. A queue encounter reduces only the waiting mood penalty for up to eight park minutes, within the shared 60% cap and the source's distance- and age-scaled happiness budget. The existing queue patience, abandonment and operations continue independently.

## Outcome contract for OPS-10D

Read `visitors.entertainment.recent()` for chronological snapshots of the latest 64 encounters. An inactive park with no encounters returns an empty list. Each row contains these fields.

| Field | Meaning |
| --- | --- |
| `entertainerId` | Stable staff employee ID from the shared influence service |
| `visitorId` | Visitor ID in the current park session |
| `type` | `walking`, `welcome` or `queue` |
| `happinessRestored` | Actual mood increase after clamping, or actual waiting mood loss avoided so far for a queue encounter |
| `boredomRelieved` | Actual boredom points removed. Queue entertainment contributes zero. |
| `parkTimestamp` | Park minute when the encounter began |

Queue rows accumulate only delivered relief and can initially be zero. Consumers should reconcile updates to the same encounter by its visitor ID and timestamp. Repeated reads return fresh snapshots. The ring, cooldowns and temporary queue relief are session-derived. They add no saved fields or permanent accounting. OPS-10D owns statistics, guest memories, overlays and presentation.
