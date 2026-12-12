# Visitor activity providers

Register a provider with `ParkVisitors.create().registerActivity(provider)` during simulation setup. The built-in examples are in `visitors.js`. Use a unique ID, numeric priority and `tryStart(guest)`. A smaller priority runs first for a wandering guest. Optional `eligible(guest)` skips attempts when basic conditions are unmet. A successful attempt owns the guest's next action and returns true.

Let the activity rank its own destinations and apply its own appeal, reachability, capacity and price rules. Keep reservations and service effects in the facility module. An activity can opt out after scoring and let the visitor consider the next provider. This keeps needs and breaks from competing directly with ride excitement on a shared score.

For a walking approach, declare a unique `headingStage` and an `advance(guest)` callback. Return true once movement, waiting or admission is handled. Use `retryAtNode` when the visitor should recheck admission while standing on an approach tile. Declare other stages the facility handles as `managedStages`, so general path movement does not also advance those visitors. Optional `tick(dt)` advances facility-owned activities in the shared simulation step. Set `tickPriority` when update order differs from choice order.

Use `onDeparture(guest)` to release reservations and `leavesWhileHeading` to let guests leave an inbound trip. Activities that finish admitted visits should manage the safe exit in their facility module. The visitor engine still owns park entry, exploration, general needs and departures.
