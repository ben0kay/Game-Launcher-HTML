# Ride motion

Declare a `ride.motion` ID in the asset definition. Reuse `spinner`, `wheel`, `radial-wave`, `coaster` or `custom-track` where the ride fits. IDs refer to the entries in `simulation/rides/motion.js` and are validated when the game loads.

For a new kind of movement, add one provider. Its `pose(build, ride, part, index)` computes a world transform for the requested moving part, using the current ride state. If the ride state is absent, return the loading pose for preview. The matching `seat(motion, build, ride, slot)` resolves the carrier pose through that same provider and applies the local seat offset.

The model renderer requests part transforms through `ParkRides.partPose`. The ride runtime updates seated guests through `ParkRides.seat`, and the guest camera follows that pose. Keep boarding, dispatch, pricing, and save data in the existing simulation. Keep pose sampling independent of frame rate and cosmetic settings so CPU and GPU guest renderers agree.

## Vertical drop (DROP-01)

`ride.motion:'vertical-drop'` uses `verticalDrop:{load,peak,ascent,hold,fall,brake,settle,brakeHeight}` in world units and simulation seconds. Ascent eases into the hold; descent accelerates and brakes with matching boundary velocity, then settles at load height for the remainder of `ride.duration`. All fields are finite, travel/times positive (hold can be zero), and stage times fit the duration. Slots declare carriage-local `x,y,z,yaw` (radians, +Z forward). `partPose(b,r,'carriage')` supplies the single cached carrier transform; the same transform and slot yaw give the guest/POV pose. With no active ride or at completion, return the loading height. Reuse normal dispatch, admission, closure and unload. Custom assembly uses the shared rest pose for the finish mesh. No tracks or separate timers.
