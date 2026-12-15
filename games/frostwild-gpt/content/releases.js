'use strict';
(function(F){
F.releases=[
 {version:'0.4.5a',date:'2026-12-14',title:'Strike recovery polish',notes:'Free-arm recovery now returns exactly to the guard pose, with additional blade clearance during follow-through.'},
 {version:'0.4.5',date:'2026-12-14',title:'Body-driven skeleton strikes',notes:'A deeper crouch, staggered step into a planted split stance, rear heel drive, hip weight transfer, torso rotation and a more natural continuous follow-through and recovery. Attack timing, reach and damage are unchanged.'},
 {version:'0.4.4',date:'2026-12-14',title:'Frostbound skeleton warriors',notes:'Weathered bones, angular brows, icy eyes and scraps of armour; a guarded posture, distance-driven alternating planted steps, knee bend, independent ankle roll and braced sword attacks. Combat balance unchanged.'},
 {version:'0.4.3',date:'2026-12-14',title:'Physics-like skeleton scatter',notes:'Randomized per-kill bone impulses, directional sword impact, gravity, independent tumbling, damped terrain bounces and friction. Remains settle before the existing dissolve.'},
 {version:'0.4.2',date:'2026-12-13',title:'Skeleton bone scatter',notes:'Defeated skeletons break into twelve rigid pieces including the sword, drop and settle against terrain, then dissolve and stop rendering after 4.5 seconds.'},
 {version:'0.4.1',date:'2026-12-13',title:'Skeleton patrols and movement polish',notes:'Six trail skeletons, improved joint-driven gait and timed sword attacks, enemy separation, independent swing and hit camera shake, optional walking head bob and faster right-Shift sprint.'},
 {version:'0.4.0',date:'2026-12-13',title:'First skeleton encounter',notes:'Rigged sword-wielding skeleton with pursuit and telegraphed attack, timed player melee damage, health displays, death and retry, impact feedback and optional camera shake.'},
 {version:'0.3.1',date:'2026-12-13',title:'Longsword presentation polish',notes:'Longer tapered steel blade with fuller and bevels, right-hand screen-relative stance, broader sweeping slash and edge-aligned overhead strike. Existing hotbar and world unchanged.'},
 {version:'0.3.0',date:'2026-12-13',title:'Sword and alpine terrain',notes:'First-person iron sword, two timed attacks, eight-slot equipment hotbar, rare mountain regions and continuous rock/snow blends. No enemies or damage system yet.'},
 {version:'0.2.0',date:'2026-12-13',title:'Desktop open world',notes:'2.048 km wilderness, deterministic worker chunk streaming, three tree/rock LODs, bounded collision and GPU residency, desktop-only input and world map.'},
 {version:'0.1.1',date:'2026-12-13',title:'Rendering and architecture audit',notes:'Chunk culling, bounded GPU uploads, terrain-aligned walking, nearby collision, paused rendering, shader fixes and organized subsystem folders.'},
 {version:'0.1.0',date:'2026-12-13',title:'First exploration prototype',notes:'Winter forest, terrain, wind-driven evergreens, GPU surface shading and first-person movement.'}
];
})(globalThis.Frost);
