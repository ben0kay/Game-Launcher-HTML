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

Ride queue patience is owned by `simulation/visitors/queue-patience.js`: use its shared appeal calculation for selection and tolerance. Start timing only on successful FIFO admission; clear timing on boarding or exit. Individual abandonment uses the existing `queueExit` stage and a separate reverse stream protected from demolition until the visitor reaches public paving. Reuse the existing unhappy icon, not a new UI message. Do not charge or award ride enjoyment to an abandoning guest.

The planner validates IDs, hook types and stage ownership before registering a provider. Park entry, wandering, leaving and arrival/departure stages are reserved. The visitor engine owns general walking, departure timing, and safe movement to the gate. The [facility provider contract](facility-providers.md) covers reservations, payments and demolition. Both contracts can be used together without adding visitor stage branches for new content.

Optional `spreadPublicPath: true` opts a provider's heading-stage public-path waypoints into bounded personal offsets. The visitor engine preserves centered registered facility entry/exit nodes and gate roots. Leave this unset for providers that require exact tile-center movement; managed-stage positioning remains provider-owned regardless.

Optional `publicRoute(guest)` returns the canonical next-hop array for a heading-stage public walk (built using the shared route-map builder). The visitor engine can select a cached equally short alternative only when the provider chose the canonical next hop. Omit the hook for exact scripted paths; queue and service movement remain provider-owned. Route previews should return that same array as `next`.
