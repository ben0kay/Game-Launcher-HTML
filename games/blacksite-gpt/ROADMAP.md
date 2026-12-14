# Blacksite GPT roadmap
Build upon the existing game rather than recreating it.
- BS-01 — First room, player movement, WebGL renderer, collision, pistol and release tab (implemented in v0.1.0; browser verification pending).
- BS-01A — Graphics and performance audit: mipmapped detail, static contact shading, normal-based lighting, bevels, backface culling, idle-aware frame scheduling and quality caps (implemented v0.2.0; browser/hardware verification pending).
- BS-01B — Atmospheric lighting: darker facility, optional sparse fixture flicker and distance-attenuated muzzle illumination in the existing GPU pass (implemented v0.3.0; visual/hardware verification pending).
- BS-01C — Crouch and first stationary combat encounter: smooth stance, reduced crouch speed, first guard, shared segment/cover checks, health and retry (implemented v0.4.0; browser/hardware verification pending).
- BS-01D — Shared weapon definitions, finite retained magazines, player manual and enemy automatic reload, weapon-specific persistent aim kick and reload poses (implemented v0.5.0; browser/hardware verification pending).
- BS-01E — Expanded 48-metre chamber, varied cover, range-dependent guard accuracy and spatial gunfire (implemented v0.6.0; browser/audio/hardware verification pending).
- BS-01F — Grit and material realism: shared surface profiles, generated packed albedo/roughness/normal/metalness/cavity atlases, distinct weathering and floor wear, beveled structural and crate details, layered pistol geometry and roughness-aware lighting (implemented v0.7.0; real browser visual/GPU verification pending).
- BS-02 — Extend the shared weapon foundation with new weapon types, raycast impact targets, surface impacts and sound.
- BS-03 — Modular connected rooms, doors, switches and level definitions; static batching and visibility.
- BS-04 — Extend the existing enemy registry, stationary AI and health foundation with locomotion, additional enemy types and bounded update budgets.
- BS-05 — Original facility campaign, objectives, checkpoints, and profiling before expanding map scale.
Do not start later phases until requested.
