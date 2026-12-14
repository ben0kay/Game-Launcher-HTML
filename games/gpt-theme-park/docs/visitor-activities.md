# Visitor activity providers

Register a provider with `simulation.registerActivity(provider)` during setup. Built-in examples live in `simulation/visitors/built-in-activities.js`. A provider needs a unique string `id`, a numeric `priority`, and `tryStart(guest)`. Smaller priorities run first when a guest is wandering. Optional `eligible(guest)` can skip an attempt. Return true when the activity owns the next action. Keep destination selection, appeal, availability and pricing with the activity and its facility.

| Hook or field | Responsibility |
| --- | --- |
| `headingStage`, `advance(guest)` | Walk toward admission using a cached route. Return true when movement, waiting or admission is handled. On a failed trip, release the claim and change to the appropriate stage. Set `retryAtNode` for admission retries while standing still. |
| `managedStages`, `tick(dt)` | Own service stages and movement that the facility handles. Use `tickPriority` to set update order independently of decision order. |
| `route(guest, {append, valid, center})` | Return `{label, next}` for a cached public-path route. For a local preview, append any waypoints and return `{label, complete:true}`. Add `hidden:true` for a label with no visible line. The preview must be read-only. |
| `thought(guest, active)`, `thoughts` | Return a thought ID or a falsey value to defer. Use `active` to distinguish the current activity from a lingering thought about a previous visit. Use `thoughtPriority` when precedence differs from decision order. Declare new IDs in `thoughts` with `{icon,label,color}` for the bubble and inspector. |
| `needsProfile(guest)` | Select a shared profile such as `walking`, `waiting`, `riding`, `resting`, or `dining`. Return null for a stage that applies no continuous needs changes. Facility completion effects still use the shared Needs API. |
| `departureService(guest)`, `onDeparture(guest)` | Identify a service under way and safely release any cancellable reservation. Make the callback idempotent while a guest finishes an admitted visit. Set `leavesWhileHeading` when the visitor may finish the current path segment and head toward the gate. |

Ride queue patience is owned by `simulation/visitors/queue-patience.js`: use its shared appeal calculation for selection and tolerance. The current queue tolerance multiplier is 1.875 (25% above the previous 1.5); full-queue admission retries have a separate three-simulation-second personality-adjusted baseline. Tier attraction and happiness use 1.2^(tier−1); queue patience uses 1 + 0.5×(tier−1). Unranked is neutral. Apply attraction to existing personality-weighted ride selection (not the overall recreation channel), snapshot tier patience with the attendant multiplier on admission, and multiply completion mood by tier and condition. Full-queue retry timing is unchanged. Start timing only on successful FIFO admission; clear timing on boarding or exit. Individual abandonment uses the existing `queueExit` stage and a separate reverse stream protected from demolition until the visitor reaches public paving. Reuse the existing unhappy icon, not a new UI message. Do not charge or award ride enjoyment to an abandoning guest.

MEM-01–03: record only significant activity outcomes through `Needs.applyEvent(guest, effect, {kind,subject,detail})` or `Needs.remember(guest, {kind,subject,detail})` (no additional mood change). Stable kinds are declared in `simulation/visitors/memories.js`. Use actual completion/cancellation points, not per-tick checks or preview queries; bounded five-entry newest-first histories belong only to live visitors and are discarded when they leave. Inspector rendering is read-only. Use the existing demand reporting path for repeated unmet needs.

URG-01–03: built-in needs and recreation are sampled together from `decisionPlan` using `ParkVisitorUrgency.distribution`; the preview reads that same plan. Managed-stage providers retain access, reservations, completion and departure ownership. Curves are normalized in behaviour-settings, and only actual decisions roll RNG. Retain at least 1% recreation share; do not add per-tick decision loops.

The planner validates IDs, hook types and stage ownership before registering a provider. Park entry, wandering, leaving and arrival/departure stages are reserved. The visitor engine owns general walking, departure timing, and safe movement to the gate. The [facility provider contract](facility-providers.md) covers reservations, payments and demolition. Both contracts can be used together without adding visitor stage branches for new content.

Optional `spreadPublicPath: true` opts a provider's heading-stage public-path waypoints into bounded personal offsets. The visitor engine preserves centered registered facility entry/exit nodes and gate roots. Leave this unset for providers that require exact tile-center movement; managed-stage positioning remains provider-owned regardless.

Optional `publicRoute(guest)` returns the canonical next-hop array for a heading-stage public walk (built using the shared route-map builder). The visitor engine can select a cached equally short alternative only when the provider chose the canonical next hop. Omit the hook for exact scripted paths; queue and service movement remain provider-owned. Route previews should return that same array as `next`.

VISITOR-01/02: built-in service and rest providers remain priority decisions. A single recreation provider at priority 30 prepares read-only, reachable offers and samples `recreation-policy.js`; ride/carnival providers retain stage ownership and ticking without independently starting an activity. Browse trips reserve available capacity before travel and release claims on admission/cancellation/expiry. Existing external priority providers retain their ordered contract. Shared defaults live in `behaviour-settings.js`; facility effects/thresholds and routing remain facility-owned.

VISITOR-03: `simulation.previewVisitor(scenario,tuning)` creates a median-profile hypothetical visitor at the first connected gate. Built-in preview uses serviceChoices, restOffer and recreationOffers with the shared weighted policy; custom providers and ongoing visits are outside its scope. `setTuning` validates only the exposed age and channel fields, stores a per-simulation frozen snapshot and leaves current guest personalities unchanged. No save persistence or sampling while closed.


VISITOR-04: prepareVisitorPreview(raw) normalizes once and returns a read-only hypothetical preview function accepting caller-owned RNG and optional queue ride/wait. The median preview remains compatible. Population sampling uses matched seeds, cumulative queue checks and cancellable batches, not actual guest creation or competing capacity.


## CORE-15A/B recreation policy

`ParkRecreationPolicy.channels` and `.labels` are immutable setup-time definitions in original ride, shopping, carnival, explore order. `create(definitions)` validates unique non-service IDs, labels and weight functions, requires the explore fallback, and returns an independent immutable policy. `weight(personality, offer, settings, activity)` is pure; return a finite nonnegative weight and zero for an unavailable offer. No RNG, admissions, claims or network search in weights. `distribution` includes all registered IDs, including zero probabilities; `choose` uses exactly one RNG call. Append extensions after the four existing channels to preserve built-in order. Urgency combines the full distribution with existing service/rest options. The Lab and population forecast use shared service and recreation labels; the existing tuning schema remains unchanged.

A/B deliberately leave `built-in-activities.js` and the simulation scheduler unchanged. In C, build the policy once per simulation, wire it to both decisionPlan and previewDecision, and expose the same instance as `simulation.recreationPolicy` for Lab labels. Extend channel definitions with provider-owned offer/admission/preview hooks rather than duplicating facility engines. Existing live decision side effects, cooldowns, browse reservations, RNG order and needs flush before decisions remain authoritative. Synthetic policy tests are not synthetic live admission tests; D still owns full integration and device verification.


OPS-03H.1 / walking balance — v0.5.271: `ui/staff/assignment-selection.js` owns a native hire confirmation (Yes selects the existing green-footprint mode; No/Escape retains recruitment and automatic intent; existing assignments are preserved on cancel). Already hired attendants have an Assign/Reassign action on their recruitment cards. No eligible posts disables Yes with an explanation. Opening the prompt precedes applicant repaint and the clock remains paused. Shared `behaviour-settings.js` walking stamina rates are now -0.13 visitor and -0.24 staff points per simulation second (about 75% lower); shopExit inherits walking, all other needs and stamina profiles unchanged. Existing save values, personality scaling, staggered needs scheduling, ride benefits and shift plans unchanged. Live device verification pending.


Walking balance — v0.5.272: visitor walking, shop exit and staff walking now derive their base stamina consumption from one `walkingStaminaRate` constant in `simulation/visitors/behaviour-settings.js` (-0.13 points per simulation second). Staff and visitor hunger/thirst/toilet rates, personality multipliers, pace rules, rest, queue and work profiles remain independent. No new settings, save fields or runtime processing.


Waste disposal uses the existing activity planner and begins at a safe public-path decision boundary. Its route belongs to the obligation, uses cardinal indexed bin access and is invalidated by topology changes. Toilet disposal happens only upon entry; expiry wins an exact tie.


LITTER-02 review: the waste provider retains a bounded short path, validates it once on actual graph revision changes, and checks the current bin access record. Unrelated facility edits do not invalidate routes. Invalidated or urgent-diverted approaches count against the same three-instance budget. No deposit after expiry. The existing age tuning exposes radius (1–12 tiles) and retry tendency (0–1). Existing paid need relief remains immediate; the authored timer controls waste readiness only.


Cleanliness exposure reads the visitor’s physical public tile. In batched modes, accumulate mood loss by duration before flushing through ParkNeeds. MEM observations for local rubbish and used dirty toilets share a per-kind cooldown and never change mood.

LITTER-06 review: counter waiting on actual public paving receives the same cached environmental rate as walking. Recessed facility tiles are excluded by the public-path coverage check, with indoor occupants and riders separately excluded. No additional outcome penalty is applied by MEM. Retain the shared needs batching/flush and calendar contracts; profile real large parks in FOUND-04E.


FURN-01: takeaway consumption begins after public shop exit and one optional age-weighted dining-seat search, or immediately on safe public-path fallback. Shared amenity claims own approach, seated dining profile and release; cancellation converts the same meal to walking. The existing waste item owns duration, progressive needs relief, seated bonus and exactly-once waste readiness. Do not run seating searches per frame or duplicate food relief at purchase. No new visitor save state.


ATTR-01 registers exhibition and experience through the recreation policy and uses the same indoor browse reservation/admission hooks as retail. Separate cached destination pools are populated on facility sync; shopping excludes recreation services. Age defaults and decision weights are exposed in Visitor Lab without consuming extra spawn RNG. Hidden visits use the indoorAttraction needs profile; reward and accepted quote are settled once through the shared completion hook. Use attraction metadata rather than building-specific branches. Legacy Lab reports without the two new fields receive defaults.

EXP-MAZE-01: `service.walkthrough` opts a managed recreation visit into visible local corridor walking. Shop records cache world points by placement; `guest.shopWalkthrough` stores only node, next, previous and exit intent. The same service provider owns admissions, occupancy, accepted quotes, reward and safe egress; finish the current edge then follow exit pointers when time expires or the attraction/park closes or a guest wants to leave. No global path searches, per-frame geometry, new durable guest fields or asset-ID branches. Render and selection share `ParkCrowdRenderer.visibleGuest`.

Rubbish patience balance — v0.5.375: finished takeaway disposal retains the 30 park-minute baseline; clamp individual patience to 0.8–1.3 (24–39 park minutes). Existing early littering, bin search/retry, meal completion and other patience systems are unchanged.
