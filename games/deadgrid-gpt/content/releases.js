"use strict";
// Single source for the menu version and release history. Prepend a new
// version for every intentional Deadgrid GPT update; never edit older entries.
const DeadgridReleases = Object.freeze([
  Object.freeze({version:"0.1.4",title:"Industrial atmosphere & reload feedback",date:"2026-12-13",notes:"Rebranded to deadgridGPT. Added ten industrial lamps with warm/cool light pools and intermittent soft flicker, short cooldown-limited damage camera shake, and weapon reload poses plus an overhead progress indicator. Existing magazine capacities, reload durations and controls remain."}),
  Object.freeze({version:"0.1.3",title:"Dedicated 3D game",date:"2026-12-13",notes:"Removed the 2D training mode, renderer and view toggle. Deploy now always launches 3D combat. All weapons, enemy waves, vitals and touch controls remain. WebGL failures return to the menu with a retry message."}),
  Object.freeze({version:"0.1.2",title:"Combat feedback & player vitals",date:"2026-12-12",notes:"Enemy wind-up and strike animations with dodgeable melee, collision-safe projectile knockback, Right Shift sprinting with stamina, separate magazines and reloads, and a compact bottom health/stamina/ammo HUD. Touch sprint and reload controls; 2D training unchanged."}),
  Object.freeze({version:"0.1.1",title:"Alien variants & weapon loadout",date:"2026-12-12",notes:"Skitter and Bulwark join the Husk. Scroll or press 1–3 to switch between the minigun, five-pellet 12G Scatter and piercing Railspike; touch buttons select the same loadout. Distinct models, bolts and sounds. 2D training unchanged."}),
  Object.freeze({
    version:"0.1.0",
    title:"Main menu & blood effects",
    date:"2026-12-12",
    notes:"New main menu, direct 3D combat and 2D training entry points, versioned What's New history, and persistent blood splats with a short death burst. Includes the existing rift waves, staggered zombies, glowing minigun bolts and procedural audio."
  })
]);
