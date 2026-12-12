
"use strict";
// Add future games here. Keep IDs unique and use games/ paths relative to arcade.html.
// Optional: set cover to a relative screenshot path; otherwise the theme artwork is used.
const GAMES = [
  {
    "id": "neonstar",
    "title": "Ben's DemonStar",
    "category": "Action",
    "description": "A neon arcade space shooter with missions, bosses and permanent hangar upgrades.",
    "file": "games/demonstar-offline.html",
    "theme": "space",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Pilot Tiger Squadron's strike fighter through five increasingly dangerous sectors, collect salvage and switch between three weapon families, then defeat giant capital-ship bosses. Choose temporary run upgrades and spend banked salvage on permanent improvements before your next sortie. Clear the Abyss Gate to unlock an escalating endless continuation.",
    "contents": [
      {
        "title": "Campaign & missions",
        "items": [
          "Nebula Drift — Break the pirate blockade and defeat Dreadnought VEX-9.",
          "Crimson Belt — Fight hostile mining fleets and the spiral attacks of Helix Warden.",
          "Hollow Storm — Battle through an ion storm and destroy the Leviathan Carrier.",
          "Void Foundry — Assault automated shipbuilding forces and the rotating Forge Mandala.",
          "Abyss Gate — Confront the Abyss Seraph to shut down the source signal.",
          "Endless echoes — Continue after the fifth-sector victory against increasingly powerful versions of the campaign fleets and bosses."
        ]
      },
      {
        "title": "Weapons & ship combat",
        "items": [
          "Red Cannon — Focused cannon fire with a continuous forward beam from weapon level 2.",
          "Green Spread — Wide-angle minigun streams for covering groups of enemies.",
          "Blue Lasers — Parallel laser streams for concentrating damage.",
          "Five power levels — Collect matching coloured power-ups to strengthen the fitted weapon, or switch families by collecting a different colour. Hull damage can reduce weapon power.",
          "Defensive systems — Regenerating shields, hull health, limited screen-clearing bombs, repair and shield pickups, plus temporary Overdrive."
        ]
      },
      {
        "title": "Hostile fleets & encounters",
        "items": [
          "42 enemy and hazard definitions — Includes small swarmers, agile attackers, gunships, support craft, colossal warships, scripted units and three asteroid sizes.",
          "Special formations — Raider packs, elite Warden screens, multi-car supply trains and paired Vanguard miniboss encounters.",
          "Capital-ship bosses — Five distinct boss designs with multi-phase attack patterns, including spirals, fans, rings, beams and summoned reinforcements.",
          "Escalating threat — Later sectors introduce tougher enemy pools, stronger elite variants and more dangerous attack patterns."
        ]
      },
      {
        "title": "Hangar & permanent progression",
        "items": [
          "14 upgrade tracks — Improve hull, shields, movement speed, cannon damage, fire rate, side guns, homing missiles, wingman drones, critical hits, starting weapon power, pickup attraction, salvage earnings, bomb capacity and hull regeneration.",
          "Salvage economy — Collect credits and valuable caches from enemies; boss victories also award banked salvage. Earned salvage is retained after defeat.",
          "Field Hangar — Purchase permanent improvements between cleared sectors or visit the main hangar before launching another run."
        ]
      },
      {
        "title": "Run upgrades & replayability",
        "items": [
          "12 run modifiers — Includes Overclocked Coils, Heavy Caliber, Lance Rounds, Kill-Chip, Slipstream, Ablative Plating, Aegis Cell, Tractor Surge, Greed Protocol, Extra Ordnance, Nanite Swarm and Adrenal Core.",
          "Upgrade drafts — Choose one of three randomly offered run-lasting bonuses between sectors or skip the choice for 150 salvage.",
          "Risk and reward — Collect drifting power-ups and high-value drops from heavy enemies while avoiding bullets, beams and collisions."
        ]
      },
      {
        "title": "Controls, presentation & saves",
        "items": [
          "Arcade controls — Move with WASD, arrow keys or mouse/touch dragging; firing is automatic. Use Q or Space for bombs and P or Escape to pause.",
          "Presentation — Painted sector backdrops and enemy artwork, carrier takeoff sequence, story briefings, explosions, sound effects and optional fullscreen.",
          "Local records — Permanent upgrades, salvage balance, total kills, runs, best sector and high score are saved in the browser. Active runs are not resumable save files."
        ]
      }
    ],
    "cover": "assets/covers/neonstar.webp",
    "infoStats": [
      {
        "value": "5",
        "label": "Story sectors"
      },
      {
        "value": "3",
        "label": "Weapon families"
      },
      {
        "value": "14",
        "label": "Permanent upgrade tracks"
      },
      {
        "value": "12",
        "label": "Run modifiers"
      }
    ]
  },
  {
    "id": "demonstar-rebuild",
    "title": "Ben's DemonStar — Rebuild",
    "category": "Action",
    "description": "A portrait arcade space shooter with an atmospheric engine hum, handcrafted enemy waves and a bass-heavy cruiser battle.",
    "file": "games/demonstar-rebuild-offline.html",
    "theme": "demonrebuild",
    "cover": "assets/covers/demonstar-rebuild.webp",
    "updatedAt": "2026-12-08T06:51:00Z",
    "summary": "The Phase 1 fresh rebuild returns to a simple arcade formula: pilot a single strike fighter through the Blockade Run test sortie, collect weapon and shield pickups, dodge enemy fire, and destroy the Ashen Tithe cruiser. A 480 × 640 logical playfield, procedural sound and original provisional sprites form the foundation for the planned modern classic shooter. No hangar upgrades or roguelite grind.",
    "infoStats": [
      {
        "value": "1",
        "label": "Test sortie"
      },
      {
        "value": "3",
        "label": "Enemy types"
      },
      {
        "value": "5",
        "label": "Weapon levels"
      },
      {
        "value": "1",
        "label": "Three-phase boss"
      }
    ],
    "contents": [
      {
        "title": "Arcade combat",
        "items": [
          "Blockade Run — A scripted test sortie with twelve ordinary encounter entries and a cruiser scheduled at 95 seconds.",
          "Warden strike fighter — Twin Lark weapon advances through five power levels with additional and wider bolt streams.",
          "Defenses — 100 hull, 50 regenerating shield points, two starting smart bombs and a compact hitbox.",
          "Pickups — Weapon power, bombs, shields and score stars."
        ]
      },
      {
        "title": "Enemies & boss",
        "items": [
          "Vex Mite — Sine-wave raider.",
          "Hollow Lancer — Fast diving fighter.",
          "Cinder Bulwark — Armored slower enemy with spread fire.",
          "Ashen Tithe — Blockade Cruiser with spread and aimed volleys that escalate across three health phases."
        ]
      },
      {
        "title": "Sound & presentation",
        "items": [
          "Procedural engine hum — Detuned 38/38.9 Hz saw oscillators, 55 Hz sine sub and slow filter modulation.",
          "Boss salvo — Layered descending bass tone, filtered growl and noise burst; synthesized explosions and other effects.",
          "Portrait playfield — 480 × 640 logical coordinates, scalable canvas, original provisional ship sprites and scrolling stars."
        ]
      },
      {
        "title": "Controls & records",
        "items": [
          "Keyboard and touch — WASD/arrows or touch drag with finger offset; automatic fire toggle, Space/B smart bomb, P/Escape pause, F fullscreen and M mute.",
          "Replay — Start, pause, restart, defeat and clear screens; separate local high-score key from the original DemonStar.",
          "Scope — Phase 1 core only. Future audio, visuals, weapons and campaign content are in Ideas, not implemented features."
        ]
      }
    ],
    "ideas": [
      {
        "id": "demonstar-modern-arcade-rebuild",
        "title": "DemonStar Rebuild — Modern Classic Arcade Shooter",
        "description": "Start a fresh classic-inspired vertical shooter. Build a superb playable core, deep mechanical sound and handcrafted boss attack choreography first; finish with three polished missions and a tested modular foundation before expanding the game.",
        "preamble": "Create a modernized spiritual successor to the classic DemonStar / Raptor-style top-down vertically scrolling arcade shooter, with original art, names and audio. Phase 1 is an intentional fresh rebuild: do not inherit the current game's clutter, roguelite systems or architecture. For every later phase, build on the new working game rather than recreating it; preserve its established controls, visual identity, deep ambient engine hum, powerful bass-heavy boss sound effects, working gameplay and new saved progress. Keep the experience immediate, atmospheric, readable and satisfying, not a neon bullet-hell or menu-heavy RPG. Extend shared modular catalogues and reusable systems instead of hardcoding separate implementations for each enemy or boss. Implement only this phase, tune it, test desktop and touch controls, and preserve a working standalone HTML export. Do not automatically start the next phase or add unrequested progression systems.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Clean rebuild & playable arcade core",
            "items": [
              "Start a new Perchance project or a separate working copy; do not overwrite the existing playable DemonStar until the owner approves the new core. Use original names, artwork and audio; the classic game is a gameplay reference, not an asset source.",
              "Create a top-down, continuously vertically scrolling 2D shooter with a fixed logical playfield, recommended near 3:4 portrait rather than the old 960×600 widescreen arena. Scale proportionally to fit desktop and mobile, letterbox rather than stretch, and keep the same gameplay coordinates and collision behavior at every screen size. Use Canvas 2D or an equivalent lightweight renderer.",
              "Make one agile, substantial-looking human strike fighter that moves freely within the playfield, shoots forward and has a compact forgiving hitbox. Support mouse following or dragging, touch dragging with finger offset so the craft remains visible, and WASD/arrow movement; include auto-fire toggle (on by default), a usable bomb button/key, pause and fullscreen. Keep pointer/touch coordinates accurate at all scales and prevent stuck inputs.",
              "Implement a frame-rate-independent simulation and separate rendering, projectiles, hit detection, health/shields, pickups, basic enemy movement and cleanup. Keep a minimal HUD (score, health/shield, bombs, weapon level) at edges; add a simple title/start, pause, defeat, restart and stage-clear flow. No hangar, skill tree, permanent power grind, random upgrades, inventory, story dialogs or endless mode.",
              "Create a short playable test sortie: scrolling dark starfield, three distinct enemy types, a few authored formations, weapon pickup, smart bomb and a simple end-of-stage cruiser. Use provisional cohesive artwork and basic readable effects. Include the deep continuous engine hum from the outset: filtered slightly detuned low saw waves, with separate sounds for firing and boss salvos. Phase 2 will refine it.",
              "Acceptance: launch into combat quickly, survive or lose naturally, finish the test sortie, replay without duplicate events or lingering bullets/audio, and play at stable speed on desktop and phone. Stop and let the owner approve the feel before major content production."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Signature deep audio & mechanical atmosphere",
            "items": [
              "Make sound a primary identity, not an afterthought. Recreate or reuse the previous game's procedural Web Audio drone if available: sawtooth oscillators at 55 and 55.7 Hz, low-pass filter around 220 Hz, original drone gain 0.03 and master gain 0.5 as conservative reference settings. Keep the slow beating, ominous engine-room texture; tune by ear and allow independent ambience volume. Do not replace it with generic cheerful music.",
              "Create a shared audio engine with master, ambience, player weapons, enemy weapons/boss, explosions and UI buses; route through a compressor/limiter. Keep the background hum audible but subdued, and add low midrange harmonics so the bass impression survives phone speakers and ordinary headphones. Avoid harsh constant treble, excessive distortion, clipping and excessive sub-bass output.",
              "Create distinctive procedural attack voices: deep descending fan salvo around 180→90 Hz with a short mechanical noise tail; ring shockwave with a 90→45 Hz rounded bass hit and restrained metallic overtone; spiral with a detuned rotating motor pulse and low underpinning; lance with a sharp transient plus low thump; heavy slam around 70→25 Hz with a midrange layer; beam charge with rising tension followed by a sustained growling beam and clear cutoff. These are starting recipes, not rigid loudness targets.",
              "Build a sequence sound API with charge, release, repeated volley/pulse, sustained loop and release-tail events keyed to an attack instance. Make multi-burst patterns sound like 'THOOM… THOOM… THOOM', rotating guns like an accelerating machine, and heavy waves like a resonant pressure release. Trigger sounds on actual volley events, not once per projectile or render frame; align charge/fire timing precisely with visuals and hitboxes.",
              "Give player guns a crisp restrained report, enemies lighter mechanical shots, and capital ships bass-heavy layered explosions. When a boss enters, deepen the drone and duck ordinary player shots slightly; let the boss attack voices dominate without drowning out damage or warnings. Add a brief power-down on defeat and escalating internal explosions on boss destruction. Avoid loud repetitive voice announcements and constant alert beeps.",
              "Use Web Audio unlocked only by user interaction, scheduled envelopes, reusable noise buffers, capped/polyphony-limited voices and explicit stop/disconnect on pause, mute, restart, visibility change or scene exit. Support separate ambience/SFX volume and mute; resume only the currently active scene without multiplying loops. No required remote audio, external music or speech service.",
              "Add a simple developer-only audio test panel with previews of drone, fan, ring, spiral, lance, beam charge/fire, slam, engine and boss death, plus a short repeating test barrage. Acceptance: every sequence has a distinct weight and rhythm, sounds line up with shots, no audible crackling or runaway audio, and the owner can approve the sound palette before proceeding."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Modern classic visual identity & combat feedback",
            "items": [
              "Use a cohesive dark military science-fiction style inspired by late-1990s pre-rendered space shooters, modernized with clean resolution, subtle lighting and detailed mechanical silhouettes. Human ship: metallic plating, engines, layered wings, restrained faction accents. Enemies: clearly shaped fighters, bombers, gunships and capital vessels, not abstract neon geometric blobs.",
              "Use original top-down sprite artwork, optionally generated if available; otherwise create high-quality cached procedural sprites with consistent perspective, coherent lighting and material detail. Separate hull, engine exhaust, rotating turrets, muzzle sockets, damage marks and shadows where useful. Keep art independent of simulation hitboxes.",
              "Use layered scrolling backgrounds with different speeds, stars, dust, cloud/nebula bands and distant structures. Keep backgrounds darker and lower contrast than ships and hostile bullets. Add optional reduced effects and disable heavy CRT scanlines, full-screen flashes or permanent bloom by default.",
              "Create disciplined feedback: directional muzzle flashes, compact hit sparks, smoke and debris, shield ripples, engine exhaust, short localized explosions and a heavier staged capital-ship death. Use subtle capped camera shake with an off setting, not movement that hides bullets or changes collision coordinates.",
              "Define a shared visual language for player shots, hostile shots, pickups and warning zones; hostile projectile cores must remain distinct against every backdrop, including color-vision-friendly shape differences. Keep effects behind critical bullets and never conceal the player hitbox.",
              "Modernize title, HUD and pause/settings with clean typography, understated metallic panels and compact edge information. Do not place large combat labels or popup cards across the arena. Acceptance: the test sortie looks like a polished classic shooter, remains readable during volleys and maintains stable rendering with reduced-effects mode."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Weapons, power-ups & responsive player combat",
            "items": [
              "Implement three classic-inspired weapon families using one data-driven weapon system: focused ion cannon, wide plasma spread and narrow twin laser/lance. Give them genuinely different shot shape, range/coverage, cadence and sound, not only different colors. Each has five recognizable power levels, with conservative scaling so level 1 still feels good.",
              "Use color-and-symbol pickups to equip a family or raise the matching family one level. Define switching and damage penalties explicitly; keep switching predictable and avoid stripping all progress after one hit. Provide a modest power floor and recovery pickups. Introduce optional side guns and homing missiles only as simple secondary pickups, not separate progression trees.",
              "Add classic shield recovery/repair, limited smart bombs that clear hostile bullets and damage enemies, and score bonuses. Make pickup drops legible and deliberate; do not require salvage currencies, crafting, gacha, experience bars or upgrade draft screens.",
              "Keep player movement immediate, balanced against projectile speeds, with a small forgiving hit area inside the sprite, short damage invulnerability and clear shield/hull feedback. Tune enemy health and player damage for readable hit counts and short fighter time-to-kill rather than inflated HP.",
              "Create a developer-only weapon test selector to preview every power level without grinding. Test switching, max level, damage, bombs, collisions, pause/restart and mobile dragging. Ensure powerful weapons feel substantial without their sound or effects drowning out the boss audio."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Enemy roster & authored attack formations",
            "items": [
              "Create a small polished initial catalogue of about eight enemy archetypes: light interceptor, diving fighter, weaving scout, missile bomber, armored gunship, turret drone, heavy escort and small carrier. Distinct silhouettes, speed, health, weapons, motion and role matter more than quantity.",
              "Use reusable movement paths and formation definitions with entry edge, spline or waypoint path, stagger, spacing, facing, firing windows and exit behavior. Support V formations, swooping fighter chains, crossing squadrons, side-entry strafers, bombers with escorts and retreat/return patterns. Do not create per-enemy spaghetti scripts.",
              "Define attacks via common weapon and emitter primitives: aimed shot, aimed burst, spread/fan, slow orb, missile and telegraphed beam. Tune enemies to have readable anticipation, visible muzzle origin, intentional fire cadence and recoverable lanes. Avoid constant tracking, enemies appearing on top of the player and unavoidable spawn damage.",
              "Build authored encounter timelines with quiet stretches, small waves, medium engagements and climactic formations. Use limited optional variations and deterministic debug seeds; avoid endlessly spawning random enemies based only on elapsed time or score. Manage offscreen cleanup and caps.",
              "Add one heavier escort encounter before the first boss. Give it a low mechanical firing signature without making it as sonically dominant as the main boss. Test each formation in isolation, then integrate into the first mission and verify spacing, scoring, projectile readability and fair dodge paths."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Reusable boss projectile choreography engine",
            "items": [
              "Make a data-driven boss attack director independent of boss artwork: explicit enter, idle, telegraph, fire/sequence, recovery, transition and destruction states. Each attack has duration, cooldown, emitter sockets, movement constraints, warning cue, audio event profile, intensity/phase conditions and cleanup ownership. Avoid random overlapping timers as the primary boss design.",
              "Create reusable projectile patterns: aimed fan, staggered fans, radial rings, rotating spiral, alternating twin streams, sweeping curtain with deliberate gaps, aimed heavy orb, delayed missile burst and charged beam. Include parameterized angle/count/spacing/speed, per-volley delay, rotation, acceleration where useful, and a stable attack-local clock.",
              "Support sequences composed of several sub-volleys: e.g. charge for 0.8s, fire three heavy fans 0.35s apart, then recover for 1.2s. Synchronize actual muzzle emission, flash, charge and the deep audio pulse through the same scheduled event. Distinguish between locked aim and tracking until a visible lock moment.",
              "Give each attack a meaningful escape route; tune baseline density well below extreme bullet hell. Avoid screen-wide unavoidable walls, hidden lasers and a simultaneous flood of unrelated attacks. A beam must visibly telegraph its exact lane, then become damaging only during its actual fire window.",
              "Make emitters local to the hull, including moving/rotating mounts. Cancel obsolete scheduled volleys and loops on transition/death/restart; explicitly specify whether existing bullets persist, fade or clear during a transition. Keep frame-rate-independent timing, pooled/bounded bullets and collision checks.",
              "Create a developer-only Boss Pattern Lab: select pattern and phase, play/pause/restart it, adjust safe debug parameters, toggle audio/telegraphs and show projectile count and frame time. Test every attack on the placeholder cruiser. This is a tuning tool, not a player-facing game mode."
            ]
          },
          {
            "id": "phase-7",
            "title": "Phase 7 — First flagship boss — make one encounter exceptional",
            "items": [
              "Replace the placeholder end boss with an original heavy military cruiser with a broad recognizable silhouette, armored plating, two visible side weapon mounts, central core and engine banks. Make it occupy a meaningful portion of the top of the field while leaving room to maneuver; avoid a neon circle or static decorative image.",
              "Design a dramatic entrance: ordinary waves finish, scrolling slows subtly, the engine drone deepens, warning is brief, the hull descends into view and weapons power up. Start attacks only after the boss settles and the player can see the arena.",
              "Give the cruiser a deliberate attack set of four distinct sequences: three heavy fan salvos with descending bass thumps; expanding double rings with resonant bass booms; alternating left/right cannon streams with rhythmic mechanical pulses; a charged central beam with rising whine over a deep growl and visible safe lanes. Reuse the Phase 6 director rather than bespoke timers.",
              "Use two or three health phases with purposeful transitions. At high HP, introduce patterns individually; at lower HP, combine compatible sequences or alter spacing and cadence while retaining safe gaps. Give brief recovery windows. Do not turn the boss into a bullet sponge; aim for a roughly 45–90 second fair first-boss fight with a normal powered ship, then tune from playtesting.",
              "Add two independently damageable side turrets or a modest component system only if it improves the fight; their destruction must disable associated attacks or change the pattern and visibly damage the ship. The central hull remains a clear victory target. Do not require unexplained invulnerable phases.",
              "Make the destruction memorable: disarm weapons, stop attack audio, internal explosions travel across the hull, deep structural rumble and final blast, clear dangerous lingering projectiles fairly, then give a short stage-clear score display. Test every transition, bomb interactions, defeat during charge, replay, audio synchronization and mobile dodging. Do not add further bosses until this one is approved."
            ]
          },
          {
            "id": "phase-8",
            "title": "Phase 8 — Handcrafted stage composition & environmental depth",
            "items": [
              "Build a reusable stage catalogue and timeline runner with scroll layers, background zones, encounter blocks, ground/surface targets, transitions and final boss reference. Allow one stage to be replayed or selected in developer mode; the normal campaign remains linear and simple.",
              "Turn the first mission into a complete roughly 3–5 minute space approach (excluding the boss): quiet departure, fighter interception, crossing squadrons, heavy escorted ships, a short respite and a recognizable flagship approach. Author pacing rather than stretching the timer with repeated random waves.",
              "Add a second environment foundation for low-altitude planetary or industrial flyovers: original textured terrain, installations, roads or trenches in the distance, and a separate scrolling surface target layer. Ground scenery must not collide with an airborne player; clearly marked AA turrets and vehicles can be shot and can fire upward.",
              "Support short mid-stage scenery transitions, modest parallax and destructible marked structures with readable rewards. Use small reusable set pieces, not sprawling terrain simulation or procedural maze generation. Avoid hazards that obscure shots or interrupt the player's control.",
              "Add an authored late-mission buildup to boss combat with clean removal/exit of ordinary enemies, predictable background behavior and preserved player weapon state. Verify exact event order, spawn/despawn, stage clear, restart and performance with the first boss."
            ]
          },
          {
            "id": "phase-9",
            "title": "Phase 9 — Three-mission vertical slice & two contrasting bosses",
            "items": [
              "Only proceed once the owner is happy with the first mission and flagship boss. Produce a compact three-mission campaign rather than a large level list: Mission 1 orbital interception, Mission 2 planetary/industrial assault, Mission 3 deep-space shipyard or alien stronghold. Each uses a distinctive backdrop, encounter rhythm and a bespoke boss silhouette.",
              "Mission 2 boss: an armored missile carrier or fortress with visible side launchers. Use staggered aimed volleys, alternating missile banks, slow heavy orbs and a destructible emitter mechanic. Give it a low piston-like barrage rhythm, resonant launch thumps and a distinctly heavier engine sound.",
              "Mission 3 boss: a massive experimental warship with rotating emitters or articulated wings. Use rotating spirals, phased rings, sweeping telegraphed beams and selected multi-part sequences. Give it a sinister detuned motor pulse, swelling reactor drone and bass-heavy release on each synchronized volley. Escalate complexity, not just density, speed or HP.",
              "Reuse shared sprites/parts, weapons, movement, stage timeline, damage, boss director and audio engine; create original boss-specific art, tuned pattern configurations and sound profiles. Each boss must have a unique recognizable identity and fair opening, recovery and ending.",
              "Introduce at most a handful of new ordinary units or surface defenses when a mission genuinely needs them. Keep the starting ship, same familiar controls and weapon system across all missions. Balance a full run from base ship through pickups with reasonable recovery after damage.",
              "Acceptance: all three missions clear in order, the boss encounters feel different even with eyes closed listening to their sound patterns, no one-off broken transitions, and no progression is gated by grind. Stop expanding at three missions."
            ]
          },
          {
            "id": "phase-10",
            "title": "Phase 10 — Classic campaign flow, difficulty & accessibility",
            "items": [
              "Implement a simple title menu with Start campaign, Continue unlocked stage or Stage select, Controls and Settings. Keep a linear arcade campaign with optional practice of previously cleared stages and clear high-score/mission records. Carry the run's weapon power, hull and bombs between missions according to explicit rules; define fair retry/checkpoint behavior.",
              "Offer three difficulty presets (Easy, Normal, Hard) through shared tunable profiles for enemy health, bullet cadence/speed and recovery; never change telegraphs into unavoidable attacks. Normal is the intended balance; Hard should reward mastery, not only inflate health.",
              "Use a versioned, namespaced localStorage schema for the new game with settings, best score, unlocked missions and best stage records. No active-run resume is required. Keep the old game's save key untouched; do not silently migrate incompatible permanent upgrades or spend old currency. Handle absent/corrupt storage without blocking Start.",
              "Keep the UI minimal: no mandatory hangar shopping, RPG equipment, loot rarity, currency conversion, skill trees, daily tasks or run modifiers. Add only optional control remapping, audio levels, reduced effects, shake toggle, readable contrast and touch auto-fire/bomb controls.",
              "Test complete campaign flow, stage practice, failure/retry, pause/resume, save reload, audio changes, responsive layout and keyboard/touch accessibility. Make the new game's standalone export independent of Perchance-only runtime services."
            ]
          },
          {
            "id": "phase-11",
            "title": "Phase 11 — Core approval, modular content tools & export hardening",
            "items": [
              "Freeze the scope at the three-mission slice. Perform a systematic polish pass on controls, damage feedback, enemy formations, boss pacing, projectile legibility, low-frequency audio balance and smooth transitions. Fix defects and tune existing content instead of adding new systems.",
              "Keep clear shared catalogues for weapons, projectile types, enemy types, formations, attack sequences, boss definitions, audio profiles, stages and visual themes. Give entries stable IDs and validate references, timings, emitter offsets, asset availability and allowed limits. Document a small example of adding a new boss using only a definition, sprite and audio profile rather than copying an entire combat engine.",
              "Extend developer-only testing with instant stage/encounter launch, boss phase selection, weapon power selection, audio previews, deterministic seeds, frame-time and active-object counts. Keep developer controls hidden from normal play; do not ship an oversized public editor.",
              "Test a complete clean-profile run, each boss at each difficulty, repeated deaths/restarts, background-tab pause, mute/unmute, resize/fullscreen, touch dragging, corrupted saves and no-network reload. Validate HTML syntax and actual exported DOM/startup; use a proper standalone HTML file with bundled code/assets and no required external scripts, remote audio or inert editor-only markup. If any feature cannot run offline, report it explicitly.",
              "Make sure the exported game has real usable menu buttons, canvas and HUD, and that all required scripts initialize from a normal browser file or hosted page. Previous DemonStar exports lost visible interface markup, so verify the exported file itself rather than trusting the editor preview.",
              "Deliver the working core for owner approval before adding dozens of bosses, extra missions, large capital ships, secrets, co-op, endless modes, progression systems or additional mechanics. Future expansions should use this stable foundation and never compromise the distinctive deep hum and powerful synchronized boss firing sequences."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "word-modo",
    "title": "Ben's Word Mojo Gold",
    "category": "Puzzle",
    "description": "Build golden-tile crosswords, solve bonus anagrams, challenge AI rivals and compete in a word-game tournament.",
    "file": "games/bens-word-mojo-gold-offline.html",
    "theme": "word",
    "updatedAt": "2026-12-06T00:40:11Z",
    "summary": "A gold-and-purple arcade crossword puzzle game where every valid placement grows a shared crossword. Play at your own pace, master timed campaign levels, chase high scores, duel distinctive AI rivals or work your way through the tournament to face reigning champion Mabel Kane.",
    "contents": [
      {
        "title": "Core crossword gameplay",
        "items": [
          "Connected words — Build an 11 × 11 crossword, starting across the central star. Extend or cross existing tiles; every new main and side word must pass dictionary validation.",
          "Tile scoring — Scrabble-style letter values, double/triple letter and word squares, and main-word length bonuses of +10, +25, +50 and +80 for words of 5, 6, 7 and 8+ letters respectively.",
          "Bonus anagrams — Collect at least three hidden bonus letters from gold squares to unlock a separate round and build the longest valid word for bonus points.",
          "Rack management — Shuffle, recall, exchange tiles, undo where allowed and use hints. Play with mouse, keyboard or touch; mobile has a sticky play-word bar.",
          "Placement assistance — Green connection markers, placement hints and specific validation feedback help identify gaps, disconnected words and invalid crosswords."
        ]
      },
      {
        "title": "Solo play & progression",
        "items": [
          "Relaxed — No timer; start at a 120-point target with a seven-letter rack, increase the target by 80 per round and refresh the board every other round.",
          "Challenge Campaign — 20 authored timed levels from First Steps to Mojo Legend, nine-tile racks, targets from 60 to 750 points and up to three stars per level. Selected levels double length bonuses; hints cost five seconds.",
          "Sprint — Score as much as possible in 90 seconds with a nine-letter rack.",
          "Endless — Keep one growing crossword alive with a seven-letter rack as score targets rise and letter deals become more challenging from round four."
        ]
      },
      {
        "title": "Rivals & tournament",
        "items": [
          "Eight AI rivals — Pippa Lane, Zara Kim, Victor Vega, Barnaby Brooks, Prof. Edwin Hart, Zola Amara, Mabel Kane and Gage Cole, each with distinct skill, speed and vocabulary characteristics.",
          "Duel — Six turns per side on a shared board, with 45 seconds per turn. Gold squares award +15 points immediately instead of a bonus round.",
          "Blitz — A 60-second head-to-head scoring race against an AI on a simulated board.",
          "Season 1 tournament — Eight club regulars appear in simulated qualifiers; you enter the quarterfinal against seven main contenders, then advance through the semifinal and final to face Mabel Kane in the Grand Final. Drawn matches replay; quitting a tournament duel forfeits it.",
          "Rival personalities — Difficulty, thinking speed, vocabulary, word length preferences and individual dialogue vary by opponent."
        ]
      },
      {
        "title": "Presentation & persistence",
        "items": [
          "Arcade presentation — Gold tiles, purple board, animated scoring, combo effects, music and sound effects.",
          "Progress records — Local high scores, games and words played, best word, campaign stars and unlocks, rival results and tournament statistics (titles, finals, attempts and best stage) are saved. Solo games can be resumed; active AI matches and tournament brackets are not saved.",
          "Embedded dictionary — The exported file includes a large bundled word list; the in-game initial status reports 315,103 words, with the loaded count refreshed by the dictionary loader."
        ]
      }
    ],
    "cover": "assets/covers/word-modo.webp",
    "infoStats": [
      {
        "value": "6",
        "label": "Play formats"
      },
      {
        "value": "20",
        "label": "Campaign levels"
      },
      {
        "value": "8",
        "label": "AI rivals"
      },
      {
        "value": "60",
        "label": "Campaign stars"
      }
    ],
    "ideas": [
      {
        "id": "main-expansion",
        "title": "Main Expansion Plan",
        "description": "The existing development roadmap, organized as one expansion path.",
        "phases": [
          {
            "title": "Phase 1 — Daily & weekly challenges",
            "items": [
              "Add a Daily Challenge using a date-based deterministic seed for the initial board, rack and bonus squares. Keep a separate challenge save and score history so ordinary modes remain untouched.",
              "Add a weekly challenge with one authored scoring modifier or target, a calendar of completed challenges, personal bests and a streak counter. Let players replay missed challenges without requiring a server.",
              "Reuse the existing placement validator, scoring, hint rules and board renderer. Separate assisted and unassisted records, store the seed and completed result, and prevent retrying a daily board from awarding duplicate completion credit.",
              "Add a compact Challenges menu card and a completion summary. Test date rollover, saved-game resumption and the same seeded board on reload."
            ],
            "id": "phase-1"
          },
          {
            "title": "Phase 2 — Rival leagues & tournament seasons",
            "items": [
              "Expand the existing AI roster with six distinct challengers using the shared rival catalogue. Give each a recognizable personality and differentiated skill, speed, vocabulary and tactical tendencies rather than simply raising difficulty.",
              "Introduce a reusable season catalogue and unlock Season 2 after the existing Season 1 championship. Add varied bracket formats and an optional round-robin club league with standings and tie-breakers.",
              "Build a rival profile panel showing head-to-head wins, losses, best margins, encounter history and unlockable rivalry milestones. Keep existing Season 1 records and the Mabel Kane Grand Final intact.",
              "Persist tournament matches and league progress safely. Prevent duplicate advancement after reload and keep AI thinking responsive on mobile."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — Puzzle workshop & new word modes",
            "items": [
              "Add a Puzzle Workshop with authored scenarios: fixed starter crossword, limited rack, target score, maximum moves and optional required word length. Include 20 introductory puzzles across difficulty tiers.",
              "Add a separate Letter Lock challenge where designated letters must be used, and a limited-move High Score challenge. Reuse existing validation and scoring with mode-specific rule configuration.",
              "Give each puzzle a three-star goal, hint policy, solution-checking feedback and replay option. Ensure multiple valid solutions are accepted rather than requiring one exact answer.",
              "Create a reusable scenario catalogue and a test helper that validates starter layouts, available letters and solvability. Keep the existing six play formats unchanged."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Club progression & cosmetic rewards",
            "items": [
              "Add a persistent club rank ladder with experience earned from completed challenges, campaign stars and AI matches. Keep XP rewards balanced so one short repeatable activity does not dominate.",
              "Add an achievement catalogue for long words, high-value plays, rival victories, bonus anagrams and puzzle mastery. Track verified events centrally, with one-time rewards and retroactive credit only where existing records support it.",
              "Unlock cosmetic tile sets, board themes and club trophies without altering letter values or competitive scoring. Add a collection gallery and allow switching back to the original gold-and-purple design.",
              "Use versioned save fields and migration defaults. Keep achievements, cosmetic unlocks and rank progression separate from active match state."
            ],
            "id": "phase-4"
          },
          {
            "title": "Phase 5 — Word journal & training",
            "items": [
              "Add a personal word journal recording accepted words, best-scoring plays, longest words and discovered bonus anagrams. Count distinct words and allow sorting by length, score and frequency.",
              "Build targeted practice drills for short hooks, prefixes and suffixes, crosswords and anagrams using the existing dictionary and hint index. Offer optional explanations of scoring and placement errors.",
              "Add post-game statistics showing word-length distribution, multiplier use, missed opportunities where confidently detectable, and comparison with the player's own records. Do not invent word definitions or require a remote dictionary service.",
              "Keep journal storage bounded and avoid heavy dictionary searches on the UI thread. Validate that training does not alter competitive records or existing game rules."
            ],
            "id": "phase-5"
          },
          {
            "title": "Phase 6 — Local multiplayer & custom matches",
            "items": [
              "Add same-device two-player duels using the existing shared-board turn rules. Give each player a private rack view during handover, configurable turn count and optional turn timer.",
              "Add a custom match setup with selectable board size where supported, rack size, timers and scoring modifiers. Centralize settings in a rules configuration and clearly label custom records separately from standard scores.",
              "Add a rematch option, match history and safe pause/resume or a clear forfeit confirmation. Preserve existing AI Duel and Blitz behavior.",
              "Test turn handover, timer expiry, invalid moves, ties, rack replenishment, saved state and mobile interaction. Do not add online multiplayer or a backend in this phase."
            ],
            "id": "phase-6"
          }
        ]
      }
    ]
  },
  {
    "id": "nexus-command",
    "title": "Nexus Command",
    "category": "Strategy",
    "description": "Deploy sci-fi armies and watch massive real-time battles unfold. Campaign missions, unit unlocks and sandbox battles.",
    "file": "games/nexus-command-offline.html",
    "theme": "battle",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "A large-scale sci-fi auto-battler focused on army composition, tactical terrain and combined-arms warfare. Paint opposing formations onto procedurally generated maps, deploy infantry, armor, aircraft and huge late-tier war machines, then watch the armies fight in real time. Play unrestricted sandbox battles, budgeted skirmishes or a twelve-mission campaign that gradually unlocks stronger units and permanent technology upgrades.",
    "contents": [
      {
        "title": "Game modes",
        "items": [
          "Sandbox — Unlimited-budget battles with blue, red, green and gold factions.",
          "Skirmish — Budgeted army deployment against an opposing force on a generated battlefield.",
          "Campaign — Twelve hand-tuned levels with briefings, escalating enemy forces, tier limits and defenses."
        ]
      },
      {
        "title": "Army catalogue",
        "items": [
          "Tier 1 — Militia Blade, Pikeman Phalanx, Arc Archer, Bulwark Shield and Mite Scout Drone form the inexpensive opening roster.",
          "Infantry and specialists — Marksmen, Vanguard Elites, Havoc Rockets, Cinder Flamers, Ghost Infiltrators and Pulse Medics serve distinct tactical roles.",
          "Mobile armor — Raider Bikes, Fang Runners, Dune Buggies, Scarab and Crusader tanks, Paladins and Lancer Destroyers.",
          "Artillery and aircraft — Ember Mortars, Basilisk Artillery, Storm Launchers, Herald Gunships, Wasp Fighters and Condor Bombers.",
          "Support and superunits — Aegis Shield Generators, Praetor Commanders, Oracle Spires, Leviathan Dreadnaughts, Colossus Striders and Apex Skyfortresses."
        ]
      },
      {
        "title": "Combined-arms tactics",
        "items": [
          "Counter systems — Pikes punish cavalry, shield troops absorb ranged pressure and specialized weapons target armor, infantry or aircraft.",
          "Support units — Medics, commanders and shielding create force multipliers rather than relying solely on damage dealers.",
          "Air-ground interaction — Aircraft bypass ground obstacles; dedicated anti-air units and turrets help control the sky.",
          "Automated combat — Units acquire targets, move and fire independently once fighting begins."
        ]
      },
      {
        "title": "Battlefields & fortifications",
        "items": [
          "Five biomes — Temperate, Sunscorched Dunes, Frostbound Tundra, Ashfall Wastes and Shattered Metropolis.",
          "Tactical terrain — Forests conceal, ruins provide cover, hills improve firing positions, shallows slow units and sanctuaries heal.",
          "Obstacles and crossings — Water and mountains constrain ground routes; bridges and fords create strategic chokepoints.",
          "Static defenses — Walls and machine-gun, cannon, anti-air and artillery turrets shape defensive positions."
        ]
      },
      {
        "title": "Campaign progression",
        "items": [
          "Mission variety — First Contact, Pike Wall, Crossfire Alley, Marshlanding, Steel Rain and Night Raid introduce different enemy compositions and terrain conditions.",
          "Advanced encounters — Later missions feature air superiority, fortified artillery parks and heavy armor.",
          "Permanent upgrades — Purchase Overcharge Rounds, Nano Plating, Ion Drives and Shield Harmonics as campaign progression allows."
        ]
      },
      {
        "title": "Deployment & viewing",
        "items": [
          "Formation painting — Circle, line, box and scatter brushes, eraser mode and automatic army generation.",
          "Battle setup — Clear deployments, regenerate maps and launch quick battles.",
          "Observation — Pan, zoom, minimap, pause and simulation speeds from 0.5× to 4×.",
          "Field manual — Inspect unit and defense statistics and terrain effects before choosing an army."
        ]
      }
    ],
    "cover": "assets/covers/nexus-command.webp",
    "infoStats": [
      {
        "value": "33",
        "label": "Unit designs"
      },
      {
        "value": "12",
        "label": "Campaign levels"
      },
      {
        "value": "5",
        "label": "Biomes"
      },
      {
        "value": "4",
        "label": "Sandbox factions"
      }
    ],
    "ideas": [
      {
        "id": "battlefield-command",
        "title": "Battlefield Warfare & Tactical Command",
        "description": "Recommended first. Turn the existing terrain and deployment sandbox into a much deeper tactical battlefield without losing its automated combat identity.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Battlefield templates and deployment zones",
            "items": [
              "Extend Terrain.generate with reusable seeded scenario templates: river crossings, urban corridors, mountain passes, open plains and fortified ridgelines; retain all five biomes and existing controls.",
              "Introduce configurable deployment polygons or bands with visible boundaries, valid spawn checks for infantry, vehicles and aircraft, and asymmetric starting positions. Preserve the unrestricted four-faction sandbox.",
              "Add a seed/template preview and validate at least one viable ground route between required objective areas; test each template with identical army budgets."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Reliable movement and terrain tactics",
            "items": [
              "Extend existing crossing selection, blockedPx and local avoidance with cached ground connectivity and shared route waypoints per movement profile. Ground units must not cross impassable water/mountains; aircraft keep their current rules.",
              "Give trapped units a bounded alternative route or reachable firing position; avoid per-frame full-map pathfinding and repeated impossible orders. Preserve separation, existing counters and auto-targeting.",
              "Expose optional route/debug overlays and benchmark identical small and large battles on river, urban and open maps before and after."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Mission objectives and victory conditions",
            "items": [
              "Add reusable objective definitions for capture-and-hold zones, destroy HQ, defend a relay and timed breakthrough; keep elimination as the default.",
              "Implement occupancy, contesting, capture progress and explicit win/loss/draw evaluation in the existing battle lifecycle. Show objective icons, timer and status on the HUD and minimap.",
              "Add one skirmish preset for each objective; validate simultaneous completion, no surviving ground units, restart and pause/speed behavior."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Platoon deployment and tactical doctrines",
            "items": [
              "Build a lightweight deployment group catalogue over existing formation brushes; allow saved compositions, spawn previews, facing and budget totals.",
              "Add optional pre-battle group stances: advance, hold position, defend an area and flank via waypoint. Units remain autonomous and can engage eligible enemies; stance changes must not bypass terrain checks.",
              "Use group-level intent rather than expensive per-unit strategic planning. Provide a clear reset to current default behavior and test mixed air/ground groups."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Battlefield scenario library and after-action report",
            "items": [
              "Add six authored scenarios using the prior templates/objectives: bridge assault, city defense, mountain ambush, air raid, three-way clash and fortified breakthrough.",
              "Add battle reports with losses by unit type, damage, objective time, remaining value and optional timeline; record counters during simulation, not by retaining every projectile.",
              "Save scenario/deployment presets with stable IDs and versioned optional fields; preserve campaign progress and old sandbox settings. Verify replay setup and mobile UI."
            ]
          }
        ]
      },
      {
        "id": "army-doctrines",
        "title": "Army Doctrines & Combined Arms",
        "description": "Expand the 33-design army catalogue sideways into specialized roles, factions and deliberate counters rather than simply increasing tier numbers.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Role and weapon catalogue foundation",
            "items": [
              "Extend UNIT_DEFS and BUILDINGS with optional role, target eligibility, damage profile and doctrine tags; reuse the current armor multiplier, range and cost logic rather than creating parallel combat engines.",
              "Generate comparison and counter summaries from the catalogue for the field manual, with range, survivability, DPS assumptions and intended counter units.",
              "Audit existing units and preserve their stats in the default doctrine; add a repeatable equal-budget test setup for melee, ranged, armored and air compositions."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Infantry and support specialization",
            "items": [
              "Add a small pack of roles such as close-range anti-armor infantry, engineer repair teams and recon spotters; give each readable silhouettes, drawbacks, cost and tier placement.",
              "Reuse existing aura and targeting machinery for bounded repair/spotting; prevent stacking exploits and keep medics, shield troops and commanders useful.",
              "Add mixed infantry tests and campaign-compatible unlock rules; do not force new units into old campaign missions."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Armored and air warfare",
            "items": [
              "Add distinct light recon armor, anti-air escort and siege/assault variants using existing movement and weapons; avoid duplicating tanks that differ only in health.",
              "Introduce optional magazine/burst/reload and limited directional armor for a few new designs through shared fields, preserving legacy fire rate for all old units.",
              "Test anti-air eligibility, aircraft versus ground-only forces, minimum artillery range, projectile cleanup and equal-budget counters."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Faction doctrines and loadouts",
            "items": [
              "Make the existing color factions optionally select catalog-driven doctrines such as rapid assault, armored bastion and precision warfare; keep colors independent of doctrine.",
              "Provide modest tradeoffs and a few specialist choices rather than universal buffs; show adjusted stats/costs before deployment and prevent modifier stacking.",
              "Support doctrine selection for each sandbox faction and skirmish AI; existing campaign uses its original default unless a mission explicitly opts in."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Late-tier war machines and balance trials",
            "items": [
              "Add a limited set of capstone designs (e.g. siege walker, escort carrier, shield breaker) with expensive opportunity costs, telegraphed signature weapons and clear counters.",
              "Extend existing visual effects and weapon definitions with capped particle/audio budgets; no new simulation loop for each unit.",
              "Create a balance trials page/presets for infantry, armor, air, support and capstones, showing win rates across repeatable seeds and budget parity where feasible. Update manual and unlock catalog."
            ]
          }
        ]
      },
      {
        "id": "sector-campaign",
        "title": "Sector Campaign & Persistent War",
        "description": "Build a strategic layer around the existing twelve-mission campaign while leaving individual battles and ordinary skirmish available.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Sector map and campaign data",
            "items": [
              "Introduce a separate optional operations campaign with a small node map, connected territories, mission definitions, threat levels and unlock prerequisites; reuse existing campaign launcher and battle setup.",
              "Keep original twelve missions and permanent research intact. Use independent versioned operation saves keyed by stable territory IDs; do not overwrite old progression.",
              "Start with 6–8 territories and a clear route to a finale; show prerequisites, rewards and enemy intel before deployment."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Army roster and logistics",
            "items": [
              "Give the operations campaign a modest persistent roster and supply budget. Deploy selected units into existing battles; settle surviving units, replacements and losses exactly once after a resolved mission.",
              "Use existing unit costs and tiers; ensure a recoverable minimum force after losses, with optional reserve recruitment and no real-time waiting.",
              "Show a compact roster and supply breakdown; validate retreat/retry, reload and failed missions without duplicate rewards."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Territory rewards and strategic research",
            "items": [
              "Add distinct territory benefits (factory replacements, supply depot, intel relay, research site) and a small branching technology selection with meaningful tradeoffs.",
              "Reuse faction modifier infrastructure and apply only the chosen operation bonuses; separate from original campaign research and display actual effects in deployment.",
              "Provide one route emphasizing economy and one emphasizing combat; cap compounding and ensure both can finish."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Enemy counteroffensives and defense",
            "items": [
              "Introduce turn-based threat pressure after completed operation missions; schedule visible counterattacks on adjacent territories and let the player choose to defend or risk temporary loss.",
              "Resolve defense with existing battle engine and objectives if available; otherwise use a clearly defined elimination fallback. No timers while offline and no irreversible loss of the starter territory.",
              "Add reinforcement intel and bounded enemy escalation; test repeated losses, simultaneous threats, and deterministic save/reload."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Final operations and replayability",
            "items": [
              "Add a multi-battle finale with a supply-convoy approach, fortified defense and enemy HQ assault using shared mission definitions. If tactical objectives are unavailable, use equivalent elimination scenarios.",
              "Offer difficulty settings, optional challenge modifiers and a campaign summary; unlock a fresh operation run without deleting the original campaign or old run record.",
              "Balance a complete successful and losing playthrough, verify progression migration, and make tactical battles independently accessible from their existing menus."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "castle-wars",
    "title": "Castle Wars: Kingdoms Rise",
    "category": "Strategy",
    "description": "Build your kingdom, manage resources and play powerful cards to defeat a rival castle.",
    "file": "games/castle-wars-kingdoms-rise.html",
    "theme": "castle",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Balance resources, develop your kingdom and use powerful cards to overcome a rival castle. Choose how to build and defend your realm.",
    "contents": [
      {
        "title": "Gameplay & game modes",
        "items": [
          "Game modes — Single-player Hero's Quest against an AI warlord, with three difficulty settings (Squire, Knight and Warlord), plus local two-player shared-screen battles with open hands.",
          "Victory conditions — Raise your castle to 100 or reduce your rival's castle to zero. Walls normally absorb incoming damage first; certain attacks bypass them entirely.",
          "Turn-based card play — Manage a six-card hand, receive income at the start of your turn, then play one affordable card or discard one to draw a replacement. Some rare effects grant an extra turn.",
          "Three resources — Bricks, weapons and crystals fund construction, military actions and magic. Builders, soldiers and mages generate their respective resources each turn.",
          "Match customization — Name your warlords, select both civilizations, choose from eight banner colors and pick your battlefield before starting a match."
        ]
      },
      {
        "title": "Card catalogue",
        "items": [
          "109 unique cards — 40 Common, 34 Rare, 27 Epic and 8 Legendary cards, drawn from a weighted pool that includes civilization-exclusive cards.",
          "Construction (18 cards) — Build and reinforce walls and castles using palisades, stone walls, guard towers, citadels, great bastions and the legendary Skykeep Crown.",
          "Military (20 cards) — Launch militia, swordsmen, knights, cavalry, mercenaries and ranged attacks; recruit soldiers and garrison archers.",
          "Siege (10 cards) — Use battering rams, ballistae, catapults, trebuchets, bombards, sappers and sabotage to breach defenses and damage the enemy kingdom.",
          "Magic (22 cards) — Cast fireballs, lightning, frost, meteors, earthquakes, necromancy and dragon magic; heal your castle or manipulate turns with Chronomancy.",
          "Economy (14 cards) — Harvest materials, recruit workers, develop trade and settlements, and grow income through cards such as Silk Road, Grand Academy and Golden Age.",
          "Defense (13 cards) — Raise shield walls and iron gates, restore castle health, station archers, repair buildings and improve long-term protection.",
          "Special (12 cards) — Steal resources, disrupt enemy production, assassinate defenders, spread plague or unleash powerful effects such as Miracle, Grand Tithe and Armageddon."
        ]
      },
      {
        "title": "Civilizations & factions",
        "items": [
          "Seven playable civilizations — Choose both your own and your rival's kingdom. Each has distinct castle architecture, starting bonuses, recurring benefits, building affinities and exclusive cards.",
          "Iron Legion — Durable fortifications and recurring wall repairs. Exclusive cards: Ironclad Phalanx, Iron Siegery and Anvil of Kings.",
          "Woodland Dominion — Powerful garrison archers, recurring archer recruitment and productive farms. Exclusive cards: Ancient Ents, Thornweald Call and Elderroot Keep.",
          "Emerald Necropolis — Stronger troop assaults and additional soldiers over time. Five exclusive cards: Raise Skeletons, Soul Crypt, Grave Tide, Soul Harvest and Charnel Garden.",
          "Sand Empire — Enhanced economy, recurring resource deliveries and stronger marketplaces. Exclusive cards: Sand Devil, Grand Bazaar and Sandstorm Veil.",
          "Frostborn — Stronger ice magic, recurring crystal income and enhanced mage spires. Exclusive cards: Glacial Grasp, Winter's Veil and Glacier March.",
          "Ember Forge — Stronger siege engines, recurring weapons income and improved foundries. Exclusive cards: Magma Surge, Forge Titan and Ash Vanguard.",
          "Rosepetal Court — Improved castle restoration, stronger temples and recurring castle growth. Exclusive cards: Fairy Godmother, Unicorn Charge and Royal Grand Ball."
        ]
      },
      {
        "title": "Kingdom building & combat",
        "items": [
          "Living settlements — Eight building types: farmsteads, marketplaces, barracks, archery ranges, watchtowers, temples, mage spires and foundries. Maintain up to six active buildings per kingdom and upgrade them to level three.",
          "Settlement warfare — Buildings have their own health and can be damaged or destroyed. Troops can raid economic buildings, siege can batter military defenses, and magic can damage sacred and arcane structures. Repair damaged buildings with appropriate cards.",
          "Garrison combat — Station up to 12 archers to weaken incoming troop assaults. Ranged attacks and certain special cards can eliminate enemy archers."
        ]
      },
      {
        "title": "Battlefields & weather",
        "items": [
          "10 battlefields — Emerald Valley, Sunset Bastion, Frostfall Peaks, Ashen Volcano, Autumn Highlands, Stormbreaker Coast, Enchanted Forest, Forgotten Marsh, Ancient Desert and Floating Kingdoms.",
          "Dynamic weather — Six conditions: clear skies, heavy rain, arcane storms, heatwaves, deep frost and thick fog. Weather changes every few rounds and affects spell damage, ranged combat, siege and resource production."
        ]
      },
      {
        "title": "Presentation & reference tools",
        "items": [
          "Animated kingdoms and battles — Castles visibly grow and crumble, settlements develop, villagers move, and cards trigger animated troops, siege projectiles, spells, weather effects and synthesized battle sounds.",
          "Player reference tools — In-game instructions, a full card catalogue organized by school, civilization and rarity information, a battle log and end-of-match statistics."
        ]
      }
    ],
    "infoStats": [
      {
        "value": "109",
        "label": "Cards"
      },
      {
        "value": "7",
        "label": "Civilizations"
      },
      {
        "value": "10",
        "label": "Battlefields"
      },
      {
        "value": "8",
        "label": "Building types"
      }
    ],
    "cover": "assets/covers/castle-wars.webp",
    "ideas": [
      {
        "id": "main-expansion",
        "title": "Main Expansion Plan",
        "description": "The existing development roadmap, organized as one expansion path.",
        "phases": [
          {
            "title": "Phase 1 — Seven AI difficulty levels & tactical intelligence",
            "items": [
              "Extend the current three AI levels (Squire, Knight, Warlord), which use the same scoring function with different random-choice rates, into seven data-driven profiles: Peasant (Very Easy), Squire (Easy), Knight (Normal), Veteran (Challenging), Warlord (Hard), Grand Marshal (Very Hard), Overlord (Expert). Preserve the old easy/normal/hard IDs and Knight default.",
              "Make Peasant choose basic affordable moves with frequent mistakes; Squire use simple priorities; Knight retain approximately current behavior; Veteran assess threats and income; Warlord choose strong tactical moves; Grand Marshal and Overlord use bounded lookahead, resource planning and better discard decisions. Keep all AI plays legal.",
              "Improve high-level scoring for both victory routes (castle reaches 100 or rival castle falls), actual wall absorption, bypass damage, archers, weather, civilization bonuses, settlement damage, extra turns and imminent threats. Do not give AI access to hidden human cards or future random draws.",
              "Separate tactical intelligence from card advantages so each can be tuned independently. Keep local two-player and existing Hero's Quest intact. Show clear difficulty descriptions and use repeatable simulations to tune win rate, match length, affordable plays and difficulty progression."
            ],
            "id": "phase-1"
          },
          {
            "title": "Phase 2 — Difficulty-weighted cards & warlord personalities",
            "items": [
              "Extend the existing drawWeightedCard(civId) system (common/rare/epic/legendary weights 100/42/16/6) with optional AI-only draw profiles. Apply consistently to the initial six-card hand and every replacement after play or discard. Keep human and local multiplayer draws unchanged and filter civilization-exclusive cards correctly.",
              "Use illustrative starting weights relative to the current baseline: Peasant direct attack/siege ×0.45, basic economy/construction ×1.35, epic/legendary ×0.5; Squire attack ×0.75, economy/construction ×1.15; Knight all ×1.0; Veteran attack ×1.15; Warlord attack/siege ×1.35, strong utility ×1.15; Grand Marshal attack ×1.5 and epic/legendary ×1.25; Overlord attack ×1.65 and high-impact cards ×1.5. Tune these as relative weights, not guaranteed draws. Keep enough affordable economy, defense, and resource generators at every difficulty; identify harmful and beneficial magic by effects rather than assuming all magic attacks.",
              "Add selectable Fair Draws (normal card distribution at any intelligence level) and Assisted Difficulty (profile-specific weighting). Explain advantages in setup; do not silently rig draws, force lethal cards, grant free resources, or change human odds. No mid-match difficulty changes.",
              "Add reusable warlord personalities independent of difficulty: Aggressor favors military/siege; Architect favors castle construction; Guardian favors walls/garrison/repair; Merchant favors economy; Archmage favors magic; Saboteur favors resource denial. Use both modest draw weighting and AI scoring preferences, compatible with seven existing civilizations.",
              "Expose a short opponent dossier and preview of draw tendencies; test thousands of seeded draws for actual proportions, rarity, legal civilization cards, affordability and variance. Ensure even the easiest opponent can attack and win, and the hardest can be defeated."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — Kingdom Conquest: persistent territorial campaign",
            "items": [
              "Add an optional Kingdom Conquest mode beside Hero's Quest and local two-player. Create a large illustrated medieval map with around 25–35 interconnected territories, named regions, castles, neutral settlements and rival faction capitals. Use an adjacency graph and reusable territory catalogue with stable IDs, owners, terrain, battlefield, neighbors, value and defensive tier.",
              "Start the player with one home kingdom and a small cluster of territories, with other existing civilizations controlling their own regions. Let the player choose a faction, campaign difficulty and map. Click a neighboring neutral or hostile territory to inspect its ruler, AI level/personality, battlefield, garrison and rewards before attacking.",
              "Resolve every player-involved invasion through the existing six-card turn-based battle engine, including both current win conditions, all 109 cards, civilization bonuses, weather, buildings and animations. Do not build a separate tactical combat system. Use a match-context object to pass territory-specific setup and return the result to the map.",
              "Winning an attack claims the territory; defeat leaves it with its previous owner; mutual ruin does not grant a capture. Store a campaign battle ID and resolve the outcome once. Return to the map after each battle with a clear report. Keep quick matches completely independent.",
              "Introduce a simple campaign turn: choose one attack or preparation action, then end turn so rival kingdoms can act. Save ownership, turn, difficulty and pending battle context locally with versioned campaign saves. Support continue, new campaign and surrender confirmation. Make initial maps handcrafted and expandable through data."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Rival expansion, counterattacks & territory defense",
            "items": [
              "Build on the Conquest map and shared card engine. Give AI kingdoms a bounded strategic turn that chooses adjacent expansion, defensive reinforcement or recovery based on territory value, border exposure, faction personality and campaign difficulty. Do not let them attack disconnected territories or act during the player's card battle.",
              "Resolve AI-versus-AI conflicts with a lightweight seeded abstract simulation; resolve every attack on player territory as an actual playable defensive card battle. Present incoming invasion warnings and a queue of threats on the map; the player must respond before advancing the campaign turn. No real-time attacks or losses while away.",
              "Allow the player to defend any threatened territory through the same game, with modest starting wall, castle, archers or resource bonuses from its local garrison. Winning retains the territory; losing transfers it to the attacker. Use bounded attack frequency, cooldowns and early protection so the player is not overwhelmed by simultaneous invasions.",
              "Add clear arrows/frontline highlights, enemy intent, recent conquest history and territorial threat indicators. Rival empires can expand, shrink, recover and lose capitals; preserve stable faction identities and fair opportunities to reclaim lost land.",
              "Keep the number of decisions per campaign turn manageable. Test ownership transitions, multiple threats, capital defeat, draws, retreat rules, persistence and duplicate resolution."
            ],
            "id": "phase-4"
          },
          {
            "title": "Phase 5 — Regional economy, fortifications & strategic preparation",
            "items": [
              "Give territories distinct roles using existing card-resource themes: quarries yield bricks, forges yield weapons, crystal sanctums yield crystals, farms support recovery, trade towns provide general supplies and fortresses offer defense. Add bounded campaign stockpiles separate from the individual match's resources; avoid carrying enormous reserves directly into battles.",
              "Spend campaign resources between battles on garrison upgrades, repairs, supply depots, scouting and temporary reinforcement. Reuse existing building art, effects and civilization identities wherever practical. Make bonuses modest, capped and visible in the pre-battle setup; allow weaker territories to recover without a new grind.",
              "Introduce simple supply connections to the home capital through controlled adjacent territories. Isolated territories have reduced income or reinforcement access, not instant destruction. Give the player meaningful choices between claiming valuable economic regions, securing borders and attacking enemy strongholds.",
              "Add region-specific battle conditions based on existing battlefields and weather: frost passes, desert trade routes, volcanic fortresses, woodland strongholds and storm coasts. Retain normal card-match victory conditions and balance. Make AI respect the same strategic costs and supply rules.",
              "Offer campaign economy summaries, territory upgrades and an end-turn forecast. Test caps, capture rewards, disconnected territory recovery, AI spending, save/reload and prevention of resource duplication."
            ],
            "id": "phase-5"
          },
          {
            "title": "Phase 6 — Regional campaigns, rival kingdoms & capital sieges",
            "items": [
              "Expand the conquest catalogue with optional handcrafted maps and objectives using the same world-map engine. Examples: Border Kingdoms (small introductory campaign), War of Seven Crowns (full seven-civilization map), Frozen Marches (northern forts), Desert Empires (trade routes) and The Shattered Realm (scattered neutral strongholds). Start small and add maps incrementally.",
              "Create named rival rulers using the existing civilizations, AI intelligence levels, card draw profiles and personalities. Use more difficult but beatable governors at fortified locations and capitals; lower-level opponents on ordinary territories. Keep the chosen global difficulty meaningful and show every encounter's profile before battle.",
              "Capital sieges remain normal card battles with transparent starting bonuses or optional scenario modifiers, not new combat rules. Capture capitals to weaken or defeat rival factions according to the campaign's victory rules; allow reclaiming lost lands. Include alternative campaign goals such as controlling a majority of territories or holding specified regions for several turns.",
              "Add optional regional challenges and rewards (conquer a pass, rescue a besieged town, break a blockade, reclaim a capital), campaign chronicles and cosmetic banners or scenario unlocks. Avoid mandatory card grinding or unfair permanent stat stacking.",
              "Maintain a consistent map style, readable mobile controls, compact territory information and a campaign save/resume system. Validate all maps for connectivity, legal faction starts, reachable objectives, balanced resource distribution and legitimate victory/defeat."
            ],
            "id": "phase-6"
          }
        ]
      }
    ]
  },
  {
    "id": "dark-signal",
    "title": "Dark Signal: Rogue Sector",
    "category": "Action",
    "description": "Pilot a combat mech across mysterious alien worlds, complete sector objectives, collect upgrades and defeat powerful bosses.",
    "file": "games/dark-signal-rogue-sector-offline.html",
    "theme": "mech",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Explore dangerous alien sectors in an AEGIS-9 Vanguard mech in this top-down sci-fi action RPG. Traverse large procedurally generated outdoor maps, breach infested bunkers, scavenge ammunition and rations, destroy hive networks and unlock powerful weapons and augmentations. Each sector follows a sequential mission arc ending in a Crown boss and extraction, with an endless nightmare progression beyond the campaign.",
    "contents": [
      {
        "title": "Campaign & objectives",
        "items": [
          "Eight-sector campaign — Unlock subsequent sectors through successful missions; return to the campaign map to redeploy.",
          "Recon — Read recovered datapads or breach a hab interior to establish the next objective.",
          "Purge and Uplink — Destroy hive sacs, then activate two pylons to awaken the sector Crown; each uplink increases damage by 8%.",
          "Crown and Extract — Defeat the sector boss at the northern crater and reach the southern extraction beacon.",
          "Side objectives — Silence thorn towers for XP and ammunition or recover black boxes for XP and scrap.",
          "Endless drift — Continue into nightmare cycles beyond the authored campaign."
        ]
      },
      {
        "title": "Exploration & environments",
        "items": [
          "Surface exploration — Traverse alien forests, scattered rocks, ruins, wreckage and distant outposts.",
          "Hab interiors — Enter bunkers through glowing pads; explore rooms, clear hives, recover loot and return through the exit pad.",
          "Surface sites — Search open-air ruins and crash sites without entering an interior.",
          "Procedural layout — Sector generation places enemies, structures, objectives and terrain across a large map."
        ]
      },
      {
        "title": "Seven-weapon arsenal",
        "items": [
          "K-7 Hornet — Reliable automatic machine gun.",
          "Mauler-12 and Choir Repeater — Close-range scatter fire or rapid plasma shots.",
          "Railspike — High-damage piercing weapon for lined-up targets.",
          "Arc Caster — Chain lightning jumps between nearby enemies.",
          "Seeker Pod — Homing micro-missiles pursue targets.",
          "Cinder Hose — Short-range plasma flame excels against hives and crowds."
        ]
      },
      {
        "title": "Survival & progression",
        "items": [
          "Backpack — Collect, equip, use or drop inventory items and quickly pick up nearby loot.",
          "Supply management — Conserve ammunition, reload and eat rations; starvation drains hull health.",
          "Experience — Defeat foes and complete objectives to earn XP and select augmentations.",
          "Combat movement — Aim independently of movement and dodge telegraphed projectiles, charges and mortar zones."
        ]
      },
      {
        "title": "Enemy variety & bosses",
        "items": [
          "Swarm and ranged foes — Skitterers, mites, spitters and slowing ticks pressure different movement patterns.",
          "Ambushers — Gnashers burrow, Wraiths cloak and Rifthounds telegraph dashes.",
          "Heavy and support threats — Mortars bombard marked zones, Brutes fire radial patterns, Heralds buff nearby enemies and Blooms spawn mites.",
          "Crown bosses — Thornmaw, Heretic, Colossus and Abyss boss designs anchor the sector battles."
        ]
      },
      {
        "title": "Presentation & reference",
        "items": [
          "Retro sprite artwork — Mech, enemies and environments use illustrated assets and procedural visual effects.",
          "Enemy database — Fourteen non-Crown entries offer enemy roles, artwork and tactical advice; Crowns have their own section.",
          "Field manual — Explains bunkers, pylons, hazards, weapon effects and survival mechanics.",
          "Campaign persistence — Sector unlocks and best records are stored locally."
        ]
      }
    ],
    "cover": "assets/covers/dark-signal.webp",
    "infoStats": [
      {
        "value": "8",
        "label": "Campaign sectors"
      },
      {
        "value": "7",
        "label": "Weapons"
      },
      {
        "value": "14",
        "label": "Enemy guide entries"
      },
      {
        "value": "5",
        "label": "Mission stages"
      }
    ],
    "ideas": [
      {
        "id": "sector-exploration",
        "title": "Alien Worlds & Exploration",
        "description": "Recommended first. Make surface exploration and bunker expeditions more varied while retaining the current AEGIS-9 mission and survival loop.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Sector generation and landmarks",
            "items": [
              "Extend generateSector with seeded biome and landmark profiles: fungal forest, ash flats, crystal ravines and ruined industrial zones. Reuse current map, sprites and collision helpers.",
              "Add recognizable POIs with distinct silhouettes and map markers: crash sites, abandoned relays, mining camps and hive nests; place them without blocking the main mission route.",
              "Keep recon → purge → uplink → Crown → extraction valid on every generated sector. Validate several seeds and ensure old sectors remain playable."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Modular bunker layouts",
            "items": [
              "Extend makeInterior with room/connection templates for labs, storage, barracks and infested tunnels; use deterministic placement and shared collision/interaction rules.",
              "Introduce optional locked supply rooms, power switches and terminals; always provide an obtainable key or alternative route. Keep the current entrance/exit pads and returning player state.",
              "Add interior-specific encounter and loot tables; verify every door, objective, exit, collision and return position on several sectors."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Optional field contracts",
            "items": [
              "Extend SIDE_DEFS with small reusable contracts: recover a survey drone, repair a relay, clear a mining station, escort a slow autonomous probe or investigate a distress beacon.",
              "Give each an explicit start/complete/fail state, bounded XP/ammo/scrap rewards and clear map guidance; never gate the required main mission behind optional tasks.",
              "Keep side activity density configurable and prevent reward duplication when re-entering interiors or restarting a sector."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Environmental threats and discoveries",
            "items": [
              "Add localized acid pools, spore clouds, ion interference and collapsing terrain warnings via a shared hazard definition; telegraph each hazard and provide a safe bypass.",
              "Add recoverable lore logs tied to landmarks and the existing SECTOR_STORIES. Reward exploration with supplies or knowledge rather than mandatory scavenger hunts.",
              "Expose hazard icons and accessibility-friendly telegraphs; test dodge, collision, health damage timing, pause and mobile readability."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Deep expeditions and exploration records",
            "items": [
              "Add a few rare multi-room expedition sites with an optional elite encounter and guaranteed useful supplies; no extra campaign stage or forced boss.",
              "Add a journal tracking discovered POI types, contracts and recovered logs; store durable records as optional fields under the existing campaign persistence scheme.",
              "Balance ammo and ration availability across long/short routes; verify the original eight sectors and endless drift still complete normally."
            ]
          }
        ]
      },
      {
        "id": "mech-progression",
        "title": "Mech Workshop & Combat Builds",
        "description": "Deepen weapons, equipment and progression into distinct mech loadouts without replacing the action combat or inventory.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Unified item and equipment foundation",
            "items": [
              "Extend WEAPONS, FOOD, AUGS and inventory item definitions with stable IDs, categories, stack limits and optional modifier metadata; keep all seven weapons and existing pickups intact.",
              "Add a compact equipment panel for chassis, weapon module and support module, derived from the same stat resolver as combat. Preserve current controls, reload and backpack.",
              "Introduce safe defaults and versioned campaign fields; test equip/unequip, full inventory, death, restart and current sector transition behavior."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Weapon variants and specialization",
            "items": [
              "Add a few meaningful modules for Hornet, Railspike, Arc Caster, Mauler and Seeker Pod: burst control, penetration, chain reach, spread or lock behavior. Each choice has a cost or tradeoff.",
              "Apply modifiers through pFire/reload and shared damage code; keep original base weapons available and avoid exponential stacking with uplink bonuses.",
              "Show actual damage, ammo use and reload changes in inventory and field manual; test single-target, swarm and bunker combat."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Chassis and active support modules",
            "items": [
              "Add three optional AEGIS loadouts using common equipment fields: scout (mobility), bulwark (hull), and technician (utility). Keep Vanguard as balanced default.",
              "Add limited active modules such as temporary shield, repair drone and short EMP pulse with cooldown, readable effects and no permanent immunity.",
              "Bind touch and keyboard controls through existing input layer; validate weapon swapping, dash/collision if present, damage and boss telegraphs."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Salvage workshop and persistent unlocks",
            "items": [
              "Add an extraction-side workshop where successfully banked scrap unlocks blueprints or equips modules for the next sector. Preserve run XP and augment choices as distinct systems.",
              "Define reward settlement explicitly: bank once on successful extraction, no duplicate settlement on reload; keep current campaign unlock behavior and retain a viable default loadout.",
              "Give recipes meaningful tradeoffs, previews and caps. Avoid introducing mandatory grinding or converting all loot into multiple new currencies."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Build diversity and endgame equipment",
            "items": [
              "Expand AUGS with a small set of synergistic choices for kinetic, plasma, missile, defense and scavenger builds using shared modifiers; add caps and avoid multiplicative runaway damage.",
              "Add an optional firing-range screen or isolated test room with target dummies and representative armor/hive targets; equipment selection must not affect campaign records.",
              "Tune sector difficulty for default and specialized builds; verify all weapon types, ration starvation, inventory limits, boss damage and legacy campaign saves."
            ]
          }
        ]
      },
      {
        "id": "hive-evolution",
        "title": "Hive Evolution & Crown Bosses",
        "description": "Expand alien behavior, hive encounters and dramatic boss sequences instead of relying on higher health in later sectors.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Enemy roles and encounter director",
            "items": [
              "Extend FOES and spawnFoe with role tags, threat cost and reusable encounter packs; keep existing fourteen guide entries and enemy behaviors.",
              "Use a bounded local threat budget for optional patrols and reinforcements, with quiet exploration intervals and caps on spawned enemies/projectiles.",
              "Create role combinations (swarm plus Herald, ranged plus ambusher, mortar plus defender); update guide data and test seeded encounters at early/late sectors."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Hive ecology and elite encounters",
            "items": [
              "Extend hive sacs and nearby enemies with optional hive profiles: spawning nest, armored guardian, spore emitter and alarm node. Give each a clear priority and destroyable counter.",
              "Add optional elite foes with one or two readable traits, not arbitrary stat multiplication. Reuse existing boss/foe collision, damage and loot flows.",
              "Ensure required purge targets remain discoverable and killable; cap reinforcement chains and check interior/surface transitions."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Crown attack pattern foundation",
            "items": [
              "Refactor Crown attack scheduling into reusable telegraph → attack → recovery states with health/time phase conditions; retain existing bosses and their known attacks as defaults.",
              "Add patterns such as sweeping beam, radial volleys, delayed mortar rings and summoned escorts with safe gaps, bounded projectile counts and predictable difficulty.",
              "Use the existing audio helpers to add distinct low mechanical hums and deep firing cues synchronized with attacks, with volume controls and no clipping. Test pause, defeat, and attack cleanup."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — New Crown encounters",
            "items": [
              "Add three distinct optional/new-sector Crown designs: a burrowing siege beast, a relay-linked shielded construct and a mobile swarm monarch. Give each 2–3 patterns, telegraphed transitions and a clear weakness.",
              "Use the shared scheduler and existing boss spawn/extraction flow; include artwork consistent with the illustrated game, boss guide entries and readable hitboxes.",
              "Test each encounter with default and specialized weapons, including low-ammo recovery and no unavoidable attack combinations."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Nightmare evolution and challenge contracts",
            "items": [
              "Extend endless drift with curated mutator sets (faster patrols, enhanced hives, altered boss pattern order) rather than health inflation alone; disclose modifiers before deployment.",
              "Add optional Crown rematches with fixed equipment or selected loadouts and separate best records; do not alter normal sector unlocks or award repeatable campaign scrap exploits.",
              "Cap spawn density and audio/polyphony, test late nightmare cycles and record completion/defeat cleanly across restart and reload."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "neon-bastion",
    "title": "Neon Bastion",
    "category": "Strategy",
    "description": "Build an industrial fortress, connect power and resource logistics, and defend your CPU core in classic waves, Vector Survival or campaign.",
    "file": "games/neon-bastion-offline.html",
    "theme": "fortress",
    "updatedAt": "2026-12-11T17:10:00Z",
    "summary": "A hybrid fortress-builder, industrial logistics simulator and top-down action shooter. Build a military complex around your CPU core, power mines and factories, research weapons and fight alongside automated defenses. Includes classic wave defense, six campaign operations and Vector Survival with continuous baseline pressure, cluster packs and timed major assaults.",
    "contents": [
      {
        "title": "Game modes & objectives",
        "items": [
          "Endless defense — Survive increasingly demanding waves for as long as the CPU core remains intact.",
          "Six-level campaign — First Contact, Acid Rain, Airborne, Division, Long Guns and Leviathan progressively introduce more dangerous enemies.",
          "Build phases — Use the intervals between attacks to expand production, strengthen weak approaches and prepare for the next wave.",
          "Vector Survival — Choose grace period, pressure and starting economy; defend against continuous enemies, cluster packs and timed major assaults."
        ]
      },
      {
        "title": "Fortress construction",
        "items": [
          "Walls and slabs — Aegis Walls and large Fortress Slabs block ground enemies and shape defensive corridors.",
          "Power coverage — Relay Pylons extend the grid to isolated factories and defensive outposts.",
          "Repair infrastructure — Repair Bays and advanced fabrication systems support an increasingly complex base.",
          "Construction controls — Place or bulldoze structures directly on the battlefield with a quick-build bar."
        ]
      },
      {
        "title": "Industry & logistics",
        "items": [
          "Resource extraction — Place Extractors on metal and crystal deposits; drones haul mined resources.",
          "Storage — Depots increase material capacity and provide unloading locations.",
          "Energy — Solar Arrays, Fusion Reactors and Flux Batteries supply and buffer industrial and defensive power demand.",
          "Advanced production — Refineries, Nanofabs and Drone Bays expand industrial capabilities as research progresses."
        ]
      },
      {
        "title": "Weapons & tactical defenses",
        "items": [
          "Laser Spire and Shredder — Instant beams against tough targets and rapid fire against swarms.",
          "Siege Cannon and Cryo Projector — Splash damage and slowing effects create effective ground kill zones.",
          "Longbow Artillery and Skyrend SAM — Long-range shelling and specialized air defense.",
          "Storm Coil — Late-game technology adds another powerful defensive option; unlock it through Quantum Grid."
        ]
      },
      {
        "title": "Research & player upgrades",
        "items": [
          "Technology tiers — Engineering, Ballistics and Quantum Grid unlock new buildings and improve the fortress.",
          "Specialization — Overclock upgrades, Aegis Plating, Deep Drilling and Matter Sifting improve damage, resilience or extraction.",
          "Personal combat — Move and aim your own combat unit, firing manually alongside the automated towers.",
          "Seven personal upgrade tracks — Improve gun damage, fire rate, maximum health, speed, regeneration, projectile count and pickup radius."
        ]
      },
      {
        "title": "Enemies & escalating threats",
        "items": [
          "Ground swarm — Skitters and Crawlers overwhelm exposed approaches; Spitters attack from range.",
          "Air attack — Wasps and Hornets bypass the wall-based defense strategy.",
          "Heavy threats — Splitters create additional enemies on death; Bruisers and Bombards pressure fortified positions.",
          "Leviathan — A massive siege boss tests the strongest defensive networks."
        ]
      },
      {
        "title": "Interface & controls",
        "items": [
          "Command view — Zoom out, pan across the theatre, jump using the minimap and recenter on your combat unit.",
          "Codex — Reference the game's buildings, research, enemy types and controls.",
          "Pause and restart — Pause a run, restart or return to the menu; campaign completion offers progression to the next level."
        ]
      }
    ],
    "cover": "assets/covers/neon-bastion.webp",
    "infoStats": [
      {
        "value": "21",
        "label": "Building types"
      },
      {
        "value": "8",
        "label": "Research upgrades"
      },
      {
        "value": "9",
        "label": "Enemy types"
      },
      {
        "value": "6",
        "label": "Campaign levels"
      }
    ],
    "ideas": [
      {
        "id": "vector-legacy-extension",
        "title": "Major Plan 1 — Remaining Vector TD Systems",
        "description": "Eight ordered phases adapting remaining mechanics from VECTOR_TD_2026 after the completed eight-phase Vector Survival roadmap. Build on the current Neon Bastion HTML, preserve its presentation and modes, and avoid reimplementing already completed economy, drone, power, enemy or wave systems.",
        "phases": [
          {
            "id": "legacy-chassis",
            "title": "Phase 1 — Player chassis & secondary abilities",
            "items": [
              "Add a data-driven chassis selector to Vector Survival setup, based on the original Vector TD Assault, Heavy, Engineer and Support chassis. Keep the current Neon Bastion unit available as the default and retain all existing Classic/campaign controls and behavior.",
              "Assault emphasizes speed and fire rate with a brief combat burst; Heavy trades mobility for hull/shield durability and a secondary explosive projectile; Engineer specializes in manual nearby structure repair; Support temporarily boosts nearby powered towers. Original Vector TD defines these abilities but its alternate-fire handlers are placeholders: implement working versions here rather than copying unfinished handlers.",
              "Give chassis distinct geometric silhouettes, readable colors, a compact ability cooldown HUD and a dedicated rebindable ability input that does not conflict with firing, build controls or camera navigation. Offer clear stat comparisons before starting a run.",
              "Use one chassis definition and stat modifier pipeline for base stats, run upgrades and temporary effects. Preserve the existing seven player upgrade tracks, respawn flow and resource accounting. Avoid stacking buffs recursively; test all chassis, targeting, cooldowns, death and restart."
            ]
          },
          {
            "id": "legacy-veterancy",
            "title": "Phase 2 — Tower veterancy, tracking & recoil",
            "items": [
              "Adapt Vector TD's per-tower experience and ten-rank progression. Grant experience for attributable damage or kills using explicit rules; award splash and beam credit once per actual damage event. Store rank/XP per building instance rather than mutating shared tower definitions.",
              "Use modest rank bonuses to damage, range and cooldown (original defaults are approximately +1%, +0.5%, and -0.5% per rank). Show rank, progress and effective stats in the selected tower card; add restrained promotion effects and a small rank insignia.",
              "Introduce configurable angular tracking speed and firing tolerance for directional weapons. Radial shockwaves and non-directional effects retain their existing rules. Add lightweight barrel recoil, muzzle flashes and recoil recovery without changing projectile damage or collision geometry.",
              "Compose veterancy with existing research and status effects using a shared stat calculation. Preserve target priorities, ammo/energy consumption and old modes. Test destruction, target changes, splash attribution, upgrade stacking and performance with large tower districts."
            ]
          },
          {
            "id": "legacy-foundations",
            "title": "Phase 3 — Functional foundation flooring",
            "items": [
              "Adapt the original Vector TD Accelerator Foundation, Reinforced Foundation and Shock Grid as a separate passable floor layer beneath ordinary structures. Do not repurpose the existing solid 3×3 Fortress Slab or change wall pathing.",
              "Accelerator flooring grants a modest player movement/fire-rate bonus and fully supported towers a small fire-rate bonus. Reinforced flooring increases fully supported structure durability and modestly reduces damage to the player standing on it. Shock Grid uses local network power to damage ground enemies traversing it.",
              "Use data-defined tile effects, full footprint coverage checks and a separate floor placement/removal tool with clear ghosts and drag painting. Prevent overlapping flooring bonuses or retroactive free healing; keep foundation modifiers reversible.",
              "Use grid lookups and bounded shock damage ticks, not full-map scans. Verify ground navigation, flying enemies, loss of power, multi-cell building coverage, demolition, refunds and construction costs."
            ]
          },
          {
            "id": "legacy-capacity",
            "title": "Phase 4 — Optional fortress capacity & administration",
            "items": [
              "Introduce an optional Vector Survival capacity-rule toggle, default off, based on the original tower, defense, economy, infrastructure and foundation categories. Do not limit existing unrestricted games.",
              "Add Tower Operations Hub, Defense Coordination Hub, Economy Administration Hub, Infrastructure Control Hub and Foundation Control Hub. Each increases its own category's capacity; keep these separate from the existing Distribution Hub, which is a material warehouse.",
              "Expose current usage, limit and construction costs in build tabs. Count multi-cell or special structures by data-defined capacity weights; provide configurable starting limits so the mode can be balanced independently.",
              "If a hub is destroyed, never delete existing buildings. Block further construction in an over-capacity category until capacity is restored. Allow necessary recovery infrastructure to be rebuilt without deadlocking the player; test hub demolition, restart and disabled-rule compatibility."
            ]
          },
          {
            "id": "legacy-construction",
            "title": "Phase 5 — Timed construction & repair",
            "items": [
              "Add optional timed construction to Vector Survival using per-building durations and a shared construction-state runtime. Small walls and floor tiles should complete quickly; large refineries, reactors and advanced towers take longer. Keep Classic construction behavior unchanged.",
              "Pay once when placing a blueprint, reserve the footprint, display a readable scaffold/progress effect and activate the building's combat, production, logistics and power roles only after completion. Define clear unfinished-building collision, damage and cancellation/refund rules.",
              "Allow the Engineer chassis to accelerate nearby construction as well as repair completed structures. Use bounded assistance modifiers and prevent double charging or spawning duplicate buildings.",
              "Reuse current build placement, resource ledger and topology dirty flags. Validate destruction mid-build, cancellation, CPU defeat, restart, power-network updates and simultaneous construction. Do not gate all building on new construction drones."
            ]
          },
          {
            "id": "legacy-utilities",
            "title": "Phase 6 — Missing utility buildings & local support",
            "items": [
              "Finish the Credit Magnet, Credit Uplink and Radar Array that were specified in the earlier roadmap but absent from the current building catalogue. Use the existing resource, building, power and research definitions; retain Repair Bay and Aegis Dome as the existing repair/shield equivalents.",
              "Credit Magnet collects nearby dropped credits with readable range and power requirements; prevent double collection with the player. Credit Uplink provides modest ongoing income when powered, with capped or diminishing stacking to prevent infinite passive-income exploits.",
              "Radar Array introduces a powered sensor radius and visible sweep; initially show nearby threat markers and direction hints without changing ordinary enemy targeting. Provide range, operational status, power use and sensible unlock costs in the build menu and Codex.",
              "Keep all three compatible with local energy networks and physical logistics. Test disconnected operation, overlapping coverage, destruction and economic balance. Reuse existing utilities instead of creating duplicate repair and shield systems."
            ]
          },
          {
            "id": "legacy-intelligence",
            "title": "Phase 7 — Fog of war, stealth & enemy variation",
            "items": [
              "Introduce optional Vector Survival fog of war using separate currently-visible and previously-explored grid masks, refreshed at a bounded interval by the CPU, player, towers and powered Radar Arrays. Keep previously explored terrain readable while hiding current unseen enemy information.",
              "Adapt the original stealth runtime into a clearly telegraphed stealth enemy modifier with close-range reveal and radar detection; concealment must be distinct from Phaser movement. Ensure towers cannot acquire unrevealed concealed targets, but existing shots and area effects resolve consistently.",
              "Add the original Berserker archetype, a building hunter that accelerates as its hull is damaged, with a visible escalation cue and capped speed. Reuse existing modifier, group and spawn definitions rather than introducing a new enemy engine.",
              "Keep ordinary pressure and major-wave warnings fair with fog enabled; never hide essential HUD, construction legality or critical CPU alerts. Test radar loss, cloak/reveal expiry, targeting, air/ground eligibility, minimap information and hundreds of enemies."
            ]
          },
          {
            "id": "legacy-profiles",
            "title": "Phase 8 — Commander profiles & persistent progression",
            "items": [
              "Add optional local commander profiles inspired by the original Vector TD's three save slots, including names, lifetime kills, buildings constructed, campaign completion, Vector Survival records and unlocked achievements. Preserve current legacy records through versioned migration without requiring a profile.",
              "Keep individual-run upgrades separate from profile unlocks. Start with modest sidegrade or cosmetic unlocks, chassis variants and scenario access; any permanent stat bonuses must be explicitly optional or excluded from standard scored survival.",
              "Add a compact post-run summary with tower ranks, construction, industry, major assaults and player performance. Provide save/export/import and reset controls with confirmation, validation and safe defaults; avoid cloud services or accounts.",
              "Run integration checks across all eight new phases and the previous completed Vector Survival systems: Classic/campaign isolation, seed repeatability, offline export, save compatibility and frame-time stress. Update the existing Codex and controls rather than replacing the game's UI."
            ]
          }
        ]
      },
      {
        "id": "fortress-evolution-light",
        "title": "Major Plan 2 — Fortress Evolution",
        "description": "Eight lightweight follow-up phases to deepen the existing fortress-builder and industrial survival loop. Intended after Major Plan 1, with independent optional systems where practical. No new strategic campaign, enemy territory simulation, faction system, RPG, or major engine rewrite.",
        "phases": [
          {
            "id": "evolution-tower-variants",
            "title": "Phase 1 — More defensive choices & tower specialization",
            "items": [
              "Extend the existing tower catalogue with a few distinct, balanced options: a cheap short-range burst sentry, a sustained precision beam, and a close-range interception turret for hostile projectiles where feasible. Reuse existing projectile, beam, targeting, energy and ammo systems; do not duplicate a tower with only different damage values.",
              "Add one or two mutually exclusive per-tower sidegrades, such as range versus rate of fire or armor versus throughput. Show tradeoffs and costs in the existing selected-building card; preserve veteran XP when specializing.",
              "Keep the starting arsenal accessible, gate advanced choices through existing research tiers, and ensure each addition has a distinct combat role. Test target eligibility, supply requirements and performance."
            ]
          },
          {
            "id": "evolution-industrial",
            "title": "Phase 2 — Industry upgrades & production control",
            "items": [
              "Expand existing miners, refineries, fabricators and storage with a small set of research-gated sidegrades: faster mining versus power efficiency, larger output buffers, and higher processing throughput versus energy use.",
              "Allow refinery/fabricator repeat recipes and a short optional production queue with clear input/output forecasts and low-stock targets. Keep physical cargo jobs and reservations authoritative; do not invent free resources or convert logistics into teleporting stock.",
              "Add compact production-rate and bottleneck indicators for selected buildings, plus a district-wide summary of raw/refined materials and ammo production/consumption. Use sampled counters and bounded refresh rates."
            ]
          },
          {
            "id": "evolution-logistics",
            "title": "Phase 3 — Cargo logistics quality of life",
            "items": [
              "Add an optional logistics priority overlay, with low/normal/high settings and a temporary emergency resupply flag for selected towers or industry. Reuse current job priorities and reservation logic instead of adding a competing dispatcher.",
              "Offer a higher-capacity cargo drone sidegrade or improved Drone Bay that trades speed, capacity and power/cost; cap drone populations and keep ordinary drones useful. Add a clear 'why waiting' status for stranded jobs or insufficient storage.",
              "Allow a configurable ammunition reserve threshold and automatic resupply request before magazines become empty. Avoid starvation of ordinary industry through bounded priority aging; test destroyed hubs, full buffers and drone losses."
            ]
          },
          {
            "id": "evolution-power",
            "title": "Phase 4 — Local power resilience",
            "items": [
              "Deepen existing independent energy networks with per-network generation, demand, battery charge and estimated reserve duration. Make brownouts and disconnected structures easy to locate through the existing overlay.",
              "Add a modest emergency capacitor or backup battery sidegrade that provides brief reserve power to a critical tower, radar or repair structure. It must charge from actual network surplus and never create energy.",
              "Allow a manual emergency power-priority setting for critical consumers and a temporary economy-saving mode for nonessential production. Preserve existing topology rebuild rules and test network splits, merges and power recovery."
            ]
          },
          {
            "id": "evolution-building",
            "title": "Phase 5 — Fortress layout & maintenance tools",
            "items": [
              "Add useful construction quality-of-life tools: drag placement of straight walls and foundation rows, quick rotate where relevant, repeat last building and an optional small reusable layout stamp (for example a wall corner or tower pair).",
              "Use the existing placement validation, footprint reservation, capacity and construction rules for every individual piece. Show total estimated cost, invalid cells and partial placement rules; never bypass economy or allow overlaps.",
              "Add a damaged-structure filter and one-click focus from alerts. Offer a modest repair priority setting for existing repair structures and an optional manual Engineer repair command. Keep management lightweight and avoid individual worker micromanagement."
            ]
          },
          {
            "id": "evolution-enemies",
            "title": "Phase 6 — More interesting assault compositions",
            "items": [
              "Add a limited set of new authored groups using existing enemies: a shielded sniper escort, fast raiding pack, heavy siege column and a mixed air/ground distraction attack. Include a clear warning and predictable counters.",
              "Introduce at most two modest enemy variants using the current modifier/ability system: an armored slow variant that resists light damage, and a volatile variant with a clearly visible delayed effect. Do not replace the existing pressure director or add persistent enemy bases.",
              "Let later major assaults choose from a bounded mix of unlocked groups without changing the established milestone timing or independent baseline pressure. Preserve spawn caps, fairness, seeded behavior and the readability of attacks."
            ]
          },
          {
            "id": "evolution-maps",
            "title": "Phase 7 — Map variety & survival presets",
            "items": [
              "Expand the existing seeded generator with a few optional map profiles: open plains, narrow rocky corridors, scattered obstacles and resource-rich frontier. Vary deposit spacing and terrain layout without introducing exploration quests or a new world simulation.",
              "Expose map profile, resource abundance and obstacle density through the existing Vector Survival setup. Guarantee reachable starting deposits, usable CPU building space and at least one viable enemy approach; do not generate impossible starts.",
              "Add a handful of named challenge presets that combine existing settings, such as Lean Industry, Heavy Assaults or Extended Grace. Keep default balance and old seeds stable where possible; document any generator-version changes."
            ]
          },
          {
            "id": "evolution-polish",
            "title": "Phase 8 — Fortress feedback, statistics & balance",
            "items": [
              "Improve the existing visual language with subtle powered/idle/starved states, firing feedback, construction completion, damaged building effects and clearer attack direction indicators. Keep neon geometric art and make effects toggleable for performance.",
              "Expand the post-run summary with resource throughput, downtime, ammo shortages, highest tower rank, major assaults and damage dealt by weapon family. Use accumulated counters rather than storing every combat event.",
              "Review pacing across early mining, first defensive line, advanced industry and late assaults. Ensure cheap recovery options remain viable after supply failures; make optional rules independent and retain the current standard mode.",
              "Test long survival runs with large bases, full drone traffic, fog, timed construction and all existing enemy groups. Profile frame time and cap visual effects, UI refresh and scanning workloads. Preserve Classic/campaign behavior and offline export; update Codex entries."
            ]
          }
        ]
      },
      {
        "id": "campaign-assault-operations",
        "title": "Major Plan 3 — Campaign: escalating assault operations",
        "description": "Expand Neon Bastion's existing six-mission campaign into a curated 12-operation fortress-defense campaign with progressively harder, deliberately authored waves and a named final boss in every operation. Assume all eight original Vector Survival phases and all 16 phases of Major Plans 1 and 2 are fully implemented, tested and available. Reuse chassis, veterancy, flooring, timed construction, utilities, fog/radar, profiles, specialized towers, industrial logistics, power networks and map presets rather than recreating them. Keep the central CPU defense loop; no conquest map, open-world exploration or RPG storyline.",
        "phases": [
          {
            "id": "campaign-framework",
            "title": "Phase 1 — Authored campaign foundation & operation selection",
            "items": [
              "Add a new Advanced Operations campaign beside the existing six-mission Classic Campaign, preserving legacy saves and the endless/Vector Survival modes. Use the completed Vector economy, player chassis, tower, enemy, power and logistics systems in Advanced Operations through a data-driven campaign ruleset, not a separate combat engine.",
              "Define stable operation IDs, seeded map profiles, starting stockpiles, initial infrastructure, allowed technologies/buildings, optional mechanics, fixed preparation windows, authored wave arrays, briefings, final boss definitions and completion conditions. Unlock the next operation only after the current operation's final boss and required escorts are defeated while the CPU survives.",
              "Every wave must have explicit authored enemy types, quantities, modifiers, arrival headings, group spacing, staggered release timings and optional named subgroups; do not use a randomized endless-wave budget as the primary campaign generator. Start with one simple group and progressively combine synchronized assaults, flanks, siege and air threats. Preserve existing spawn caps and schedule deferred releases without dropping required enemies.",
              "Show 12 operation cards with mission number, difficulty, wave count, terrain, introduced threats, recommended defenses, boss silhouette, completion medals and unlock state. Include preview and briefing screens, chassis selection and mission-specific preparation time. Each mission starts with a fresh fortress; commander unlocks may carry, but stockpiles, structures and tower ranks reset per mission.",
              "Create a wave authoring/validation helper and boss lifecycle state (queued, active, defeated). Track pending spawns and required enemies by wave ID so transport cargo, splitters and queued boss escorts cannot trigger premature victory. Test pause, restart, skip-preparation, defeat, simultaneous CPU/boss death and old campaign save compatibility."
            ]
          },
          {
            "id": "campaign-act1",
            "title": "Phase 2 — Operations 01–03: establish the defense",
            "items": [
              "Operation 01 — First Contact (6 waves, easiest). Open seeded plains, generous nearby resources, long initial grace. Teach chassis movement, building, basic power, miners, walls and simple defenses. Author waves 1–2 as CPU seekers/crawlers, wave 3 as a small hunter group, waves 4–5 as larger two-direction ground assaults. Wave 6: Bastion Breaker, a heavily armored ground brute with a slow, clearly warned charge and light ground escorts. No air or stealth.",
              "Operation 02 — Acid Rain (8 waves). Scattered rocky cover and slightly more remote deposits. Introduce ranged spitters, single/triple shooters and shielding counters; vary approach directions and place ranged groups behind melee escorts. Wave 8: Corrosion Titan, a ranged siege boss that telegraphs slow corrosive area attacks and has a vulnerable firing-recovery window. Keep repairs, basic shields and long-range weapons affordable before it arrives.",
              "Operation 03 — Airborne (9 waves). Open approaches and exposed industry. Early ground attacks establish a base; introduce flying drones and wasps in small numbers, then mixed aerial and ground assaults with orbiting gunships. Wave 9: Sky Tyrant, an armored flying boss with telegraphed strafing passes and limited drone escorts. Provide a clear introduction to anti-air towers, target eligibility and radar before the first aerial attack.",
              "Write the full explicit wave table for each operation with enemy counts, spawn headings, preparation intervals, escorts and increasing budgets. Let each mission introduce its major threat in isolation before combining it with earlier threats. Provide short counterplay hints and avoid demanding advanced research before the player can realistically afford it.",
              "Implement all three bosses through reusable enemy modifiers, abilities and shared boss health UI; no separate boss engine. Tune starting resources and build times around completed Major Plans 1 and 2, including timed construction and physical ammo logistics."
            ]
          },
          {
            "id": "campaign-act2",
            "title": "Phase 3 — Operations 04–06: industrial warfare",
            "items": [
              "Operation 04 — Division (10 waves). Fractured terrain and narrow channels. Introduce splitters, kamikazes and heavy brutes, then combine swarm packs with ranged escorts. Encourage splash, cryo, stasis and powered Shock Grid flooring. Wave 10: Hydra Core, a segmented heavy boss that releases a bounded number of smaller enemies at health thresholds; its segments have readable damage zones and limited total child spawns.",
              "Operation 05 — Long Guns (11 waves). Long exposed approaches with distant mining clusters. Introduce siege platforms, snipers and shield escorts in authored stages; later waves threaten industrial buildings from multiple directions. Wave 11: Siege Colossus, a slow long-range platform with clearly telegraphed beam/rocket attacks, shielding downtime and escorted approach. Encourage long-range artillery, repairs, backup energy and active interception.",
              "Operation 06 — Blackout (12 waves). Resource corridors with separated industrial districts. Use infrastructure hunters, shielded groups and mixed attacks to test local power redundancy. Wave 12: Null Engine, a heavy enemy with a brief telegraphed localized disruption pulse that weakens nearby power consumers without instantly shutting off the entire base. Use existing status-effect and local-network systems; allow batteries, reserve capacitors and alternate relays to provide practical counterplay.",
              "Author every wave individually. Reduce preparation windows gradually, increase group complexity rather than only enemy health, and provide adequate resources to establish physical ammunition and refinery chains. Keep alternate energy weapons viable if logistics fail.",
              "After each operation provide an industry and defense report: bottlenecks, ammunition downtime, power shortages, structures lost, tower veteran ranks and boss damage. Keep losses informative, not punitive across missions."
            ]
          },
          {
            "id": "campaign-act3",
            "title": "Phase 4 — Operations 07–09: advanced combined assaults",
            "items": [
              "Operation 07 — Ghost Signal (13 waves). Enable optional campaign-specific fog and radar rules on a scattered-obstacle map. Introduce concealed variants, Phasers and flank groups in controlled waves. Wave 13: Spectre Prime, a stealth-capable boss with periodic visible reveal windows and sensor-detectable approach cues. Ensure radar, close-range reveal and splash weapons provide multiple counters; never make the boss permanently untargetable.",
              "Operation 08 — Iron Convoy (14 waves). Rich but dispersed industrial deposits; larger combined assaults demand robust transport and ammunition production. Introduce ground/flying transporters, shield support, heavy escorts and simultaneous air/ground groups. Wave 14: Dread Carrier, a slow heavy carrier that releases capped, staggered cargo at defined health thresholds. Destroyed carrier bays or interrupted releases reduce pressure where supported by existing abilities.",
              "Operation 09 — Redline (15 waves). Tighter preparation and sustained pressure; rotate authored assault directions and use Berserkers, heavy flyers, siege units and shielded formations. Wave 15: Redline Behemoth, a durable Berserker-inspired boss that gains bounded speed and attack cadence as its hull falls. Warn players visually before each threshold and allow control effects and concentrated fire to matter.",
              "Use deliberate respite waves after especially demanding sequences, even as overall difficulty rises. Include brief baseline trickle between selected later waves only where explicitly authored, with separate accounting so the next major assault cannot be delayed forever.",
              "Balance all missions for different chassis and defensive layouts, with more than one workable strategy. Avoid compulsory use of a single tower or character ability; use profile-independent test loadouts and verify realistic resource throughput."
            ]
          },
          {
            "id": "campaign-act4",
            "title": "Phase 5 — Operations 10–12: the final siege",
            "items": [
              "Operation 10 — Crossfire (16 waves). Several defensible corridors with deliberately exposed flanks; combine artillery, hunters, air support and coordinated shielded columns. Wave 16: Twin Dominion, a paired boss encounter with a siege platform and air-support commander sharing a single encounter objective but independently targetable health. Avoid mandatory simultaneous kills; destroying either changes the remaining unit's behavior predictably.",
              "Operation 11 — Fortress Under Siege (18 waves). Large industrial defense map with remote resources, shorter inter-wave recovery, veteran units and diverse authored enemy formations. Wave 18: Citadel Crusher, a colossal ground siege boss combining telegraphed heavy strikes, bounded shield phases and supporting ground/air units. Give the player warning of its entry direction and a fair window to reinforce.",
              "Operation 12 — Leviathan Protocol (20 waves, hardest). Culminating mission combining every previously introduced enemy family and industrial challenge. Author early build-up, a mid-mission combined assault, an advanced siege sequence, a short final preparation window and a climactic final wave. Wave 20: Leviathan Prime, an upgraded version of the existing Leviathan with three readable health phases, distinct attack patterns, capped escort releases and a final exposed-hull phase. Victory requires CPU survival and clearing all required encounter enemies.",
              "Keep the final missions challenging through simultaneous threats, formations, shorter recovery and more demanding infrastructure rather than unbounded damage multipliers or enormous HP pools. Introduce no entirely new mandatory system in the finale; test mastery of everything already learned.",
              "Author each wave's composition and arrival schedule explicitly; use visual previews of the next major threat, cinematic but skippable boss introductions and a distinctive final victory screen. Reuse existing renderers, audio and enemy systems rather than developing a new game mode engine."
            ]
          },
          {
            "id": "campaign-boss-polish",
            "title": "Phase 6 — Boss encounter framework & presentation",
            "items": [
              "Consolidate the 12 final encounters into reusable boss definitions with unique name, silhouette/color, hull/shield values, bounded attack patterns, health thresholds, telegraph durations, vulnerabilities, escorts and optional phase transitions. Implement only the abilities not already available from prior plans, as small reusable hooks.",
              "Provide a clear boss health/shield bar, entrance announcement, direction marker, readable wind-up effects and short post-boss victory moment. Distinguish damageable boss bodies and optional parts from decorative effects. Ensure that visual effects do not obscure ordinary enemies or the CPU.",
              "Prevent softlocks: bosses must have a reachable legal spawn, remain damageable through at least one accessible counter, resolve cargo/escort accounting once, and never regenerate endlessly. For paired bosses track both identities; health thresholds fire once even with large damage events.",
              "Keep boss attacks fair when the player is repairing or managing industry. Add optional practice encounter access after completing the operation, with no campaign rewards. Test boss triggers, shield phases, control effects, all chassis, pause, retries and high enemy counts."
            ]
          },
          {
            "id": "campaign-difficulty",
            "title": "Phase 7 — Difficulty tiers, medals & replayability",
            "items": [
              "Introduce Recruit, Standard and Veteran difficulty presets across the same authored campaign. Keep the standard wave tables canonical; use bounded, data-defined changes to selected group sizes, enemy modifiers and preparation times instead of replacing authored waves with random pressure. Recruit offers more grace and resources; Veteran adds tougher escorts and shorter recovery.",
              "Unlock operations sequentially and allow replay of all completed missions at any unlocked difficulty. Award a completion medal for clearing the mission, plus optional higher medals for CPU integrity, limited losses or chosen difficulty. Avoid mandatory flawless clears, speedrunning or resource-hoarding objectives for basic progression.",
              "Use existing commander profiles for campaign progress, best results and nonessential cosmetic/sidegrade rewards. Keep progression fair without requiring earlier grinding; optional permanent stat bonuses should not be necessary for later missions. Provide a stable ID-based save migration and preserve Classic campaign completion separately.",
              "Add pre-mission threat previews, recommended tower counters, next-wave summary and readable countdowns. Show the upcoming authored wave rather than revealing every later surprise; retain distinct warnings for boss encounters and multi-direction attacks."
            ]
          },
          {
            "id": "campaign-validation",
            "title": "Phase 8 — Campaign balancing, validation & release",
            "items": [
              "Audit all 12 authored operations, 152 planned waves in total (6+8+9+10+11+12+13+14+15+16+18+20), all enemy/building/ability references, all 12 final bosses and all unlocks. Adjust wave counts only with corresponding mission data and menu updates. Verify the last wave of each operation includes its boss and cannot clear early.",
              "Playtest the difficulty curve with at least a basic energy-focused fortress and an ammo/logistics-focused fortress, plus each chassis in representative missions. Verify early resource accessibility, viable recovery options after supply disruptions, fair timed construction, sufficient preparation and multiple counters for every required threat.",
              "Stress-test later missions with full drone traffic, overlapping groups, transport releases, fog, foundation effects, veterancy and local power networks. Keep active enemy/spawn/projectile/visual budgets bounded and avoid expensive per-enemy full-base searches. Profile simulation and rendering before increasing enemy counts.",
              "Preserve Classic Campaign, Classic Endless and Vector Survival behavior, records and seeded world generation. Validate offline export, menu navigation, save migration, retry/replay and next-mission flow. Update Codex and campaign Info with the actual implemented roster, mission count and mechanics.",
              "Do not implement a persistent territory map, branching narrative, multiplayer or complex metagame in this plan. The goal is a polished, progressively demanding set of deliberately designed fortress defense levels with satisfying boss finales."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "planetfall",
    "title": "Planetfall",
    "category": "Strategy",
    "description": "Command Terran forces against the Hive in large sci-fi invasion auto-battles across alien worlds.",
    "file": "games/planetfall-offline.html",
    "theme": "planet",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Lead a Terran military offensive across ten hostile alien worlds in a large-scale real-time auto-battler. Recruit a combined-arms army, research upgrades, arrange formations and defenses, and launch assaults against the Hive's entrenched bases and roaming bosses. Each world introduces distinctive terrain, hazards and enemy compositions, while a separate skirmish mode lets you design repeatable or experimental battles.",
    "contents": [
      {
        "title": "Sector campaign",
        "items": [
          "Ten worlds — Progress from First Contact in Verdant Expanse through Ashen Approach, Dune Ambush, Fire Corridor and Gatecrash.",
          "Later sectors — Spore Storm, Icefall, Toxic Mire, Dead Orbit and Heart of the Hive introduce increasingly dangerous environments and enemies.",
          "Hive bases — Destroy Core, Spore Spires and Hatcheries while fighting each world's roaming Overlord.",
          "Campaign rewards — Earn credits, recruit new forces, advance research and benefit from veterancy."
        ]
      },
      {
        "title": "Terran army",
        "items": [
          "Infantry — Troopers, Recon scouts, Rangers, Conscripts, Demolitionists and Medics cover inexpensive assault and support roles.",
          "Armored forces — Tanks, Assault Guns, Titan Mechs and Mammoths provide heavy frontline and siege capability.",
          "Long-range and air power — Artillery and Hornet VTOLs support ground forces; aircraft ignore many terrain constraints.",
          "Defensive structures — Bastion, Vulcan Nest and Hailstorm Silo represent three turret roles."
        ]
      },
      {
        "title": "Hive forces",
        "items": [
          "Swarming enemies — Skitters, mites and fast attackers seek to overwhelm Terran formations.",
          "Specialized threats — Boomers explode, Splitters divide, Guardians shield allies and ranged aliens attack from a distance.",
          "Heavy monsters — Brutes, Devourers, Leviathans and Overlords pressure armored lines.",
          "Organic bases — Hive Cores, Spore Spires and Hatcheries create fixed strategic objectives."
        ]
      },
      {
        "title": "Research & army progression",
        "items": [
          "Seven branches — Overcharged Coils, Plasteel Weave, Ion Thrusters, Long-Eye Optics, Nano-Medics, Salvage Crews and Fortress Doctrine.",
          "Recruitment shop — Spend campaign credits to strengthen the army for upcoming worlds.",
          "Veterancy — Campaign progression rewards continued military advancement."
        ]
      },
      {
        "title": "Living battlefields",
        "items": [
          "Ten themed maps — Lush, rocky, desert, volcanic, fortified, fungal, icy, toxic and orbital environments.",
          "Dynamic hazards — Wandering storms, proximity mines, lava, black ice and toxic pools affect grounded forces.",
          "Concealment — Forests influence detection; aircraft can ignore ground terrain.",
          "Fortifications — Position turrets before combat to protect vulnerable formations."
        ]
      },
      {
        "title": "Skirmish & battle control",
        "items": [
          "Doctrine presets — Combined Arms, Armored Spearhead, Firebase and Recon Strike provide ready-made compositions.",
          "Custom armies — Adjust army sliders, formations, terrain selection and towers in sandbox mode.",
          "Battle intervention — Orbital strikes, drop-pod reinforcements and rally orders influence an ongoing fight.",
          "Observation — Pan and zoom, follow units, pause or change time speed.",
          "Unit guide and intel — Browse Terran and Hive statistics, enemy doctrine and battlefield information."
        ]
      }
    ],
    "cover": "assets/covers/planetfall.webp",
    "infoStats": [
      {
        "value": "10",
        "label": "Campaign worlds"
      },
      {
        "value": "18",
        "label": "Terran mobile kinds"
      },
      {
        "value": "7",
        "label": "Research branches"
      },
      {
        "value": "3",
        "label": "Turret types"
      }
    ],
    "ideas": [
      {
        "id": "galactic-conquest",
        "title": "Galactic Military Conquest",
        "description": "Command a persistent sector-wide war: capture planets, move armies, defend supply lines and push toward the Hive's heart. Use the planetary and operation foundations when available.",
        "phases": [
          {
            "title": "Phase 1 — Sector campaign foundation",
            "items": [
              "Add an optional Galactic Conquest mode alongside the original ten-world campaign and skirmish. Build a handcrafted star-sector map with roughly 12–18 connected worlds and stable planet/route IDs, ownership, infestation, strategic value and battlefield references. Reuse the existing ten world themes and campaign level definitions rather than replacing them.",
              "Begin with a Terran foothold, neutral worlds and Hive-held systems. Show accessible neighboring planets, enemy strength, terrain, route travel and likely rewards. Limit each early strategic turn to a small number of meaningful orders; no real-time losses while away.",
              "Introduce a shared battle-request/result contract that accepts a planet, operation, army roster, deployment, enemy profile and reward context. Use existing auto-battle simulation, campaign shop, research and units. If the planetary expansion is not installed, resolve one ordinary assault per planet; integrate regional control later without changing the contract.",
              "Keep sector progression in a separate versioned save from the existing campaign; retain the planetfall-campaign key and existing roster/research. Save pending battle context and resolve captures/rewards exactly once. Test return to map, loss, retry, reload and original modes."
            ],
            "id": "phase-1"
          },
          {
            "title": "Phase 2 — Expeditionary armies & fleet transport",
            "items": [
              "Create a small number of persistent Terran task forces using current roster keys, credits, research and existing formation presets. Allow assignment, transfer, reinforcement and repair at friendly staging points; start with one army and unlock more gradually.",
              "Move armies along adjacent sector routes with an explicit turn cost, visible destination and readiness. Prevent one roster from participating in two missions at once. Do not implement a separate space combat simulator; fleets represent transport, logistics and orbital support.",
              "Use a configurable casualty policy for conquest only (e.g. recover a portion of losses and damaged vehicles); show surviving forces and replacements before redeployment. Never impose permanent losses on the original campaign or skirmish.",
              "Reuse existing army composition/deployment UI. Test unavailable armies, stranded units, transfer conservation, lost staging points and saved transit."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — Hive strategic offensive & counterinvasions",
            "items": [
              "Give the Hive a bounded strategic turn that expands along valid routes, reinforces vulnerable worlds and targets exposed Terran borders. Reuse existing Hive enemy composition and ability catalogues; use regional doctrines rather than only multiplying HP.",
              "Show telegraphed counterinvasions with target, threat, time remaining and possible reinforcement choices. All player-involved invasions/defenses launch the same existing battlefield engine; abstract distant Hive-vs-neutral conflicts with deterministic seeded outcomes.",
              "Make losses recoverable: retreat to a connected friendly world, reclaim lost planets and avoid unavoidable attack floods. Cap attacks per turn and provide an early-game grace period. Never advance enemy turns while a battle is active or while offline.",
              "Integrate planetary garrisons and regional defense if that expansion is installed; otherwise use modest planet-level bonuses. Persist pending threats and resolve ownership only once."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Military logistics & strategic supply lines",
            "items": [
              "Use credits, existing research points and a minimal military supply capacity rather than a civilian factory economy. Friendly staging worlds supply reinforcements and readiness; secured routes connect armies to bases.",
              "Add supply depots, orbital staging hubs and fortified routes as lightweight strategic upgrades. Isolated armies suffer bounded reinforcement/recovery delays, not instant destruction; provide convoy, relief and reopening missions through the operation catalogue when available.",
              "Show route capacity, threatened connections, army readiness and predictable turn costs. Do not let supply, repair and recruitment multiply the same resources or create unrecoverable shortages.",
              "Test connected/disconnected graphs, blockade recovery, simultaneous transfers, AI costs and save/load consistency."
            ],
            "id": "phase-4"
          },
          {
            "title": "Phase 5 — Sector war objectives & the Hive stronghold",
            "items": [
              "Add several reusable campaign objectives: liberate a majority of worlds, secure military hubs, break a Hive offensive, and capture the central Hive stronghold. Give each a clear victory condition and progress indicator.",
              "Create authored sector scenarios with distinct route topology and starting positions, including a small introductory sector and a full ten-world-plus war. Use the existing boss roster, environmental themes and research rather than inventing a second progression tree.",
              "Integrate multi-region planetary sieges and specialized operations where installed. Offer optional post-victory defense or a new sector with configurable carryover, not unlimited automatic stat inflation.",
              "Add a campaign chronicle, casualties/recruitment summaries and map filters. Test legitimate victory, retreat, defeat, reload of pending battles, mobile readability and compatibility with the original campaign."
            ],
            "id": "phase-5"
          }
        ]
      },
      {
        "id": "planetary-occupation",
        "title": "Planetary Military Occupation",
        "description": "Turn each world into a miniature military campaign with regional battles, forward bases, garrisons and recurring Hive threats.",
        "phases": [
          {
            "title": "Phase 1 — Regional map & planetary campaign foundation",
            "items": [
              "Add an optional Planetary Occupation mode or world-detail view with 5–9 connected regions per planet: landing zone, settlements, passes, military sites and Hive strongholds. Use stable IDs, a data-driven adjacency map, existing biome art and battlefield references.",
              "Use one or two existing campaign worlds as a pilot, then expand the existing ten worlds through templates. Preserve the original linear campaign and skirmish unchanged. Allow this mode to work independently or as a child of Galactic Conquest via shared planet/region ownership IDs.",
              "Launch existing real-time auto-battles when contesting adjacent regions. Pass scenario parameters through a shared battle-context interface; use ordinary Hive base assaults until more operation types exist. Capture regions only after a valid win, persist the result exactly once, and return to the region map.",
              "Show liberation percentage, enemy strength, connected friendly regions, objectives and remaining strongholds. Save regional ownership and pending battles in a versioned occupation state; do not overwrite the original campaign."
            ],
            "id": "phase-1"
          },
          {
            "title": "Phase 2 — Forward operating bases & garrisons",
            "items": [
              "Allow secured regions to host lightweight military bases: landing pad, radar, field hospital, repair depot and defensive emplacement. Reuse current recruitment/shop, seven research branches, turret catalogue and existing credits.",
              "Let the player assign actual roster units and turrets as garrisons rather than duplicating them. Local defense affects starting positions, available defenders and reinforcement access in defense missions; use caps and clear previews.",
              "Make forward bases support recovery, reinforcement and reconnaissance with simple between-battle costs. Avoid adding civilian population or industrial production chains. Damaged facilities can be repaired or abandoned.",
              "Test exclusive assignments, capture/loss of bases, recovery with scarce credits, mobile map controls and persistence."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — Infestation, reconnaissance & regional pressure",
            "items": [
              "Add a bounded infestation index per region based on adjacency to Hive territory, hatcheries, local garrison and recent operations. Reuse existing enemy types and modifiers: stalkers, splitters, guardians, spore spawning and roaming bosses.",
              "Provide scouting actions and radar intel that reveal estimated enemy strength, hazards and nearby threats before deployment. Low intel should create uncertainty, not untelegraphed instant defeat.",
              "Allow Hive pressure to recover in neglected regions and trigger warnings for adjacent incursions. Suppression missions, strongholds and garrisons reduce pressure through understandable effects. Use campaign turns, not wall-clock time.",
              "Integrate Hive strategic turns if Galactic Conquest is installed; maintain a single authority for regional attacks. Test threat caps, scouting consistency, save/reload and recovery."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Defense, relief & counteroffensive",
            "items": [
              "Let a liberated region be attacked after a visible warning. Launch defense battles using existing Bastion/Vulcan Nest/Hailstorm Silo turrets, deployment and enemy reinforcement logic; if the operations expansion is present, use its Last Stand and convoy templates.",
              "Create optional military relief and rescue objectives: relieve a besieged outpost, recover isolated units, secure a landing zone, reopen a corridor and retake a lost region. Reuse existing drop-pod, orbital strike and rally abilities with explicit scenario limits.",
              "Give winning defenders a bounded reward and stable territory; defeat transfers control or damages a base according to documented rules. Allow retreat and recovery; do not delete a whole campaign after a single loss.",
              "Queue threats so players choose priorities rather than fighting endless repetitive battles. Keep all unresolved actions paused during battles and offline; test multiple warnings and one-time results."
            ],
            "id": "phase-4"
          },
          {
            "title": "Phase 5 — Full planetary liberation & occupation progression",
            "items": [
              "Create meaningful region roles: airfields, command bunkers, defensive passes, supply depots, spore forests and Hive core complexes. Region control should grant modest tactical or strategic benefits, not arbitrary global stat inflation.",
              "Require a clear combination of regional control and final Hive stronghold defeat to liberate a world. Use existing Overlord bosses and base structures as capstones; allow individual planets to have different authored objectives.",
              "Expose a planet-level summary that Galactic Conquest can consume: owner, liberation, garrison, threat, supply status and readiness. When both expansions are present, derive planet control from region results instead of duplicating rewards or ownership.",
              "Add map/region catalogues for all ten existing world themes in stages. Test complete liberation, subsequent defense, losing/reclaiming a region, new saves and old-mode regression."
            ],
            "id": "phase-5"
          }
        ]
      },
      {
        "id": "battlefield-overhaul",
        "title": "Battlefield Overhaul & Planetary Warfare",
        "description": "Recommended first: transform the fixed left-to-right arenas into diverse, tactically distinct planetary battlefields with variable sizes, multi-directional deployment, meaningful terrain, reliable navigation, authored maps and a seeded generator. Build this foundation before the strategic expansions.",
        "phases": [
          {
            "title": "Phase 1 — Battlefield architecture & variable dimensions",
            "items": [
              "Start with the actual current source: WORLD is fixed at 4100×2500, MAPS mixes biome visuals with fixed obstacle coordinates, spatial grid dimensions are initialized once, and deployment, towers, Hive bases, hazards and camera assume a horizontal rectangle. Introduce one reusable battlefield definition and active battlefield instance; keep biome identity separate from layout geometry.",
              "Support configurable width/height, wide, tall, square and compact arenas, plus larger battlefields where performance permits. Keep existing unit size, speed, weapon range and simulation timing in world units; do not stretch or rotate unit statistics to fit. Rebuild spatial grid and cached terrain canvas safely when dimensions change.",
              "Define playable boundaries, deployment polygons, base anchors, terrain regions, obstacle shapes, passages, reinforcement points and optional landmark positions in data. Initially migrate all ten original MAPS entries as legacy presets with identical geometry, preserving campaign level map keys and skirmish settings.",
              "Audit every WORLD reference and hardcoded coordinate in army building, placement, tower dragging, Hive base/boss placement, mines, storms, lava, ice, rally/drop-pod tools, projectiles, camera, minimap and victory logic. Use the active battlefield everywhere, not a second competing map system. Add three test maps with distinct aspect ratios and verify fitting, reset, resize, pause/speed and old saves."
            ],
            "id": "phase-1"
          },
          {
            "title": "Phase 2 — Deployment zones, attack directions & multiple fronts",
            "items": [
              "Replace fixed Terran-left/Hive-right formation centers, towerX rows and left-half drag limits with map-authored deployment zones and local facing directions. Support west/east, north/south, diagonal, adjacent-edge, opposing corners, center defense, encirclement and split fronts. Preserve the original layout as an option.",
              "Generate existing line, wedge and blob formations relative to each zone's center and facing. Allocate actual roster counts across multiple zones with an automatic balanced default and simple adjustable percentages; no cloned troops. Fit all footprints, towers and heavy units safely inside legal space, avoiding terrain and one another. Show a clear error if deployment capacity is insufficient.",
              "Give the Hive map-authored nest, core, spire, hatchery and Overlord patrol anchors rather than always placing a base on the right. Support clustered or separated nests, peripheral defense positions and reinforcement points on different edges. Keep current campaign objective counts and victory rules; avoid accidental extra required objectives.",
              "Preview colored zones, approach arrows, turret placement limits and enemy positions in the existing deployment UI. Make rally and drop-pod placement use the active map's valid positions and existing support rules. Test all orientations with infantry, armor, air, turrets and multi-front formations; retain the autonomous battle loop."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — Natural terrain, coastlines & meaningful landforms",
            "items": [
              "Build on the existing canvas terrain rendering, mapSolids, forests, weather and terrain-hazard foundations. Introduce data-driven terrain shapes: irregular forest patches, clustered boulders, cliff lines, mesas, ridges, canyon walls, lakes, rivers, islands, peninsulas and winding lava fissures. Prefer polygons or sampled masks and cached paths over many overlapping tiny objects.",
              "Separate visual ground material, passability, movement cost, concealment and damaging hazards so one region can be decorative or tactical by design. Replace midpoint-based lava/ice assumptions with authored regions. Add shallow ford/bridge crossings, rocky passes and connected land corridors. Water and cliffs block ordinary ground units; aircraft keep their existing terrain immunity while respecting playable bounds.",
              "Allow irregular playable silhouettes inside the rectangular camera canvas: coastlines, L-shaped terrain, valley corridors, connected islands and station platforms separated by void. Make inaccessible areas visually obvious. Keep sufficient deployment room and at least one viable route for required ground objectives; island-only air scenarios are optional, not forced.",
              "Keep the established top-down art and palette. Render coherent shoreline transitions, terrain grain, clustered trees, cliff edges and landform silhouettes as cached background layers; keep hazards readable and effects modest. Do not require a 3D engine or real elevation physics. Start with a few controlled maps and verify collision, hazards, concealment and aircraft behavior."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Reliable navigation for complex terrain",
            "items": [
              "The existing collideObstacles resolves penetration but cannot by itself guarantee travel around long walls or through winding passages. Before releasing complex layouts, add a lightweight shared navigation layer over the active terrain. Use a coarse passability/clearance grid, precomputed connectivity and reusable paths or flow fields; distinguish infantry, heavy ground units and flying units where their footprints differ.",
              "Keep existing autonomous targeting, combat, formation feel and local separation. Route grounded units around barriers toward reachable targets or legal firing positions; keep direct steering when unobstructed. Handle narrow bridges, opposing traffic, U-shaped obstacles and alternate approaches without teleporting or walking through blocked ground.",
              "Do not run a full search for every unit each frame. Share and cache routes by destination/clearance, stagger repath requests, cap work per tick and invalidate only affected routes when required. Provide bounded stuck recovery and reachable-target fallback; do not let whole armies freeze chasing unreachable targets. Do not change current weapon/aircraft behavior unnecessarily.",
              "Add a debug toggle for passability, route connectivity and deployment validity. Validate each authored or seeded map for connected routes, sufficient bridge clearance for intended units and accessible required objectives. Benchmark the current maximum army sizes on open and obstacle-heavy maps at normal and accelerated speeds; compare frame time, stalls and battle completion to the original."
            ],
            "id": "phase-4"
          },
          {
            "title": "Phase 5 — Biome-specific terrain features & tactical scenery",
            "items": [
              "Give all ten existing worlds unique geographical identities beyond palette swaps. Verdant Expanse: winding rivers, woodland corridors and clearings; Ashen Pillars: basalt ridges and boulder passes; Crimson Dunes: dune fields, dry riverbeds and mesas; Ember Rift: branching molten channels and rock bridges; Aegis Gate: defensive walls and approach roads.",
              "Fungal Wilds: dense spore groves and twisting clearings; Glacier Deep: cracked frozen lakes, ice corridors and shard fields; Blighted Marsh: shallow channels, toxic pools and raised causeways; Dead Orbit: modular station decks, disconnected-looking but connected platforms and industrial corridors; Hive Bastion: organic walls, nest clusters and multiple approaches.",
              "Use reusable scenery and region catalogues for Terran wrecks, abandoned bunkers, roads, landing pads, ruins, crystal fields, fungal growth, alien bones and Hive tissue. Mark whether each is decorative, impassable, concealment or hazardous. Keep combat visuals distinct from scenery; use static batching/caching and bounded decoration density.",
              "Reuse existing concealment and hazard effects; optionally add modest movement penalties for mud, snow or rough ground, faster movement on roads and limited cover bonuses only when clearly indicated and compatible with existing combat. Do not stack excessive penalties or silently block attacks. Keep artillery and VTOL strengths meaningful. Test readable terrain legends, both teams' interaction and performance."
            ],
            "id": "phase-5"
          },
          {
            "title": "Phase 6 — Authored battlefield catalogue & campaign redesign",
            "items": [
              "Create at least 20 genuinely distinct authored layouts (target two per existing biome), using the foundations above. A biome can have several map layouts; layout identity and seed must be separate from the existing campaign world ID. Prioritize geometry, routes, deployment and base placement rather than recolors.",
              "Include broad open plains with dispersed cover, a winding river with two or three crossings, a long canyon with flanking passes, a coastal peninsula, a connected island chain, a forest maze with clearings, a fortified gate with multiple breaches, an urban/industrial ruin, a split-front desert, a circular Hive nest, a surrounded Terran outpost and a tall orbital platform.",
              "Assign a deliberately authored layout to each existing campaign mission, progressing from accessible open terrain to more challenging multi-route and multi-front geography. Preserve its world order, reward values, roster/research, existing enemy/boss identity and core/spire/hatchery objectives. Keep an optional Legacy layout selection for skirmish and regression testing. Rebalance only placement or local difficulty where genuinely needed.",
              "Add a compact skirmish battlefield gallery with thumbnails or cached minimap previews, biome filter, dimensions, deployment type, obstacle density, chokepoints and hazard tags. Allow explicit layout selection and a random valid battlefield. Test each layout with typical and maximum armies; reject maps where either side cannot deploy or complete the existing objectives."
            ],
            "id": "phase-6"
          },
          {
            "title": "Phase 7 — Seeded procedural battlefield generator",
            "items": [
              "Add an optional Random Battlefield tab in skirmish, using the same definition and validator as authored maps. Let players choose biome, width/height or size preset, layout family, water coverage, forest density, rock/cliff density, hazard intensity, fortification density, crossing count and deployment arrangement. Include simple presets and an expandable advanced panel; avoid bloating the current HUD.",
              "Use a seeded, reproducible generation pipeline: build the land silhouette and main terrain regions, place required crossings and corridors, reserve deployment/base areas, place obstacles/scenery/hazards, validate clearance and connectivity, then bake visual and navigation data. Prefer organic clusters and curved boundaries to evenly scattered circles or mirrored grids; support optional symmetry for balanced skirmish.",
              "Provide live preview or an explicit Generate/Regenerate button with a seed field and random-seed option. Never regenerate a selected battlefield when Start is pressed. Cap attempts, repair invalid routes or fall back to a valid preset with a clear notice; no endless generation loops or impossible starts.",
              "Allow saving named map presets and exporting/importing versioned map definitions or seed/settings JSON without altering campaign progress. Validate incoming values, cap map size and density, and avoid saving large rendered canvases. Test deterministic generation, minimum/maximum sliders, land/water extremes, multi-front deployment and low-end mobile performance."
            ],
            "id": "phase-7"
          },
          {
            "title": "Phase 8 — Battlefield polish, tactical overview & future integration",
            "items": [
              "Add an optional compact tactical minimap showing playable geography, terrain legend, deployment zones, bases, unit density and camera viewport; click/tap to pan and fit the whole map. Improve pre-battle briefing with clear chokepoints, safe routes and hazards, using the existing UI style. Keep observation, follow, zoom, drag, pause and speed controls usable on desktop/mobile.",
              "Add lightweight map ambience appropriate to each biome: wind, drifting spores, ice mist, lava glow or station lights. Keep ambient effects cosmetic, cached/capped and separate from gameplay hazards. Provide reduced-effects settings if needed; do not obscure units or telegraphs.",
              "Expose a shared map selection contract for future Galactic Military Conquest and Planetary Military Occupation: biome ID, layout ID, seed, dimensions, deployment arrangement, base/objective anchors, optional region metadata and battle-result context. Keep this independent of new escort, boss, defense or strategic-turn systems; those can be designed later on top of these maps.",
              "Perform a complete regression pass across all ten existing campaign missions, all authored layouts, representative procedural seeds, skirmish, old saves, recruitment/research, tower placement, support powers, terrain interactions, navigation, victory/restart and camera. Measure high-unit-count and accelerated-speed performance. Finish only when maps change how armies move and engage, not merely their background appearance."
            ],
            "id": "phase-8"
          }
        ]
      }
    ]
  },
  {
    "id": "stellar-bastion",
    "title": "Stellar Bastion",
    "category": "Strategy",
    "description": "Defend a space core with specialized towers, upgrades and tactical defenses against hostile fleets.",
    "file": "games/stellar-bastion-offline.html",
    "theme": "stellar",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Defend a space core against alien warships with a fortress economy, specialized towers, research and commander powers.",
    "contents": [
      {
        "title": "Campaign",
        "items": [
          "Five missions and Endless — Hold invasion lanes through escalating waves.",
          "Enemy ships — 18 hostile types, including bombers and capital ships."
        ]
      },
      {
        "title": "Fortress economy",
        "items": [
          "18 tower types — Turrets, energy weapons, support and walls.",
          "Foundries and extractors — Generate credits and salvage.",
          "Research — Upgrade kinetic and energy damage, repair or sell towers."
        ]
      },
      {
        "title": "Commander",
        "items": [
          "Lance, Overcharge, Cryo Snap and Nanite Surge.",
          "Perks, anomalies and persistent campaign progression."
        ]
      }
    ],
    "cover": "assets/covers/stellar-bastion.webp",
    "infoStats": [
      {
        "value": "18",
        "label": "Tower types"
      },
      {
        "value": "18",
        "label": "Hostile types"
      },
      {
        "value": "5",
        "label": "Campaign missions"
      },
      {
        "value": "4",
        "label": "Commander abilities"
      }
    ],
    "ideas": [
      {
        "id": "tower-specializations",
        "title": "Tower Arsenal & Tactical Synergies",
        "description": "Recommended first. Deepen the existing 18-tower defense toolkit through specialization, targeting and complementary tower combinations.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Tower stat and targeting foundation",
            "items": [
              "Extend CFG.TOWERS and Engine.towerStats with optional role, damage type and targeting settings; keep all existing tower costs, levels and current default acquisition behavior.",
              "Allow per-tower targeting priorities (first/nearest core, strongest, weakest, closest, support ship) only for offensive towers; retain eligibility for cloaked enemies and minimum range.",
              "Show effective range, damage, rate, estimated DPS and selected priority in the existing inspection panel. Verify target changes, repair, sale and mobile selection."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Branching tower upgrades",
            "items": [
              "Add optional mutually exclusive specialization at a defined existing upgrade level, e.g. Minigun anti-swarm vs armor-piercing, Railgun penetration vs precision, Cryo slow vs area control.",
              "Route specialization through the shared towerStats and fire logic; preview cost and actual effects, retain ordinary upgrades for all other towers, and account for investment in sell refunds.",
              "Balance equal-credit tests for single-lane, multi-lane, bosses and swarms; verify no branch stacking and preserve mission research/perks."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Support networks and status interactions",
            "items": [
              "Extend existing buffFor, shield, repair and slowing mechanisms with capped support interactions: exposed armor, chilled-target bonus and relay-limited range support.",
              "Use clear status timers and icons; prevent recursive aura amplification, refresh buffs at bounded intervals and retain existing Overdrive, Bulwark and Repair Bay roles.",
              "Add a handful of tower pairings to the field manual with counters; test overlapping auras, damaged/disabled towers and loss of support."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — New specialist defense pack",
            "items": [
              "Add four focused towers: interceptor battery for fast ships, armor-disruptor, pulse minefield and sensor relay for stealth. Reuse projectiles, mines, targeting and support systems instead of four separate engines.",
              "Define distinct costs, upgrade behavior, range, visual language and drawbacks; unlock gradually in optional missions or sandbox access, not by changing original mission balance.",
              "Test enemy cloak/ECM interaction, mine caps, projectile collision and CPU load with crowded boards."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Defense laboratory and balance pass",
            "items": [
              "Add a separate sandbox challenge/testing mode with controllable credits, enemy packs, lanes and tower access using existing Engine lifecycle; do not affect campaign unlocks.",
              "Add post-wave damage, kills, slow/support contribution and economic return summaries; gather lightweight counters and reset cleanly between runs.",
              "Verify the five original missions, endless scaling, upgrade/refund accounting and mobile layouts; tune new towers without making old towers obsolete."
            ]
          }
        ]
      },
      {
        "id": "fortress-logistics",
        "title": "Fortress Economy & Base Engineering",
        "description": "Build a deeper fortress-management layer around Credit Foundries, Salvage Extractors, research and existing repair systems; keep classic TD available.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Optional engineering ruleset",
            "items": [
              "Introduce a distinct Engineering mode/ruleset on existing maps; default classic mode must keep original tower placement, credit income and research unchanged.",
              "Add a simple shared power ledger with generation, demand and reserve; give the core enough starter output and show prospective load before placement.",
              "Use catalog fields rather than hardcoded per-tower exceptions. Handle sale, disable, repair, upgrade and restart without negative or duplicated power."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Power grids and infrastructure",
            "items": [
              "Add generators, local power relays and optional storage batteries using the existing grid and tower HP/placement system; recompute connections only on topology changes.",
              "Show connected areas, disconnected structures and overload priorities; let players set critical consumers. Unpowered weapons stop or operate at a declared reduced rate; avoid irreversible failure spirals.",
              "Validate occupied cells, lane restrictions, disconnected islands, battery depletion/recharge, disabled relays and mobile overlays."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Industry and logistics choices",
            "items": [
              "Extend Foundry/Extractor through optional resource-processing recipes and storage caps, using credits and salvage first rather than adding many currencies.",
              "Add a recycler and supply depot with transparent input/output, per-wave or time-based production rules and upgrade costs; ensure no infinite buy/sell or conversion loop.",
              "Show projected income, upkeep/power and inventory; test pause, speed, wave transitions and resource conservation."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Fortification and core modules",
            "items": [
              "Add selectable core modules (shield reserve, emergency repairs, logistics booster) and optional reinforced wall variants; preserve fixed invasion lanes and existing wall restrictions.",
              "Use shared HP, enemy attack and repair systems. Damage to engineering structures should create recoverable tactical decisions, not force expensive permanent losses.",
              "Add visual damage/power-state feedback and a limited emergency generator option; test boss attacks, loss of relays and repair/sell interactions."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Engineering operations",
            "items": [
              "Add four dedicated scenarios: blackout recovery, resource-poor outpost, generator defense and long siege. Each introduces engineering features gradually and has a viable low-complexity solution.",
              "Offer optional engineering endless with escalating pressure, separated best-wave records and explicit rules. Keep five original missions and ordinary endless unchanged.",
              "Run economy and power sanity checks at all game speeds and on mobile, verify old sb_save_v1 records remain readable, and document mode differences."
            ]
          }
        ]
      },
      {
        "id": "sector-invasions",
        "title": "Sector Invasions & Capital-Ship Warfare",
        "description": "Expand the five-mission campaign into varied maps, enemy fleet doctrines and memorable boss waves without replacing the existing fixed-lane TD.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Reusable map and lane catalogue",
            "items": [
              "Extend CFG.LEVELS/buildLevels with stable mission IDs, grid dimensions, portal/core positions, validated orthogonal paths, obstacles, background theme and starting budgets.",
              "Add six new maps with distinct decisions: narrow asteroid belt, dual-core approach (one shared core initially), central hub, split lanes, outer ring and short high-pressure corridor.",
              "Ensure every path reaches its declared core, placement cannot obstruct fixed lanes, and all boards remain legible and selectable on mobile. Preserve old numeric mission records via migration."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Fleet formations and wave previews",
            "items": [
              "Extend buildWave with reusable formation definitions and lane schedules for escort convoys, swarms, shielded spearheads and support-heavy fleets; retain existing default wave generation.",
              "Upgrade the preview to show ship composition, lane direction, expected threat and anomalies before launch. Add explicit spawn budgets, wave completion checks and deterministic optional seeds.",
              "Teach combinations gradually in new maps; test simultaneous lane spawns, carrier children, boss escorts and speed/pause behavior."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Capital-ship attack phases",
            "items": [
              "Extend existing boss entries and Engine update with shared telegraph/attack/recovery definitions: targeted salvos, temporary shield windows, drone launches and line bombardments.",
              "Add two distinct capital ships with visible phase transitions, clear counters and bounded summon/projectile counts. Keep current Dreadnought and Leviathan behavior in original missions unless opted in.",
              "Add deep synth charge/fire sounds to existing Sfx with independent mute/volume behavior and restrained effects. Test phase thresholds, tower damage and wave cleanup."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Mission objectives and sector progression",
            "items": [
              "Add a new sector campaign with optional objective templates: protect a relay, survive a timer, defend a fragile core or destroy a flagship before escape; keep normal core defense intact.",
              "Use stable mission IDs and explicit win/loss evaluation, unlocking routes and difficulty rewards without overwriting original stars/records. Provide briefing and objective HUD.",
              "Author 6–8 new missions using the earlier maps/fleets; give every objective a recoverable strategy with the standard tower roster."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Endless expeditions and challenge mode",
            "items": [
              "Add optional seeded endless variants with rotating lane schedules and bounded curated anomalies; reuse the existing perk draft and research systems rather than adding a second progression engine.",
              "Add challenge presets with restricted tower categories, limited budgets or elite waves, plus separate records keyed by mission/ruleset/seed.",
              "Benchmark late waves and ensure no runaway particle, projectile or summon growth; validate victory, defeat, perk drafts, saving and return to mission select."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "embervale",
    "title": "Embervale",
    "category": "Survival",
    "description": "Explore a pixel-art fantasy wilderness, gather supplies, craft gear and survive monsters after dark.",
    "file": "games/embervale-offline.html",
    "theme": "embervale",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Explore a streaming fantasy wilderness, gather, craft and survive the night while following Aldric's Embervault tale.",
    "contents": [
      {
        "title": "Survival",
        "items": [
          "Wilderness — Chunk-streamed forests, rivers, lakes, mountains and ruins.",
          "Health, food and stamina — Gather berries, hunt deer and roast food.",
          "Night combat — Face undead, wolves and goblins."
        ]
      },
      {
        "title": "Crafting & story",
        "items": [
          "Equipment — Craft tools, weapons, armor and charms; forge Runebrand.",
          "The Embervault — Follow Aldric's six-chapter tale."
        ]
      },
      {
        "title": "Presentation & saves",
        "items": [
          "Local saves — Resume a realm or start a new world.",
          "Pixel-art world — Inventory, crafting, map, zoom and touch controls."
        ]
      }
    ],
    "cover": "assets/covers/embervale.webp",
    "infoStats": [
      {
        "value": "6",
        "label": "Story chapters"
      }
    ]
  },
  {
    "id": "fractured-horizons",
    "title": "Fractured Horizons",
    "category": "Survival",
    "description": "Survive a crash on an alien world, gather resources, craft equipment and repair a distress beacon to call for rescue.",
    "file": "games/fractured-horizons-offline.html",
    "theme": "fractured",
    "updatedAt": "2026-12-08T06:51:00Z",
    "summary": "Survive the Meridian crash on Kepler-141e as Dr. Ilsa Vane, gather resources, construct a camp and repair the distress beacon.",
    "contents": [
      {
        "title": "Survival",
        "items": [
          "Alien wilderness — Explore biomes, monoliths and caches.",
          "Health, food and energy — Harvest supplies and rest near campfires.",
          "Combat — Night crawlers, pulse weapons, dash and turrets."
        ]
      },
      {
        "title": "Construction",
        "items": [
          "Tool progression — Drills, hatchets and phase cutters unlock tougher resources.",
          "Fabrication — Workbench and bio-furnace recipes.",
          "Base building — Place and rotate structures, walls and storage."
        ]
      },
      {
        "title": "Worlds & objectives",
        "items": [
          "Rescue — Repair the beacon and defend it for 60 seconds; sandbox continues afterward.",
          "World profiles — Local saves, world import/export and inventory management."
        ]
      }
    ],
    "cover": "assets/covers/fractured-horizons.webp",
    "ideas": [
      {
        "id": "fractured-cave-visual-overhaul-v1",
        "title": "Major Plan 1 — Cave Visual Overhaul",
        "description": "Eight ordered visual phases to transform flat placeholder rooms into atmospheric cutaway alien caverns: natural rock boundaries, textured floors, bioluminescent flora, implied depth, landmarks, lighting and reusable biome profiles. Preserve existing cave topology, campaign progression and browser performance.",
        "preamble": "Extend the current Fractured Horizons game in place. The owner reports completing the original main campaign plan; do not rebuild it, remove completed content or reset saves. Treat the supplied Fungal Abyss concept image as visual inspiration: dark slate rock cutaway caves, organically broken walls, textured floors, teal/violet fungi and crystals, restrained warm lights, deep void and clear walkable routes. Keep the current steep isometric gameplay camera and rendering pipeline. The source screenshot's lighter area is actual cave floor and its darker area is non-walkable void. This is an art/renderer pass: preserve existing topology, collisions, exits, resources, hazards, enemies, bosses, quest logic and save compatibility. Implement only the current phase; use reusable seeded art and cached assets, test the affected gameplay and report measured performance. Do not redesign the surface or add new gameplay systems.",
        "phases": [
          {
            "id": "cave-visual-1",
            "title": "Phase 1 — Cave rendering foundation — natural rock floors, walls & void",
            "items": [
              "Inspect the current underground generator, layer renderer, tile IDs, projection helpers, seeded room/tunnel layout, walkability, elevation, props, minimap and save logic before changing anything. Record screenshots and performance for a representative cave. The existing registered export uses tile 7 as walkable cave floor, but the live build may differ: use its actual authoritative cave mask rather than hardcode this assumption.",
              "Replace the flat teal diamond floor and near-black background from the owner's screenshot with a proper cutaway alien cave. Preserve the existing steep isometric/top-down camera, zoom, world coordinates and room/tunnel geometry. The lighter area in the original screenshot is playable ground; the dark area is non-walkable void, not water or another biome. The target concept uses naturally fractured slate-blue rock floors, irregular rocky perimeter faces, subtle bevels, deep black surrounding void and strong depth.",
              "Build a shared cave visual renderer on the existing canvas/rendering pipeline. Derive boundary edges, inner/outer corners and junctions from the real walkability mask; use deterministic seeded art variants, cached textured floor tiles, clustered irregular stone shapes, wall-top highlights, exposed rock faces and contact shadows. Avoid visible square/diamond checkerboards, repeated identical outlines and straight uniform walls. Organic-looking silhouettes must stay visually consistent with actual traversable area.",
              "Use a few reusable floor, wall and rubble sprite/material families, procedural pre-rendered atlases or cached chunks rather than expensive per-frame detailed geometry. Keep north/back wall faces and front-facing foreground edges visually coherent; fade or lower foreground art when it obscures the player. Do not convert the game to true 3D or alter collision, pathing, cave seed, room IDs, entry/exit or current progression.",
              "Acceptance: the same cave seed has the same routes, objects and exits before/after; walkable edges read clearly; all tunnel corners render cleanly; no visible gaps at tile boundaries or frame flicker. Test at normal gameplay zoom and at least one narrow tunnel and large chamber. Stop here for visual review before adding props."
            ]
          },
          {
            "id": "cave-visual-2",
            "title": "Phase 2 — Fungal Abyss — reusable environmental art & floor detail",
            "items": [
              "Use the concept image as the art target: a dark alien cavern with charcoal/slate rock, restrained teal and violet bioluminescence, luminous fungi and small contrasting amber accents. Retain a steep gameplay-oriented camera and attainable detailed 2.5D sprite/cached-canvas quality, not cinematic perspective or a demand for photorealistic 3D.",
              "Create a reusable CaveVisualCatalog or equivalent with stable art IDs, biome tags, sprite/atlas source, footprint, anchor, scale range, shadow, glow color, layering and optional occlusion behavior. Add several distinct reusable shapes for luminous mushrooms, glowroots, fungal fans, alien tendrils, hanging roots, moss, mineral clusters, wet rocks, gravel and stalagmites. Use seeded size/rotation/tint variants sparingly and preserve a coherent palette.",
              "Scatter noninteractive decoration in coherent clusters, especially near cave edges, recesses and corners, with open negative space in combat lanes and paths. Existing interactive glowroot, crystal, ore, chest and other props retain their IDs, quantities, behavior and visual distinction. Do not spawn harvestable objects or gameplay resources merely for decoration.",
              "Cache generated art and seeded placements by cave/room/chunk, not by frame. Reuse current depth sorting and fade/occlusion handling; keep decorative objects non-solid unless already part of gameplay. Acceptance: Fungal Abyss looks substantially richer, repeat visits are visually consistent, and players can distinguish scenery from loot and enemies."
            ]
          },
          {
            "id": "cave-visual-3",
            "title": "Phase 3 — Implied verticality, pools, ledges & geological features",
            "items": [
              "Create visual depth without changing simulation elevation or layout: layered rock strata, broken floor edges, dark recesses, rim shadows, stalactite silhouettes, damp seams and small cave-wall alcoves. Use the concept's rock ledges, luminous pools and chasm-like darkness as inspiration.",
              "Derive visual drops and fissures from existing non-walkable boundaries/void only. Do not paint a dangerous-looking hole across a traversable tile or create a decorative bridge that falsely suggests a route. Pools must be decorative on existing safe floor or clearly constrained to existing blocked areas; do not add new liquid collision, falling damage, traversal requirements or room connections in this visual pass.",
              "Make reusable visual-only geological feature modules: shallow wet-stone patches, small bioluminescent pools, layered cliff faces, mineral shelves, collapsed-looking recesses and optional trickle/waterfall edge effects where geometry supports them. Ensure the existing route remains readable in all directions.",
              "Use cached texture variations, cheap highlights and low-cost animated water ripples; avoid real-time reflection passes. Verify entry-to-objective-and-exit routes and collision parity on all tested tiers, with clear visual boundary contrast."
            ]
          },
          {
            "id": "cave-visual-4",
            "title": "Phase 4 — Distinct cave landmarks & existing sci-fi props",
            "items": [
              "Upgrade visual representations of existing caches, ladders, resource nodes, ancient seals, monoliths, expedition equipment and boss arenas where these exist in the live game. Preserve interactable anchors, footprints, IDs, rewards, quest state and activation logic.",
              "Create modular art families inspired by the reference: weathered expedition wreck panels, amber-lit field equipment, broken ancient technology, violet alien monolith fragments, luminous fungal nests, crystal clusters and mineral seams. Place purely decorative variants only in appropriate existing room roles without creating false objectives, new loot, enemies or quest chains.",
              "Make rooms identifiable by landmark silhouettes and controlled palette shifts instead of repetitive generic corridors. Reserve larger hero assets for significant existing encounters and objective rooms, avoid obscuring targets or ladders, and keep compact tunnels open. Use clearly different outlines or markers for actionable vs decorative items.",
              "Test existing interactions, targeting and objective completion before/after. Do not revise the completed campaign or create new gameplay progression; optional expansion content remains in Major Plan 2."
            ]
          },
          {
            "id": "cave-visual-5",
            "title": "Phase 5 — Atmospheric lighting, shadows & bioluminescence",
            "items": [
              "Build on the existing suit lamp and cave lighting rather than replacing the camera or global surface renderer. Establish a dark but legible ambient floor, soft lamp falloff, subtle local teal/violet fungal and crystal glow, and occasional warm amber pools of light around expedition equipment. Use the target concept's contrast between deep void, readable rock and small luminous accents.",
              "Use cheap cached radial gradients/light sprites, pre-baked wall shading, localized glow and a bounded composite lighting pass. Avoid covering the entire screen in cyan haze; never require real-time shadow casting, ray tracing or full-scene reflections. Allow the player lamp to illuminate nearby terrain clearly.",
              "Add optional localized wisps, dust motes, slow fungal shimmer, cave drips and water ripple accents with strict visible particle budgets. Do not obscure enemy attacks, resource icons, labels or exits. Provide adjustable cave lighting/effects quality or reuse existing settings.",
              "Test both bright and darkest rooms at default zoom; ensure player, enemy silhouettes, hazards, ladder markers and interactions remain readable with effects disabled and enabled. Compare frame timing to the recorded baseline."
            ]
          },
          {
            "id": "cave-visual-6",
            "title": "Phase 6 — Spore pockets & hazard presentation (visual only)",
            "items": [
              "The green spore circles in the owner's original screenshot were not the focus of the concept image. Tackle them only after rock, scenery and lighting are established. Keep all existing hazard locations, damage radii, timing, resistance, avoidance rules and difficulty unchanged.",
              "Replace the visually repetitive bare rings with small clustered ground fungi, subtle green mist or drifting motes and a low-intensity edge cue that still matches the exact existing damage boundary. Show a clearly visible warning outline on approach, scanner use or active exposure where suitable. Never hide a dangerous zone under decorative art.",
              "Apply the same reusable visual language to other existing cave hazards if present in the live build; do not introduce new hazard mechanics or alter surface hazards. Keep labels legible and avoid stacks of repeated floating text, especially in adjacent spore zones.",
              "Test entering/exiting known hazard boundaries, damage and resistance behavior, overlapping zones, low effects settings and combat clarity. Hazard gameplay must match the original."
            ]
          },
          {
            "id": "cave-visual-7",
            "title": "Phase 7 — Shared biome visual profiles & cave identity",
            "items": [
              "Inspect the existing cave definitions, difficulty tiers, room roles and campaign locations in the live build. Attach reusable visual profiles to those existing IDs, not new caves or replacement layouts. Keep Fungal Abyss as the reference profile and adapt other caves only where their existing lore/content supports it.",
              "Create data-driven biome profiles for floor/wall palettes, tile variation, prop weights, glow colors, moisture, local effects and landmark art. Example visual directions, only if suitable for existing caves: glowroot/fungal grotto, crystal-rich hollow, collapsed ancient ruins, damp caverns and deep alien growth. These are art presets, not new cave content or progression.",
              "Share the same cached asset toolkit, edge-mask renderer, depth sorting and lighting. Distinguish starter, hard and endgame environments through art density, contrast and signature shapes, not new enemies, difficulty or rewards. Avoid making every cave identical or every tile saturated with glowing objects.",
              "Test visual coverage for all existing cave tiers including the final campaign area, with a safe default for unknown definitions; preserve seeds, routes, ladders, boss triggers and minimap. Future optional cave packs should be able to pick a visual profile without bespoke render code."
            ]
          },
          {
            "id": "cave-visual-8",
            "title": "Phase 8 — Final polish, performance & completed-campaign regression",
            "items": [
              "Compare before/after captures at identical seed, zoom and camera position to the supplied basic screenshot and Fungal Abyss concept. Aim for substantially richer rock depth, textured natural floors, coherent props and localized lighting while maintaining attainable browser-game rendering performance and legibility.",
              "Profile representative small, large and densely decorated caves. Measure FPS/frame time, rendering/simulation time, cached chunk/atlas memory and visible draw/particle counts as available. Reuse seeded cached art, viewport culling, bounded caches, pooled effects and graphics presets; invalidate caches only when needed and release cave-specific resources on exit. Do not add unnecessary dependencies.",
              "Verify depth sorting and foreground fading, minimap consistency, pointer targeting, collision parity, route connectivity, ladders, loot, combat, boss mechanics, story triggers, save/reload and return to surface. Check previously completed campaign progression and old saves are not reset or duplicated; do not alter the surface art or existing content.",
              "Test offline export startup and cave rendering where practical; record real tests and remaining limitations. Keep the final visual system modular and documented so Major Plan 2's optional cave packs reuse it. No gameplay expansion, new progression gates or mandatory camera change in this pass."
            ]
          }
        ]
      },
      {
        "id": "fractured-optional-content-v1",
        "title": "Major Plan 2 — Optional Survival & Expedition Expansions",
        "description": "24 smaller optional updates to pepper in during or after development: more dinosaurs, wildlife, caves of different difficulties, legendary guardians, equipment, base construction, taming, automation, exploration and atmosphere. None is required for main victory.",
        "preamble": "Build upon the current Fractured Horizons v4.0 survival game rather than recreating it. Preserve Dr. Ilsa Vane, Meridian, Kepler-141e, the isometric procedural art, WASD/mouse and touch, seeded 1024×1024 streamed world, existing biomes, items, recipes, wildlife/dinosaurs, structures, weather, research, grazer companion, inventory, Directives, Expedition Index, old world profiles, UID diffs and export/import. Make a long-playing futuristic ARK-inspired survival adventure: establish a home, harvest, hunt, tame, craft, explore, prepare and tackle increasingly dangerous expeditions. Easy-to-understand controls and systems, depth through preparation, mastery and abundant content. Preserve quiet exploration and independent wildlife. No AAA scope, complex genetics, elaborate survival meters, compulsory micromanagement or mandatory speedruns. Reuse modular catalogues and the same engine; avoid changing procedural generation of existing worlds. Implement only the selected phase, test affected systems and preserve standalone HTML. Treat this as a focused optional content update. Respect main campaign prerequisites and the shared cave, encounter, mobility and story foundations. Add a small content batch rather than every possible example, preserve old seeds and saves, never alter required story gates or ending, and never duplicate a main-game system. If a foundation is missing, defer the dependent content. Keep optional expansions optional.",
        "phases": [
          {
            "id": "flora-fauna",
            "title": "Update 01 — Alien flora & environmental detail pack",
            "items": [
              "Add 3–5 new biome-specific harvestable or decorative alien plants (luminous fern, hanging spore pods, giant mushrooms, twisted ash trees, crystal reeds). Reuse prop, sprite cache and item catalogues; only add material IDs if they have a real recipe use.",
              "Keep the sparse world and old seed/UID identities; new content uses a separate deterministic placement stream on valid empty tiles or unexplored chunks. Include clear harvest cues, silhouettes and Codex entries.",
              "Test collision, harvesting, regrowth, migration and rendering cost."
            ]
          },
          {
            "id": "dinosaurs",
            "title": "Update 02 — More dinosaurs & prehistoric giants",
            "items": [
              "Add 2–4 dinosaur species or variants with distinctive silhouettes and habitats: armored herbivore, towering longneck, crested predator or fast pack hunter. Reuse CTYPES, ecology, spawn and loot systems.",
              "Use existing dino hide, claws, scutes, eggs and fangs where possible. Peaceful herds graze and flee, territorials defend and leash, predators stalk with readable tells; do not make all dinosaurs aggressive.",
              "Tune local spawn limits and existing difficulty; test tame compatibility, collision, research and no early apex ambush."
            ]
          },
          {
            "id": "wildlife-research",
            "title": "Update 03 — Wildlife observation & research pack",
            "items": [
              "Extend existing RESEARCH and Lab with 3–5 species studies, including observation of peaceful animals, sample collection and existing resource inputs. Add small useful recipe unlocks, not an extra XP currency.",
              "Offer nonlethal observations/sample sources when feasible and practical rewards such as forage guidance, medicine or habitat-specific protection. Use current journal discoveries and saved research flags.",
              "Verify all requirements and unlocks, single payouts, companion interaction and migration."
            ]
          },
          {
            "id": "tames",
            "title": "Update 04 — Companion and mount variety",
            "items": [
              "Prerequisite Main Phase 8. Add 1–2 bondable species per update: a hauling herbivore, scouting animal, or modest protective dinosaur. Reuse role, bond, follow/stay, parking and mount system.",
              "Use species-appropriate simple feeding/research conditions and capped active companions. Give roles distinct value without breeding, genetic stats or mandatory grinding.",
              "Preserve unique animal identity, cargo and location; test save, death, cave exclusions and dismount safety."
            ]
          },
          {
            "id": "biomes",
            "title": "Update 05 — Surface biome & landmark variety",
            "items": [
              "Add 1–2 optional sub-biomes at a time: alien marsh, fossil canyon, luminous grove, black glass plain or coastal cliffs. Prefer biome variants over replacing the generated 1024² world.",
              "Give distinct palette, terrain, props, resources and wildlife. Maintain walkable connections, sparse vistas and stable old-world placements; do not move campaign objectives or change old seeds.",
              "Test reachable routes, resources, map legend, streaming and hazards."
            ]
          },
          {
            "id": "surface-pois",
            "title": "Update 06 — Wrecks, field camps & Old Ones' sites",
            "items": [
              "Add 4–6 seeded optional POIs: wrecked rover, research shelter, fallen communication mast, sealed supply capsule, giant fossil, ancient listening station. Use shared landmark discovery and one-time loot catalogue.",
              "Give clear silhouettes, small lore variations and themed practical rewards. Some are peaceful salvage, others guarded; no obligatory story clues behind RNG.",
              "Verify seeded UID stability, opened caches, full pack, scanner and journal."
            ]
          },
          {
            "id": "easy-caves",
            "title": "Update 07 — Small cave expedition pack",
            "items": [
              "Prerequisite Main Phase 5. Add 2–3 optional short natural caves with distinct authored/modular layouts, materials and wildlife: glowcap hollow, ore fissure, fossil den.",
              "Include recognizable entrances, fog map, practical loot, clear return and one small challenge; avoid obligatory bosses in every cave. Use existing cave instance system and preserve unique states.",
              "Test routes, layer transitions, death, reload, harvesting and one-time caches."
            ]
          },
          {
            "id": "hard-caves",
            "title": "Update 08 — Hard cave expedition pack",
            "items": [
              "Prerequisites Main Phases 5 and 9. Add one or two substantial optional high-tier caves per update, such as fungal abyss, obsidian labyrinth, crystal catacombs or abandoned research bunker.",
              "Each has multiple connected chambers, distinctive hazards, rare resources, useful shortcuts and a unique miniboss or major guardian. Encourage preparation and return trips; no arbitrary timers or required campaign keys.",
              "Reuse existing attack modules, maps, state and loot. Test multiple loadouts, safe retreat, deep save/reload, progression impact and performance."
            ]
          },
          {
            "id": "legendary-caves",
            "title": "Update 09 — Legendary deep caves & endgame ruins",
            "items": [
              "Prerequisite Main Phase 10 and tested endgame gear curve. Add one optional very large deep complex at a time, with a distinctive environment, 3–5 significant sections, staging choices and a unique apex guardian.",
              "Give major rare sidegrade blueprint or display trophy, not a universally superior item or extra required story seal. Difficulty should exceed standard hard caves through navigation, hazards and learnable attack sequences.",
              "Preserve completed campaign; test supply feasibility, checkpoints, repeat visits, unique reward and multi-session save."
            ]
          },
          {
            "id": "cave-life",
            "title": "Update 10 — Underground ecology & cave hazards",
            "items": [
              "Add 2–4 cave-only species or variants per update: luminous bats, tunneling arthropods, blind stalkers, crystal shell creatures, fungal grazers. Reuse local spawn and behavior modules; keep quiet pockets.",
              "Add one readable optional hazard (spore vent, periodic crystal discharge, heat plume or falling debris with warning). Use existing suit modules, avoid new meters and ensure traversable safe routes.",
              "Integrate Codex, research, cave loot and instance persistence. Test visibility and attack counterplay."
            ]
          },
          {
            "id": "boss-hunts",
            "title": "Update 11 — Apex hunts & legendary boss pack",
            "items": [
              "Prerequisite Main Phase 9. Add one or two optional named apex encounters per pass: giant dinosaur, chitin titan, ancient siege machine or shore leviathan. Use unique territories/den locations and reusable encounter definitions.",
              "Give 2–4 readable phases with distinct charge, sweep, slam, beam or projectile sequences as appropriate; use heavy sound and distinct silhouettes. Optional reward is a sidegrade or trophy, not a required campaign flag.",
              "Test fair dodge routes, melee/ranged balance, retreat, death, persistence and loot."
            ]
          },
          {
            "id": "weapons",
            "title": "Update 12 — Futuristic weapon & tool pack",
            "items": [
              "Add 3–4 alternatives per pass: scatter pulse gun, precision rail carbine, charged arc weapon, shock staff or improved mining drill. Use existing tool/gun IDs, cells and attack APIs.",
              "Differentiate damage, cycle, range, energy/cell use and harvest tier; no universal best weapon, unnecessary ammo types or random affixes. Preserve existing tool gates and earlier equipment.",
              "Add comparison and sources in Codex; test on ordinary wildlife and bosses, input, recipes and save."
            ]
          },
          {
            "id": "armor",
            "title": "Update 13 — Armor, modules & expedition equipment",
            "items": [
              "Add 3–5 sidegrades using existing suit and mod slots: cave lamp module, spore-resistant rig, light scout armor, insulated plate, efficiency module. Do not add a complex body-part durability or socket system.",
              "Use meaningful tradeoffs and existing minerals, biological materials and rare boss tokens. Make choices clearly readable in tooltips; ensure armor/hazard stacking stays bounded.",
              "Test hazard protection, damage, recipes, equipment swapping and campaign readiness."
            ]
          },
          {
            "id": "crafting",
            "title": "Update 14 — Crafting, resource & material recipes",
            "items": [
              "Add a small set of material uses and 3–6 recipes per pass. Prioritize underused existing ores/biological drops and useful cave rewards before new resources. Maintain immediate handcrafting and nearby crate transactions.",
              "Optional recipes provide alternatives for energy cells, supplies, building materials or gear; avoid circular dependencies, unlimited material loops and multi-step grind.",
              "Use ITEM_SOURCES, ITEM_USES and Codex; test cost, output, full storage, alternate routes and old saves."
            ]
          },
          {
            "id": "building",
            "title": "Update 15 — Base construction & decoration pack",
            "items": [
              "Add 4–8 modular pieces: stronger wall, roof/awning, corner, doorway, observation tower, colored lights, furniture or trophies. Reuse BUILDINGS, placement, rotation, collision, repair and dismantle.",
              "Keep actual walkability, sightlines and existing camp/storage behavior. Decorations should not grant unlimited stacked bonuses; cave placement remains restricted to allowed alcoves.",
              "Test previews, repeat placement, touch, repairs, refunds, stored loot, save and nearby structures."
            ]
          },
          {
            "id": "automation",
            "title": "Update 16 — Optional power & small-scale automation",
            "items": [
              "Expand Phase 7's simple power foundation or add it if deferred: solar/crystal collectors, batteries and radius coverage. Existing unpowered buildings remain usable. Add one or two powered machines per batch, such as ore processor, greenhouse or limited extractor.",
              "Use bounded queues, finite input/buffers, valid deposits, clear rates and coarse distant update policy. No full factory/logistics game, offline infinite production or duplicate output.",
              "Test power loss, full buffers, interrupted craft, material conservation, dismantle, old saves and performance."
            ]
          },
          {
            "id": "farming",
            "title": "Update 17 — Farming, cooking & habitat improvements",
            "items": [
              "Extend hydro plots and greenhouse with 2–4 new growable existing plants or food recipes, e.g. glowcaps, prismfruit, herbs or preserved travel meals.",
              "Use current food/health/energy and weather systems; improve crop previews and harvest convenience. Avoid many spoilage meters or mandatory watering chores.",
              "Test rain boost, safe growth, harvesting, resource costs, save and base supply balance."
            ]
          },
          {
            "id": "mobility",
            "title": "Update 18 — Rovers, trails & remote expedition outposts",
            "items": [
              "Prerequisite Main Phase 8 mobility/relay foundation. Add one optional rover variant or mount accessory, useful trail pieces, outpost survey relay or cargo rack.",
              "Preserve walking, elevation and collision; no arbitrary teleport or vehicle required to access campaign. Use existing energy cells/materials and simple cargo/storage rules.",
              "Test parking, load, relay links, cave boundaries and destroyed or blocked vehicles."
            ]
          },
          {
            "id": "events",
            "title": "Update 19 — Rare world events & optional side operations",
            "items": [
              "Add 3–5 optional seeded or state-driven events: stranded survey drone, fallen supply pod, nest migration, distressed automated beacon, rare meteor deposit or short local defense.",
              "Use existing weather, journal, POI and defense systems; clear conditions, limited frequency and choice to ignore. No random destruction of established base or required campaign changes.",
              "Persist unique reward/state, allow ordinary exploration between events and test reload/retreat."
            ]
          },
          {
            "id": "faction-stories",
            "title": "Update 20 — Meridian survivor logs & ancient mini-stories",
            "items": [
              "Prerequisite Main Phase 1. Add one small 3–5-step optional arc per pass, e.g. lost xenobiology team, abandoned crew shelter, ancient ecological survey or mysterious repaired scout.",
              "Use existing campaign catalogue/terminal/journal foundation, short messages and reachable sites. Reveal planet lore without contradicting the Custodian ending or introducing compulsory story gates.",
              "Reward practical supplies, blueprint or journal achievement; test old completed worlds and one-time rewards."
            ]
          },
          {
            "id": "weather",
            "title": "Update 21 — Weather, atmosphere & local hazards",
            "items": [
              "Extend existing four weather modes and hazard protection with one or two distinct optional events per update: aurora, distant thunder, volcanic tremor or luminous mist. Keep Crash Basin safe and reduced-effects setting.",
              "Use cached visuals, subtle environmental sounds, clear warnings and bounded damage, with appropriate cave exclusion. Do not add meters or unavoidable death spirals.",
              "Test weather persistence, protection, performance, sound mute and visual clarity."
            ]
          },
          {
            "id": "journal",
            "title": "Update 22 — Expedition journal, collections & long-term goals",
            "items": [
              "Extend current Expedition Index, Lab, Journal, maps and campaign completion record with optional collections: cave surveys, rare fauna, apex trophies, ruin logs and unique gear.",
              "Provide useful discovery hints and attainable milestones without daily chores, compulsory total completion or fabricated legacy stats. Add display trophies if building pack exists.",
              "Persist per-world progress; avoid duplicate claims and test large journals, old worlds and completed campaign."
            ]
          },
          {
            "id": "qol",
            "title": "Update 23 — Inventory, map & expedition quality of life",
            "items": [
              "Improve existing inventory sorting, nearby storage, searchable fabrication, tooltips and map with compact filters, cave entrance list, gear comparison, supply checklist and named waypoints.",
              "Keep same interface and controls. Show actual cost and stock, preserve scroll/focus, no duplicate deductions; avoid new permanent HUD buttons unless needed.",
              "Test keyboard/touch, full inventory, large base, cave layer, saves and profile import."
            ]
          },
          {
            "id": "audio",
            "title": "Update 24 — Ambient sound, combat feedback & polish",
            "items": [
              "Enhance current synthesized SFX with distinct cave echoes, distant dinosaur calls, wind/forest ambience, mechanical guardian hum and deep boss charge sounds. Keep quiet intervals, bounded polyphony and mute/reduced-effects controls.",
              "Add readable impact, damage, lighting and boss transitions with cached effects and no obstructive shake. Use restrained atmospheric visuals and preserve art identity.",
              "Run targeted regression for current main progression, save, standalone offline, performance and content balance."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "stellar-forge",
    "title": "Stellar Forge",
    "category": "Simulation",
    "description": "Build an interplanetary idle empire: mine and refine resources, manage colonies and fleets, and launch science expeditions.",
    "file": "games/stellar-forge-offline.html",
    "theme": "forge",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Build a persistent idle empire across the Foundry Reach and Andromeda Veil. Manage mining, manufacturing, science, fleets, settlements, defense, trade and megastructures.",
    "contents": [
      {
        "title": "Empire & systems",
        "items": [
          "Nine systems across two galaxies — Charter systems, probe planets and survey anomalies.",
          "Mining logistics — Drones and freighters; unlocked systems produce while you browse.",
          "Offline progress — Autosave and up to 16 hours of offline simulation."
        ]
      },
      {
        "title": "Industry & research",
        "items": [
          "114 goods and 92 recipes — Five tiers of resources and components.",
          "Four facilities — Smelters, machine shops, assemblers and fabricators.",
          "70 technologies — Mining, logistics, metallurgy, science, trade and megastructures."
        ]
      },
      {
        "title": "Science & fleet",
        "items": [
          "42 discoveries — Expeditions, scientists, equipment and sealed outcomes.",
          "31 vessel designs — Build, name, level and assign ships; museum collections."
        ]
      },
      {
        "title": "Civilization & defense",
        "items": [
          "Planetary settlements — Outposts to ecumenopolis; food, water, energy, jobs and happiness.",
          "Five planetary specializations — Mining, agriculture, industry, fortress and research.",
          "Overwatch — Four alien factions, patrols, sensors, defense platforms and shields."
        ]
      },
      {
        "title": "Trade & legacy",
        "items": [
          "Five markets — Prices, contracts, trade agreements and standings.",
          "Eight megastructures — Staged engineering projects.",
          "Archive and rebirth — Seven eras, five advancement paths, relics, legacy perks and Nova Cores."
        ]
      }
    ],
    "infoStats": [
      {
        "value": "9",
        "label": "Star systems"
      },
      {
        "value": "114",
        "label": "Resources & goods"
      },
      {
        "value": "31",
        "label": "Ship designs"
      },
      {
        "value": "8",
        "label": "Megastructures"
      }
    ],
    "cover": "assets/covers/stellar-forge.webp"
  },
  {
    "id": "rts-movement-lab",
    "title": "RTS Movement Lab",
    "category": "Simulation",
    "description": "Test real C# army movement algorithms with deterministic scenarios, live diagnostics and comparative benchmarks.",
    "file": "games/rts-movement-lab.html",
    "theme": "movementlab",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "Benchmark C# movement algorithms with deterministic scenarios and independent optimization toggles.",
    "contents": [
      {
        "title": "Simulation",
        "items": [
          "Versioned backends — Frozen A0–D0, corrected baselines and experiments for shared intelligence, cruising, cell activity, staggered decisions, corridors and sleeping.",
          "Combination lab — Independently toggle optimizations against the B1 grid baseline."
        ]
      },
      {
        "title": "Benchmarks",
        "items": [
          "Scenarios — Army sizes, footprints, seeds and obstacles.",
          "Diagnostics — Tick timings, scaling, quality metrics, overlays and JSON/CSV exports."
        ]
      },
      {
        "title": "Runtime",
        "items": [
          "C# WebAssembly — Runtime loader may need internet access; inspect C# source and save experiment settings."
        ]
      }
    ],
    "cover": "assets/covers/rts-movement-lab.webp"
  },
  {
    "id": "terra-ascendant",
    "title": "Terra Ascendant",
    "category": "Simulation",
    "description": "Guide humanity from Earth into the orbital era, balancing industry, resources, society and scientific progress.",
    "file": "games/terra-ascendant-offline.html",
    "theme": "terra",
    "updatedAt": "2026-12-08T06:51:00Z",
    "summary": "Guide an entire civilization from Earth in 2026 toward a mature Solar System economy. Terra Ascendant is a large incremental strategy simulation where mines, power grids, factories, public services, spacecraft, colonial industries, trade routes and security forces form interconnected systems. Progress from basic food and electricity to reusable rockets, orbital infrastructure, populated worlds, fusion fleets, megastructures and preparations for interstellar exploration. The challenge is not simply accumulating resources but keeping a growing civilization supplied, prosperous, resilient and productive. This December 8 offline build bundles 53 source modules.",
    "contents": [
      {
        "title": "Civilization & progression",
        "items": [
          "Earth in 2026 — Begin with basic industry and advance through an increasingly sophisticated spacefaring economy.",
          "Population and jobs — Expand housing, food, water and employment to sustain growth, tax income and productivity.",
          "Living Earth — Manage education, healthcare, infrastructure, happiness, demographics, pollution and regional development.",
          "Time controls — Pause or accelerate the simulation and inspect planetary vital signs."
        ]
      },
      {
        "title": "Industry & resource chains",
        "items": [
          "Resource definitions — Raw ores, fuels, agricultural goods, concentrates, alloys, chemicals, electronics and advanced spacecraft components.",
          "Earth building definitions — Fourteen industry sectors spanning extraction, farming, energy, processing, manufacturing, society, science, storage, space and defense.",
          "Integrated production — Feed ore beneficiation into smelting, refining and increasingly specialized factories.",
          "Power and bottlenecks — Manage grid shortages, prioritized production, paused facilities and building upgrades.",
          "Smart trade — Sell a share of surplus production while protecting essentials, manufacturing demand, contracts and project reserves."
        ]
      },
      {
        "title": "Science & orbital development",
        "items": [
          "Technologies — Research industrial efficiency, materials, energy, public services, spaceflight and advanced propulsion.",
          "Mission catalogue entries — Sounding tests, reusable flights, satellites, resupply, station construction and increasingly advanced destinations.",
          "Space stations — Assemble six module types, including habitation, laboratory, solar array, docking, storage and manufacturing.",
          "Shipyard — Follow part-by-part construction requirements for plating, tanks, engines, avionics, fuel and life support; jump to missing component producers."
        ]
      },
      {
        "title": "Colonies & planetary civilizations",
        "items": [
          "Shared settlement pipeline — Reconnaissance, robotic landing, cargo delivery, crewed missions, bases, resource extraction and cities.",
          "Townships and districts — Develop housing, universities, hospitals, industry, transit and civic buildings in growing off-world settlements.",
          "Specialization — Focus worlds on agriculture, refining, manufacturing, science, tourism or defense; exploit local opportunities.",
          "Colonial industry — 31 off-world building definitions support local mining, ice refining, alloy production, fabrication, energy and recycling.",
          "Planetary environments — 12 environmental project definitions extend domes and shielding toward closed ecosystems and terraforming."
        ]
      },
      {
        "title": "Interplanetary logistics",
        "items": [
          "Freighter network — Commission shuttle, hauler, freighter and fusion-powered transport classes for different routes and distances.",
          "Cargo manifests — Set exports, imports, reserves and transport intervals; supply essentials and return locally produced goods.",
          "Regional infrastructure — Build depots, warehouses and hubs to support a larger connected economy.",
          "Automation — Auto-fill cargo, balance routes and dispatch available transport capacity as demand changes."
        ]
      },
      {
        "title": "Spacecraft & fleets",
        "items": [
          "Generational spacecraft — Advance from early chemical rockets to nuclear and fusion propulsion.",
          "Outfitting — 34 module definitions include engines, sensors, cargo bays, power systems, shielding and other advanced equipment.",
          "Active hulls — Commission, outfit, overhaul and retire ships, with maintenance, experience and service records.",
          "Planetary Overwatch — Build coverage and readiness, commission patrol forces, investigate contacts and respond to threats using deployment stances."
        ]
      },
      {
        "title": "Security & separatists",
        "items": [
          "Installation security — Guard industrial clusters, stations, colonies and frontier installations through eight local protection tracks.",
          "Threat management — Defend against raids, piracy and frontier contacts; hardening and emergency systems reduce losses from hazards.",
          "Eight separatist faction definitions — Luna Free State, Ares Compact, Ceres Commons and other movements have distinct territories and political grievances.",
          "Local assignments — Patrol hulls posted to a site or route are removed from the global screen; escorts protect cargo from piracy skim."
        ]
      },
      {
        "title": "Economy & infrastructure reliability",
        "items": [
          "Living market — Corporate demand, changing commodity prices, delivery contracts, investment dividends and policy programs.",
          "Industrial resilience — Wear and recoverable faults affect factories, warehouses, stations, logistics and field installations.",
          "Maintenance — Prioritize automatic repair budgets, consume manufactured parts and perform scheduled or emergency overhauls.",
          "Economic interdependence — Maintain stockpiles and production reserves so growth in one system does not starve others."
        ]
      },
      {
        "title": "Megastructures & frontier",
        "items": [
          "Ten staged megaproject definitions — Construct major infrastructure such as Meridian Orbital Shipyards, Tycho Mass Driver, Clarke Elevator and Island Three Habitats.",
          "Staged construction — Reserve material flows, supply workforce and energy, and assemble progressively larger project stages.",
          "Frontier probes — Four probe designs explore the heliopause, interstellar medium, distant stars and Oort Cloud.",
          "Interstellar preparation — Develop long-range infrastructure and vessel capabilities within the late Solar System progression."
        ]
      },
      {
        "title": "Daily operations & reference tools",
        "items": [
          "Daily operations — Rotating delivery work, civilization milestones and a game-calendar scheduler provide shorter objectives.",
          "Advisor — Recommended construction and bottleneck guidance highlight missing inputs and infrastructure issues.",
          "Content Codex and handbook — Browse the extensive catalogues and walkthroughs for major systems.",
          "Persistence and offline simulation — Continue a saved civilization and receive bounded offline progression, with safeguards against excessive losses."
        ]
      }
    ],
    "cover": "assets/covers/terra-ascendant.webp",
    "ideas": [
      {
        "id": "prestellar-visual-refinement-01",
        "title": "Pre-Interstellar — Living Solar System & Visual Refinement",
        "description": "Recommended next: make the existing civilization visible and interactive, without expanding its economy or leaving the Solar System. Reuse the Earth fullscreen globe/flat-map pattern, existing canvases, shipSVG, megaproject and technology data. Eight focused passes; no new currencies or duplicate simulation.",
        "phases": [
          {
            "id": "visual-01",
            "title": "VIS-01 — Shared visual foundations & mission-control polish",
            "items": [
              "Inspect createEarth, the fullscreen Earth globe/flat-map overlays, createWorlds, createSystemMap, createLogisticsMap, existing SVG helpers and renderAll before editing. Keep the current mission-control theme and text/list management as the default or an easily accessible alternative. Add shared selectable visual views, zoom/pan/reset, touch-friendly hit testing, tooltips and inspector drawers with real data-goto-item navigation.",
              "Establish a lightweight reusable SVG/Canvas2D visual asset registry: industrial buildings, modules, spacecraft parts, habitats, docks, infrastructure, icon badges and procedural surface backgrounds. Use stable IDs, deterministic variants and distinct silhouettes; no remote assets or mandatory 3D engine. Build reusable render layers and legend/status conventions (operating, starved, paused, damaged, locked, complete).",
              "Render actual state through read-only projections, with stable selection and camera state. Keep UI animation separate from simulation, never consume resources or roll outcomes in a renderer. Cache static art, cap DPR and marker counts, pause hidden views and dispose of observers/RAF handlers on navigation or hot reload. Account for renderAll's periodic structural rebuild; do not destroy an active visual view on every refresh.",
              "Improve hierarchy and readability: compact KPI strips, clear status chips, meaningful negative/positive colors plus labels, collapsible detailed text, consistent empty states, focused next-action controls. Preserve existing cards, search, preferences, saves and keyboard/touch controls. Test low-end/mobile layout, pause, 4×, tab switches and offline startup."
            ]
          },
          {
            "id": "visual-02",
            "title": "VIS-02 — Factory network & living industrial complexes",
            "items": [
              "Add a visual/list toggle within Factory and reuse the resource inspector, planner, BUILDINGS, RESOURCE_MAP, actual operating rates and accounting. Create an interactive production-network view with extraction → beneficiation → smelting/refining → components → finished goods; allow selecting a resource or product to isolate its actual upstream/downstream dependencies.",
              "Render each building family as a recognizable modular illustrated facility (mine head, refinery tanks, smelter, assembly hall, power station, warehouse). Show owned counts, working throughput, utilization, power, stock and shortage states. Use sparse animated links or material packets only for real nonzero flows; explain shared resources and aggregate alternative recipes without inventing direct physical transfers.",
              "Click any facility/resource to inspect, build, upgrade, pause, change priority or jump to the existing planner via existing validated actions. Provide filter by sector, search, zoom-to-bottleneck and summary of most constrained inputs. Optional overview schematic, not a new physical placement/conveyor simulation.",
              "Use stable graph layout, collapse huge branches and cap visible nodes/animation. Verify mixed recipes, zero production, protected reserves, power starvation, maintenance and existing saves; all numbers must agree with accounting."
            ]
          },
          {
            "id": "visual-03",
            "title": "VIS-03 — Orbital station, launch complex & mission trajectories",
            "items": [
              "Extend stationHtml and existing Mission Control with an optional orbital construction scene. Use actual STATION_MODULES counts for habitation, labs, solar, docks, storage and manufacturing. Build a deterministic modular station layout with spine, docking nodes, radiators, panels, construction outlines and clickable modules; show incomplete/locked additions distinctly.",
              "Visualize genuine active mission countdowns and travel phases with a launch pad and Earth/orbit trajectory schematic. Use existing mission IDs, costs, timers, launch slots and completion state; do not simulate orbital physics or add automatic rewards. Distinguish schematic animation from exact positions and never depict a mission that has not launched.",
              "Click station modules to inspect their existing effects, caps, assembly requirements and maintenance; open real Assemble and mission actions. Display logistics arrivals and station inventory only when supported by actual state. Include a compact mission timeline and completed mission highlights.",
              "Test no modules, capped modules, many active missions, completed/offline flights, failed missions, pause and save/reload. Keep one reusable renderer, static fallback and existing cards."
            ]
          },
          {
            "id": "visual-04",
            "title": "VIS-04 — Planetary surface maps, colonies & metropolitan skylines",
            "items": [
              "Build on createWorlds, the Solar System map and the Earth globe/flat-map UI. Add an optional fullscreen planet inspector with globe, schematic surface map and local infrastructure layers for existing destinations; reuse body visual data for terrain colors, atmospheric haze, ice, craters and gas-giant/cloud or belt-appropriate views.",
              "Show a deterministic colony scene evolving through the existing eight stages: survey markers, robotic lander, cargo pad, crewed outpost, habitat cluster, industrial settlement and city skyline as actual progression permits. Map existing township/district counts, colonial industries, environmental projects, security sites and depots onto aggregate visual markers; never invent individual settlements or exact coordinates where the simulation has none. Label schematic sites explicitly.",
              "Click markers to show local supply, condition, population, construction, industry and real actions through existing colony, metro, environment and logistics views. Provide toggles for infrastructure, resources, habitable zones, threats and trade; include a useful compact list and unambiguous legends.",
              "Add body-specific reusable visual kits for airless rocks, Mars-like worlds, ice moons, gas giants/orbital facilities and small bodies. No terrain simulation, new colonization mechanics or altered production. Test all body types, uncolonized worlds, stage changes, offline updates and mobile performance."
            ]
          },
          {
            "id": "visual-05",
            "title": "VIS-05 — Shipyard blueprints, fleet hangar & outfitting",
            "items": [
              "Upgrade existing silhouette/shipSVG and Shipyard parts planner, Fleet programme, Roster, Outfitting and Hangar collection; do not replace their underlying catalogues. Create richer modular SVG spacecraft art with recognizable class shapes, generation-specific engines, cargo pods, weapon mounts, sensors, radiators and hull details. Namespace SVG gradient/clip IDs per instance to avoid cross-card collisions.",
              "Add an inspectable blueprint with component regions linked to directBOM/fullRawBOM, quota, actual missing materials and producer links. Distinguish schematic parts required for construction from fitted modules on an active hull; only show equipped modules as equipped. Where assembly progress is not tracked per hull, use existing component coverage rather than inventing a construction timer.",
              "Provide fleet hangar visual cards with actual class, service condition, assignments, readiness, experience, fitted modules and service history. Click module slots to invoke existing fitting controls; show condition overlays and grounded/in-service states without inventing component-specific damage. Make fleet assignment and repair links easy to find.",
              "Keep art data-driven and reusable for future interstellar hulls. Test multiple identical ships, prototype restrictions, assigned/retired hulls, fitting, mobile list fallback and save/reload."
            ]
          },
          {
            "id": "visual-06",
            "title": "VIS-06 — Research constellation & civilization timeline",
            "items": [
              "Extend techChain, techPathHtml, TECHS, TECH_GROUPS, scheduler and goal tracker into a genuine zoomable prerequisite graph. Group nodes by branches/era, share cross-branch prerequisites, show researched/available/short-RP/cap-blocked/locked states, and highlight a selected goal's dependency path.",
              "Selecting a node reveals its cost, effects, prerequisites, real unlocks and existing research/queue/track actions. Add search, fit-to-branch, filters and a compact list alternative. Avoid duplicate technologies, misleading inferred prerequisites or automatic research not explicitly requested.",
              "Add a civilization timeline in the existing briefing or system area showing actual achieved milestones and current era, including early launches, colonies, megastructures and Ark readiness. Use existing achievement/history data; if adding timestamp capture, migrate safely and label unknown historic dates rather than fabricating them.",
              "Cache graph positions and render only relevant nodes at low zoom. Test cyclic/missing requirement guards, research cap, saved goals, paused UI and touch controls."
            ]
          },
          {
            "id": "visual-07",
            "title": "VIS-07 — Tactical Overwatch, separatist activity & traffic overlays",
            "items": [
              "Extend existing system/traffic maps with an optional Overwatch tactical view, using real ZONES, active threats, zoneDefense, surveillanceCoverage, installation sites and exclusive patrol/escort assignments. Show defense coverage by zone, threat countdowns, investigation status and current assignments with clear legends; no fictitious exact enemy locations or combat outcomes.",
              "Click a zone/contact/site to inspect threat kind, actual risk window, defense and mitigation, assigned hulls, readiness and available existing response actions. Show separatist political grievances separately from hostile incidents and clearly distinguish civilian traffic from threat markers.",
              "Add selectable overlays for logistics, installations, patrols, threats and local security. Reuse existing actual route progress and counts, avoid creating duplicate route simulators or giving assigned ships additional coverage. Display missing/stale data honestly; provide reduced-motion and compact list fallback.",
              "Test zero coverage, overlapping zones, active investigations, offline-resolved incidents, stationed escorts, grounded ships and simultaneous traffic. Keep maps readable with clustering and no new combat mechanics."
            ]
          },
          {
            "id": "visual-08",
            "title": "VIS-08 — Megastructure assembly, Meridian Ark showcase & final visual QA",
            "items": [
              "Replace generic megaSVG progress-ring art with distinct staged schematic scenes for existing megaproject definitions: mass driver, orbital shipyard, elevator, habitats and other actual catalogue entries. Keep the existing progress display, costs, capacity, readiness gates and bonus formulas. Use completed stage IDs for visible physical sections and distinguish current partial progress.",
              "Create a larger interactive Meridian Ark construction showcase within Frontier using VESSEL's actual six stages (keel, spine, habitat ring, torch core, sail array, ark systems). Show construction scaffolds, completed components, pending material/crew/grid requirements and six readiness tracks; click sections to inspect real requirements and contribute using existing controls. The Ark remains in-system even when READY.",
              "Add restrained milestone presentation for genuine first-time completion (optional animation/audio, skip/reduced motion, no repeated celebration on reload). Use existing logs/history or one-time presentation flags, never double award. Keep all asset generation embedded/offline and reuse the visual registry.",
              "Perform a final end-to-end regression: standard Earth start, mature existing save, offline reload, full Earth/planet/ship/factory/map views, route/mission/assignment actions, performance at 1×/4× and mobile touch. Record real results; do not claim completion from source alone. No interstellar departure, no new economy or resetting saves."
            ]
          }
        ]
      },
      {
        "id": "earth-origins-optional-01",
        "title": "Optional Precursor — Earth Origins: The Industrial Age to Orbit",
        "description": "Separate new-game origin campaign, recommended after visual foundations. Begin on an industrializing Earth before the existing 2026 start, develop the modern civilization and hand off into the unchanged Solar System campaign. Existing saves and Standard 2026 start stay intact; no compulsory replay.",
        "phases": [
          {
            "id": "origins-01",
            "title": "ORIGINS-01 — Safe origin selection & Earth-only foundation",
            "items": [
              "Inspect newGame, load/import/save, offlineGains, resource/building/technology catalogues, Earth regions and existing mission gates. Add a new-campaign selection: Standard 2026 (unchanged default), Earth Origins (optional alternate historical-inspired scenario). Never show a blocking picker to existing valid saves; preserve save keys, import/export and standard reset semantics with explicit confirmation.",
              "Create a versioned origin scenario definition and independent bounded origin state (mode, stage, milestone flags, scenario calendar). Suggested setting: industrial Earth circa 1900, not prehistoric survival; history is alternate and dates may diverge. Avoid running the standard 2026 tick against incompatible starter data. Reuse shared resource IDs, building recipes, accounting and civic UI where valid; gate space, advanced corporations, frontier, separatists and off-world systems until standard handoff.",
              "Use a smaller early-game catalogue and appropriate starting population/industry, carefully balanced against actual engine scaling. Unlock basic power, iron/steel, agriculture, water, housing, education, transport and industry. Keep the accelerated simulation, existing globe/map and controls. Where current scale assumes modern Earth, isolate scenario scaling rather than change standard formulas.",
              "Verify new origin and standard starts, migration of old saves, save/import/export, pause, offline caps, reset and early shortages. No mandatory historical accuracy, warfare simulator or entirely separate economy."
            ]
          },
          {
            "id": "origins-02",
            "title": "ORIGINS-02 — Industrial growth, electrification & modern civilization",
            "items": [
              "Implement a compact data-driven milestone ladder: industrial infrastructure → electrification → mass manufacturing → public health/education → modern energy/chemicals/electronics → global research. Use existing materials/buildings and staged technology requirements where applicable, and only add minimal early transitional definitions when needed.",
              "Use the existing Earth map as the campaign centerpiece: progressively visible power stations, industrial centers, cities and regional transport links derived from actual development. Offer optional policy choices about energy mix, education and infrastructure with transparent bounded effects on the existing economy, pollution and population; no compulsory wars or disasters.",
              "Provide short achievable scenario objectives, production hints and milestone rewards through existing accounting. Balance the sequence to be an engaging optional prologue rather than decades of repetitive waiting; target roughly 45–90 minutes of active progression as a tunable design goal, not a hard timer. Allow accelerated play; test debt/resource shortages and recovery.",
              "Introduce modern research and aerospace prerequisites near the end, retain current 2026 resources and systems at handoff. Do not introduce orbital colonies or parallel mature spacecraft systems here."
            ]
          },
          {
            "id": "origins-03",
            "title": "ORIGINS-03 — Aerospace programme & transition to the standard campaign",
            "items": [
              "Add an Earth-only aerospace milestone ladder: aviation research, wind tunnels/test facilities, early rocketry, sounding tests and orbital-launch preparedness. Reuse existing early Mission Control content where compatible, with explicit gating so no mission or one-time reward can run twice. End at orbital readiness BEFORE the normal first orbital mission; the existing 2026 campaign owns launches, satellites, stations and all off-world development.",
              "Create a transparent handoff preview showing what carries forward: selected valid early technologies, bounded resource and credit surplus, compatible infrastructure counts, regional development and a commemorative origin record. Map these onto a fresh standard newGame baseline rather than blindly copying early state; preserve standard minima and cap carried bonuses so the opening remains playable and balanced. Use an explicit idempotent transition transaction; no lost or duplicated resources/awards, invalid IDs, negative stocks or repeat handoff.",
              "Present a civilization timeline and transition ceremony using the visual foundation. Optional Standard 2026 start remains available from new-game selection; no changes to already advanced civilizations. Provide a clearly marked skip/standard restart only with confirmation; never overwrite a save without consent.",
              "Test full precursor-to-standard progression, save immediately before/after handoff, reload/import, offline completion behavior, launch prerequisites, first normal orbit mission, research caps and existing mature saves. No interstellar content."
            ]
          }
        ]
      }
    ],
    "infoStats": [
      {
        "value": "53",
        "label": "Source modules"
      }
    ]
  },
  {
    "id": "snooker-club",
    "title": "Snooker Club",
    "category": "Sports",
    "description": "Play 15-red snooker and eight-ball pool with mouse-only aim locking, local or AI matches, a practice academy and professional tour.",
    "file": "games/snooker-club-offline.html",
    "theme": "snooker",
    "updatedAt": "2026-12-06T18:50:46Z",
    "summary": "A complete club-style cue-sports game with 15-red snooker and eight-ball pool, local two-player matches and fourteen computer rivals. Switch between overhead and orbit views, lock your aim and shoot entirely with the mouse, or use precision keyboard controls. Train across twenty authored practice drills, create your own layouts, enter standalone competitions or pursue a seven-stop professional tour with persistent rankings, career earnings, equipment, achievements and trophies.",
    "contents": [
      {
        "title": "Game modes & rules",
        "items": [
          "Quick Match — Choose traditional 15-red snooker or eight-ball pool, then play a friend on the same device or challenge a computer rival.",
          "Snooker — Alternate reds and colours, build breaks, clear colours in order, concede foul penalties of 4–7 points and resolve tied frames with a respotted black under the game's house rules.",
          "Eight-ball pool — Full 15-ball rack, open-table group assignment, solids and stripes, ball in hand anywhere after fouls and a decisive 8-ball; special break rules apply. Pool frames count toward records but award no prize money.",
          "Solo practice — Unlimited relaxed drills without an opponent; practice stars and challenges do not affect competitive rankings."
        ]
      },
      {
        "title": "Aiming, physics & cameras",
        "items": [
          "Mouse-only shot controls — Move to aim, click the table or Lock aim to freeze the cue, then press Shoot. Unlock with the button, right-click, L or Esc before adjusting again.",
          "Precision aiming — On-screen left/right nudge buttons and keyboard arrows adjust aim; toggle fine aim with F. Mouse-wheel power adjustment, an adjustable power slider and Space-to-shoot remain available.",
          "Spin & cue-ball control — Follow-through, screw-back and sidespin use an adjustable cue-tip dot, with swerve previews and cushion side-throw.",
          "2D / 3D — Switch between a locked overhead view and an orbiting perspective camera, with drag rotation and zoom. Legal target balls have a soft glow rather than an outline ring.",
          "Table physics — Ball collisions, cushions, rolling friction, pocket sizes and cloth speed influence shot outcomes; optional aiming guides assist positioning."
        ]
      },
      {
        "title": "Practice academy & custom layouts",
        "items": [
          "6 classic drills — Long Pot, Screw Back, Follow Through, Swerve Around, Colour Clearance and Break-off.",
          "14 academy lessons — Beginner, intermediate and advanced training, including thin cuts, long reds, stun shots, positional play, containing safeties, cushion escapes and full clearances.",
          "Skill ratings — Bronze, silver and gold stars, attempt tracking, streaks, optional shot demonstrations and positional target zones.",
          "Daily & weekly challenges — Seeded drills with separate personal records and no ranking impact.",
          "Scenario editor — Place balls using coordinates or by clicking the table, configure legal target, score and objective, save and play layouts, and share via validated JSON import/export."
        ]
      },
      {
        "title": "Computer opponents & rivalries",
        "items": [
          "14 fictional rated rivals — From Marcus “Sniper” Steele, Vera “Spider” Quinn and Tommy “Wall” Stone to Aleks “Century” Moreau, Lily “Spark” Tanaka and Teddy “First Frame” Brooks.",
          "4 difficulty settings — Rookie, Club Player, Professional and World Class, with differing accuracy, position control, mistakes and pressure responses.",
          "4 core AI styles — Attacking potter, tactical safety player, showman and percentage player; opponents evaluate positional routes, safeties and legal targets.",
          "Rival dossiers — View portraits or fallback avatars, biographies, head-to-head results, best breaks, recent meetings and ranking records."
        ]
      },
      {
        "title": "Competitions & rankings",
        "items": [
          "3 tournament formats — Knockout, round-robin league and group-stage championship; choose best-of-1, 3, 5 or 7 frame ties.",
          "Live fixtures — Play your own ties at the table and simulate AI-versus-AI fixtures; inspect the current event, fixtures, rankings and past champions.",
          "Persistent ELO — Ranked results update ratings and historical performance. Non-ranking exhibitions are kept distinct.",
          "Tournament continuity — Resume competitions between fixtures and frames; event tables use the Championship 12ft preset."
        ]
      },
      {
        "title": "Professional tour",
        "items": [
          "7-event season — Copper Cue Club Cup, Northern Smoke Regional Open, Velvet Curtain Qualifier, Brass & Oak Invitational, Midnight Masters, Grand Circuit Open and The Grand Velvet World Championship.",
          "Qualifying & invitations — Open-entry events, qualifying rounds and invitations based on points, titles or events played; later ties increase from best-of-3 to best-of-5/7.",
          "Season rewards — Earn fictional prize money and tour points, from £800 for the Club Cup winner to £6,000 for the World Championship winner.",
          "Milestones & history — Tour Card, Contender, Masters Class and World Class milestones; completed season results are stored separately from lifetime career records."
        ]
      },
      {
        "title": "Career & progression",
        "items": [
          "Profile — Manage your player identity, earnings, title count and equipment through My Career.",
          "16 achievements — First pot and frame, 25/50/100 breaks, a 147 maximum, clean-sheet wins, tournament titles, defeating all 14 rivals and an eight-ball runout.",
          "Lifetime statistics — Shots, pots, points, fouls, frames won/lost, best breaks, centuries, maximums, runouts, opponents beaten and venue wins.",
          "Trophies — Track tournament wins, runner-up finishes and event history; earnings and title requirements unlock equipment and venues."
        ]
      },
      {
        "title": "Tables, equipment & venues",
        "items": [
          "4 selectable table presets — Championship 12ft, Club Casual 12ft, Competition Tight 12ft and Academy Practice 10ft, with different pocket and cloth characteristics.",
          "9 cues — House Cue, Club Pro, Carbon Weave, Imperial Ash, Crown Jewel, Heritage Ash, Maple Classic, Carbon Pro X and Centenary Commemorative. Some offer modest grip, power or earnings bonuses.",
          "9 venues — From The Local Club and The Pub Room to Midnight Rooftop, Vintage Championship Theatre and International Arena.",
          "Cosmetic equipment — 4 rests and 4 chalks, plus cloth colours and wood finishes. A competition-standard kit removes cue perks and selects standard table settings."
        ]
      },
      {
        "title": "Presentation, records & saves",
        "items": [
          "Scorecard — Review per-frame pots, fouls, long pots and other measured statistics; safety attempts distinguish declared AI intent from inferred human intent.",
          "Last-shot replay — Pause, adjust playback speed and switch to an overhead view without changing the actual result.",
          "Broadcast or quiet club — Optional skippable player entrances, a match scoreboard and frame-point announcements; quiet club remains the default.",
          "Local persistence — Settings, career, rivalries, practice records, custom layouts, rankings and tour history are saved on the current browser."
        ]
      }
    ],
    "cover": "assets/covers/snooker-club.webp",
    "infoStats": [
      {
        "value": "14",
        "label": "AI rivals"
      },
      {
        "value": "20",
        "label": "Practice drills"
      },
      {
        "value": "7",
        "label": "Tour events"
      },
      {
        "value": "16",
        "label": "Achievements"
      }
    ],
    "ideas": [
      {
        "id": "main-expansion",
        "title": "Main Expansion Plan",
        "description": "The existing development roadmap, organized as one expansion path.",
        "phases": [
          {
            "title": "Phase 9 — Complete the cue-sports collection",
            "items": [
              "Build on the existing playable eight-ball engine, numbered ball renderer and shared physics to add nine-ball and English eight-ball (red/yellow sets) as separate selectable games. Give each a dedicated table, ball/rack definition, concise rule guide and independent rules engine or preset; verify chosen rules before implementation.",
              "Add appropriate American pool table dimensions, pocket geometry, head-string break placement and ball sizes; add a compact English pub pool table. Preserve existing snooker table behavior and the original eight-ball house-rules option. Ensure ball-set catalogue counts match the actual legal racks.",
              "Extend pool-aware AI, practice layouts and quick-match race lengths to the added disciplines. Give nine-ball AI sensible lowest-number routes, combinations and safeties; English pool AI must follow its own legal targets rather than snooker rules.",
              "Introduce independent records, discipline-specific ratings and small standalone pool competitions through the existing tournament framework. Do not mix pool results into snooker rankings. Test legal breaks, ball in hand, fouls, win/loss conditions, both camera modes and offline play."
            ],
            "id": "phase-9"
          },
          {
            "title": "Phase 10 — Short formats & match continuity",
            "items": [
              "Add six-red snooker, ten-red club snooker and optional timed shoot-out/clearance contests to the existing mode catalogue. Parameterize starting red counts, scoring limits, remaining points, AI legal targets and records; keep ordinary fifteen-red matches unchanged.",
              "Add optional competitive rule presets and longer best-of-9/11/19 match options, with configurable clocks where relevant. Complete colour nomination, free-ball, touching-ball and foul-and-a-miss handling in a separate stricter preset, using verified rules and explicit referee decisions rather than silently changing current house rules.",
              "Extend existing between-frame tournament resumption to allow an active match to resume at a settled shot boundary, saving exact ball positions, target/phase, player turn, scores, current break, clock, match identity and pending referee decisions.",
              "Support a simple resume/abandon interface for local and AI matches and test mid-frame restore, tied black, final-red transitions, timer expiration and prevention of duplicated rankings or career awards. Keep unsupported rule cases clearly labeled rather than claiming full coverage."
            ],
            "id": "phase-10"
          },
          {
            "title": "Phase 11 — Dramatic frame situations & comeback challenges",
            "items": [
              "Extend the academy scenario catalogue into a new Match Situations tab for short, authored competitive scenarios, not just isolated pots. Support starting score deficits, remaining balls, current player, legal target, opponent difficulty and victory conditions.",
              "Create 15–20 varied fictional challenges: win from 35 behind with five reds, escape a tight snooker in a deciding frame, protect a narrow lead with safety, force a respotted black, clear the colours under pressure, steal a frame against an elite rival and complete a difficult pool runout.",
              "Offer three ratings per challenge for objectives such as winning legally, limiting fouls and achieving a target break. Add optional retry-from-start, hints and a short post-match analysis; make challenges playable in 2D and 3D with existing shot controls.",
              "Reuse the shared rules, AI, scenario persistence and reward systems. Keep authored challenge statistics separate from competitive rankings, never award a regular tour victory from a preconfigured situation, and allow future scenarios to be added through data rather than special-case scripts."
            ],
            "id": "phase-11"
          },
          {
            "title": "Phase 12 — Doubles & team competitions",
            "items": [
              "Add optional 2v2 doubles for snooker and supported pool disciplines, with a clearly described casual alternate-visit or alternate-shot rules preset. Reuse the shared match and shot pipeline while separating team score/frame state from individual shooter identity.",
              "Support two humans with AI partners, one human alongside a chosen AI rival, or four local players where practical. Provide a simple team selection screen, clear active-player indicators and sensible AI partner tactics.",
              "Create an optional doubles knockout cup and a four-team club league, reusing existing bracket and league simulation. Track team results, partner combinations and individual contributions without changing solo ELO.",
              "Test legal turn rotation after pots and fouls, team frame wins, ball-in-hand ownership, AI scheduling and save/resume. Keep normal one-versus-one matches independent and make team rules extensible for future formats."
            ],
            "id": "phase-12"
          },
          {
            "title": "Phase 13 — A living professional tour",
            "items": [
              "Expand the current seven-event calendar into a configurable multi-season tour with additional fictional regional events, alternate venues, rotating invitational slots and optional larger 16/32-entrant draws; retain all seven existing event IDs and past results.",
              "Add a wider pool of fictional tour competitors beyond the existing 14 featured rivals, with reusable portraits, skill profiles and stable IDs. Give opponents modest seeded form changes and results across seasons, without altering their actual shot physics unfairly.",
              "Introduce a rolling ranking table, season-by-season history, qualifying tiers, tour-card promotion/relegation and a year-end champions event. Keep these optional and distinguish ELO, season points and rolling ranking points.",
              "Add lightweight news headlines and fixture previews generated from real simulated outcomes, plus a champions archive. Reuse the current season and tournament save structures, ensure AI results are processed once, preserve earnings and unlocked items, and keep simulations fast."
            ],
            "id": "phase-13"
          },
          {
            "title": "Phase 14 — Club nights, leagues & exhibitions",
            "items": [
              "Give existing venues a new optional Club Nights screen with recurring fictional exhibitions, local ladders, handicap matches, winner-stays-on nights and friendly challenges. Use existing venue and rival catalogues rather than introducing a separate management game.",
              "Create a reusable event template catalogue with entry conditions, discipline, format, difficulty, starting handicap, match length and reward. Include both snooker and pool events where supported, with clear non-ranking rules for handicapped games.",
              "Add lightweight rival invitations and rematches based on previous results, plus venue-specific milestone badges. Let players choose what to play rather than imposing mandatory schedules, waiting times or energy systems.",
              "Allow solo play, local friends and AI where compatible; reuse existing earnings and tournament infrastructure without making exhibition rewards exploitable. Keep venues, career tour and ordinary quick matches independently accessible."
            ],
            "id": "phase-14"
          },
          {
            "title": "Phase 15 — Shot analysis & personal coaching",
            "items": [
              "Build on the existing last-shot replay and scorecard to provide an optional post-shot coaching view in practice and completed matches. Show initial cue direction, actual ball paths, first contact, intended versus actual finishing position where an objective exists, and useful shot statistics.",
              "Add an optional practice-only shot planner that simulates a small bounded set of candidate aim/power/spin combinations in an isolated copy of the table. Visualize suggested pot or safety routes and allow the player to try them manually; never let it modify the live match.",
              "Extend saved scorecards into a compact improvement dashboard with trends for pot success, fouls, break sizes, positional accuracy and discipline-specific outcomes. Link weaker skills to relevant existing academy drills.",
              "Keep all advice optional and unavailable during competitive turns unless explicitly enabled as an unranked assist. Retain bounded replay buffers, avoid expensive per-frame candidate searches, and verify identical live physics outcomes with coaching disabled."
            ],
            "id": "phase-15"
          },
          {
            "title": "Phase 16 — Spectator mode & broadcast tournaments",
            "items": [
              "Extend the current AI controller and tournament simulator to allow optional live AI-versus-AI matches at the table. Choose any two supported opponents and watch their actual shots using existing physics, rules and camera controls; support both snooker and pool where AI is available.",
              "Add pause, single-shot advance, normal speed, safe accelerated playback and instant result simulation. Use a single match-state owner and ensure fast-forward resolves complete shots before progressing; do not let a spectator match earn human career rewards.",
              "Expand the existing broadcast presentation with a selectable spectator camera, automatic view changes between shots, compact bracket/score overlays, notable break announcements and optional local synthesized referee calls. Preserve quiet club mode and manual camera control.",
              "Allow watching selected AI fixtures within existing tournaments or seasons instead of instantly simulating them. Commit the result once to the original fixture, maintain deterministic resume behavior and keep spectator mode entirely optional."
            ],
            "id": "phase-16"
          }
        ]
      }
    ]
  },
  {
    "id": "starfall-frontier",
    "title": "Starfall Frontier",
    "category": "Action",
    "description": "Pilot your own spacecraft through an open-world galaxy. Fight rival factions, mine asteroids, salvage wrecks and upgrade your ship.",
    "file": "games/starfall-frontier-offline.html",
    "theme": "starfall",
    "updatedAt": "2026-12-11T17:15:00Z",
    "summary": "Fly as an independent pilot through a persistent, seed-generated galaxy shaped by hostile factions, mining fields, trading stations and hidden discoveries. Choose a spacecraft, fight or mine for resources, salvage rare equipment and blueprints, upgrade your loadout and develop your pilot's specializations as you venture into increasingly dangerous territory.",
    "infoStats": [
      {
        "value": "6",
        "label": "Playable chassis"
      },
      {
        "value": "10",
        "label": "NPC ship classes"
      },
      {
        "value": "11",
        "label": "Discovery types"
      },
      {
        "value": "4",
        "label": "Specializations"
      }
    ],
    "contents": [
      {
        "title": "Gameplay & open-world exploration",
        "items": [
          "Free-roaming space shooter — Explore a top-down galaxy using momentum-based thrusters, mouse aiming, weapon fire, mining beams and energy-powered boost. Choose your own activities rather than following a fixed mission sequence.",
          "Seeded universes — Create named pilot profiles with a chosen or random universe seed; identical seeds reproduce the same geography. Discovered sectors and player-made changes are stored in each pilot's save.",
          "Ten sector types — Haven, Frontier, Contested, Industrial, Abandoned, Research, Pirate, Storm, Alien Nest and Deep Space, each with different threats, stations and discovery opportunities.",
          "Navigation & scanning — Use the minimap, galaxy map, waypoints and sensor scans to reveal hidden discoveries. Deploy claim beacons to mark and reveal sectors."
        ]
      },
      {
        "title": "Playable spacecraft & customization",
        "items": [
          "Six playable chassis — Shard (fast interceptor), Fighter (balanced workhorse), Bastion (armored heavy ship), Prospector (mining specialist), Vanguard (combat hunter) and Pathfinder (deep-space explorer). Shard and Fighter are available at the start; others require credits and, in some cases, specialization progress.",
          "Weapon mounts & equipment bays — Configure individual weapon slots and fit equipment within chassis-specific capacity. Different hulls have distinct speed, handling, armor, shields and equipment trade-offs.",
          "Weapons — Equip scrap cannons, pulse repeaters, scatterguns, piercing Railspikes, homing Hornet Pods and sustained Arc Beams. A separate mining beam extracts asteroid resources.",
          "Five upgrade lines — Improve plating, shield emitters, thrusters, tractors and nanohull regeneration using credits and minerals.",
          "Equipment & prototypes — Fit survey scanners, mining coils, cargo rigs, overdrive coils, drone bays and rare prototype modules such as Phase Shield, Hex Core and Bile Gland. Unlock faction equipment through reputation."
        ]
      },
      {
        "title": "Factions, combat & enemies",
        "items": [
          "Living faction conflict — Fly independently among the Frontier Pact, Rust Rebels, Corp Syndicate, Simulants, Swarm and Automated. Rebel and Corp forces fight each other; faction relations and player aggression determine hostility.",
          "Ten NPC ship classes — Encounter drones, fighters, gunships, miners, cargo ships, support vessels, cruisers, dreadnoughts, capital ships and bosses.",
          "Combat behaviors — Enemies patrol, pursue targets, mine, flee or support allies. Weapons include missiles, beams, acid attacks and distinct heavy-ship attack patterns with visible warnings.",
          "Five named elite designs — Face Dreadwing, Rust King, Paragon, The Maw and Warden. Larger encounters feature powerful attacks and phased behavior.",
          "Risk & recovery — Destruction returns the pilot to a friendly station with some cargo lost. Destroyed bosses and elites are saved as permanent sector changes, while ordinary patrols can return."
        ]
      },
      {
        "title": "Mining, salvage & discovery",
        "items": [
          "Six resources — Extract Ferrite, Carbon, Silica, Titanium and Aetherium from asteroids; obtain Biomass from alien salvage. Sell minerals or use them to buy upgrades.",
          "Eleven point-of-interest types — Derelicts, caches, tech caches, research installations, anomalies, signals, pirate bases, biological structures, abandoned stations, rich asteroid fields and elite lairs.",
          "Rare blueprints — Scan and investigate hidden points of interest, recover schematics and unlock advanced equipment and alien prototypes.",
          "Persistent exploration — Salvaged locations, mined asteroids, station damage and defeated elite encounters are recorded in the universe save."
        ]
      },
      {
        "title": "Pilot progression & economy",
        "items": [
          "Four specialization tracks — Combat improves damage; Mining improves extraction; Engineering improves hull strength and repair efficiency; Exploration increases sensor range.",
          "Faction reputation — Earn standing with factions to gain access to specialized equipment. Attacking neutral ships can provoke their faction.",
          "Station services — Dock to repair, sell mineral cargo, purchase weapons and equipment, unlock chassis and inspect your pilot record.",
          "Inventory & record keeping — Review cargo, modules, weapons, ammo and ordnance, specialization progress, faction standing and combat records."
        ]
      },
      {
        "title": "Presentation, controls & persistence",
        "items": [
          "Animated sci-fi presentation — Geometric spacecraft, faction-specific colors, asteroid fields, engine trails, weapon effects, combat warnings and synthesized positional sound.",
          "Pilot reference tools — In-game handbook, ship index, minimap, galaxy map, inventory, combat feed and station outfit interface.",
          "Local saves — Multiple independent pilot profiles with saved universe seeds and sector changes. Resume a pilot through the main menu or save and quit.",
          "Standalone HTML export — Bundles eight JavaScript modules, interface and procedural artwork; no external script URLs were found in the uploaded file."
        ]
      }
    ],
    "cover": "assets/covers/starfall-frontier.webp",
    "ideas": [
      {
        "id": "starfall-main-campaign-v1",
        "title": "Major Plan 1 — The Complete Starfall Campaign",
        "description": "12 ordered implementation phases from Haven Point through five danger bands, long-form gear progression, Simulant lairs, apex Titans and the Starfall Sovereign final boss, ending and postgame. Recommended first; this is the required main game, not a list of optional features.",
        "preamble": "Build upon the latest existing Starfall Frontier rather than recreating it. Preserve the current top-down momentum flight, mouse aim, vector art, current UI, factions, six existing chassis, eight minerals, instant refining/fabrication, fuel, oxygen, heat, reactor modes, optional walkable interior, seeded journey sectors and per-pilot persistent saves. Starfall Frontier is a long-playing, slow-paced arcade space adventure: easy to learn, hard to master. Arcade means intuitive controls, satisfying handling and readable mechanics, not constant combat or fast waves. Depth comes from timing, momentum, range, loadout, preparation and discovery. Reuse modular catalogues, keep quiet space and optional mining/salvage, avoid subsystem simulation, gear-score grind, mandatory timers and needless micromanagement. Test only the selected phase, maintain older saves and a working standalone export, do not automatically implement later phases. Follow the authored campaign spine The Signal Beyond the Frontier: an independent pilot uncovers a Simulant activation network, defeats high-tier strongholds and eventually confronts the Starfall Sovereign. This storyline, boss names and progression targets are proposed design choices, not existing features. Use existing game systems and shared campaign definitions; required objectives must be reliably reachable, retryable, persist exactly once and never depend on random loot or optional expansions. Preserve free play between milestones. Implement only the selected ordered phase.",
        "phases": [
          {
            "id": "campaign-foundation",
            "title": "Phase 1 — Campaign foundation, storyline & journey structure",
            "items": [
              "Create a modular CAMPAIGN catalogue and per-pilot persistent campaign state within the current game. Read the existing JOURNEY.genMeta/briefingFor/customizeSector, journeyJump, PROFILE save/snapshot, CFG.POI/ELITES and current mission-free flight loop before changing code. Do not replace seeded exploration with a linear level shooter.",
              "Use this proposed story throughout the main plan: The Signal Beyond the Frontier. Frontier Pact outpost Haven Point receives fragments of a strange deep-space transmission. Simulant fleets are reactivating an ancient Automated relay network, powering a dormant colossal warship called the Starfall Sovereign. Corp Syndicate and Rust Rebels have their own interests, the Swarm is an independent threat, and Automated relics reveal the network's history. Reveal the mystery gradually via transmissions, salvage logs, research sites and recurring short radio briefings, not a cutscene-heavy RPG.",
              "Define a finite authored campaign spine over the existing seeded journey legs, with five threat bands: Frontier (1–2), contested outer routes (3–4), hostile deep space (5–6), Simulant dominion (7–8) and core territory (9–10). A suggested 15–25 or more journey legs is a tuning starting point, not a fixed grind or a requirement to cross empty maps repeatedly. Allow free exploration, mining and independent fights between key milestones. Do not increase danger beyond a band merely because the player crosses another edge before completing the relevant milestone.",
              "Separate story chapters from procedural region/depth and ordinary danger. Author stable campaign landmark IDs, deterministic sector placements, encounter prerequisites, status, journal text, completion effects, next objective and once-only rewards. Use the existing Journey Log and NAV console for a clear main objective, optional readiness advice and persistent history. No new permanent HUD tab if avoidable.",
              "Implement only the foundation and one sample early milestone; later phases populate the actual chapters. Do not mark future chapters complete or imply a final boss exists before it is implemented. Test fresh and existing pilots, migration from saved deep sectors, save/reload and immutable chapter/landmark identity."
            ]
          },
          {
            "id": "campaign-travel",
            "title": "Phase 2 — Expedition pacing, safe staging & tier progression",
            "items": [
              "Before adding story gates, solve the campaign logistics problem: existing edge jumps are forward-only, cost 15 fuel, and each 72,000-unit-wide leg can be vast. Preserve the normal edge jump and quiet space; make required story destinations reliably reachable without having to sweep hundreds of unloaded sectors.",
              "Add a limited campaign chart: a stable known staging outpost or safe anchorage per threat band, discovered/story-marked waypoints, warning before leaving the leg, and an explicit preparation choice at a band boundary. Allow optional return to a previously unlocked campaign staging anchor using a bounded, visible fuel/credit cost, not arbitrary teleport anywhere. If implementing return, restore that leg's original seed, metadata, sector snapshots and discovered map; never reroll a cleared boss, ore field or reward. Alternative if return proves too invasive: hold players within the current band, provide a reachable neutral staging hub in each later leg, and carry unresolved required milestones forward safely. Choose and document one coherent policy before building story gates.",
              "Use chapter completion/intelligence as the only hard progression gate to the next story band; equipment strength is a recommended readiness indicator derived from actual ship stats, not a mandatory arbitrary gear score. Players may explore and prepare at their own pace, with optional routes and battles; no story deadline. Provide a protected route to essential supplies even if Corp/Rebel standings are hostile.",
              "Measure real travel, fuel/O2 drain, docking cadence, heat and retreat time with existing Shard, Fighter, Bastion and Prospector. Fix normal dock oxygen/refuel behavior if inconsistent; retain resource management but make expeditions viable without repetitive maintenance. Preserve old pilot data.",
              "Test insufficient jump fuel, missing stations, stranded player, death in deep space, retreat from a gate, save during travel and return to a completed anchor. No irreversible softlock or story objective left behind."
            ]
          },
          {
            "id": "campaign-haven",
            "title": "Phase 3 — Chapter I: Haven Point & first frontier expedition (danger 1–2)",
            "items": [
              "Build the opening around existing Haven Point. Introduce a recurring Frontier Pact contact (proposed callsign Relay) through concise station/radio messages. Begin with a damaged long-range receiver and a small salvage signal containing the first fragment of the unknown transmission.",
              "Teach normal gameplay through optional guided objectives: fly and aim, mine Ferrite/Carbon/Silica, sell or refine resources, buy a useful upgrade, repair/refuel, scan a signal and fight a small hostile scout or patrol. Keep existing starter hull choice, equipment and cockpit controls. No mandatory tutorial popups after mastery and allow experienced pilots to skip guidance, not story state.",
              "Create a few predictable near-Haven sites using seeded POIs: survey belt, derelict cargo vessel, distressed miner and abandoned relay. The required objective should be reachable from Haven without an arbitrary long trip; optional quiet areas retain the procedural generation.",
              "Finish with a small Simulant reconnaissance ship or guarded relay, not a large boss. Recover a Signal Fragment, persist it in campaign journal (not sellable ordinary cargo), receive a useful blueprint or upgrade reward and unlock the next band. Show why the signal matters and the first destination beyond Haven.",
              "Balance early income/upgrade costs using normal play, not gifted max equipment. Test noncombat mining progression, first engagement, retreat, restart/resume and completion only once."
            ]
          },
          {
            "id": "campaign-border",
            "title": "Phase 4 — Chapter II: The contested border (danger 3–4)",
            "items": [
              "Expand the next chapter through Corp haulways, contested space, rich belts and Rust Rebel patrols. Show that the factions have intercepted fragments of the same transmission, while their existing rivalry continues. Introduce a recurring Corp logistics contact and Rebel salvager through a small shared story/contract template.",
              "Offer two equivalent ways to acquire the next navigational clue: help secure a Corp supply convoy or recover a Rebel salvage cache. The player can stay independent and complete a neutral recovery route; avoid requiring a faction alignment or defeating peaceful ships. Preserve reputation and retaliation rules.",
              "Use existing mining, crafting, station purchases and upgrade lines to make this the first substantial preparation band. Set reasonable attainable shield, armor, weapons and fuel recommendations, and make Platinum at existing danger 4 meaningful through one or two advanced uses rather than a new long crafting tree.",
              "Create a named hostile patrol commander or fortified relay as the chapter's first real boss encounter, reusing cruiser/elite infrastructure. If Rust King or Paragon are used as optional rival challenges, never require killing them for story progression. The mandatory encounter should be hostile regardless of diplomacy.",
              "Recover the relay coordinates and learn the transmissions are deliberate activation commands. Ensure the chapter can be completed with a range of builds; allow multiple expeditions and safe withdrawal. Persist branch outcomes and shared milestone once."
            ]
          },
          {
            "id": "campaign-progression",
            "title": "Phase 5 — Long-form ship progression & equipment readiness",
            "items": [
              "Build the full campaign's gear curve before expanding later chapters. Preserve all six current chassis, five upgrade lines, eight minerals, current equipment, specializations, faction reputation and immediate refining/fabrication. Use a small catalogue of meaningful tiered unlocks with explicit danger/chapter/blueprint/reputation requirements and visible attainable credit/material costs.",
              "Define concrete progression milestones: Frontier starter upgrades, border shield/weapon improvements, deep-space endurance and advanced weapons, dominion prototype equipment, final-core loadouts. Extend existing upgrade ranks only if numerical tests show a real gap; cap stacking and keep older hulls viable through loadout choice. Do not introduce random gear scores, individual component durability, complex mass/power management or a mandatory crafting grind.",
              "Use current Ferrite, Carbon, Silica, Titanium, Aetherium, Platinum, Voidglass and Biomass with existing refined goods, parts and recipes. Reserve deep resources for distinct advanced gear; mining, salvage, bounties and exploration must all contribute to purchasing/crafting. Give at least one reasonable path that doesn't require fighting optional bosses or grinding a specific faction.",
              "Add clear outfit comparisons, unlocked/next-tier tech previews, acquisition hints and recommended build readiness based on expected fight capability (damage, shield/hull, range and sustain). Keep optional gear choices meaningful: nimble dodger, durable bruiser, ranged precision, sustained beam, miner/explorer with combat refit. No universal best weapon.",
              "Set a provisional long-play campaign target (e.g. tens of hours at relaxed normal play, not padded travel or arbitrary timers) and tune against measured income and actual upgrade/fight outcomes. Record cost-to-income estimates for each band and test several normal builds. This phase establishes reusable progression for all future content."
            ]
          },
          {
            "id": "campaign-deep",
            "title": "Phase 6 — Chapter III: Beyond the known lanes (danger 5–6)",
            "items": [
              "Move into remote drifts, warzones, Swarm nests and ancient Automated research sites. The player discovers that the Simulants are using an ancient machine network to reactivate something beyond the charts. Use 3–5 linked but independently paced story sites: lost convoy, damaged Automated archive, a Swarm-infested relay, recovered navigation fragment and a fortified signal hub.",
              "Introduce deliberate midgame capital-class fights: escorted cruisers, dreadnoughts and dangerous stationary defenses using existing attack channels. Give each a distinct approach, recovery and escape window. Let the player scout, mine, salvage, obtain supplies or revisit an unfinished objective within the supported anchor policy.",
              "Make the existing Dreadwing a major story antagonist here (or introduce a distinct named campaign Dreadwing-class instance if an old pilot has defeated the generic elite). Build on its Simulant volleys, seekers and charge. Avoid turning the existing ordinary elite into a mandatory globally unique encounter by accident. A story instance has its own stable ID and reward.",
              "Use existing The Maw and Warden as meaningful optional apex destinations, or an authored branch that acquires equivalent intelligence without forcing hostile acts against a neutral faction. Make their attacks and rewards distinct, not merely inflated health.",
              "Reward recovery of the third signal fragment and a deep-space access blueprint, and reveal the existence of the Starfall Sovereign. Preserve all previous progress and allow a safe staging stop before entering the next threat band."
            ]
          },
          {
            "id": "boss-framework",
            "title": "Phase 7 — Large warships, multi-sequence attack engine & lair foundation",
            "items": [
              "Extend CFG.ATTACKS, TITAN_PHASES, ELITES, current cap/boss AI, sprite caching and elite_lair POI triggers. Establish one reusable named-boss encounter definition: stable instance ID, unique hull/silhouette/scale, phases, trigger thresholds, ordered or weighted attack sequences, telegraph, windup, fire duration, recovery, cooldown, optional escort caps, arena/retreat behavior, rewards and story callback.",
              "Support several patterns with readable variations: aimed burst sequences, slow spread fans, staggered homing volleys, sweeping heavy beams, charged lance, delayed radial pulse, alternating broadside salvos and capped reinforcement launch. Use heavy bass rumble, distinct charge audio and visual tells for large ships. Keep existing attacks valid; do not turn ordinary battles into bullet hell. Difficulty comes from spacing, aim, timing, cooldowns and choosing safe approach.",
              "Add scalable modular capital hull art with multiple weapon emitters and distinct engines, silhouette and faction colors. Optional temporary shield/vulnerability windows are simple states, not a mandatory subsystem simulator. The main hull remains a viable target; no untelegraphed unavoidable overlap or endless add waves.",
              "Create reusable lair/stronghold layout templates using existing sector entities, POIs, defenses, guards, safe approach corridors and campaign markers. Allow staged exploration and retreat/resupply; persist destroyed defenses, triggered encounter identity and defeated named boss without respawn or double payout. Define retreat/reset policy so players cannot instantly exploit re-entry healing or lose all progress unfairly.",
              "Implement and test one reference capital boss with 3 phases and several attack sequences, including save mid-fight, sector unload/reload, death, retreat, phase transition, boss defeat and performance. All subsequent lairs reuse this foundation."
            ]
          },
          {
            "id": "campaign-dominion",
            "title": "Phase 8 — Chapter IV: Simulant dominion & high-tier lairs (danger 7–8)",
            "items": [
              "Create a distinct authored high-tier campaign territory using seeded journey metadata and existing procedural regions. Simulant patrols, black-purple station silhouettes, guarded relay installations, rare Voidglass seams and wrecks from earlier wars convey increasing danger. Preserve long quiet approaches and supply opportunities rather than constant enemies.",
              "Add three separate campaign lairs/strongholds with different roles: a Relay Citadel (defended signal towers, beam cruiser), a Foundry Lair (heavy ships, guarded fabrication yard, missile/salvo boss) and a Command Spire (elite Simulant flagship with several attack sequences). These are proposed names; all use the shared lair/boss framework and stable campaign-specific IDs.",
              "Each lair has a scoutable approach, clear objective, one or two defensive stages, a unique multi-phase capital boss, meaningful reward and a way to retreat. Bosses are spaced through the band and do not require completing all ordinary procedural lairs. Allow the player to gear up between them, choosing different viable weapons/ships.",
              "Grant one persistent Network Key from each required lair, recorded as campaign flags, not consumable/sellable loot. Keep rare optional lairs in the procedural galaxy with their normal rewards. Present clear progress (0/3 etc.), known locations and fallback navigation for older saves.",
              "Use Platinum/Voidglass and existing advanced tech to make high-tier preparation rewarding. Introduce distinct silhouette, weapons and deep mechanical attack sounds for every boss. Test each lair from normal midgame gear, retreat, multiple sessions, save/reload and duplicate triggers."
            ]
          },
          {
            "id": "campaign-core",
            "title": "Phase 9 — Chapter V: The core frontier & apex warships (danger 9–10)",
            "items": [
              "Reveal the Sovereign's location once the three Network Keys are secured. Create a final threat band with dangerous but navigable deep-space regions, ancient machinery, rare elite sightings and a neutral or Frontier Pact staging anchor. Do not raise danger infinitely past 10 or spawn nonstop patrols.",
              "Build two substantial endgame encounters as actual destinations: an Automated guardian guarding the ancient core relay, and a Simulant Titan fleet flagship defending the Sovereign's approach. Use existing Titan faction phase patterns as foundations and give each bespoke 3–4 stage sequences with distinct sound/visual telegraphs.",
              "Make their mechanics different: the guardian uses slow sweeping geometry and timed exposed windows; the flagship uses staggered broadsides, heavy seekers and controlled escort launches. Preserve independent faction relations by authoring the guardian as a hostile local story sentinel, not making all Automated ships enemies.",
              "Grant persistent access credentials and final preparation opportunity. Provide a late-game outfit comparison and recommended stock of supplies, repairs and weapons based on tested builds. Let players mine, hunt optional elites, revisit unlocked staging regions if supported, and upgrade as long as they wish before choosing the final confrontation.",
              "Test attainable power curve and resource availability without forced farming or compulsory rare random drops. Each mandatory encounter must be reliably locatable, retryable, and persist defeat once. Do not unlock final victory until Phase 10 is implemented."
            ]
          },
          {
            "id": "campaign-sovereign",
            "title": "Phase 10 — The Starfall Sovereign: final super boss",
            "items": [
              "Create the campaign's definitive final encounter: the Starfall Sovereign, a colossal ancient warship awakened and controlled by the Simulants. It must be visibly larger and more distinctive than existing dreadnoughts/Titans, with layered hull silhouette, glowing core, broad weapon banks, multiple engine lights and a sustained low-frequency engine hum. Reuse the shared boss framework, cached vector visuals and flight engine.",
              "Place it at a unique authored core destination unlocked by all prior main milestones. Give the player a quiet final approach, concise radio briefing and explicit choice to engage, with practical retreat and supply/retry route. No automatic encounter because the player happened to cross a map boundary.",
              "Design five escalating phases using several deliberate attack sequences: (1) long-range probing volleys and slow sweeping charge beam; (2) alternating broadside patterns and heavy seekers; (3) shield surge followed by clearly telegraphed exposed-core windows and capped guardian reinforcements; (4) staggered alternating lance and radial pulses with safe repositioning arcs; (5) damaged, unstable last stand cycling previously learned patterns with short recovery windows. Tune timing from actual flight speed and weapon ranges; preserve safe escape paths and prevent unavoidable combinations.",
              "Make the fight hard to master, not frantic or solely a huge health bar. Each phase teaches a readable pattern and requires anticipation, momentum control, weapon choice and supply management. Use deep distinct charge/salvo sounds, visible phase transitions, damage-state art and a memorable destruction sequence without obscuring gameplay.",
              "Support several endgame builds rather than one required gun. Implement fair death/retry and documented retreat policy; do not allow saving/reloading to duplicate rewards or skip phases. A single victory transaction records permanent defeat, releases story state and unlocks epilogue; record pending rewards if cargo is full. Verify the whole battle under normal play, pause, reload, sector unload, defeat and retry."
            ]
          },
          {
            "id": "campaign-ending",
            "title": "Phase 11 — Ending, campaign completion & open-ended postgame",
            "items": [
              "Deliver an actual conclusion: the Sovereign falls, the network goes silent, the Frontier Pact receives the final transmission, and the player gets a short epilogue reflecting the journey. Conclude the main threat without inventing a new mandatory cliffhanger or requiring every optional faction boss.",
              "Add a campaign completion screen and permanent pilot record with chapters, key victories, ship flown, actual playtime/discoveries and major milestones. Grant a balanced unique named module or hull cosmetic and a permanent victory badge. Use existing inventories and rewards; do not reset or remove progression.",
              "Allow Continue Exploring after credits/ending. Keep all earned ships, gear, cargo, discoveries, defeated bosses and ordinary patrol respawn behavior; keep the Sovereign dead in the completed universe. Optional lairs, bounties, rare technology, mining and distant procedural regions remain available. New pilot starts a separate campaign; optional replay simulator is explicitly non-canon and must not multiply main rewards.",
              "Add a clear chapter index and journal archive so the player knows they finished the main game while still having a reason to return. Expose future expansion hooks only as optional postgame entries, not an unimplemented required objective.",
              "Test victory, full inventory, save immediately after defeat, reload before/after epilogue, repeated completion clicks, continuing exploration, and starting a new independent pilot. End the campaign cleanly."
            ]
          },
          {
            "id": "campaign-release",
            "title": "Phase 12 — Full campaign playthrough, balancing & release readiness",
            "items": [
              "Play through a clean pilot from Haven to the Sovereign and ending using real actions. Also test representative midgame and existing deep-sector migrated pilots. Verify every required milestone and route, supply access, faction branch equivalence, persistent lair state and attainable resources/gear. A synthetic test state may aid stress tests but is not proof a normal campaign is playable.",
              "Measure real playtime, time-to-first useful upgrade, band readiness, credit/material income across mining/salvage/combat, fuel/O2, travel versus active play, boss durations and damage/telegraph windows. Aim for a rewarding multi-session long game; adjust proven bottlenecks, not arbitrary timers. Keep occasional quiet voyages and avoid excessive health inflation.",
              "Test progression with multiple viable hull/loadouts, retreat/retry, hostile reputation, depleted mines, loss of cargo, destroyed stations, complete boss snapshots and optional activities. Ensure no required random loot, unreachable story sites, unique reward duplication or irreversible jump softlock.",
              "Verify standalone export browser startup, keyboard/touch, save/load, older profiles, pause, overlays, UI readability, journal, objectives and ending. Keep all 12 phases modular and document tested results and remaining limitations. Only sign off as main game complete when the legitimate end-to-end path and conclusion work; no automatic addition of optional roadmap content."
            ]
          }
        ]
      },
      {
        "id": "starfall-optional-content-v1",
        "title": "Major Plan 2 — Optional Content & Expansion Updates",
        "description": "24 smaller selectable updates to pepper in during development once relevant foundations exist, or after the main campaign. Add more ships, gear, discoveries, optional lairs, factions, missions and atmosphere in manageable batches. None is required to reach or defeat the final boss.",
        "preamble": "Build upon the latest existing Starfall Frontier rather than recreating it. Preserve the current top-down momentum flight, mouse aim, vector art, current UI, factions, six existing chassis, eight minerals, instant refining/fabrication, fuel, oxygen, heat, reactor modes, optional walkable interior, seeded journey sectors and per-pilot persistent saves. Starfall Frontier is a long-playing, slow-paced arcade space adventure: easy to learn, hard to master. Arcade means intuitive controls, satisfying handling and readable mechanics, not constant combat or fast waves. Depth comes from timing, momentum, range, loadout, preparation and discovery. Reuse modular catalogues, keep quiet space and optional mining/salvage, avoid subsystem simulation, gear-score grind, mandatory timers and needless micromanagement. Test only the selected phase, maintain older saves and a working standalone export, do not automatically implement later phases. This is an optional update, not a required campaign chapter. The main campaign owns progression, story gates, major encounters, ending and balance. Reuse its foundations when available; if a prerequisite is missing, defer that update or implement only a compatible independent portion. Do not duplicate campaign engines, change required milestones, force a campaign reset or introduce a new mandatory objective. Ship a small focused batch at a time; further examples are candidates for later updates.",
        "phases": [
          {
            "id": "flight-mastery",
            "title": "Update 01 — Flight feel tuning",
            "items": [
              "Main Phases 1–2 establish the baseline. Only make targeted measured improvements once the campaign's combat timings are known; do not broadly rebalance bosses without regression tests.",
              "Audit the latest build's momentum-based WASD thrust, mouse aim, boost, recoil, shield recharge, weapon energy, heat and reactor modes. Keep familiar controls and current top-down perspective; do not remake flight into a twin-stick arena shooter or add complex flight simulation.",
              "Make small, controlled tuning passes for acceleration, braking, turn speed, drift, boost recovery and firing feedback. Light ships should feel responsive and heavy ships weighty, without excessive inertia or input lag. Skill comes from positioning, spacing, approach angle, managing momentum and deciding when to boost or retreat.",
              "Give ordinary encounters distinct attack, recovery and repositioning windows. Heavy shots should have readable windups and meaningful dodge timing, rather than rapid projectile spam. Allow fights to breathe and preserve genuinely quiet travel between them.",
              "Test Shard, Fighter and Bastion against comparable opponents at multiple frame rates; record before/after values and seek owner approval of feel before sweeping changes. Preserve existing working weapons and save data."
            ]
          },
          {
            "id": "expedition-balance",
            "title": "Update 02 — Expedition quality of life",
            "items": [
              "Main Phase 2 owns campaign travel and supplies. Only improve existing route hints, dock service and endurance clarity here; never introduce a competing jump system or invalidate story anchors.",
              "Keep the existing 72,000-unit-wide journey legs, seeded streamed sectors, edge-jump travel, scarce encounters and sense of distance. Measure actual time and supply consumption for ordinary voyages in several seeds before changing map scale or resource rates. Long stretches of calm are intentional, not a defect by themselves.",
              "Balance fuel, oxygen, heat, hull wear, repairs, Carbon-to-fuel and the 15-fuel jump cost around meaningful expeditions with preparation and reasonable reserves. Do not remove survival systems or make supplies unlimited; avoid short arbitrary dock cycles, unavoidable stranding or repetitive console chores.",
              "Give early warnings and visible estimated endurance, known nearby resupply options and a modest emergency recovery path if genuinely stranded. Audit normal dock O2 refill versus interior console refill and ensure both behave consistently. Use existing controls and services; optional interior interaction remains meaningful but not mandatory for every refill.",
              "Test a planned trip, unexpected combat, low supply, deep-region journey and return to a known safe station within the leg. Tune resource drain only as needed and preserve the quiet pacing."
            ]
          },
          {
            "id": "region-identity",
            "title": "Update 03 — New region pack",
            "items": [
              "Ship 2–3 new region profiles in this update, not all examples. Add them to optional procedural selection only; do not alter required campaign bands, story placements or visited seeds.",
              "Extend the current eight JOURNEY themes, not a separate galaxy. Add profiles such as Ship Graveyard, Smuggler's Reach, Silent Expanse, Ancient Machine Belt, Crystal Frontier, Fortress Line and Nebula Passage. Each has a recognizable palette, characteristic ore and encounter mix, station availability, danger, background landmarks and brief lore.",
              "Use spatially clustered features and stretches of open space: a long belt, a remote outpost, a distant capital wreck, a contested corridor. Make each leg feel like a place to investigate over time rather than a sequence of densely packed attractions.",
              "Retain existing region/sector hierarchy, seed generation and persistence. Optionally offer a choice of a small number of next destinations at the existing edge jump, showing broad danger and supply information; keep the original forward jump valid. Persist selected metadata and do not regenerate visited sectors.",
              "Keep discovery spacing configurable and measure travel and encounter cadence. Avoid guaranteed combat every few seconds, auto-teleports or forced mini-levels."
            ]
          },
          {
            "id": "navigation",
            "title": "Update 04 — Map & navigation improvements",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Extend existing Galaxy Map, minimap, Journey Log, scanning and claim beacons with discovered station and landmark lists, clear waypoints, distance, rough supply estimates and saved player markers. Unexplored space remains mysterious; do not expose all hidden POIs.",
              "Add optional multi-stop waypoint planning within the current leg with one selected target at a time; draw simple bearing/distance indicators and an unobtrusive route preview. No complex autopilot or mandatory fast travel. Respect the existing one-way journey boundary.",
              "Record survey progress, known safe harbours, notable wrecks and danger reports; preserve old discoveries and support revisiting within the same leg. An optional log of previous legs remains a record, not a promise of return travel.",
              "Keep navigation usable during relaxed exploration and hide unnecessary panels in flight. Test map scaling, waypoints, save/reload and stale targets."
            ]
          },
          {
            "id": "stations",
            "title": "Update 05 — Station variety pack",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Extend station catalogue with trade outposts, refineries, shipyards, military posts, research stations, fuel depots, isolated waystations and black markets. Give each original silhouettes, faction palettes, names and a clear specialty.",
              "Keep essential services accessible at designated safe hubs, with distinct but bounded price and inventory differences. Add simple service-all preview/confirmation and station directory, without fluctuating commodity markets, real-time supply chains or inventory spreadsheets.",
              "Let isolated stations be memorable milestones; place supply points intentionally across journey profiles and give hints before particularly remote regions. Retain existing docking, reputation, station persistence and current cargo transactions.",
              "Make return trips rewarding: a different selection of gear, new contracts, local rumours or a planned upgrade, not mandatory refuelling every few minutes."
            ]
          },
          {
            "id": "contracts",
            "title": "Update 06 — Optional contract pack",
            "items": [
              "Reuse the campaign's shared objective/contract handling if present; add 4–6 optional templates rather than an entire competing story system. Never gate required story clues behind random contracts.",
              "Add optional contract board and one shared event-driven tracker, integrated with current dock UI, map and Journey Log. Offer a few suitable jobs, not an endless quest feed. One tracked contract and a small accepted list.",
              "Create bounty hunts, mining orders, black-box recovery, survey voyages, escort trips, supply deliveries and research assignments. Some are a single local objective; others span several points in the same leg and can be completed during natural exploration. Avoid arbitrary 2–8 minute targets or mandatory timers.",
              "Give clear danger, estimated travel, rewards and faction consequences before acceptance. Larger jobs should justify preparing fuel, selecting a ship and plotting a route; allow abandoning or postponing ordinary jobs. Resolve jobs explicitly before one-way jumps.",
              "Use existing credits, resources, XP, reputation and blueprint rewards. Persist target identity and progress, prevent duplicate payout and verify actual reachability."
            ]
          },
          {
            "id": "encounters",
            "title": "Update 07 — Rare encounter pack",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Expand existing spawn, signal and POI systems with a seeded, spaced encounter catalogue: damaged freighter, abandoned convoy, escape pod, lone miner under attack, travelling trader, derelict beacon, distant patrol engagement, scavengers, pirate ambush and unusual sensor echoes.",
              "Keep events occasional and locally appropriate. No background director constantly generating threats; allow long quiet stretches, choose events from regional identity, and impose sensible spatial/time spacing and population caps.",
              "Let a pilot investigate, assist, observe, salvage or ignore. Use concise radio messages or signals with optional waypoints; no modal interruptions midflight. Hostile encounters should be readable and escapable.",
              "Persist resolved events and one-time rewards, and ensure ignoring a signal does not quietly ruin unrelated progression."
            ]
          },
          {
            "id": "landmarks",
            "title": "Update 08 — Discovery & landmark pack",
            "items": [
              "Add 4–6 POI types this pass; keep the remaining examples as future repeatable content batches.",
              "Extend existing eleven POI types with 4–6 catalogue entries per batch: lost probes, ghost freighters, destroyed mining facilities, relay towers, ancient vaults, wrecked capitals, abandoned habitats, forgotten research satellites, alien egg clusters and defensive rings.",
              "Give each a memorable silhouette, small set of lore variants, rarity, regional affinities, reward pool and one or two straightforward interactions. Mix peaceful discoveries, guarded ruins, valuable wrecks and rare environmental anomalies.",
              "Some discoveries should require careful scanning, following a clue or approaching from a safe direction; not complex puzzle minigames or identical loot buttons. Leave mysteries for later visits within a leg and preserve optional quick salvage.",
              "Record finds in a Discovery Index and maintain stable POI identities, depletion and one-time rewards."
            ]
          },
          {
            "id": "enemy-roster",
            "title": "Update 09 — Enemy ship pack",
            "items": [
              "Limit each pass to 2–4 new ship variants total and test them within their intended threat band before adding more.",
              "Expand existing CFG.SHIPS, AI_PERSONA, LOADOUTS and ATTACKS with 2–4 new variants across suitable factions per batch. Keep original ship classes, faction relations and attack identities recognizable.",
              "Examples: Simulant prism sniper (long charge beam), Rebel rocket raider (brief inaccurate barrage), Corp escort frigate (protects nearby freighters), Swarm stalker (closes distance), Automated siege monitor (slow heavy salvos). Each has a simple readable rule and counterplay.",
              "Make depth emerge from combinations of a few enemy roles, not bigger swarms, accelerated AI or constant dodging. Let scouts retreat, escorts screen, heavies telegraph and patrols remain at plausible spacing. Use existing AI machinery and bounded group sizes.",
              "Verify silhouettes, attack timing, range, counterplay, difficulty gating, neutral hostility and persistence."
            ]
          },
          {
            "id": "weapons",
            "title": "Update 10 — Weapon pack",
            "items": [
              "Ship 3–4 new weapon alternatives per pass, not all listed examples. Compare against the campaign readiness curve and preserve required boss counterplay.",
              "Expand current gun families with a carefully balanced 3–4 alternatives per batch: burst cannon, slow heavy flak, plasma orb, long-range particle lance, torpedo, twin pulse, short ion arc, scatter beam and faction variants. Use existing mounts and weapon catalogues.",
              "Differentiate projectile speed, range, recoil, accuracy, windup, heat and cooldown so the player learns when each weapon excels. Slow heavy guns should reward aim and anticipation; fast guns should suit lighter opponents without dominating every build.",
              "Keep firing intuitive, with the same basic mouse aim and firing controls. Avoid multiple mandatory fire modes, extra ammo categories, random affixes or complex weapon maintenance. Add clear side-by-side stats and optional safe test range.",
              "Preserve viable starter weapons and balance ships against enemies at comparable equipment tiers."
            ]
          },
          {
            "id": "chassis",
            "title": "Update 11 — Playable hull pack",
            "items": [
              "Add 2–3 hulls per pass, using the main campaign's progression and outfit comparisons.",
              "Expand the existing six chassis with 2–3 distinct sidegrades per batch: ranged Longbow, durable Sentinel, salvage Hauler, nimble Wraith, close-range Marauder, deep-space Surveyor and optional carrier after drones.",
              "Use current hull/shield, speed/turn, mounts, bay capacity, mining and sensors rather than adding mass or subsystem simulations. Ships should feel different through handling and practical capabilities. Larger ships have deliberate inertia, not simply more damage.",
              "Give each an original silhouette, engine signature, understandable trade-offs and a credible unlock path via exploration, credits or faction reputation. Keep a favorite ship useful well into later progression.",
              "Clarify ownership, fitted gear and transfer rules; preserve old saves and check loadout/ship switching."
            ]
          },
          {
            "id": "gear",
            "title": "Update 12 — Rare equipment & blueprint pack",
            "items": [
              "Add 3–5 named unlocks per pass, preserving main-story guaranteed rewards and rarity.",
              "Extend the existing five upgrade lines, equipment slots, six blueprint identities and faction prototypes. Add a limited set of named equipment sidegrades, such as a long-range scanner, efficient thruster, recovery shield, improved tractor, rapid vent module or special mining coil.",
              "Make choices legible and trade-offs modest but meaningful: combat endurance versus speed, exploration range versus firepower, mining yield versus defensive capacity. Use bounded stat bonuses and avoid gear-score treadmills, mass calculations, complex power grids or randomized stats.",
              "Give rare technology deliberate sources (research ruins, bosses, faction milestones, deep ore fields) and broad acquisition hints. Keep rare rewards scarce and memorable, with alternate paths for noncombat pilots.",
              "Test derived stat calculations, duplicate blueprint handling, older ownership and progression balance."
            ]
          },
          {
            "id": "bosses",
            "title": "Update 13 — Optional named warship pack",
            "items": [
              "Prerequisite: Main Phase 7. Add 1–2 optional named warships using the shared encounter definitions, not a second boss engine. Do not modify the campaign's required bosses or final victory flags.",
              "Expand Dreadwing, Rust King, Paragon, The Maw and Warden using existing ELITES, ATTACKS and TITAN_PHASES. Add named capital encounters in batches, each with unique silhouette, signature charge sequence, escort composition, territory and reward.",
              "Design duels as tactical, weighty engagements: approach and assess, dodge a heavy telegraphed salvo, exploit recovery, reposition or disengage, then commit again. Use a few distinctive patterns with clear windows, not bullet carpets or frantic waves. A boss can take time without being a health sponge.",
              "Show warning and preparation opportunities; allow retreat when feasible. Optional vulnerable phases use existing hull/attack channels rather than destroyable subsystems. Preserve permanent defeat flags and rare one-time rewards.",
              "Add boss dossiers with rumours and known attack behaviour; test different ships and loadouts."
            ]
          },
          {
            "id": "strongholds",
            "title": "Update 14 — Optional lair & stronghold pack",
            "items": [
              "Prerequisite: Main Phase 7. Add 1–2 optional lair layouts using the shared framework, without new required Network Keys or changes to the campaign ending.",
              "Add optional substantial destinations using existing open-world flight: ancient defense complexes, pirate fortress, protected mining installation, Swarm hive and capital ship staging area. These are places within the galaxy, not fast scrolling arcade stages.",
              "Build 1–2 authored layouts per update from reusable station/POI/turret/spawn templates, with long-range approach, outer defenses, safe repositioning space, optional objectives and a rare final encounter. Let pilots scout, withdraw, resupply and return within the same leg.",
              "Preserve the normal flight engine and regional atmosphere. Use bounded defenders and meaningful attack rhythms; avoid mandatory timed waves, arena locks and relentless reinforcements.",
              "Persist destroyed defenses, completed objectives and one-time rewards. Test retreat, reload, re-entry, death and extraction."
            ]
          },
          {
            "id": "factions",
            "title": "Update 15 — Faction identity pack",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Expand existing faction identity, standing and gear without a political simulation. Give each faction its own outposts, distinctive patrols, local rumours, named captains, optional jobs and a few reputation milestones.",
              "Corp emphasizes escorted trade and ordered defenses; Rust Rebels salvage and irregular raids; Simulants precision and hidden research; Swarm nests and living technology; Automated old machinery and guarded relics; Frontier Pact independent exploration and rescue.",
              "Provide clear standings and foreseeable consequences for helping rival factions. Allow neutral pilots and modest recovery routes after accidental aggression; do not introduce faction administration or mandatory allegiance.",
              "Keep lore short and delivered at appropriate destinations, with progression saved per pilot."
            ]
          },
          {
            "id": "convoys",
            "title": "Update 16 — Convoys & rare fleet encounters",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Expand existing convoy, contested and warzone generation with plausible moving convoys, escorts, miner protection groups, cruiser clashes and occasional capital engagements. Use existing autonomous faction combat and formations.",
              "Make large battles exceptional landmarks with readable fronts and intervals between heavy salvos. The player may watch from afar, choose a side, pick isolated targets, escort a ship or scavenge after the fight. No obligation to participate.",
              "Bound reinforcement counts and duration, use existing persistent wreck and ship snapshots, and avoid simulating galactic warfare offscreen. Keep quiet areas quiet.",
              "Test target priorities, friendly-fire/hostility, rewards and performance with large ships; make outcomes legible without adding a strategy command interface."
            ]
          },
          {
            "id": "scenery",
            "title": "Update 17 — Space scenery & hazards",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Expand existing asteroid clusters and nebula/hazard zones with long belts, rich seams, debris graveyards, comet trails, distant ringed planets, dark dust clouds, bright stars and massive abandoned structures. Keep the current geometric vector identity and cache art.",
              "Use large-scale composition, subtle parallax and restrained lighting to emphasize scale and travel. Avoid decorating every screen with dense clutter. Preserve readable ship silhouettes and weapon telegraphs.",
              "Introduce only a few optional hazards with clear warnings and one intuitive effect, such as solar flare intervals, ion interference or gentle gravitational pull; provide space to fly around and avoid mandatory equipment counters.",
              "Respect seeded layout, 3×3 streaming, existing collision and persistent mined rocks; benchmark large fields."
            ]
          },
          {
            "id": "mining",
            "title": "Update 18 — Mining & salvage pack",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Keep eight existing raw minerals, immediate refinery/fabricator recipes and the current mining beam. Expand through rich veins, oversized rocks, rare deposits, wreck salvage sites and remote prospecting routes, not a much larger manufacturing tree.",
              "Make mining a calm alternative to combat, with satisfying beam feedback, extraction cues and clear ore value. Reward prospecting, choosing profitable targets and planning a cargo return; retain current resource uses and emergency Carbon refining.",
              "Add a handful of recipes only when a new upgrade or consumable needs them; prefer existing components and simple batch craft/required-input previews. No factories, long waiting timers or mandatory processing chains.",
              "Balance income over a full expedition rather than rewarding rapid click repetition. Keep noncombat routes to progression viable."
            ]
          },
          {
            "id": "companions",
            "title": "Update 19 — Companion drones & wingmen",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Extend existing Drone Bay effects with a small number of optional automatic scout, mining, salvage or combat drones. Use simple launch/recall or follow/work action and existing AI/faction rules.",
              "Companions support a voyage and chosen ship role; keep counts small, resource generation bounded and neutral targets safe. No crew management, upkeep spreadsheets or squad command mechanics.",
              "Optional hireable wingman or carrier chassis may be added only after the small-drone implementation is stable. Resolve docking, jumps, death and reload without duplicated units or lost ownership."
            ]
          },
          {
            "id": "boarding",
            "title": "Update 20 — Derelict boarding & interiors",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Reuse existing walkable deck and E interaction for selected rare wrecks, abandoned research ships and stations. Ordinary POIs keep quick salvage. Make boarding optional, atmospheric and unhurried: explore a few rooms, read a terminal, open a sealed door or recover a black box.",
              "Create several reusable layouts with emergency lights, debris, consoles and rare finds. No separate action combat engine, repetitive mandatory puzzles or on-foot oxygen timers. Preserve world pause and always provide a return-to-ship action.",
              "Improve player ship interior with shared layouts for hull roles, cargo manifest, journey console and trophy display. Keep refuel, vent and other essential functions quick through the existing exterior UI.",
              "Persist one-time room loot and discoveries. Verify collision, exit, repeat visits, dock state and save/reload."
            ]
          },
          {
            "id": "stories",
            "title": "Update 21 — Optional faction mini-stories",
            "items": [
              "Prerequisite: Main Phase 1 and the appropriate story/contract foundations. Ship one optional 3–5 step side arc at a time. Do not rewrite the Sovereign storyline or require side-story completion.",
              "Create one compact authored story chain per update built from existing contract, POI, faction, travel and boss systems: lost Corp convoy, Rebel scrapyard rumours, Simulant research expedition, Swarm incursion and ancient Automated signal.",
              "Each has 4–6 meaningful steps with travel, investigation, preparation and occasional combat; allow completion over multiple play sessions, pausing to mine or explore between objectives. Short radio briefings, a few recurring names, discoveries and a distinctive final reward.",
              "Use current-leg or explicitly forward-linked destinations; do not force inaccessible return travel. No mandatory campaign, branching dialogue RPG or artificial deadlines.",
              "Persist quest stages, discovered clues and rewards, and provide clear next-step hints without flooding HUD."
            ]
          },
          {
            "id": "legacy",
            "title": "Update 22 — Pilot records & collections",
            "items": [
              "Main Phase 11 owns campaign completion and epilogue. Extend optional collections only; never count optional collectibles as a prerequisite for victory.",
              "Expand existing pilot records, specializations, Journey Log and Ship Index into a useful long-term journal: discovered landmark types, visited regions, named elite victories, owned chassis, unique technology, rare mineral finds and faction standing.",
              "Add optional milestone unlocks, such as veteran hull paint, new ships, specialist equipment and rumoured destinations. Reward different styles of play; keep progression gradual and bounded, without endless stat inflation or compulsory daily tasks.",
              "Offer self-directed expedition goals and repeatable survey, salvage and bounty commissions with sensible rewards and varied locations. No speedrun requirements, boss-rush arena, season pass, login streak or escalating survival waves.",
              "Persist per-pilot records and recognize existing achievements without granting duplicate rewards."
            ]
          },
          {
            "id": "sound",
            "title": "Update 23 — Audio & effects polish",
            "items": [
              "Make this a focused, independently installable optional content or polish update. Reuse the main campaign's existing foundations when present; never add a new required story gate, invalidate saves or change the ending.",
              "Extend current positional synthesized audio with low mechanical engine rumble, sparse ambient soundscapes, distinct weapon reports, bass-heavy capital charges and distant muted battle effects. Let quiet space actually be quiet; avoid constant intense music.",
              "Use slow-building tension near dangerous signatures and a restrained transition into combat. Sync sound with firing and heavy attack sequences; cap polyphony, avoid clipping and clean up on pause, jump, mute and quit.",
              "Add satisfying but restrained impact, shield ripple, engine trail, beam charge, debris and capital destruction effects. Maintain clear silhouettes, readable threats, and optional reduced effects, shake and separate volume settings."
            ]
          },
          {
            "id": "playtest",
            "title": "Update 24 — Content balance & regression",
            "items": [
              "Main Phase 12 owns campaign release readiness. Run this smaller regression after each content batch, focusing on the new content plus its impact on the normal campaign.",
              "Play several representative pilots over multiple sessions: explorer, miner, bounty hunter and generalist. Measure time to useful upgrades, new hulls, discoveries, named elites, supply stops and journey depth. Judge success by enjoyable voyages and meaningful choices, not actions per minute.",
              "Evaluate encounter spacing, quiet stretches, travel endurance, combat readability, reward balance and the usefulness of older ships/gear. Keep harder encounters difficult through learned timing, positioning and planning instead of rapid attack spam, stat inflation or grinding.",
              "Update help and indices; test standalone offline startup, save migrations, snapshots, one-time rewards, contracts, docking, loadouts, interior, death and recovery. Preserve existing user saves and do not claim full gameplay validation without actually testing.",
              "Stop after tuning and report remaining concerns and the owner's choices. Do not automatically add further mechanics."
            ]
          }
        ]
      },
      {
        "id": "starfall-fleet-visual-v1",
        "title": "Major Plan 3 — Fleet Visual Refinement & Faction Identity",
        "description": "Eight ordered FLEET-VISUAL1A–1H passes: reusable cached artwork toolkit and cropping repair, five independently designed faction fleets, unique named elites and bosses, then Ship Index and performance validation. Recommended visual-first sequence; no gameplay rebalance.",
        "preamble": "Build upon the latest existing Starfall Frontier rather than recreating it. This is an artwork-only overhaul: intentionally replace simplistic shared NPC hull designs while preserving top-down momentum flight, gameplay, AI, weapon behavior and attack timings, ship stats, collisions, progression, factions, encounters, campaign flags, saves, controls and offline HTML support. Preserve current player chassis artwork unless a specific compatibility fix is needed. Keep the existing Canvas 2D renderer and cached sprite architecture. The target is detailed top-down hard-surface sci-fi game artwork, not flat minimalist vector icons: strong silhouettes, layered bevelled armour, deep recessed machinery, restrained material highlights and small purposeful emissive details. Organic vessels use equivalent biological depth. Ships face right at rotation zero. Each faction must be recognizable without colour; every class and named elite must have independently authored geometry, not recoloured or rescaled shared shapes. Reuse low-level drawing helpers but not finished hull designs. Use supplied Simulant concept images if attached; otherwise follow the detailed written direction in this plan. Generate complex static art once and cache it, not each frame. Implement only the selected phase; do not automatically implement later phases or change gameplay. Test affected systems and update the development log.",
        "phases": [
          {
            "id": "fleet-visual-1a",
            "title": "FLEET-VISUAL1A — Artwork toolkit, sprite baking & cropping repair",
            "items": [
              "Inspect CLASS_HULLS, greebleShip(), drawShipBaseScaled(), shipKey(), getShip(), live ship draw calls and Ship Index generation in the latest game. Establish the actual sprite/cache contract and identify shared class hulls, elite reuse and oversized transforms. Do not rewrite the game renderer or change gameplay.",
              "Introduce an artwork registry indexed by faction, class and named ship ID, with normalized local geometry, explicit forward direction, origin, visual dimensions, optional hardpoint/engine metadata, bake resolution and deterministic detail seed. Permit existing artwork to remain as a temporary fallback during subsequent fleet passes; do not silently leave final designs using it.",
              "Create reusable Canvas 2D utilities for bevelled plates (dark edges, directional gradients, raised highlights and contact shadows), recessed cavities and machinery, structural rails, segmented engines and barrels, turret mounts, cooling vents, seams, sockets, fasteners, pipes, coils, pistons, localized wear and restrained emissive channels. Include curved paths, layered chitin, ribs, membrane and organ primitives for the later Swarm. Use at least three material brightness values, consistent lighting and purposeful detailing rather than random line noise or neon perimeter outlines.",
              "Separate collision radius and world-space visual scale from artwork bounds, transparent padding, resolution and rotation origin. Compute or explicitly author conservative bounds including protrusions and static effects; fit the entire asset without shrinking its intended world size. Fix clipped capital/boss previews and inspect actual in-world sprites, preserving weapon origins and collision behavior.",
              "Prebake transparent static artwork once per unique visual definition/resolution with deterministic seeds; render via drawImage and retain the same cache for instances and previews. Bound memory and bake work; choose smaller resolutions for drones and higher ones for large ships as needed. No per-instance regeneration, per-frame polygon/gradient construction, gameplay image encoding or new external dependencies. Keep dynamic thrust, shields, telegraphs, flash and damage FX separate.",
              "Create one detailed Simulant dreadnought as a quality benchmark/pilot, not the whole fleet. Target graphite layered metal, precise separated armour sections, inset violet light, visible machinery and an intimidating distinct silhouette. Check at actual gameplay scale and enlarged preview, including a monochrome silhouette. Verify full sprite bounds, rotation, weapon alignment, cache reuse, cold-start bake time and a representative fleet frame-time baseline. Record measurements rather than guessing."
            ]
          },
          {
            "id": "fleet-visual-1b",
            "title": "FLEET-VISUAL1B — Simulants: cold calculated machinery",
            "items": [
              "Use Phase 1A's toolkit and registry; inspect the reference dreadnought and refine it if necessary. Redesign all ten standard Simulant classes individually: drone, fighter, gunship, miner, cargo, support, cruiser, dreadnought, capital and boss. Keep existing class IDs, stats, attack behavior and world sizes.",
              "Use predominantly black/graphite and charcoal armour, cold gunmetal edges, at least three neutral material shades, thin recessed violet channels and rare bright violet-white cores. Purple is active technology, not the outer outline or majority of the hull. No conventional human cockpit; use precise, predatory, deliberate symmetry and separated layered armour with machinery visible between sections.",
              "Author different silhouettes: diamond or three-prong drone; needle/spear fighter with detached-looking blades; broad gunship with twin weapon assemblies; angular claw miner; elongated articulated cargo spine with containment modules; crescent/ring support craft; long lance cruiser; wide multi-pronged siege dreadnought; massive layered capital with multiple structural arms and weapon banks; unique complex alien-machine boss chassis. Do not recycle the same hexagon, polygon or scaled fighter across classes.",
              "Use the supplied concept references (if attached) for surface depth: overlapping angular or pitted metallic plates, deep dark recesses, independent engine/barrel housings, violet strips set into armour, and a few luminous cores. Keep small details subordinate to larger architecture. Preserve the old GameMaker design principle of crisp readable silhouettes rather than flat icons or excessive bloom.",
              "Validate all ten sprites on dark space at gameplay scale and in the index; compare monochrome silhouettes, check complete bounds and distinct cache keys. Named elite redesigns belong to 1G; preserve their functioning artwork until that pass."
            ]
          },
          {
            "id": "fleet-visual-1c",
            "title": "FLEET-VISUAL1C — Rust Rebels: salvaged industrial warfare",
            "items": [
              "Author independent hull geometry for all ten standard Rebel classes; preserve the established visual registry, game IDs and all gameplay. Do not tint or modify a Simulant/Corp template to make the fleet.",
              "Build from weathered beige/tan armour, rusty brown steel, charcoal exposed machinery, orange heat and engine accents, occasional yellow-black hazard markings. Use controlled asymmetry, mismatched welded plates, practical salvaged engines, pipework, external tanks, chipped paint and localized scratches. Show real structural depth; avoid random clutter.",
              "Design a compact scavenged drone; patched interceptor; broad gunship with mismatched external weapon pods; converted industrial mining rig with extraction tools; open-truss cargo hauler with containers; support tug with mechanical service arms; long improvised cruiser with offset batteries; slab-armoured siege dreadnought; mobile scrap-fortress capital; and distinct heavily armed salvaged boss superstructure. Each must be readable by role without colour.",
              "Keep attachments tied to believable physical mounts; align visible propulsion and weapon housings with existing effects wherever practical without changing firing behavior. Bake and cache all ten designs, inspect at live scale and full preview, verify bounds, and leave Rust King for 1G."
            ]
          },
          {
            "id": "fleet-visual-1d",
            "title": "FLEET-VISUAL1D — Corp Syndicate: precision military-industrial fleet",
            "items": [
              "Redesign all ten standard Corp classes with independent clean manufactured silhouettes. Use the established visual toolkit, preserving gameplay IDs, parameters and saves.",
              "Use white/pale ceramic armour with convincing material shading, dark navy structural sections, brushed steel, restrained cyan functional lights, fine gold markings and subtle serial-like details. Standardize small parts, engines and turret mounts rather than sharing complete hulls. Make ships expensive and professional, not flat white plastic toys.",
              "Design a compact manufactured sensor drone; swept interceptor; twin-boom gunship with integrated weapon pods; purpose-built extraction miner; streamlined modular freighter; service/sensor support vessel; long naval cruiser; wide armoured dreadnought with orderly batteries; prestigious command capital; and distinctive heavy flagship-type generic boss. Keep proportions and shapes clearly different, including civilian roles.",
              "Use precision panel gaps, recessed engines, controlled metallic edge highlights and believable mechanical construction. Preserve existing attack and engine effect alignment. Cache all ten sprites and review silhouettes, bounds, scale and visual contrast; leave Paragon for 1G."
            ]
          },
          {
            "id": "fleet-visual-1e",
            "title": "FLEET-VISUAL1E — Swarm: living organic vessels",
            "items": [
              "Create independently authored organic artwork for all ten existing Swarm classes. Do not use mechanical class hulls, metallic panels, thruster nozzles or generic mechanical greebles. Preserve the current faction mechanics, attack patterns, regeneration and visual telegraphs.",
              "Use layered curved chitin/exoskeleton, ribbed tissue, membranes, spines, mandibles, tendrils, veins and recessed glowing organs. Draw convincing biological shading, contact shadows and overlapping anatomy. Use a restrained natural palette with readable bioluminescent accents; preserve existing faction readability and colour choices where compatible.",
              "Explore a spore/larval drone, predatory insect fighter, crustacean gunship, clawed feeding/mining organism, segmented cargo larva, floating jellyfish-like support, elongated predatory cruiser, broad plated siege beast, immense leviathan capital and distinct generic apex organism boss. All ten must have different silhouettes while feeling related evolutionarily.",
              "Use the toolkit to bake static anatomy, with lightweight separate pulses/breathing or other existing biological effects. Do not require per-frame regeneration of complex geometry. Establish reusable optional anatomical modules for future mutations, without adding mutations or balance changes now.",
              "Inspect all ten on a dark background and at combat scale, verify no mechanical-looking fallbacks, clipping or invalid cache reuse. Leave The Maw's individual redesign to 1G."
            ]
          },
          {
            "id": "fleet-visual-1f",
            "title": "FLEET-VISUAL1F — Automated: ancient forged sentinels",
            "items": [
              "Completely redesign all ten standard Automated classes in the requested ancient dwarvish industrial / autonomous robotic sentinel direction. Replace dominant yellow/amber artwork with dark iron, aged graphite, weathered gunmetal and steel, occasional tarnished inlays and small red optical sensors or energy apertures. Keep gameplay mechanics and faction identity IDs intact.",
              "Use heavy forged stepped armour, interlocking slabs, mechanical joints, concentric mechanisms, pistons, engraved architectural details and small ominous red eyes. Make these vessels rugged, ancient, blocky and weighty, unlike sleek predatory Simulants. Avoid bright yellow hexagons, all-over red glow and a generic modern fighter aesthetic.",
              "Design a floating mechanical eye drone; compact armoured sentinel fighter; articulated weapon construct gunship; ancient excavation machine miner; heavy reliquary/truss cargo vessel; maintenance construct support; elongated forged cruiser; broad stepped siege dreadnought; flying mechanical citadel capital; and imposing concentric/architectural generic boss. Author all ten independently rather than sharing finished hulls.",
              "Update faction visual identifiers, engine accents and related cosmetic effects to match the new material language where appropriate. Do not recolour critical hostile/neutral status cues or attack warnings into ambiguity. Maintain visible separation from Rebels and Simulants even in monochrome.",
              "Bake/cache the fleet and verify all ten designs, full sprite bounds, performance and live combat readability. Warden and Core Sentinel get unique artwork in 1G."
            ]
          },
          {
            "id": "fleet-visual-1g",
            "title": "FLEET-VISUAL1G — Individually authored elites & legendary bosses",
            "items": [
              "Audit the latest elite/boss catalogue and give every existing named ship a unique artwork definition and stable cache identity. Preserve its existing stats, scripts, attack phases, weapon timing, collision, boss persistence and rewards. Do not create new encounters merely because an artwork example is listed; skip and report any named entry not in the current export.",
              "Simulants: Dreadwing as predatory heavy warship with twin assemblies; Dreadwing Prime as a distinct evolved architecture; Herald of the Starfall as elongated prototype; Citadel Warden as armoured relay fortress; Foundry Lord as massive industrial siege forge; Spire Marshal as elongated command structure; Sovereign Vanguard as imposing flagship. Keep each silhouette independently authored, not stripes on shared capital art.",
              "The Starfall Sovereign must be the artwork centerpiece: a colossal alien-machine superstructure, inspired by the supplied radial Simulant image with a layered concentric central reactor and large separated surrounding weapon assemblies. Predominantly dark intricate metal, recessed purple conduits and dramatic but restrained emissive cores. Keep its existing attack logic and ensure apparent forward/rotation behavior is coherent even with a radial silhouette.",
              "Other factions: Rust King as huge asymmetrical salvage throne; Paragon as prestigious precisely manufactured flagship; The Maw as terrifying living siege organism; Warden as ancient armoured siege construct; Core Sentinel as unique radial/concentric ancient guardian with small red optical core. Audit and cover any additional named designs discovered in the current game.",
              "Align physical weapon housings, muzzle points and energy emitters to existing attacks where feasible; preserve timing, aim and gameplay origin. Use separate existing dynamic effects and optionally lightweight cosmetic layers only. Give large hulls sufficient bake resolution and transparent bounds without changing world-space size.",
              "Compare each named elite to its base class and other elites in silhouette-only and full-colour previews; verify no unintended cache aliases, cropping, attack alignment or save regressions. Report the complete actual redesigned roster."
            ]
          },
          {
            "id": "fleet-visual-1h",
            "title": "FLEET-VISUAL1H — Ship Index, visual consistency & performance validation",
            "items": [
              "Improve the existing Ship Index rather than creating another catalogue. Show full uncropped sprites with natural aspect ratio, larger click-to-inspect previews, faction switching/filtering, dark space preview background, readable existing statistics and descriptions. Use the exact artwork/cache as live gameplay, not unrelated portrait assets.",
              "Add optional monochrome silhouette comparison and relative-world-size comparison modes (clearly label normalization vs actual scale). Include regular and named ships, keep small/mobile viewport navigation functional, and preserve the current player chassis entries.",
              "Audit all five fleets × ten standard classes plus every existing named elite. Check unique faction/class and elite artwork definitions, stable cache keys, complete alpha bounds, safe padding, correct orientation/origin, believable engines/weapons and distinguishable silhouettes. Fix remaining flat, repetitive or clipped designs rather than merely boosting glow.",
              "Compare Phase 1A baseline against final representative quiet travel, dense fleet combat and a boss encounter at equivalent settings; measure startup/bake time, frame time/FPS, cache count and approximate sprite memory. Ensure static art is not being regenerated per frame or per enemy. Use practical resolution tiers and bounded memory; document actual measurements and remaining limitations. Do not claim a performance improvement without testing.",
              "Verify real gameplay visuals, rotation, attack/telegraph alignment, docking, travel, boss persistence, fresh/existing saves and standalone offline startup. Preserve all current stats, balance and campaign functionality. Confirm preview rendering and any image encoding do not stall active gameplay.",
              "Update game log and note visual catalogue conventions so future faction ships reuse primitives/material language while receiving independently designed silhouettes. Stop after validation: no additional gameplay, new story, new progression or automatic content expansion."
            ]
          }
        ]
      },
      {
        "id": "starfall-cohesion-v1",
        "title": "Major Plan 4 — Frontier Cohesion & Final Gameplay Refinement",
        "description": "Integration and polish based on the December 11 Starfall Frontier export, its changelog through Optional Update 18, and the implemented Sovereign finale. Assume all earlier three major plans are completed, including remaining optional companions, boarding, faction mini-stories, records, audio and visual work. Reinspect actual code at implementation time; reconcile existing systems instead of duplicating them. Preserve six campaign chapters, one-way expeditions, optional activities, top-down combat and performance. No second huge campaign or RTS-scale faction simulation.",
        "phases": [
          {
            "id": "cohesion-audit",
            "title": "Phase 1 — Integration audit, progression integrity & release safeguards",
            "items": [
              "Read current source, in-game changelog and completed roadmaps. Map each feature to its actual catalogue, runtime, UI, saved fields and consumers; distinguish implemented behavior from intended features. Remove stale future-phase text and correct misleading labels, without replacing working systems.",
              "Fix Q spawn-test contamination: the reviewed killShip excludes test enemies from contract progress and boss persistence, but still drops ordinary loot and changes kill counters, earned-credit statistics, XP and standing. Propagate test provenance to descendants/pickups and exclude them from every genuine reward, record, mission and reputation path. Keep zero-reward practice hulks and make debug access clearly optional.",
              "Audit save/jump/respawn transactions, unique boss flags, contract turn-ins, equipment ownership and pending rewards. Add a lightweight optional diagnostic harness for catalogue references, stable IDs, reward invariants and invalid numeric state. Preserve legacy profiles and legitimate earlier progress.",
              "Check true standalone export: current markup references src/images/relay.jpg and src/images/menu-vista.jpg and Relay recordings use remote audio URLs. Package authorized assets or intentional local fallbacks/captions; test no-network startup, audio, save/load and overlay recovery. Do not claim remote media works offline without testing."
            ]
          },
          {
            "id": "cohesion-navigation",
            "title": "Phase 2 — Expedition navigation, safe staging & one-way commitment",
            "items": [
              "Unify Galaxy Map, Journey Log, campaign objectives, station directory, route planner, discoveries and tracked contracts around a shared leg-aware destination record and waypoint resolver, with stable ID, position, access and resolved/active state. Keep historical markers clearly separate from reachable destinations.",
              "Preserve forward-only jumps and hold-within-band preparation. Before committing, show campaign gate/readiness, fuel/O2, completed unclaimed contracts, incomplete jobs that will lapse and known optional sites left behind. Offer turn-in or route actions; never auto-complete jobs or introduce unrestricted backtracking.",
              "Improve approximate route estimates using distance, fitted hull, actual travel speed, boost, supplies, known hazards and friendly station access. Use stationAccess consistently for docking, nearest safe harbor, emergency aid and respawn; inspect the fixed (120,120) respawn fallback when no friendly loaded dock exists.",
              "Handle stale destinations including unloaded destroyed stations, spent POIs and defeated bosses. Test migration, hostile standing, low supplies, one-way commitment, postgame travel and mandatory story-site reachability."
            ]
          },
          {
            "id": "cohesion-contracts",
            "title": "Phase 3 — Contracts, faction standings & encounter outcomes",
            "items": [
              "Use a typed shared gameplay event pipeline with provenance (pilot/companion/NPC, faction, target, leg, source, quantity). Current contractOnKill broadly counts non-neutral/non-player victims, and collectPickup calls contractOnMine for minerals from different sources. Match actual bounty requirements and distinguish extraction, salvage and supply delivery; do not silently redefine advertised contracts.",
              "Keep supply contract progress synchronized whenever cargo changes, including crafting, selling, buying, loss and salvage. Reuse contractTurnIn's existing hold recheck and consumption. Ensure no duplicate payouts; define mining orders as extraction milestones or deliveries with clear labels.",
              "Build a few context-sensitive jobs around existing convoy lanes, miner protection, fleet clashes, wreck yards and optional lairs: escort marked convoy, recover named wreck, investigate a signal, support a patrol. Use real existing targets and bounded outcomes rather than another random quest engine.",
              "Connect participation to existing faction standing, local wire, station offers, survey log and completed faction mini-stories. Avoid passive or friendly-fire farming; preserve neutrality and amends. Handle destroyed/hostile issuers through a fair cancellation or explicit alternative; test jump lapse and reload."
            ]
          },
          {
            "id": "cohesion-economy",
            "title": "Phase 4 — Coherent mining, salvage, crafting & outfitting",
            "items": [
              "Trace all eight minerals, salvage, refined goods, components, recipes, blueprints and equipment from acquisition through use/sale. Identify obsolete ingredients, contradictory unlocks, duplicate recipes and rewards with no use; make small catalogue fixes rather than adding more currencies.",
              "Connect rich veins, oversized rocks, motherlodes and wreck yards to station crafting, contracts and outfit goals. Show actual 'used for' hints, next attainable upgrades and acquisition sources from shared definitions; distinguish sale price from crafting value.",
              "Make existing station roles lightly meaningful: refinery for materials, shipyard for hulls, research for rare technology, military for combat gear, fuel/waystation for expedition support. Keep safe services and bounded stock/price differences; no complex dynamic market simulation.",
              "Reconcile actual cargo limits and inventory counts with mining, pickups, salvage, crafting, transfers and UI. Correct the reviewed mineral pickup floater's hardcoded +1 for multi-unit gains; prevent silent loss. Preserve non-cargo campaign flags and grant-only modules.",
              "Measure net income and time-to-useful-upgrade for mining, combat and exploration at each danger band. Keep all three viable and avoid forced repetitive grinding, trivial crafting profit loops or blanket price inflation."
            ]
          },
          {
            "id": "cohesion-interiors",
            "title": "Phase 5 — Ship interiors that connect to actual ship systems",
            "items": [
              "Inspect completed Optional Update 20 before working. The reviewed interiorDeck uses one fixed layout, and NAV console contains Chapter I and 'future phase' hints. Replace legacy dialogue with actual campaign and postgame state.",
              "Give hull families recognizable interiors using shared room/console definitions and existing movement/collision: compact light ship, armored heavy hull, mining/cargo and exploration layouts. Make bridge, reactor, life support, cargo and airlock reflect fitted equipment and hull role.",
              "Bridge opens real navigation/routes; cargo console opens actual inventory; reactor displays heat/power and invokes existing controls; life support shows O2/endurance; fuel uses existing dock service. No parallel inventory, resource or stat systems. Keep quick exterior management available.",
              "Keep interiors optional and safe; explicitly preserve pause behavior or restrict combat entry if necessary. Verify entering/exiting cannot reset cooldowns, heat, fuel or boss phases. Integrate already completed boarding with salvage and black-box objectives using the same rewards and persistence, not a second boarding system."
            ]
          },
          {
            "id": "cohesion-builds",
            "title": "Phase 6 — Meaningful ship roles, loadouts & companion integration",
            "items": [
              "Audit available hulls, mounts, module bays, upgrades, specializations, power modes, blueprints and rare gear after all previous plans. Verify advertised modifiers apply and appear in effective stats. Emphasize distinct handling, endurance, mining, sensors, combat sustain and cargo rather than adding many hulls.",
              "Improve existing outfit comparisons with effective DPS/range, energy/heat burden, shield recovery, actual supply endurance and cargo tradeoffs; readiness should reflect more than damage. Add optional named loadout presets for owned equipment with clear dock eligibility, preview and validation; never duplicate gear or silently purchase.",
              "Integrate completed companion drones/wingmen from Optional Update 19 into actual targeting, damage attribution, kill/contract/reputation and pilot record systems. Display role/status/commands/recovery in existing views, bound populations and prevent AFK farming or duplicated rewards.",
              "Test diverse ship builds against patrols, mining, fleet clashes and representative bosses. Make small measured adjustments to problematic extremes and preserve recognizable combat timing and art."
            ]
          },
          {
            "id": "cohesion-world",
            "title": "Phase 7 — Connected regions, discoveries & living encounters",
            "items": [
              "Use existing seeded geography and entities to add small contextual relationships: a relay charts a nearby ruin, mining facilities have associated patrols or convoys, fleet clashes leave a charted salvage opportunity and local wire reports the outcome. No persistent war simulation.",
              "Connect faction identity, station roles, convoy routes, rumors, hazards and POI affinities to each region's theme. Preserve quiet sectors, fixed group budgets, deterministic geography and safe approach lanes.",
              "Let selected discoveries reveal one further existing POI, job or optional named warship through stable leg-aware IDs. Add a bounded set of short optional discovery chains, not an endless mission feed or mandatory rare spawns.",
              "Use Discovery Index, survey record and codex to link discovered sites and resolved encounters. Keep secrets hidden until discovered. Test sector unload, convoy movement, old snapshots, cleared sites and procedural reproducibility; do not restamp defeated bosses."
            ]
          },
          {
            "id": "cohesion-postgame",
            "title": "Phase 8 — Campaign continuity & rewarding postgame",
            "items": [
              "Review all six chapters as one continuous journey. Reconcile Relay dialogue, campaign journal, nav consoles, station rumors, codex and actual objective state. Remove obsolete future-phase messaging and repeated early tutorials.",
              "Connect chapter milestones to existing regional gear, staging services and optional opportunities through concise context, without altering deterministic story gates, keys or boss rewards. Preserve optional play and alternative routes.",
              "After Sovereign victory, expand Continue Exploring into a compact optional expedition board with reachable unresolved lairs, rare blueprint leads, advanced mining, discovery collections and distant legs. Never resurrect the Sovereign or add a compulsory new antagonist.",
              "Use existing pilot records/collections from Optional Update 22; distinguish historical missed content from reachable goals under forward-only travel. Avoid impossible completion requirements. Preserve ending, Pact Laurel, all earned equipment and once-only victory record; test old completed saves and postgame travel."
            ]
          },
          {
            "id": "cohesion-interface",
            "title": "Phase 9 — Unified interface, guidance & audiovisual consistency",
            "items": [
              "Reconcile dock, inventory, codex, guide, map, Journey, HUD, settings and changelog around shared names, icons, effective stats, controls and state. Keep compact neon layout and remove duplicate or stale information instead of redesigning everything.",
              "Offer one consistent next-action display with selectable campaign waypoint, tracked contract or personal route; keep other goals accessible without HUD clutter. Respect user markers.",
              "Unify Relay prerecorded audio, contextual captions, radio and alerts using priorities/cooldowns, including low supplies and boss warnings. Caption-only fallback is intentional; no synthesized replacement unless requested.",
              "Audit Fleet Visual Plan 3 consistency in gameplay and preview scales, weapon emitters, newer Nexus/core-orb, station roles and companions. Retain caching and restrained effects. Check keyboard/touch and overlay pause ownership, particularly Q test bench versus interior power controls, escape/back and dock/interior transitions."
            ]
          },
          {
            "id": "cohesion-validation",
            "title": "Phase 10 — Integrated playthrough, balance & release performance",
            "items": [
              "Perform a real clean-pilot playthrough from Haven to Sovereign and beyond after all phases. Test representative alternate chassis and mining/combat/exploration routes. Record measured time-to-gear, travel-to-action ratio, supplies, income, boss duration, deaths and readiness; distinguish observed outcomes from static review.",
              "Test migrated profiles, test rewards, station access, cargo conservation, companion attribution, contract turn-in/lapse, depleted resources, hostile standing, respawn, retreat and boss persistence. Do not redo completed expansion content.",
              "Stress-test asteroid fields, fleet clashes, capital fights, UI opening, convoy traffic and long expeditions with many saved sectors. Measure frame time, live entities, cache size, saves and autosave spikes; optimize measured problems with bounded updates/culling/cache limits.",
              "Validate actual standalone HTML in a clean browser with networking disabled, media fallbacks, core actions, settings, save migration and keyboard/touch controls. Update changelog with verified changes and maintain regression checklist. Stop at a coherent polished game; no unrelated giant mechanics."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "castle-of-bricks",
    "title": "Castle of Bricks",
    "category": "Puzzle",
    "description": "Collect and place red bricks, smash cracked walls, dodge castle hazards and gather every coin to unlock the exit.",
    "file": "games/castle-of-bricks-offline.html",
    "theme": "bricks",
    "cover": "assets/covers/castle-of-bricks.webp",
    "updatedAt": "2026-12-06T01:02:12Z",
    "summary": "A medieval puzzle platformer inspired by Castle of Elite. Solve handcrafted castle halls with limited brick pieces, construct stairs and bridges, smash obstacles and collect every coin to open the exit. Build and share custom levels in the included editor.",
    "infoStats": [
      {
        "value": "15",
        "label": "Authored halls"
      },
      {
        "value": "8",
        "label": "Brick shapes"
      },
      {
        "value": "30 × 17",
        "label": "Level grid"
      }
    ],
    "contents": [
      {
        "title": "Puzzle platforming",
        "items": [
          "15 handcrafted halls — From First Steps and Plank Walk to The Tower, The Vault and Grand Hall.",
          "Movement — Run, jump and build while moving.",
          "Coin objectives — Collect every coin before entering the portal; restart anytime."
        ]
      },
      {
        "title": "Brick construction",
        "items": [
          "Eight shapes — Brick, Pair, Beam, Block, L, T, S and Z.",
          "Limited supplies — Collect red caches, rotate pieces and place them using a valid-placement preview.",
          "Hammer — Smash cracked grey bricks or remove and recover placed red pieces."
        ]
      },
      {
        "title": "Obstacles & enemies",
        "items": [
          "Goblins — Stomp them from above or wall them off; side contact hurts.",
          "Spikes and moving slabs — Avoid spikes and ride platforms.",
          "Switches and doors — Activate brass switches to open gates."
        ]
      },
      {
        "title": "Level editor & saves",
        "items": [
          "Object palette — Paint terrain, coins, spawn, exit, goblins, pickups, switches, doors, movers and torches.",
          "Custom levels — Name, test, save, import and export halls.",
          "Campaign progress — Replay unlocked halls; local progress and audio settings."
        ]
      }
    ],
    "ideas": [
      {
        "id": "classic-puzzle-small-additions-v3",
        "title": "Major Plan 1 — Subtle Puzzle Expansion",
        "description": "10 small, independent additions focused on puzzle variety and atmosphere. Preserve the classic rules, existing enemies and mechanics. Select one phase at a time; no major expansion or overhaul.",
        "preamble": "Extend the current live Castle of Bricks, not a new game. Preserve the existing art, UI, movement and jump envelope, one carried fixed-orientation piece at a time, no rotation, permanent per-cell demolition without refund, all-coins exit goal, lethal enemy contact and instant restart. Keep existing levels, saves, custom maps, editor tools, enemy behaviours and mechanisms intact. The owner reports Hopper and Watcher already implemented in the live version; preserve them and confirm the actual current implementation rather than re-adding them. Keep new objects opt-in and simple, use shared runtime/editor catalogues, and support paint/select/erase, previews, validation, save/load, JSON import/export, thumbnails and test play where applicable. Old maps must behave exactly as before. Implement only this selected phase, with one or two small solvable demonstration puzzles where useful. No health, upgrades, RPG systems, expanded combat, new currencies or major physics rewrites. Check the standalone export for syntax and startup errors.",
        "phases": [
          {
            "id": "preplaced-red",
            "title": "01 — Pre-placed red construction bricks",
            "items": [
              "Add an editor brush for ordinary red construction cells that exist when a room starts. Paint and erase individual grid cells or a rectangular group using the existing tools. They are identical to placed red bricks: solid, floating, destructible one square at a time, never refundable, and subject to the usual spark/hazard rules.",
              "Store initial placed cells in optional level data, validate coordinates and overlaps, and instantiate them through the existing builder state on load/restart. They do not occupy the player's carry slot or consume pickups. Existing maps default to none. Test opening a passage by demolition, rerouting a sentinel and restarting to restore the original arrangement."
            ]
          },
          {
            "id": "extra-fixed-shapes",
            "title": "02 — Additional construction shapes",
            "items": [
              "Add a small number of useful red piece families to the existing catalogue: four-cell horizontal beam and vertical column, three-cell small corner, five-cell U, six-cell staircase and five-cell cross. Use distinct IDs for each genuinely different fixed orientation; avoid redundant rotations. Retain all existing shapes and IDs.",
              "Keep one carry slot, no rotation, identical placement and hammer rules. Update pickup art, ghost, editor dropdown/preview, validation and thumbnails using the shared shape data. Check the larger pieces fit correctly, do not create unintended placement advantages or change jump reach. Add a compact room illustrating why one or two new shapes are useful."
            ]
          },
          {
            "id": "crumbling-stone",
            "title": "03 — Crumbling platforms",
            "items": [
              "Add one distinct optional cracked-looking floor tile, visually different from hammer-destructible bricks. A grounded player or ground enemy standing on it starts a clear cracking animation; after about one second it collapses permanently until restart. No random timing or regeneration. Ordinary stone and cracked walls retain their rules.",
              "Use the shared solid provider so actors and heavy bricks respond when support disappears. Keep triggering simple and consistent; document whether heavy bricks also trigger it (default: yes on supported contact). Test a temporary crossing, dropping a sentinel to a lower corridor and an alternative return route made with red bricks."
            ]
          },
          {
            "id": "timed-switch",
            "title": "04 — Timed switches",
            "items": [
              "Add a timed variant of the existing brass switch using existing door channels, with an editor duration of 3–10 seconds (default 5). Contact opens linked doors for that interval; leaving and touching again can restart the timer. Standing on the switch must not renew it every frame. Preserve latching switches and weighted plates.",
              "Display a readable diminishing ring or small timer on the switch and a closing warning on the door. Respect existing latch/plate state rather than overriding it; reset timers on restart and freeze while paused. Use existing safe door closure behaviour, test a puzzle where the route must be constructed before activating the switch."
            ]
          },
          {
            "id": "retractable-spikes",
            "title": "05 — Retractable spikes",
            "items": [
              "Add an optional retractable version of existing spikes. Give it a predictable repeating safe/retracted interval, brief visible warning, and extended lethal interval. Use simple editor cycle duration and initial phase controls with sensible defaults. Optionally support an existing channel to hold spikes retracted; do not add a new logic network.",
              "While retracted, spikes are safe; while extended use the same hazard interactions as ordinary spikes for player, enemies and relevant placed bricks. Keep static spikes unchanged. Reset cycle deterministically, pause with gameplay, and test a crossing and a sentinel trap."
            ]
          },
          {
            "id": "conveyors",
            "title": "06 — Conveyor floors",
            "items": [
              "Add left/right conveyor floor tiles with a subtle animated belt/arrow and modest configurable speed. Only supported grounded player, ground enemies and heavy bricks receive belt movement; normal floating red cells and airborne actors are unaffected.",
              "Apply displacement through existing collision/movement functions, not teleportation. Prevent pushing actors through walls, moving them twice or changing basic jump reach on normal terrain. Check opposing player input, transfer off belt, heavy brick transport onto a pressure plate and enemy routing into a hazard. Keep this optional and modest."
            ]
          },
          {
            "id": "wall-beam",
            "title": "07 — Fixed beam emitters",
            "items": [
              "Add a wall-mounted emitter facing left, right, up or down, reusing the live Watcher's beam ray and blocker logic if available. A continuous or simple periodic beam ends at the first solid tile, door or placed red cell; it never passes through a blocking brick. Use clearly different inactive/warning/active art and visible origin and end.",
              "The active beam is lethal to the player and follows the Watcher's existing enemy interaction rules; blocking red bricks remain intact unless existing Watcher rules explicitly require otherwise. Preserve Watcher behaviour. If the live implementation is missing, first confirm with the owner rather than adding a second enemy or a large beam engine. Test shielding a corridor with a brick, then exposing it by hammering the brick."
            ]
          },
          {
            "id": "decor-catalogue",
            "title": "08 — Decorative object catalogue",
            "items": [
              "Extend the existing torch/decor brush with a modest reusable catalogue of stained-glass windows, chains, banners, suits of armour, statues, barrels, bookshelves and gothic arches. Make these purely background objects, with no collisions, interactions, physics or puzzle requirements.",
              "Offer a few visual variants via shared sprite painters, stable IDs and explicit background layering. Keep decor darker and quieter than gameplay tiles, enemies and coins. Support editor previews, selection/erase, thumbnails and optional data fields that default to empty for older maps."
            ]
          },
          {
            "id": "castle-palettes",
            "title": "09 — Additional castle themes",
            "items": [
              "Build on Gatehouse, Crypt, Forge and Moon Tower with five purely visual themes: Overgrown Courtyard, Ancient Library, Royal Treasury, Frozen Dungeon and Underground Cistern. Reuse existing background and art pipelines with distinct palettes, distant silhouettes, subtle fog/dust/embers and appropriate decor.",
              "Expose an optional saved per-map theme choice using the existing theme preview selector or its equivalent. Preserve existing automatic theme selection for older maps and do not add ice, water, swimming or environmental physics through this phase. Keep effects lightweight and playable objects readable; retain existing music or use restrained variations."
            ]
          },
          {
            "id": "small-room-packs",
            "title": "10 — Small handcrafted puzzle packs",
            "items": [
              "Add a small pack of 6–10 carefully authored rooms (not a massive campaign overhaul). Prefer compact single-screen or modest scrolling puzzles combining existing fixed red pieces, heavy bricks, pressure plates, portals, swaps, sparks and predictable enemies including Hopper and Watcher where confirmed. Use any selected new mechanics sparingly, introducing one new rule at a time.",
              "Keep all existing halls, custom maps, progress keys and unlocks. Append or make an optional pack with stable IDs; no forced progression reset. Each room must be solvable with the supplied pieces and current jump envelope without pixel-perfect tricks, and must support quick retry. Include varied demolition, enemy rerouting, timing and construction solutions; verify actual solutions before publishing."
            ]
          }
        ]
      },
      {
        "id": "castle-bug-reliability-v1",
        "title": "Major Plan 2 — Bug Fixes & Technical Reliability",
        "description": "9 focused repair phases based on the December 7 uploaded Castle of Bricks HTML. Confirm suspected issues against the current source; fix and regression-test before expanding. No new gameplay content.",
        "phases": [
          {
            "id": "bug-state",
            "title": "BUG-01 — Win, pause, restart & editor-test state",
            "items": [
              "Use one explicit lifecycle for menu, play, pause, death, victory and editor test; freeze gameplay and input on victory, emit completion once, and prevent death/another win behind the modal. Current winT is set to -2 before callback and normal update can resume.",
              "Do not overwrite shared Replay/Next handlers permanently; dispatch by mode and reset labels, hidden buttons, callbacks and test flags when switching between official, custom, custom campaign and editor testing. Editor test currently assigns replayBtn.onclick; custom campaign also assigns nextBtn.onclick.",
              "Reset all player state on load/restart (grounded, coyote, jump buffer, jump flags, velocities, face/animation as appropriate), mover/camera/FX state and carried piece preview. Test repeated win/replay/restart, editor test then normal campaign, last custom campaign level then official Next. No editor test may alter progression."
            ]
          },
          {
            "id": "bug-input",
            "title": "BUG-02 — Keyboard, touch, fullscreen & offline export",
            "items": [
              "Clear held keys and pointer/touch state on blur, visibility change, pause, menu and level reload. Apply consistent input guards to mouse, touch, keyboard and UI actions; prevent touch placement while paused/winning/dead and browser scroll from arrow/space keys during play.",
              "Fix fullscreen target: the exported document has #app but no #cobWar; use a valid existing container, handle rejected fullscreen requests and ensure canvas sizing and touch mapping remain correct.",
              "Fix or hide the offline download button in standalone builds: uploaded HTML leaves it disabled as Packing... and download logic fetches src modules not bundled as separate files. The export must preserve the wrapper/styles and working startup code, require no external assets and not present a broken packing action.",
              "Test real offline browser launch, mouse/keyboard/touch, focus loss, mobile rotation, fullscreen and normal menu navigation."
            ]
          },
          {
            "id": "bug-save",
            "title": "BUG-03 — Stable custom map saves & campaign integrity",
            "items": [
              "Use the saved UID as the editor's authoritative identity rather than array position; assign it back into the working data after the first save. The current save stamps the snapshot and keeps editingIndex, so ordinary repeat saves may already work; regression-test duplicate saves, reorder/delete/import and stale index cases.",
              "Route deletion from both Level Select and Custom Maps through Save.deleteCustom so campaign references are cleaned; handle empty/broken campaigns gracefully. Make Erase Save wording and behaviour consistent for progress, maps, campaigns and settings, with explicit confirmation.",
              "Never report success when storage writes fail. The current thumbnail fallback failure shows a misleading Saved message. Check every write, preserve prior data, show quota/error feedback and offer export/backup; validate and migrate malformed localStorage safely.",
              "Test repeated save/edit/reopen, rename, delete across both menus, duplicate map, failed quota and campaign references in a disposable profile."
            ]
          },
          {
            "id": "bug-import",
            "title": "BUG-04 — Shared map validation & versioned imports",
            "items": [
              "Use a single validator and normalizer for editor test/save, JSON paste/file imports and bundled campaign imports. Require rectangular bounded grid, legal tile IDs, valid coordinates, known pieces/enemies, positive finite counts/dimensions/periods and valid spawn/exit.",
              "Warn about or reject buried spawn/exit/coins/pickups, mismatched portal/swap pairs, overlapping mechanisms, malformed links, out-of-bounds movers and invalid objective references; allow deliberate special cases only with explicit warning. Do not claim static validation proves solvability.",
              "Preserve old maps with migrations for legacy aliases/defaults; reject unsupported future schema versions cleanly. Do not mutate existing saves until a complete import validates. Add malformed JSON and corrupt storage test cases."
            ]
          },
          {
            "id": "bug-carry",
            "title": "BUG-05 — Enforce the classic brick rules consistently",
            "items": [
              "Official levels use no starting inventory, one carried fixed-orientation piece, no rotation and per-cell demolition without refund. The editor still exposes starting inventory and the builder retains inventory/hotkey code; remove or clearly isolate legacy starting-inventory compatibility, preserving imported old maps via explicit migration/legacy mode.",
              "Remove misleading help/tooltips, stale rotation/hotkey affordances and contradictory catalogue names. Ensure empty hands have no ghost, selection cannot swap to a hidden reserve in classic mode, pickups cannot grant a second piece, red/blue spark fuses reset and invalid placement never consumes a piece.",
              "Test every unique shape and legacy alias, rapid clicks, partially destroyed pieces, hammering a fused cell and reload. Preserve current valid classic solutions."
            ]
          },
          {
            "id": "bug-physics",
            "title": "BUG-06 — Collision, timing & moving mechanism reliability",
            "items": [
              "Keep existing feel and movement limits. Player physics is substepped to <=1/120 s while enemies and mechanisms use frame delta; adopt a shared fixed-step or equivalent deterministic update order with bounded catch-up. Compare 30/60/120 Hz and dropped-frame behaviour.",
              "Test Spinner corner turning, Shard fixed altitude, Trundler vertical drops, mover carrying, doors closing on actors, swap blocks materializing, portal destinations, hazard hitboxes and fast movement. Red spark enemy kill currently samples center; decide/document whether contact or center is intended and align visuals.",
              "Do not casually retune jump height, horizontal range, original enemy speeds or collision rules. Verify the original jump envelope and deterministic replay before and after changes."
            ]
          },
          {
            "id": "bug-levels",
            "title": "BUG-07 — Audit all 16 official levels & teaching text",
            "items": [
              "Correct Level 7 Forked Path hint claiming a T piece when it supplies a beam and singles, or deliberately change supply only after solving and approval. Check Level 13 The Tower pickup at (8,13) inside the platform and Level 15 Grand Hall pickup at (7,14) inside cracked wall; fix accidental overlaps or document intentional hidden pickup.",
              "Playtest every official level from fresh spawn to all coins and exit with actual supplied fixed-orientation pieces, current jump envelope and hazard/enemy rules. Check level 9 sentinels, mover timings and level 16 portal/swap state; record verified solutions and flag softlocks or bypasses separately.",
              "Update hints, help and level count displays to match the actual 16-level campaign and current mechanics. Distinguish an unverified suspicion from an observed failure; preserve IDs and unlocked progress."
            ]
          },
          {
            "id": "bug-performance",
            "title": "BUG-08 — Large-map performance & maintainability",
            "items": [
              "Profile before changing behaviour. Game.update currently gathers all solid tiles via allSolids for player movement and each enemy repeatedly builds a collision list including placed cells and mechanisms; restrict collision queries to swept local bounds or indexed cells with equivalent results.",
              "Cache static tile artwork and cull offscreen drawing only when useful; keep offscreen simulation running wherever puzzle logic depends on it. Reuse arrays where measured allocation cost matters; do not overengineer small maps.",
              "Audit shared tile, piece, enemy, mechanism, sprite and editor catalogues for duplicated logic, obsolete inventory paths and unused variables. Verify 30x17 and 120x60 maps, large enemy counts and frame-rate consistency."
            ]
          },
          {
            "id": "bug-regression",
            "title": "BUG-09 — Regression pass & export acceptance",
            "items": [
              "Build a compact deterministic test map suite for all three enemies, every shape, red/blue sparks, switch/gate, moving platform, portal, swap gates and editor test. Include completion-once, repeated restart, malformed import, local save migration and storage failure.",
              "Check startup and console errors in a fresh desktop/mobile browser; test actual Perchance version and standalone offline export, pause/focus and save reload. Confirm all existing saves, campaign IDs and gameplay defaults are preserved.",
              "Report what was actually tested, what remains unverified and any deviations. Do not mark a fix complete based only on static inspection."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "galactic-foundry",
    "title": "Galactic Foundry",
    "category": "Simulation",
    "description": "Build a planetary mining network, haul ores and turn them into industrial goods.",
    "file": "games/galactic-foundry-offline.html",
    "theme": "foundry",
    "cover": "assets/covers/galactic-foundry.webp",
    "updatedAt": "2026-12-08T06:48:00Z",
    "summary": "Command Ark Foundry-1 and build an idle mining network across 33 worlds. Balance extraction with freighter capacity, refine minerals and craft industrial goods, then unlock new survey charts through the research tree.",
    "infoStats": [
      {
        "value": "33",
        "label": "Worlds"
      },
      {
        "value": "27",
        "label": "Ores"
      },
      {
        "value": "104",
        "label": "Research nodes"
      }
    ],
    "contents": [
      {
        "title": "Mining & exploration",
        "items": [
          "Planet catalogue — Survey new regions and unlock worlds from Cinder through the Far Belt.",
          "Ore deposits — Mine 27 ores across worlds with different resource mixes and travel distances."
        ]
      },
      {
        "title": "Logistics & production",
        "items": [
          "Freighters — Balance mining rates, cargo holds and travel speed to keep minerals moving.",
          "Industrial chains — Smelt ores into alloys and refine them into electronics, machinery and advanced components.",
          "Sales & reserves — Sell delivered resources or retain stock for recipes."
        ]
      },
      {
        "title": "Research & progression",
        "items": [
          "Projects — Use a branching research tree to improve production and unlock planet survey charts.",
          "Management — Assign specialists, develop colonies and earn upgrades through prestige.",
          "Saves — Progress autosaves in the current browser."
        ]
      }
    ],
    "ideas": [
      {
        "id": "industrial-depth-v1",
        "title": "Main Expansion Plan — Industrial Depth (Phase 10 onward)",
        "description": "Recommended continuation after Phase 9: economy audit, deeper mineral and manufacturing chains, the same mining galaxy, practical automation and existing idle progression. Thirteen independently copyable phases.",
        "preamble": "Build upon the existing Galactic Foundry rather than recreating it. Preserve the current mobile-first single-screen galaxy map, bottom-sheet UI, visual identity, working gameplay, content, embedded offline assets and saved progression. The intended game is a deep Idle Planet Miner-style incremental mining and manufacturing game: mine, haul, smelt, craft, sell, research and prestige. Expand existing modular catalogues, recipe slots, modifiers, managers, colonies, contracts, markets, probes, mothership and Meridian Station. Do not add gas harvesting, shipyards, corporate factions, combat, separate galactic sectors, Dyson spheres, factory layouts or unrelated simulation systems. Implement only the selected phase and necessary integration; preserve stable IDs and saves, validate dependencies and balance using actual source data, maintain online/offline parity and test affected systems before finishing. Counts and numerical ranges are design targets, not verified balanced values.",
        "phases": [
          {
            "id": "phase-10",
            "title": "Phase 10 — Economy balancing & bug fixes",
            "items": [
              "Audit actual Phase 9 v11.0 catalogues: 15 worlds, 15 ores, 25 refined outputs, 27 craftable goods, 52 recipes. Do not add content yet. Measure delivered mining revenue using real round-trip cargo/speed constraints, upgrade/planet payback, machine costs, direct marginal recipe profit per occupied machine-second, recursive ore cost and upstream machine work.",
              "Compare late ore revenue with advanced manufacturing including Eternity Engine. Reprice recipes in dependency order based on ingredient values, quantities and production time. Trial markups of 20–40% basic ingots, 40–80% alloys, 50–100% components, 75–150% advanced electronics and 100–200% assemblies only as starting ranges; individually balance flagships. Prevent runaway compounded prices; make manufacturing genuinely competitive while keeping raw sales viable.",
              "Review late planet costs and exponentially growing machine prices with actual modifiers, prestige and throughput. Fix measured progression walls, not arbitrary universal cost reductions. Record before/after metrics.",
              "Add ore stock reserves matching refined-goods controls and enforce them in incoming delivery, autosell and offline logic. Clarify percentage of incoming income versus stock, preserve manual selling, and never sell already committed ingredients.",
              "Audit recursive recipe gates (Circuit Board requires Glass Pane gated at Karst; Station Core requires Empyrean Plate gated at Chronospire). Show true missing prerequisites and distinguish discovered from available. Audit research, contracts and colony costs for unreachable or circular dependencies.",
              "Review probe rewards from revealed but unpurchased worlds, asteroid finished goods and supply rewards to prevent bypassing major mining/crafting chains. Verify online/offline parity, time boosts, atomic consumption, shortages/resume, autosell, markets and prestige. Preserve saved stock and stable IDs; document confirmed bugs and tests."
            ]
          },
          {
            "id": "phase-11",
            "title": "Phase 11 — Industrial minerals & resource distribution",
            "items": [
              "Add approximately 12 minerals using RESOURCES: Tin, Zinc, Carbon, Nickel, Magnesium, Lithium, Chromium, Tungsten, Platinum, Palladium, Neodymium, Iridium. Keep all existing 15 ores and IDs; target 27. Give each recognizable matching embedded icon, price tier and planned uses.",
              "Put tin/zinc/carbon in early progression, nickel/magnesium/lithium/chromium midgame, precision metals later as appropriate. Do not make every ore more expensive than Chronotite. Plan deposits against upcoming metallurgy, batteries, electronics and precision engineering.",
              "Add roughly 4–6 intermediate planets and carefully adjust secondary deposits on existing worlds. Provide later copper-rich sources to relieve Cinder-only supply while preserving early relevance, existing sources and reasonable delivered throughput. Avoid sudden shortages on old saves.",
              "Use existing planet compositions, charter pricing, shipping, observatories, Codex, inventory, markets, probes and colonies. Make each ore accessible before consuming recipes unlock. Keep mobile map layout, migrate existing saves and test offline delivery."
            ]
          },
          {
            "id": "phase-12",
            "title": "Phase 12 — Deep metallurgy & smelting",
            "items": [
              "Extend existing Smelter recipes with refined mineral forms: tin, zinc, nickel, magnesium, chromium, tungsten, platinum, palladium and iridium ingots; graphite, lithium concentrate and refined neodymium. No new machine type or chemistry simulation.",
              "Build branching metallurgy: copper + tin → bronze; copper + zinc → brass; iron + carbon → steel; steel + chromium/nickel → stainless steel; aluminium + magnesium → lightweight alloy; tungsten + carbon → carbide; nickel + chromium → heat-resistant superalloy; advanced reinforced materials.",
              "Preserve Bronze Plate, Steel Beam and other legacy IDs and stock. If changing their recipes, preserve reachable early paths or gate new inputs appropriately. Keep bulk ore-to-ingot quantities, reasonable downstream alloy quantities and meaningful cycle times.",
              "Aim toward 45–60 refined outputs over the roadmap; each must have downstream uses or worthwhile sinks. Validate dependency DAGs, availability and profit versus raw selling; extend recipe picker tier filters, inventory, icons, Codex and offline production. Test shortages, multiple machines and save migration."
            ]
          },
          {
            "id": "phase-13",
            "title": "Phase 13 — Electronics, optics & energy manufacturing",
            "items": [
              "After metallurgy, extend existing Fabricator/Smelter catalogues; reuse Circuit Board, Wiring Kit, Advanced Circuit, Power Cell, Sensor Array, Solar Panel, Server Rack, Onboard Computer, Quantum Processor and AI Core without deleting IDs.",
              "Build electronics: silica → silicon wafer → microchip → integrated circuit → processor → computing module; reuse copper wire, tin solder, gold wire, silver contacts, platinum/palladium precision parts and insulation. Add connectors/capacitors/resistors only with meaningful downstream demand.",
              "Build energy: lithium concentrate + cobalt + graphite → battery materials → lithium cell → battery pack → energy module; add power-control units and reactor assemblies reusing Power Cell/Fusion Cell where suitable. Add neodymium magnets and coils shared with mechanical engineering.",
              "Build optics: Glass Pane/Glass Lens + silver contacts → precision optics → laser diode → optical assembly → laser module, linking existing Sensor Array and Deep Survey Array. Add about 20–30 meaningful recipes; interconnect families, projects, contracts and colonies.",
              "Validate recursive unlocks, costs, processing time, output value, icons, picker filtering, concurrent production, shortages, offline and migrations. Keep the existing production panels."
            ]
          },
          {
            "id": "phase-14",
            "title": "Phase 14 — Mechanical & industrial manufacturing",
            "items": [
              "Develop gears, bearings, shafts, fasteners, brass fittings, pumps, valves, gearboxes, reinforced casings, precision tools, heat exchangers and servo assemblies. Reuse Electric Motor, Robot Arm, Heat Sink, Alu Chassis, Titanite Hull and Ion Thruster.",
              "Build example chains: gears + bearings + steel → gearbox; gearbox + wiring/magnets → motor assembly; motor + sensors + controller → actuator; actuators + frames + computing module → industrial robot. Optics + energy module + precision parts + reinforced frame → mining laser.",
              "Develop thermal/precision branch: tungsten carbide, superalloy and platinum-group metals → precision components → thermal assembly → reactor chamber → fusion reactor; structural branch: advanced alloys → reinforced composite → industrial frame → capital hull. These are products, not shipyards.",
              "Add about 20–30 useful outputs with cross-family ingredients and continued demand for early ores. Use intermediates in projects, contracts, colony costs and late production. Price against recursive inputs and occupied machine time; avoid duplicate products and circular recipes.",
              "Preserve idle recipe slots, existing IDs, icons, mobile layout, online/offline behavior and saves. Test machine contention, prerequisites and balanced manufacturing vs raw sale strategies."
            ]
          },
          {
            "id": "phase-15",
            "title": "Phase 15 — Production management & automation",
            "items": [
              "Keep two machine types and existing compact production bottom sheets. Display delivered/consumed/produced net rates, actual vs theoretical output, expected stock depletion and clear bottlenecks (mining, hauling, intermediate shortages or machine occupancy).",
              "Add optional per-machine recipe queues or stock-target mode with explicit priority and repeat/stop behavior. Switch on completed target; pause or skip blocked jobs by setting; avoid oscillation/starvation. Manual mode remains default and existing assignments keep running.",
              "Add recursive 'make X' dependency preview showing raw requirements, intermediates, deficits and machine work. Preview never spends resources. Optional automatic chaining must explicitly respect unlocks, atomic ingredient rules and stock reserves.",
              "Review 8+8 base machine caps and costs; expand through existing research/mothership/station upgrades where justified. Add bulk assignment, tier/availability/favorite/shortage filters and search. No factory-building interface, conveyors or energy grid.",
              "Persist targets, queues and priorities; define prestige reset rules. Test parallel machine contention, cancellation, overshoot, reserve protection, offline vs online, boosted time and saves."
            ]
          },
          {
            "id": "phase-16",
            "title": "Phase 16 — Expand mining galaxy to 30–35 worlds",
            "items": [
              "Expand the same pannable galaxy to approximately 30–35 total planets, including Phase 11 worlds. Retain original 15 IDs and ownership/upgrades. No separate sectors or game modes.",
              "Provide copper/tin/zinc industrial worlds, iron/carbon/chromium steel worlds, lithium/cobalt/nickel battery worlds, precious and high-temperature deposits and late exotic mixes. Some worlds may specialize 70–90% in one ore; others mix four. Not every planet needs a new ore.",
              "Balance charter cost, distance, cargo, speed and upgrade curves against delivered income. Introduce useful side-grade material worlds even if less profitable to sell raw. Preserve affordable supplies of common minerals.",
              "Extend current observatory reveal groups, probes, colony affinities, managers, contracts, Codex, prestige and rewards. Check map spacing, mobile zoom/hit targets and performance. Validate resource availability, save migration and absence of hardcoded world counts."
            ]
          },
          {
            "id": "phase-17",
            "title": "Phase 17 — Industrial research tree expansion",
            "items": [
              "Extend current graphical Projects tree by approximately 25–40 meaningful nodes across existing branches; retain icons, prerequisites, modifier registry and pan/zoom. No separate research system.",
              "Add extraction/hauling upgrades addressing actual bottlenecks, refinery/fabrication slots, efficiency, new recipe licenses, automation and observatories. Offer distinct useful investment choices.",
              "Use new alloys, gears, batteries, advanced electronics, optics and robots as project costs. Ensure no project requires an item it alone unlocks; show actual availability and next benefits.",
              "Audit research, manager, colony, room and station stacking for runaway modifiers and excessive costs. Preserve completed research and IDs. Test prerequisite graph, unlocks, mobile readability, offline and prestige."
            ]
          },
          {
            "id": "phase-18",
            "title": "Phase 18 — Recurring contracts & industrial objectives",
            "items": [
              "Extend existing Contracts and short objectives with renewable daily/weekly manufacturing orders and optional long-term milestones. Preserve current one-time contracts and claim states.",
              "Generate tier-appropriate orders only from accessible sources and unlocked recipes: bulk ore, alloys, sets of complementary components and complex assemblies. Show quantities, expected effort and rewards.",
              "Balance rewards against surrendered goods and occupied machine capacity. Offer cash, credits, boosts and station points; prevent reroll/claim exploits. No penalties for missed days or mandatory logins.",
              "Persist deterministic refresh windows, cycle IDs and claims; define offline, clock-change and prestige behavior. Deliver atomically. Add filters and ingredient-source shortcuts where feasible; test refresh, duplicate claims and migration."
            ]
          },
          {
            "id": "phase-19",
            "title": "Phase 19 — Permanent resource mastery & repeat-galaxy goals",
            "items": [
              "Add modest permanent per-resource mastery/star bonuses across ores, alloys and crafted items through current modifier and prestige state. No additional prestige currency.",
              "Earn stars from genuine delivery, refining, manufacturing, selected contracts and run milestones. Use tier-scaled thresholds, caps/diminishing returns; prevent sell/buy cycling and offline double-counting.",
              "Display explicit per-good value bonuses or other clearly defined modest effects. Compare raw versus processed mastery and market bonuses to keep production worthwhile. Keep common materials relevant over repeat runs.",
              "Show progress in existing inventory/Codex and what persists after galaxy sale. Test first and repeat galaxies, migrations, boosts, offline and prestige; avoid arbitrary retroactive windfalls."
            ]
          },
          {
            "id": "phase-20",
            "title": "Phase 20 — Mothership & Meridian Station industrial upgrades",
            "items": [
              "Extend existing rooms and station branches with extraction, logistics, smelting, fabrication, efficiency, slots, market intelligence, offline and manager upgrades. No new station, shipyard or strategy mode.",
              "Use existing credits/station points; optional material deliveries can unlock tiers using actual industrial components. Display prerequisites. Preserve purchased levels and reset boundaries.",
              "Favor meaningful choices/diminishing returns over duplicate multipliers. Audit stacking with research, colonies, managers, mastery and markets; prevent zero-cost cycles and runaway production speed.",
              "Keep compact room/station cards with current and next benefit, costs and prerequisites. Test new and repeat galaxies, offline, boosted time, save compatibility and prestige."
            ]
          },
          {
            "id": "phase-21",
            "title": "Phase 21 — Industrial endgame & flagship production",
            "items": [
              "Build high-value interconnected products across structural, electronics, energy, mechanical, optics and precision branches: advanced mining rig assembly, refinery module, autonomous extraction unit, freighter drive module, fusion reactor, computing core, capital hull assembly and advanced foundry engine.",
              "Reuse Stellar Engine, Deep Survey Array, Rift Drive, Station Core and Eternity Engine as valuable intermediates or sale alternatives. Aim toward 100 crafted goods and up to 60 refined outputs only if each serves a useful role.",
              "Add optional major staged industrial deliveries within existing Projects/Contracts/Station panels with visible milestones and worthwhile benefits. Do not add Dyson infrastructure, strategic fleets or mega-engineering modes.",
              "Price flagships and rewards using recursive inputs, total occupied machine-seconds and actual late mining revenue. Compare raw sales vs manufacturing in 1h/8h/24h simulated sessions; ensure realistic overnight goals, meaningful alternatives and common ore demand.",
              "Validate every dependency, source, gate, machine capacity and market interaction. Test migration, online/offline production and reward exploit prevention."
            ]
          },
          {
            "id": "phase-22",
            "title": "Phase 22 — Full economy review & mobile UI polish",
            "items": [
              "Audit complete progression without adding systems. Long-term design targets: 30–35 worlds, 27 ores, up to 60 refined outputs, around 100 crafted goods and about 160 recipes; prioritize useful content over exact counts.",
              "Test fresh, mid, late and repeat-prestige saves. Measure planet/upgrade payback, delivered throughput, consumption, shortages, slot affordability, research gates, cash sources/sinks, modifiers and marginal crafting profit. Compare 1h/8h/24h online/offline sessions and realistic overnight production.",
              "Repair unreachable dependencies, dead-end materials, runaway modifiers, unprofitable recipes, excessive waits and common ore shortages. Keep mining-only viable and planned manufacturing rewarding. No blanket repricing without measurement or stock resets.",
              "Polish mobile panels with search/filtering, favorites, net rates, reserves, sticky tabs, persistent scrolling, unclipped dialogs and ingredient-source links. Preserve animated map, same-screen bottom sheets, visual identity and offline assets.",
              "Update Codex, help, onboarding and changelog. Verify catalogue references, migrations, save import/export, prestige, atomic consumption, no negative stock, duplicate claims, queue stalls or offline double-counting. Test real desktop/mobile browsers and document remaining limitations."
            ]
          }
        ]
      },
      {
        "id": "main-expansion",
        "title": "Previous Phases — 2–9 (completed foundation)",
        "description": "Historical reference: owner reports completing through Phase 9 in v11.0. Original prompts and IDs retained; checkboxes remain manually tracked.",
        "phases": [
          {
            "title": "Phase 2 — Smelting and manufacturing",
            "items": [
              "Activate the existing Production tab with independently scrollable Smelting and Crafting sub-tabs; populate the existing Alloys and Items inventory tabs.",
              "Start with one smelter; unlock further smelters and fabricators with escalating cash costs. Use reusable machine and recipe catalogues and continuously repeating recipes.",
              "Display ingredient icons and quantities, output, progress, completion time and shortages. Reserve inputs atomically, pause when ingredients are unavailable and resume automatically; never allow negative inventory or double consumption.",
              "Create a compact two-column recipe selection popup. Add roughly 12–15 refined materials and 20 manufactured items, including the existing preview concepts Bronze Plate, Steel Beam, circuits, wires, glass, batteries, lenses, motors, solar panels and computers.",
              "Build multi-stage production chains, integrate manual and automatic sales and configurable stock reserves, and balance profit against raw ore sales and production time.",
              "Connect production speed, material efficiency and recipe unlocks to the existing modifier registry. Extend offline simulation and migrate saves without losing current stockpiles or changing save keys."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — Graphical research and projects tree",
            "items": [
              "Activate the Projects tab as a connected, branching graphical tree with independent panning and zooming, compact square icons and visible prerequisite lines.",
              "Use green outlines and connections for completed projects, cyan/white for available projects and dimmed nodes for locked projects. Selecting a node shows benefits, prerequisites and actual material costs.",
              "Add approximately 35–45 projects covering extraction, propulsion, cargo, manufacturing, astronomy, commerce, management, colonies and automation. Include existing preview concepts Orbital Crane, Deep Drill and Ion Drive.",
              "Consume ores, alloys and manufactured components for research; combine numerical improvements with meaningful unlocks such as new capabilities and automation.",
              "Introduce observatory projects revealing further groups of planets. Use a modular catalogue of node positions, prerequisites, costs, effects and unlock conditions so hundreds of nodes can be added later.",
              "Persist completed research and apply effects through the existing modifier registry; preserve the bottom-sheet layout and verify offline compatibility."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Managers and specialists",
            "items": [
              "Activate Managers with recruitable specialists using a special currency earned through gameplay; use original illustrated sci-fi portraits, names, star ratings, rarity colours and compact cards.",
              "Introduce one-to-six-star rarities. Primary abilities affect assigned planets' mining rate, ship speed or cargo capacity; higher rarities may also boost galaxy-wide mining, transport, smelting, crafting or resource values.",
              "Apply bonuses only while assigned, through the shared modifier registry. Introduce limited active slots with permanent expansions and free reassignment between planets.",
              "Show before/after planet statistics, assignment indicators, sorting and filtering by rarity, ability and assignment. Add a fleet overview and bottleneck indicators.",
              "Allow promotion by combining eligible lower-rarity managers; protect assigned or locked managers from accidental consumption.",
              "Persist managers and slots across future galaxy resets and ensure their modifiers work during offline progression."
            ],
            "id": "phase-4"
          },
          {
            "title": "Phase 5 — Mothership and prestige progression",
            "items": [
              "Activate Mothership and unlock galaxy sales after a suitable value threshold. Award permanent Galactic Credits using a configurable progression curve based on galaxy value and development.",
              "Show a confirmation window with galaxy value, base reward, applicable bonuses, total credits and explicit reset/persistence details. Prevent accidental or duplicate resets.",
              "Reset ordinary cash, purchased planets, stocks, production slots and temporary research; preserve credits, mothership upgrades, managers, permanent unlocks, achievements and appropriate special currencies.",
              "Introduce illustrated room cards with current level, bonus, upgrade cost and unlock requirements. Initial departments: Engineering (mining), Propulsion (speed), Logistics (cargo), Foundry (smelting), Fabrication (crafting), Laboratory (research), Commerce (sales), Observatory (planet costs), Command Centre (managers), Reactor (offline), Executive Lounge (prestige).",
              "Apply permanent effects via the modifier registry, make repeat runs noticeably faster, and balance escalating costs without uncontrolled exponential growth.",
              "Test reset boundaries, save migration and offline behaviour before and after prestige."
            ],
            "id": "phase-5"
          },
          {
            "title": "Phase 6 — Boosts, asteroids and active gameplay",
            "items": [
              "Activate Boosts using compact cards for temporary mining, individual planet production, manufacturing, transportation, cash windfalls and time acceleration.",
              "Earn consumables through gameplay, missions, exploration and achievements; do not add advertisements, real-money purchases or paid loot boxes.",
              "Introduce occasional animated clickable asteroids on the galaxy map, including rare crystalline variants; award materials or special rewards scaled to economic progress.",
              "Add research for automated asteroid harvesting and short optional objectives. Do not punish idle players or stop events when a panel is open.",
              "Use modular event and boost definitions, central modifiers, persisted inventories and expiry times; ensure time acceleration cannot double-count offline gains."
            ],
            "id": "phase-6"
          },
          {
            "title": "Phase 7 — Colonies and planetary development",
            "items": [
              "Unlock colonization through research. Deliver construction materials and manufactured goods to establish colonies on unlocked mining planets.",
              "Give colonies progressive levels, material requirements and selectable local mining, transportation, cargo or efficiency bonuses. Vary characteristics according to planetary environment and mineral mix.",
              "Add visual developments such as orbital stations, surface lights and mining facilities. Extend the existing planet panel and add a compact colony overview.",
              "Introduce research improving colony efficiency and material requirements; advanced colonies should consume higher-tier manufactured goods.",
              "Balance colonies as an alternative to ordinary upgrades. Avoid population micromanagement, survival or city-building complexity; persist colony state and define prestige reset behaviour."
            ],
            "id": "phase-7"
          },
          {
            "title": "Phase 8 — Galactic contracts, missions and markets",
            "items": [
              "Add a compact Contracts and Missions panel via a right-side utility icon; include resource supply, manufactured orders, colony development, production, research and long-term milestones.",
              "Use existing resources and reward cash, recruitment currency, boosts or other useful progression. Validate deliveries atomically and prevent duplicate claims.",
              "Introduce temporary predictable market price changes for selected resource categories; display changes beside resource prices and provide a compact overview.",
              "Keep ordinary selling available at all times; support strategic stockpiling without punitive events or destruction of resources.",
              "Add research and mothership upgrades interacting with contracts and markets. Persist timers, contract progress and rewards and keep offline handling consistent."
            ],
            "id": "phase-8"
          },
          {
            "title": "Phase 9 — Exploration, probes and permanent space stations",
            "items": [
              "Add assignable exploration probes performing timed planetary surveys with resources, discoveries and temporary or permanent bonuses; upgrade scan speed, discovery quality and capacity.",
              "Animate probe spacecraft on the map. Add a recognizable permanent space station near the mothership, selectable directly for its compact connected upgrade tree.",
              "Award station points from milestones, contracts and prestige. Provide modest permanent branches for extraction, manufacturing, transport, commerce, exploration and managers.",
              "Expand distant planets, exotic minerals, alloys and multi-stage recipes, connecting each to research, contracts, colonies and station development.",
              "Keep station progression across resets, persist probe assignments and rewards, and retain the single-screen idle interface."
            ],
            "id": "phase-9"
          }
        ]
      }
    ]
  },
  {
    "id": "neon-requiem",
    "title": "Neon Requiem",
    "category": "Adventure",
    "description": "Explore a 3D neo-noir detective world, examine objects, interview characters and organize evidence in a case notebook.",
    "file": "games/neon-requiem-offline.html",
    "theme": "requiem",
    "updatedAt": "2026-12-08T06:51:00Z",
    "summary": "The newer Neon Requiem export is a layered 3D detective framework with camera controls, shared object interaction, interviews, a case-filtered notebook and travel tools. Explore the noir setting and inspect evidence using the expanding reusable systems.",
    "contents": [
      {
        "title": "3D detective environment",
        "items": [
          "Camera & movement — First-person and alternate camera controls, mouse and touch navigation.",
          "Interaction — Shared prompts, examine panel and contextual actions."
        ]
      },
      {
        "title": "Investigation tools",
        "items": [
          "Interviews — Character portraits, dialogue topics and conversation panel.",
          "Notebook — Evidence, facts, claims, deductions and case filtering; manual notes.",
          "Travel — Destination directory and movement between locations."
        ]
      }
    ],
    "ideas": [
      {
        "id": "hybrid-rebuild-v1",
        "title": "Main Expansion Plan — Hybrid Isometric Rebuild",
        "description": "Sequential detective-career roadmap: preserve Layers 1–7, complete modular objects, environments, calendar and persistent multi-case foundations in Layers 7.1–7.11 before the first crime; then develop authored cases, concurrent caseload, departmental services, procedural routine cases and a living career through Layer 20.",
        "preamble": "Neon Requiem is intended to become an atmospheric, grounded noir detective adventure featuring isometric 3D exploration, detailed close-up object examination and immersive first-person conversations. The player will eventually explore believable locations, investigate crimes, interview characters, collect physical evidence, establish timelines, uncover contradictions and solve interconnected criminal cases. Prioritize thoughtfully constructed environments, realistic proportions, restrained visual design and meaningful detective gameplay over graphical complexity. Develop the game incrementally using shared modular systems, catalogues and reusable scene components. Implement only the requested development layer and preserve all previously established working foundations. Do not introduce future systems prematurely. The long-term campaign begins on January 1 and advances through playable days, multiple independent investigations, scheduled information, departmental assistance and a persistent detective career. Prefer reusable semantic object types with a small set of mesh/material variants, physically valid dimensions and independent instance contents/state. Keep world and case logic separate; build only the current layer, and preserve existing saves, training mode, scene/camera foundations and single-file offline compatibility.",
        "phases": [
          {
            "id": "layer-1",
            "title": "Layer 1 — Isometric exploration & architecture",
            "items": [
              "Create a fresh, small, realistically proportioned 3D detective office connected to a reception room and short corridor. Use one world unit per metre, a human-proportioned detective, and a fixed orthographic camera looking down at approximately 40–50 degrees with smooth following, adjustable zoom and optional simple rotation. Provide WASD movement, optionally click-to-move, and suitable touch controls. Construct real floors, walls, doorframes, windows and enclosed rooms; hide ceilings and cut away or fade only obstructing walls. Use modular architecture, consistent collision and reusable placement definitions. Keep the lighting and materials neutral for inspection. Use simple, recognizable geometry and a lightweight browser-friendly renderer. Test movement, scale, doorways, collision and camera visibility on desktop and mobile. Do not add crimes, evidence, NPCs, dialogue, rain or progression yet."
            ]
          },
          {
            "id": "layer-2",
            "title": "Layer 2 — Modular furniture & environmental objects",
            "items": [
              "Furnish only the existing office, reception and corridor with realistically proportioned desks, chairs, drawers, filing cabinets, shelves, lamps, telephones, computers and appropriate decorations. Build reusable low-poly object and material catalogues with stable IDs, dimensions, transforms, collision bounds, surface anchors and optional future interaction metadata. Make objects sit naturally on floors, walls and furniture; avoid floating props, excessive details and clutter. Use recognizable silhouettes, subtle bevels and restrained colors. Ensure furniture placement leaves usable paths and remains readable from the isometric camera. Reuse meshes/materials and test visibility, collision and performance. Do not implement gameplay interactions, crime evidence or characters yet."
            ]
          },
          {
            "id": "layer-3",
            "title": "Layer 3 — Lighting, materials & noir atmosphere",
            "items": [
              "Give the small furnished environment a grounded nighttime noir identity. Use warm desk lamps, cool window light, natural shadows and controlled contrast; attach every visible light source and sign to plausible architecture. Keep neon subtle, not an all-over purple/cyan glow. Use shared wood, metal, glass, plaster and fabric materials and inexpensive lighting/ambience profiles. Add optional quiet rain against windows, distant traffic and building hum, with volume/mute and low/medium/high quality options. Prefer baked or simple shadows and limited lights over expensive reflections and postprocessing. Preserve clear walking routes, visible furniture and cutaway walls. Test low quality, readability, sound activation and mobile performance. No crimes or investigation mechanics yet."
            ]
          },
          {
            "id": "layer-4",
            "title": "Layer 4 — Object interaction & camera transitions",
            "items": [
              "Create one shared interaction system for the isometric world. Selecting or approaching a nearby object reveals a subtle contextual prompt; support mouse, keyboard and touch and reject interactions through walls or beyond reach. Start with ordinary doors, light switches and a desk drawer. Establish explicit Explore, Examine and Conversation camera/UI modes with one active controller, reusable camera presets, transition handling and safe return to the exact previous exploration position, zoom and orientation. For now demonstrate a single drawer camera transition with a simple close-up view and reliable exit; do not build a full examination puzzle or dialogue system. Prevent movement/input leaking into menus or close-ups, support Escape/back, and keep transition effects cheap. Test repeated entry/exit, blocked objects and camera clipping."
            ]
          },
          {
            "id": "layer-5",
            "title": "Layer 5 — Close-up object examination",
            "items": [
              "Extend the examination mode into a full-screen, dedicated close-up of an actual open desk drawer. Show its contents at believable scale from an overhead or angled camera; allow selecting, moving aside or rotating appropriate items, reading a letter and opening a simple container. Use a reusable examination-scene definition with container ID, camera preset, contents, positions, state, interaction behaviors and return context. Keep item state consistent with the exploration world, using the same IDs and shared meshes or lightweight close-up variants; never duplicate inventory or create items through repeated opening. Add a second example such as a briefcase only after the drawer feels good. Preserve intuitive touch controls and accessible text alternatives. No crime clues, arbitrary locks, complex puzzles or case progression yet."
            ]
          },
          {
            "id": "layer-6",
            "title": "Layer 6 — Human characters & first-person interviews",
            "items": [
              "Add a receptionist and fellow detective to the existing building, using natural human proportions, simple low-poly clothing and restrained idle animation. Use a shared character catalogue with stable IDs, appearance, placement, dialogue and optional portrait assets. In isometric exploration, show readable silhouettes rather than detailed faces. Interacting with a character should switch to a fixed eye-level first-person interview shot, looking at them naturally across a desk or at conversational distance; use a portrait fallback if detailed 3D faces are impractical. Keep interview framing, lighting and dialogue choices readable, avoid free-roaming first-person movement, and reuse the camera mode from Layer 4. Add branching topics, follow-up questions and persistent conversation state with a clean exit back to exploration. Do not add a crime or suspects yet. Test camera framing, touch, return position and repeated conversations."
            ]
          },
          {
            "id": "layer-7",
            "title": "Layer 7 — Inventory, evidence & detective notebook",
            "items": [
              "Extend the shared examination and interview systems so designated objects, documents and statements can be recorded as observations or collected evidence. Add a compact notebook with evidence, people, statements, locations, objectives and optional notes. Use stable IDs, source, discovery location and time where relevant; distinguish physical possession from simply recording information, verified facts from witness claims and player deductions. Keep inventory simple and avoid RPG loot or weight management. Demonstrate the system through a short fictional office training exercise involving a drawer item, document and interview; do not reveal conclusions automatically. Add versioned local save/load for investigation, object, dialogue and notebook state, with separate new-project storage keys and safe defaults. Test duplicate collection, revisits, reload and evidence accessibility. No complete criminal case yet."
            ]
          },
          {
            "id": "layer-7.1",
            "title": "Layer 7.1 — Object types, variants & physical capabilities",
            "items": [
              "Audit the actual Layer 7 code before editing. Preserve existing office, catalogue IDs, placements, camera modes, conversations, training drill and saves. Extend the existing object definitions and placement factory rather than create a competing engine. Separate semantic type (wardrobe, drawer, switch, rubbish bag), visual variant (mesh, finish, material palette), placed instance (unique stable ID, scene, transform, condition), and mutable instance state (open, locked, contents, damage, power).",
              "Define reusable categories/tags and capabilities: furniture, personal item, electrical, appliance, architectural, vegetation, vehicle, container, inspectable, collectible, readable, openable, movable, powered, switch/control, surface, obstacle, decorative. Tags describe types; capabilities determine available actions; do not make every electrical item interactable or every decoration evidence. Use optional structured fields only where needed.",
              "Store real-world dimensions in metres, collision/interaction bounds, anchor points, and optional size class (tiny, small, medium, large, oversized). Containers also need usable interior dimensions or compartment volumes, opening clearance, capacity/occupancy and allowed contents. Determine fit from actual internal size, geometry and clearance, not just a tag or outside dimensions. A large wardrobe may hold clothing, boxes or a non-graphic person-sized training dummy if physically possible; a shallow drawer may hold keys or papers but never a person-sized object. Distinguish contained, placed-on-surface, and held items; prevent impossible overlap, cyclic nesting, duplicates and arbitrary scaling of evidence.",
              "Limit mesh proliferation. Wardrobe remains one semantic type with two or three recognizably different models and several wood/paint finishes, door configurations and compatible dimensions. Light switches use at most two or three visual models with shared switch behavior and explicit target device/circuit IDs. Rubbish bags use two or three meshes with seeded rotation, restrained nonuniform scale, folds and shade variation; keep grounded placement and collision consistent, and only invert when physically plausible. Variants do not change identity or capabilities unless explicitly configured.",
              "Use generic APIs for spawning, resolving variants, registering interaction anchors, finding contents, checking fit, moving/collecting items and restoring instance state. Shared geometry/material caches and instancing for repeated static props where appropriate; mutable states remain per instance. Add a small developer catalogue preview with type/variant/material/tag filters, dimensions, capability display and validation. No elaborate editor needed. Test independent wardrobes, multiple bags, switch targets, invalid container fit, repeated reopening and save migration; preserve all working Layer 7 behavior. Do not add a criminal case."
            ]
          },
          {
            "id": "layer-7.2",
            "title": "Layer 7.2 — Indoor object library & everyday belongings",
            "items": [
              "Extend the Layer 7 catalogue using the Layer 7.1 schema. Target roughly 45–65 additional semantic indoor types in manageable batches, aiming toward a combined 100–150 types across Layers 7.2–7.3, not hundreds of unique meshes. Prioritize practical domestic and institutional objects: beds, sofas, tables, wardrobes, shelves, cabinets, curtains, radiators, fridge, oven, sink, cupboards, dishes, bathroom fittings, washing machine, bins, lockers, printer, monitor, lamp, clock and wall art.",
              "Add smaller everyday props such as keys, wallet, ID card, watch, mobile phone, bags, shoes, clothing, bottles, books, envelopes, photographs, documents, medicine packaging, tools and boxes. Each type uses sensible dimensions, materials and surface/container anchors. Provide a few tasteful visual variants or palettes for frequent objects, not a mesh per color or placement.",
              "Create shared placement presets for furnished bedroom, living room, kitchen, bathroom, small office and storage room. Contents are independently configurable instance data; ordinary filler and meaningful future evidence use the same object schema. Use stable seeds for decorative variation but never randomize authored evidence. Make clutter readable, physically grounded and navigable.",
              "Demonstrate representative types in a test room or catalogue gallery accessible from a development/testing control, keeping the office intact. Validate collision, anchors, duplicate IDs, container size checks, and reasonable mesh/material reuse. Leave advanced interactions to 7.7; no new crime or storyline."
            ]
          },
          {
            "id": "layer-7.3",
            "title": "Layer 7.3 — Outdoor, urban & natural object library",
            "items": [
              "Extend the same object catalogue with roughly 30–50 semantic types, prioritizing reuse over raw mesh count. Add road and pavement pieces, curbs, walls, gates, fencing, streetlights, signs, benches, dumpsters, bins, rubbish bags, drain grates, crates, barrels, pallets, bicycles, parked cars/vans and simple exterior doors/windows.",
              "Add several trees, bushes, grasses, rocks, stumps, logs, branches, reeds and ground clutter types, plus reusable soil, gravel, grass, asphalt, concrete and forest-floor materials. Use a few base meshes and deterministic position/rotation/scale/finish variation. Preserve true proportions for identifiable objects; avoid meaningless size differences in things like road signs or switches.",
              "Support simple terrain height sampling and valid placement anchors, walking surfaces, obstacle bounds, foliage visibility and cheap repeated scenery via instancing or batching. Decorative grass should not block movement; trunks, fences and solid objects should. Avoid huge terrain meshes, expensive weather shaders, per-blade simulation, or full vehicle physics.",
              "Demonstrate a compact exterior prop test area, including seeded clutter that stays identical after reload. Inspect near/far readability, collision, camera occlusion, quality settings and mobile performance. Reuse existing systems; no evidence or investigation yet."
            ]
          },
          {
            "id": "layer-7.4",
            "title": "Layer 7.4 — Reusable location loading & travel",
            "items": [
              "Introduce one location catalogue and scene lifecycle around the existing office: stable location IDs, display names, district/region, indoor/outdoor kind, dimensions, terrain/walkable surfaces, architecture, object placements, character anchors, entry/exit anchors, lighting and ambience presets. Migrate office data without changing its layout. Separate reusable templates from specific authored location instances.",
              "Create a location controller that switches between compact scenes by door, map selection or travel destination, loads only active geometry/colliders/interaction targets, and saves changed object and character state by location and instance IDs. Preserve shared meshes/materials where safe, dispose scene-owned resources/listeners and avoid duplicating NPCs or interaction registrations.",
              "Add a simple travel directory/map with known destinations and safe entrance anchors; show unknown or unavailable destinations without spoiling future discoveries. Reuse Explore/Examine/Conversation state machine, correctly exit or refuse travel during modal transitions. Preserve position, camera settings, door/lighting/container state, evidence ownership and notebook records on return. Supply travel-duration metadata for 7.9; do not add a calendar yet.",
              "Test office plus one small test scene with repeated travel, return positions, camera restore, floor/door collision, no stale prompts or raycasts, save/reload and memory cleanup. No sprawling city, driving or crimes."
            ]
          },
          {
            "id": "layer-7.5",
            "title": "Layer 7.5 — Residential & institutional environments",
            "items": [
              "Use the Layer 7.4 location definitions to construct a furnished small apartment with entry/hall, living room, bedroom, kitchen and bathroom; a modest suburban house with garden/garage; and a compact police precinct with interview room, report desk and evidence intake. Keep existing detective office as the familiar hub. Add a small hotel room or café interior only if the shared foundations remain reliable.",
              "Create reusable room/architecture kits: walls, corners, doors, windows, floor materials, ceilings and cutaway/fade groups, placed from data rather than one custom engine per building. Give each location believable scale, distinct floor plan, natural prop arrangements and multiple usable camera angles. Provide reusable lighting presets for day and night instead of permanent uniform neon.",
              "Make wardrobes, drawers, shelves and other containers naturally accessible, with appropriate empty or ordinary contents. Use unique object IDs and location-qualified references for repeated types. Give each location a generic interview anchor, safe entrance and usable walking paths. Use catalogue variants to create visual diversity without duplicate gameplay code.",
              "Verify every scene loads and unloads, collisions and occlusion work, props do not float or overlap, and returning preserves state. Keep these as exploration locations, not actual crime scenes yet."
            ]
          },
          {
            "id": "layer-7.6",
            "title": "Layer 7.6 — Downtown, alleyways, woodland & countryside",
            "items": [
              "Create a small downtown street segment with storefronts, pavement, street furniture and parked vehicles; a distinct back alley with service doors, dumpsters and utility fixtures; a wooded trail and forest clearing; a rural field with fence, lane and distant farm buildings; and a compact industrial warehouse or yard. Keep each a separately loaded, realistically scaled location; do not build an enormous seamless city.",
              "Use shared outdoor object and material catalogues, modest height variation, stable seeded foliage, clear paths and boundaries, believable lighting and appropriate ambience. Use daylight, overcast and nighttime profiles so noir does not mean every location is dark or raining. Provide camera visibility for trees and tall buildings, walkable terrain and safe entry anchors.",
              "Give environments recognizable silhouettes, natural clutter and logical inspection spots without glowing evidence markers. Vary prop composition and textures rather than creating a new mesh for every occurrence. Add a simple district/region directory grouping city, residential, industrial and rural locations; keep travel explicit and cheap.",
              "Test movement and click-to-move on ground surfaces, collisions, camera zoom/occlusion, scene transitions, repeat visits, quality presets and mobile controls. No criminal investigations or large-scale procedural world generation."
            ]
          },
          {
            "id": "layer-7.7",
            "title": "Layer 7.7 — Generic close-up examination & object interactions",
            "items": [
              "Replace training-specific drawer, memo, lamp and switch branching with shared capability handlers and data-driven interaction definitions, retaining the existing drill as a regression test. Extend the existing camera-mode controller rather than create separate UI or input logic for every prop.",
              "Support open/close and inspect contents for drawers, cupboards, wardrobes, lockers, briefcases, handbags, wallets, rubbish bags and boxes; read documents and photographs; rotate or examine small objects; inspect a vehicle interior or accessible storage compartment; operate linked switches and simple terminals. Use common container layouts with configurable compartments, camera presets and accessible fallback actions. Objects with no supported action remain decorative.",
              "Use one authoritative instance state for exploration and examination, with item ownership/containment and stable IDs. Check dimensions and access before placing or collecting contents. Use neutral demonstration objects, including a large dummy in a suitable wardrobe versus a rejected insertion into a small drawer; no graphic content and no case yet. Power state belongs to explicit linked devices, not to a hardcoded lamp.",
              "Generalize inventory/observations to reference instance, location, evidence/record ID and source type. Avoid treating every ordinary item as significant evidence. Support ordinary inspections without filling the notebook, and explicit recording where appropriate. Test nested containers, empty containers, locked states, switching, duplicate collection, touch, camera return and save/load."
            ]
          },
          {
            "id": "layer-7.8",
            "title": "Layer 7.8 — Character variants & interview foundations",
            "items": [
              "Generalize the existing character catalogue and interview system beyond Mara and Theo. Separate stable person ID, reusable body/face/clothing models, palette variants, occupation, display name, portrait, known facts, dialogue topic definitions, placement anchors and mutable relationship/interview state. Preserve existing characters and training conversations.",
              "Create a modest library of believable adult silhouettes and clothing combinations for residents, workers, officers and visitors, with restrained idle animation and no unnecessary full NPC AI. Keep a person recognizably consistent across outfits, locations and revisits. Use the same first-person interview mode and optional portrait fallback for all characters.",
              "Use generic topic availability and prerequisite rules, statement IDs and source references. Resolve names and record content from the actual speaker catalogue rather than hardcoded training names. Allow follow-ups and ordinary conversations without creating a criminal case, and retain fact/claim/deduction distinctions.",
              "Test different character heights, seated/standing interview anchors, repeated dialogue, blocked reach, camera restoration, name resolution and persistence. Leave full daily schedules, suspects and investigative tracking for later layers."
            ]
          },
          {
            "id": "layer-7.9",
            "title": "Layer 7.9 — Campaign calendar, clock & daily progression",
            "items": [
              "Introduce one authoritative in-game clock, starting a new career on January 1 in a configurable fictional year at the beginning of a shift. Store integer game minutes and derive calendar dates, weekday and time consistently. Use game timestamps for new observations, statements and records while preserving legacy timestamps without pretending they are in-game dates.",
              "Advance time through deliberate gameplay actions (travel, interview sessions, lengthy examination, report work), with configurable activity durations and an optional modest exploration-time rate. Avoid charging twice for a single activity or charging on failed actions, repeated clicks or menu navigation. Pause during menus, notebook reading, transitions and real-world absence. Save/reload never advances time.",
              "Add an accessible date/time HUD, daily agenda, wait-until-time control, end-shift/next-day control and multi-day skip with a clear preview and interrupt/confirmation when important scheduled events occur. Process due events in deterministic chronological order, including across midnight/month/year boundaries. Add generic scheduled-event records with stable IDs, due time, source and processed state; use harmless training appointments only.",
              "Provide day/night lighting profile selection where supported without expensive continuous simulation. Test daily rollover, leap years, repeat event handling, skipped days, pause, save/load and mobile controls. No case assignments, deadlines, suspect behavior or forensics yet."
            ]
          },
          {
            "id": "layer-7.10",
            "title": "Layer 7.10 — Persistent career & multi-case data architecture",
            "items": [
              "Introduce campaign state with career identity, clock, current location, location/character state, a case catalogue of immutable authored definitions, and independently stored case instances with unique IDs, opened date, status, associated locations/people, evidence, statements, leads, tasks, notes, timeline, reports and future scheduled events. Distinguish world objects/persons from case-specific associations; do not duplicate a physical object when referenced by two records.",
              "Refactor the existing notebook, inventory, conversation and observation paths to use explicit case context when relevant; allow unassigned personal/training observations. Keep shared facts and case-specific deductions distinct. Introduce an active-case selector only as a viewing/filter context, not a switch that resets world or other cases. Keep case truth and undiscovered content out of player-visible UI.",
              "Support basic status transitions (unassigned, active, awaiting information, resolved, transferred, archived/reopened where appropriate), a minimal office case board, and a persistent agenda. Use two independent synthetic training records to prove parallel storage, not real criminal investigations. Model case ownership, request and event IDs so later delegation/forensics can plug in without another global-state rewrite.",
              "Use a versioned save schema with migrations from Layer 7, validation and safe recovery/backups; preserve existing saves and training progress, settings and world state. Test changing selected case, revisiting locations, shared evidence references, delayed mock events, independent records, reload and offline export. No full case or automatic crime generation yet."
            ]
          },
          {
            "id": "layer-7.11",
            "title": "Layer 7.11 — Pre-investigation foundation audit & polish",
            "items": [
              "Stop adding systems and audit Layers 1–7.10. Ensure old office drill, input, all camera modes, notebooks, interviews, object variants, physical container fit, linked switches, indoor/outdoor scenes, travel, clock, event queue and independent training case records operate through shared foundations. Remove remaining training-specific branches only where generic replacements are tested; no broad rewrites.",
              "Add a developer validation report for duplicate/missing IDs, invalid meshes/materials/anchors, impossible container placement, overlapping blocking objects, unreachable interaction targets, broken location links, invalid character references, event duplication and save schema errors. Include a compact catalogue/scene preview and resettable test fixtures separate from player saves.",
              "Polish responsive controls, readable lighting, prompts, camera transitions, ordinary prop inspection, notebook filtering and travel UX. Profile a dense interior and wooded/outdoor scene; reuse geometry/materials, cap costly shadows/lights, instance repeated scenery and unload inactive scene resources. Retain the single-file offline export and no unnecessary remote dependencies.",
              "Verify actual browser startup, keyboard/mouse/touch, repeated travel and examination, save migration and reload, clock skipping and case isolation; report checks actually performed and unresolved bugs. Do not automatically declare features complete or begin Layer 8 until the foundation works."
            ]
          },
          {
            "id": "layer-8",
            "title": "Layer 8 — First handcrafted investigation within the career",
            "items": [
              "Introduce one authored case assigned through the office briefing on January 1 or an early scheduled date. A modest theft or suspicious death at the existing apartment is sufficient. Use existing location/prop/character definitions and persistent campaign records rather than a standalone puzzle mode. Retain the training exercise as optional onboarding.",
              "Establish what actually happened before authoring clues. Define fixed case truth, chronology, roughly 8–12 meaningful evidence entries, three relevant people, alternative explanations and discoverable leads. Place objects naturally in plausible locations and containers whose dimensions fit. Reuse the same wardrobe, drawer or phone type used in everyday surroundings; evidence significance is instance/case data, not a new mesh or a universal type tag.",
              "Allow multiple discovery orders, returning to witnesses, recording observations and advancing days without losing progress. Use simple authored time availability with at least one delayed lead, no mandatory waiting in real time. Keep truth hidden from player UI; use a temporary test completion endpoint pending Layer 9. Verify all essential facts have reachable routes and no accidental softlocks. Do not introduce additional crimes."
            ]
          },
          {
            "id": "layer-9",
            "title": "Layer 9 — Deduction, contradictions & case resolution",
            "items": [
              "Extend the case-scoped notebook with chronological events, evidence relationships, claims, uncertainties and player-authored deductions. Allow presenting specific collected evidence to relevant interviewees to unlock authored responses. Distinguish observed facts, testimony and hypotheses; do not convert a claim into a verified fact merely because it was recorded.",
              "Create a report workflow that asks what happened, who was responsible if known, how/motive where relevant, supporting evidence and unresolved issues. Evaluate meaningful corroboration against hidden authored truth, accepting justified alternative evidence paths. Support insufficient evidence, corrections, unresolved closure and optional hints; no arbitrary clue-count win condition or instant verdict from a single item.",
              "Archive submitted reports with game date and outcome, preserve investigation state and allow appropriate reopen/replay in isolated mode. Test early/incorrect reports, valid discovery orders, repeat submissions, saved deductions, case-scoped evidence and correct resolution. Keep one real authored case until this works."
            ]
          },
          {
            "id": "layer-10",
            "title": "Layer 10 — Case assignments & simultaneous investigations",
            "items": [
              "Expand the office board into a working caseload: new assignment inbox, priority, opened date, current leads, appointments, pending information, last activity and status. Add two compact authored cases of different scope (e.g. stolen property and missing person) using existing locations and one longer case alongside them. Reuse one case engine rather than a separate game for each.",
              "Assign cases through configurable calendar events and supervisor briefings, not just a Next Case menu. Allow several active cases, selective investigation, pausing an investigation, working a different case while awaiting information, and completing in different orders. Start with a manageable active workload, visible capacity and optional assignment deferral; no unlimited forced case spam.",
              "Give each case independent tasks, evidence, dialogue, scheduled events and report state. Preserve shared world state when cases overlap and never leak unrelated truth into notebook filters. Use agenda and time controls; warn before skipping urgent appointments, allow recovery where appropriate. Test parallel cases, out-of-order completion, overlapping locations and day skipping."
            ]
          },
          {
            "id": "layer-11",
            "title": "Layer 11 — Departmental teams, requests & case delegation",
            "items": [
              "Introduce a small fictional police department roster and service catalogue: patrol/enquiries, records and analysts, laboratory/forensics, specialist investigation and supervisors. Model abstract team capacity, request types, assignment, queue/due time, status and returned reports using the existing scheduler. No requirement to physically simulate every officer.",
              "Allow asking a team to perform bounded off-screen tasks, attach the relevant case and authorized evidence/context, then continue other work until results arrive. Permit canceling pending requests where appropriate and reassignment with traceable history. Allow whole-case transfer to another team with a clear handover report and reason; retain read-only case history and any later updates or return assignments.",
              "Do not reward indiscriminate transfers or duplicate requests. Make wait estimates and capacity clear; keep useful routine cases playable. Results should be authored or logically derived from known case data, not arbitrary truth revelation. Test delegation, capacity, duplicate prevention, time skips, closed/transferred cases and save/load."
            ]
          },
          {
            "id": "layer-12",
            "title": "Layer 12 — Character schedules, leads & locating people",
            "items": [
              "Extend character data with configurable daily routines, appointments, availability windows, known/unknown locations and case-specific schedule changes, using existing calendar and location anchors. Keep recurring NPC identities consistent. Simulate off-screen characters as records, not continuous 3D agents; instantiate only relevant visible people.",
              "Provide a leads view that distinguishes verified location information, reported sightings, guesses and unresolved leads. Let the detective ask contacts, visit home/work/public locations, arrange meetings and request fictional departmental enquiries. Make time and travel meaningful without forcing tedious waiting or requiring constant real-time tracking.",
              "Support missed appointments, rescheduling, unavailable witnesses and alternative contact paths. Keep authored case truth fixed; a person being unavailable is not proof of guilt. Test location transitions, recurring schedules, multiple cases sharing a witness, waiting/skipping and recovery from missed opportunities."
            ]
          },
          {
            "id": "layer-13",
            "title": "Layer 13 — Forensics, records & delayed reports",
            "items": [
              "Build structured service results atop the existing request queue: evidence intake, photographs, comparison reports, fictional lab analysis, records and interview summaries. Track case ID, evidence ID, submission/return dates, provenance, findings, confidence/limitations and custody/ownership transitions. Keep gameplay at an abstract investigative level rather than technical real-world procedural instruction.",
              "Allow delayed results from hours to days, configurable by service and queue. Surface expected completion in the agenda, inbox and case board; completed reports generate new fact/claim records and authored leads only when justified. Permit incomplete/inconclusive results and follow-up requests. No universal instant solve button or repeated random reroll.",
              "Add office tools for browsing reports and comparing them with existing evidence. Keep the calendar paused outside gameplay; process due results once even across multi-day skips or reload. Verify no duplicated reports, lost items, unauthorized case associations or softlocks."
            ]
          },
          {
            "id": "layer-14",
            "title": "Layer 14 — Time-dependent developments & fair consequences",
            "items": [
              "Introduce data-driven case events triggered by dates, decisions or discoveries: follow-up calls, witness availability changes, new statements, deadlines, renewed leads and supervisor reviews. Keep hidden event logic separate from player-visible notifications. Use explicit prerequisites and stable IDs to ensure deterministic ordering and prevent contradictions.",
              "Make passage of days matter but remain fair: urgent cases can have clear deadlines or changing opportunities, routine cases can wait, and missed opportunities may create alternative evidence routes or realistic unresolved outcomes. Do not punish the player simply for spending time reading the UI; warn before consequential skips and allow pausing to consider decisions.",
              "Test simultaneous due events across cases, skip interruption, missed appointments, recovery routes, resolved/transferred case event handling and save/reload. Keep authored truth coherent; time changes the available information and circumstances rather than randomly switching culprit."
            ]
          },
          {
            "id": "layer-15",
            "title": "Layer 15 — Expanded handcrafted case catalogue",
            "items": [
              "Author a balanced batch of new investigations only after the core is reliable: routine theft/lost property, burglary, fraud, missing person, suspicious death and a more involved corporate case. Target a few short cases, a few multi-day investigations and one longer case; use existing apartment, office, downtown alley, rural field, woodland and industrial scenes.",
              "Build each from a coherent fixed truth, case-specific timeline, cast, plausible claims, evidence placements, lead graph, alternative explanations and resolution rules. Mix meaningful ordinary clutter with evidence without arbitrary pixel hunts; use the same reusable object variants and physically valid containers. Add only missing props or locations through the shared catalogues.",
              "Schedule assignments to avoid overwhelming the player. Differentiate case duration through real dependencies (interviews, travel, returned reports, availability), not inflated waiting. Ensure each authored case can be resolved, transferred or reasonably left unresolved with traceable consequences. Test each from clean career start and mixed caseload."
            ]
          },
          {
            "id": "layer-16",
            "title": "Layer 16 — Detective career, daily routine & department progression",
            "items": [
              "Expand persistent career state with a daily briefing, shift agenda, assignment capacity, supervisor reviews, case history, commendations and modest trust/reputation based on evidence quality, judgment, handling workload and justified outcomes. Begin as a new detective on January 1; let years/dates progress naturally rather than restart after each case.",
              "Unlock more complex assignments, department support or specialist contacts through credible career milestones, not grind, arbitrary currencies or RPG stat inflation. Include routine office days, optional desk work and the ability to end shift or skip a quiet day. Keep progression transparent and avoid penalizing reasonable transfers or honest insufficient-evidence conclusions.",
              "Provide a career summary with cases assigned/resolved/transferred/unresolved, elapsed days, notable decisions and archived reports. Allow an isolated new career or replay without overwriting an existing one. Test progression across weeks, multiple outcomes, repeated reports, migrations and offline play."
            ]
          },
          {
            "id": "layer-17",
            "title": "Layer 17 — Procedurally assembled routine investigations",
            "items": [
              "Add reusable case templates for routine fictional investigations, not unrestricted random mysteries. Define a seeded generation pipeline that establishes a coherent hidden event and chronology first, then selects compatible location, participants, object instances, witness statements, discoverable facts and report criteria. Reuse authored case interfaces and calendar assignments.",
              "Use semantic object types/capabilities, actual container dimensions, available anchors, schedules and plausible role constraints to validate generated scenes. Stable seeds and IDs ensure the same case after reload. Do not randomly scatter crucial clues, change truth mid-investigation, assume every witness is honest or require unavailable resources.",
              "Create a validator for references, reachable leads, contradiction consistency, at least one complete solution path, valid fit and timing, report requirements and duplicate IDs. Reject invalid generations and fall back to known-good templates with a safe assignment cadence. Test many seeded cases; keep handcrafted mysteries for deeper stories."
            ]
          },
          {
            "id": "layer-18",
            "title": "Layer 18 — Long-running interconnected investigations",
            "items": [
              "Introduce optional authored investigation arcs spanning weeks or months, involving recurring people, organizations, locations and distinct related case records. Start with one multi-stage storyline that develops from smaller assignments and delayed reports. Keep individual cases independently understandable and avoid making every routine crime part of a conspiracy.",
              "Support cross-case evidence references with clear provenance, shared persons of interest, related timelines and leads that become available only after legitimate discoveries. A connection is a hypothesis until corroborated. Provide clear links without silently merging notes or exposing future case solutions.",
              "Use calendar events, delegation, specialist reports and case reviews to create meaningful overlap with ordinary caseload. Allow justified partial closure and handover while preserving arc state. Test chronology, missed events, multiple entry paths, archive/reopen and save/load."
            ]
          },
          {
            "id": "layer-19",
            "title": "Layer 19 — Cold cases, historical records & reopening",
            "items": [
              "Add an archive of resolved, transferred and unresolved investigations with dated reports and preserved original evidence/statement snapshots. Allow assigned or justified reopening when a new authored lead or report becomes available; keep historical case ID and create a traceable new investigation episode rather than resetting the old one.",
              "Introduce a small historical-case example where current information can be compared with prior records and interviews. Distinguish past and present locations, changed object/character state, original testimony and new claims. Provide explicit known gaps; no retroactive alteration of the original truth or artificial punishment for unavailable historical clues.",
              "Allow archive search/filter, reassignment, review and revised reports with revision history. Test time advancement, historical dates, previous outcomes, duplicated awards, cold-case transfer and safe reopening."
            ]
          },
          {
            "id": "layer-20",
            "title": "Layer 20 — Living world & long-term career expansion",
            "items": [
              "Polish a persistent world that changes through data-driven dates, authored events, modest location/character variants, recurring contacts and department activity. Use compact separately loaded scenes, seeded decoration and off-screen state records rather than an always-rendered open world. Keep the existing calendar, case, object and service systems authoritative.",
              "Add new district/location kits, additional compatible object variants and further routine and authored case content according to playtesting. Allow varied weather/daylight, seasonal touches, ordinary office life and evolving relationships without forcing a huge continuous simulation. Keep all critical investigative changes explicit and reproducible.",
              "Audit long-term progression, assignment variety, case solvability, save size, performance, mobile usability, accessibility and offline export. Test a multi-month campaign with simultaneous active cases, skipping, delegation, archived records and new content migrations. Prioritize depth and reliability over arbitrary feature counts; do not introduce combat, open-world driving or unrelated survival mechanics unless separately requested."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "snooker-3d",
    "title": "Snooker 3D",
    "category": "Sports",
    "description": "A fully 3D cue-sports game with seven fictional pros, realistic club surroundings, cue chalking, snooker, eight-ball pool and knockout tournaments.",
    "file": "games/snooker-3d-offline-v1.3.0.html",
    "theme": "snooker3d",
    "updatedAt": "2026-12-08T06:51:00Z",
    "summary": "Snooker 3D v1.5.0 is a separate cue-sports game from Snooker Club, with a rendered 3D table, a detailed club room, fixed-step ball physics and touch/desktop controls. Challenge seven fictional professionals, play an eight-player Crown Open knockout tournament, share a local snooker frame or practice snooker and eight-ball pool. Chalk wears down as you shoot and low chalk can cause miscues.",
    "contents": [
      {
        "title": "Modes & competition",
        "items": [
          "15-red snooker — Local two-player, a single frame against a chosen pro, or relaxed solo practice.",
          "Eight-ball pool — Single-player rack against a randomly selected pro or practice, with solids/stripes, open-table assignment and a golden-break house rule.",
          "Crown Open — Eight-player knockout tournament with quarter-final, semi-final and final; simulated AI fixtures, pre-match opponent cards and prize money.",
          "Career — Lifetime earnings, title and participation counters stored locally; active tournament persistence is not established."
        ]
      },
      {
        "title": "Seven AI professionals",
        "items": [
          "Viktor Kane (The Surgeon), Maria Chen (Silk), Eddie Okafor (Lights), Sofia Reyes (La Bala), Frank Doyle (The Grinder), Tommy Blake (The Kid) and Joe Malone (The Bull).",
          "Individual profiles — Accuracy, safety, power, error, spin tendencies and portrait images. AI includes pot selection and safety behavior; three underlying difficulty presets are defined."
        ]
      },
      {
        "title": "Shots, rules & physics",
        "items": [
          "Fixed-step ball simulation — Full 22-ball snooker rack, ball collisions, rolling resistance, cushions, six pockets and cue-ball spin.",
          "Snooker scoring — Reds/colours, respotting, clearance order, fouls and cue-ball placement in the D; pool uses its own rules module.",
          "Cue management — Chalk meter, tip wear presentation and possible miscues when chalk is low; use the Chalk button to restore grip.",
          "Aiming — Drag or click the table, use aim guide and ghost-ball/contact preview, adjust shot power and spin, or charge and release Shoot/Space. Fine aim and power keys are available."
        ]
      },
      {
        "title": "3D presentation & controls",
        "items": [
          "Three camera modes — Aim, top and free orbit; mouse-wheel zoom and two-finger mobile input.",
          "Club room — Procedural cloth, wood and floor textures, diamond sights, pocket collars, lighting, posters, bar, side tables and trophies.",
          "Equipment detail — Two-piece cue, linen wrap, joint and layered tip; procedural ball, cushion, pocket and shot audio.",
          "Quality settings — Auto, High, Medium and Low, adaptive rendering, sound/guide controls and fullscreen/landscape prompt."
        ]
      },
      {
        "title": "Export & persistence",
        "items": [
          "Standalone HTML — Seven inline scripts, embedded Three.js and AI portraits. Settings and career use separate snooker3d storage keys.",
          "Offline download interface — Present in the export, but its rebuild helper expects source paths that may be absent on GitHub Pages. Direct play/download of the committed HTML is the reliable intended route; real-browser behavior is not yet verified."
        ]
      }
    ],
    "infoStats": [
      {
        "value": "7",
        "label": "AI pros"
      },
      {
        "value": "2",
        "label": "Cue sports"
      },
      {
        "value": "3",
        "label": "Camera modes"
      },
      {
        "value": "8",
        "label": "Tournament players"
      }
    ],
    "ideas": [
      {
        "id": "main-expansion",
        "title": "Main Expansion Plan — Physics, Controls & Comparison",
        "description": "Refine this alternative snooker game independently, before deciding which of the two games to expand further.",
        "phases": [
          {
            "title": "Phase 1 — Shot reliability & responsive mouse controls",
            "items": [
              "Keep the existing 3D table, fixed-step physics, game modes and distinct snooker3d save keys. Test all menu buttons, quick matches, practice, tournament flow, shooting, chalking, camera and cue-ball placement in an actual browser.",
              "Make aim and Shoot intuitive for mouse-only and touch play. Offer explicit aim lock/unlock, fine nudge controls and a tap-to-shoot action that uses selected power without unintended charging. Retain hold-and-release as optional; use pointer capture and cancel safely on pointer cancellation, loss of focus or menu changes.",
              "Audit controls against the actual phase state, including AI turns, ball-in-hand, chalking, pause and moving balls. Give disabled controls a readable reason and prevent double shots.",
              "Repair standalone re-download without fetching absent src files; keep embedded engine and portraits intact. Test desktop, phone and offline reopening."
            ],
            "id": "phase-1"
          },
          {
            "title": "Phase 2 — Rules & reproducible physics benchmark",
            "items": [
              "Build a small developer-only scenario catalogue for straight pots, thin cuts, cushion rebounds, break-off, spin, scratches, respots and blocked colour spots. Reuse actual physics rather than a parallel simulator.",
              "Verify snooker foul points, first contact, reds/colours and clearance order, respots and final-black edge cases; clearly label house-rule differences. Verify pool open table, legal targets, scratches, eight-ball win/loss and golden break.",
              "Use seeded repeatable layouts and shot inputs to compare stability, pocket capture, ball speeds, frame length and performance. Keep the same table dimensions and gameplay feel unless evidence justifies a change.",
              "Add useful debug export for comparison with the separate Snooker Club project; do not share storage keys or replace either game."
            ],
            "id": "phase-2"
          },
          {
            "title": "Phase 3 — AI & competitive balance",
            "items": [
              "Retain seven existing pros and their portraits. Verify their accuracy, safety, power and spin settings actually affect the chosen shots; introduce optional beginner through expert presets without hidden physics advantages.",
              "Improve legal shot selection, positioning and safety evaluation with bounded calculation budgets. Provide readable opponent styles, plausible errors and consistent shot execution under the same physics as the player.",
              "Add a small practice challenge set for long pots, positional play and safeties, with repeatable layouts and scores. Avoid a large new career system until the owner compares the two games.",
              "Test AI turn handoffs, difficult racks, no legal direct pot, pool group choice and realistic win rates."
            ],
            "id": "phase-3"
          },
          {
            "title": "Phase 4 — Tournament reliability & presentation polish",
            "items": [
              "Audit the current eight-player bracket, AI fixture simulation, stage prizes and lifetime earnings. Make player advancement depend on the actual result; eliminate duplicate awards and repeated round crediting.",
              "Add optional best-of-1/3/5 matches, persistent tournament resume and a concise results history. Preserve existing career data and settings.",
              "Polish existing room lighting, camera transitions, mobile landscape and adaptive quality. Keep the current 3D-focused interface instead of copying Snooker Club wholesale.",
              "Provide a short comparison checklist for both games: responsiveness, realistic shots, AI quality, rule accuracy, 3D visibility and mobile play. Keep all expansions optional until the preferred game is chosen."
            ],
            "id": "phase-4"
          }
        ]
      }
    ]
  },
  {
    "id": "willowbrook",
    "title": "Willowbrook: Farm & Kitchen",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "willowbrook",
    "description": "Planned cozy true isometric 3D farming and cooking simulator — grow and decorate a physical farm, furnish a cottage, run a village cafe and restore the Grand Harvest Festival.",
    "summary": "Planned concept, not yet playable. Inherit a cottage in a miniature 3D countryside, tap or walk to crops and objects, raise animated animals, decorate buildings, cook at real stations and explore a living village. Restore the market and recover the lost cookbook for the Grand Harvest Festival, then continue in peaceful sandbox play.",
    "contents": [
      {
        "title": "Proposed 3D world",
        "items": [
          "True isometric 3D — Orthographic rotating camera, real models and cutaway interiors, mobile tap interaction and optional walking avatar.",
          "Living farm — Visible crop growth, animals, weather, orchards, placeable tools and buildings.",
          "Customization — Reusable object families, 45+ target starter placeables, material variants, walls/floors and garden design."
        ]
      },
      {
        "title": "Proposed reusable systems",
        "items": [
          "Data-driven catalogues — Crops, items, animals, recipes, stations, models, buildings, characters and quests.",
          "Shared interaction — Placement, navigation, job queues, inventory and timestamp-based safe offline progress.",
          "Cooking — Physical kitchen and artisan stations, ingredient chains and a furnished cafe with visible guests."
        ]
      },
      {
        "title": "Proposed campaign",
        "items": [
          "Inheritance — Restore the cottage, homestead and village market, meet residents and recover the lost cookbook.",
          "Grand Harvest Festival — A complete celebratory ending followed by endless cozy play."
        ]
      },
      {
        "title": "Development plans",
        "items": [
          "Main game — 17 ordered phases, including five reusable 3D foundations.",
          "Optional expansions — 29 modular content and system expansions."
        ]
      }
    ],
    "ideas": [
      {
        "id": "willowbrook-isometric3d-campaign",
        "title": "Main Game — Isometric 3D Cottage to Grand Harvest",
        "description": "17 ordered phases: true 3D world and reusable foundations, then the complete farm-to-village campaign and endless postgame.",
        "preamble": "Willowbrook: Farm & Kitchen is an original cozy TRUE isometric 3D farming, cooking and village-restoration game, mobile-first and standalone HTML. Actual 3D meshes and an orthographic camera are mandatory; never replace the world with CSS isometric transforms, flat sprites, or a menu-only idle game. Phase 1 creates the game; every subsequent phase extends existing systems. Use warm low-poly beveled models, modular asset families, stable validated data registries, semantic interaction components, authoritative world/grid state, event-driven jobs, reusable indoor/outdoor scenes, and versioned local saves. Keep the 3D scene central: tap objects to perform actions, optionally watch the player walk to them, with accessible bulk/quick actions for repeated chores. No crop death, animal loss, spoilage or missed-story penalties due to absence; dry crops pause, production uses bounded timestamps, no mandatory real-world deadlines, combat, paid energy or prestige resets. Bundle any permissively licensed engine/assets and licenses for offline HTML export. Implement only this phase, preserve working features and saves, test desktop/mobile and offline export, and update the embedded extension guide when schemas change.",
        "phases": [
          {
            "id": "campaign-01",
            "title": "Phase 1 — True isometric 3D farm and camera foundation",
            "items": [
              "Create a standalone HTML/CSS/JS project with real WebGL 3D geometry and orthographic camera at approximately 45-degree yaw and 35-degree elevation. Build a small handcrafted farm clearing with gently rolling distant landscape, cottage exterior, 4x4 garden area, grass, dirt, trees, fence and a path. Use stylized low-poly beveled shapes, warm natural palette, soft inexpensive shadows and consistent documented world units. Do not implement farming economics yet.",
              "Build mobile-friendly pan/pinch/zoom and 90-degree camera rotation, ray picking against world objects and ground, clear selection and camera recenter. Portrait and landscape must work; keep HUD small and world visible. Distinguish tap, drag and pinch so camera movement cannot accidentally purchase or harvest. Provide keyboard/mouse equivalents and reduced motion/quality presets.",
              "Separate render, scene/asset registry, grid/world state, simulation clock, UI and save modules. Cache geometry/materials, instance repeated scenery where beneficial, cap pixel ratio, use culling and bounded animation updates. No expensive per-prop shadows or unique geometry per crop. Offline export embeds runtime/assets/licenses; unique save namespace, versioned migration and explicit import/export.",
              "Acceptance: actual 3D depth/occlusion and picking at every rotation, touch at 360px and desktop, resize and context recovery, save/reload and offline launch. Document engine, coordinate system, rendering budget and extension conventions inside game."
            ]
          },
          {
            "id": "campaign-02",
            "title": "Phase 2 — Reusable models, materials and modular buildings",
            "items": [
              "Implement AssetRegistry with stable asset IDs, model factories, normalized pivots, visual bounds, declared footprint, named material channels, sockets and optional animated parts. Share primitive meshes and components: pots, leaves, tree trunks/canopies, wood beams, roof segments, stone, doors, windows, counters, crates, chairs, tables, cooking tools and animal bodies.",
              "Build data-driven visual families for crops by stage (seedling, leaf, flowering, mature), fruit trees, grass/flowers, fences/gates, cottage walls/roofs, barns, furniture, appliances and produce. Distinguish semantic types from colors/shape variants; a red and blue chair share seat behavior, a different capacity bench is a distinct item. Use cached thumbnails; no live renderer per shop entry.",
              "Create reusable modular building assembly from footprint, floor, wall edges, door/window sockets and roof pieces. Cottage, barn, coop and cafe should use common building templates, not hardcoded scene scripts. Support wall/roof cutaway and material palettes; save definitions and instance state rather than mesh geometry.",
              "Add developer gallery with model/variant previews, bounds/pivot/socket overlays and missing-model fallback. Deliver at least 20 representative models and several variants, test mass repeated placement and disposal, and document how to add a model without changing gameplay."
            ]
          },
          {
            "id": "campaign-03",
            "title": "Phase 3 — Universal item, crop, recipe and world catalogues",
            "items": [
              "Define validated registries for inventory items, placeable objects, crop species, animal species, recipes, stations, buildings, terrain finishes, NPCs, quests and unlocks. Use stable IDs and typed references. Item definitions include name, category, tags, stack limit, prices, model/icon, variants, footprint, placementKind, room/terrain permissions, support sockets, interaction slots, unlock and behavior components where applicable.",
              "Keep a crop definition separate from its planted instance: seed item, output item, stage models, cumulative watered growth requirement, water duration, season, yields, regrowth, quality and harvest rules. Recipes declare ingredients, outputs, duration, station tags and unlocks. Validate dangling refs, missing stage assets, nonpositive quantities and accidental profitable recipe cycles.",
              "Standardize component hooks for interact/validate/reserve/start/complete/cancel/save: plantable, waterable, harvestable, storage, station, seat, support, decor, door, feed/collect and later shop. Generic UI uses capabilities and semantic tags, never long switches on item IDs. Store placed instances as stable IDs, site/anchor/rotation/variant and mutable state; missing definitions recover safely with placeholders.",
              "Implement shared inventory ledger with atomic reserve/consume/produce/sell, overflow collection trays, search, sources/uses, journal and generic purchase catalogue with price/locked filters and cached thumbnails. Demonstrate registering a new decorative pot, crop and simple recipe by data plus model only. Include schema examples and validator output."
            ]
          },
          {
            "id": "campaign-04",
            "title": "Phase 4 — World construction, cottage interiors and customization",
            "items": [
              "Build authoritative grid occupancy and plot ownership independent of meshes; support floor, wall, tabletop and outdoor placement, rotated footprints, access slots, parent sockets, fences/gates, path surfaces and terrain restrictions. Use a placement ghost, valid/invalid reasons, confirm/cancel, repeat placement, move, rotate, sell and safe undo. Only charge after successful validation.",
              "Create enterable cottage scene with roof/wall cutaway, actual 3D furniture and kitchen space. Use a common SceneRegistry for farm exterior and interiors; portals retain player position, inventory and time. Use shared prop definitions indoors/outdoors; do not duplicate kitchen state when switching scenes.",
              "Target at least 45 distinct starter placeables (not recolors): six planters, eight chairs/tables, eight storage/interior props, eight paths/fences/gates, five lights/wall decorations, five garden utilities and five kitchen fixtures; additional wall/floor finish sets. Give shape/material variants, purchase prices and unlocks. Functional future fixtures can be locked until their systems exist.",
              "Test rotated asymmetric objects, nested tabletop props, moving/selling parents, occupied plot edits, route clearance, indoor/outdoor travel, refund once and save/reload. Ensure bulk placement and shop are touch-friendly and no camera action commits a transaction."
            ]
          },
          {
            "id": "campaign-05",
            "title": "Phase 5 — Character movement, interaction and living world",
            "items": [
              "Create reusable stylized 3D character rigs/factories with hair/clothing/skin variants, simple idle/walk/water/plant/harvest/cook/carry/sit animations and named tool sockets. Give the player a customizable character and an optional instant quick-action mode; no mandatory joystick or walking delay for every routine chore.",
              "Build grid navigation from authoritative occupancy, cache paths by topology revision and use bounded requests; support doors, portals and reachable interaction positions/facing. Implement shared action queue with reserve/move/interact/release/cancel and safe recovery. Presentation interpolates independently; avoid repeated pathfinding per frame.",
              "Add ambient birds, breeze, gentle water, daylight transitions and scene soundscape with independent sliders. Keep these cosmetic, cheap and disabled/reduced on low quality. Character routines only run while scene active; gameplay state never depends on visual animation completion.",
              "Demonstrate tap-to-move, tap-to-interact, quick actions, entering cottage, sitting and using a tool; test blocked access, cancellation, rotation, scene switch mid-action, and mobile performance. No complete crop economy until next phase."
            ]
          },
          {
            "id": "campaign-06",
            "title": "Phase 6 — First playable farm and inheritance story",
            "items": [
              "Begin with a short inheritance letter, neglected cottage, 50 coins, 16 editable plots, hoe, watering can, turnip and carrot seeds. Use real 3D soil/tilled/wet states and growth-stage meshes. Tap or batch-select plots to till, plant, water, inspect and harvest; avatar can animate work but quick actions use same validated transactions.",
              "Implement timestamp growth with accumulated watered seconds: watering grants a finite window, dry intervals pause progress, mature crops wait indefinitely and no duplicate harvest. Keep first crop harvests approximately 1–5 minutes; show ready, thirsty and remaining time above selected plots and via compact overview. No need to leave page running.",
              "Implement seed shop and produce sale at physical farm gate/market stall; balance starter profit and provide free recovery seeds if broke. Shared inventory, seed/produce definitions, quest log and tutorial guide first crop to sale. Unlock first garden expansion.",
              "Test offline crossing of water-window and maturity boundaries, negative elapsed time, repeated harvest, inventory full, batch actions, save/reload, tablet/phone and first successful sale."
            ]
          },
          {
            "id": "campaign-07",
            "title": "Phase 7 — Seasons, weather and a diverse 3D garden",
            "items": [
              "Add at least 18 data-driven crops spanning roots, leafy vegetables, herbs, grains, vines and berries with distinct 3D silhouettes and stage models. Use shared growth model families for leaves, bulbs, trellises and fruit; add seed and harvest visuals to registry. Vary growth time, yield, multi-harvest and value without hardcoding species logic.",
              "Introduce four seasons and a player-controlled in-game calendar; offline production does not silently skip seasons/story. Rain waters plots according to an explicit simulated weather interval, dry crops pause, seasonal incompatibility pauses or prevents planting with clear warnings. Seasonal palette, lighting, tree foliage and cosmetic weather affect actual 3D scene.",
              "Add crop journal, seed stock rotation, planting planner, soil quality as optional positive bonus and plot expansion. Tune short 1–5 minute crops, medium 15–60 minute crops and optional long crops. Ensure indoor or market fallback later for mandatory seasonal ingredients.",
              "Test all growth/season transitions, rain while away, visual state restoration, seed inventory and profitable starter recovery."
            ]
          },
          {
            "id": "campaign-08",
            "title": "Phase 8 — Cottage kitchen, real cooking stations and pantry",
            "items": [
              "Repair the cottage kitchen through an authored quest. Place stove, oven, counter, sink, pantry and worktable using universal object catalogue. Tap a station to open compatible recipes and see ingredients, time, output, value and missing-source links. Display pots simmering, oven glow and completed dish models without animation gating.",
              "Add 18–24 recipes and intermediate ingredients: flour, dough, butter, stock, vegetable soup, salad, bread, pie and stew. Jobs reserve ingredients atomically, queue by station capacity, consume on start and deliver to bounded output tray; cancel unstarted jobs safely. Provide manual and batch preparation.",
              "Add optional gentle cooking interactions for quality bonuses, never mandatory timing. Allow dishes to be kept, gifted or sold; food never spoils because player was away. Balance margins against raw crops and station time. First shared supper reveals a page from the lost festival cookbook.",
              "Test station movement with active job, missing ingredient, queue cancellation, offline completion, output-full recovery and recipe graph."
            ]
          },
          {
            "id": "campaign-09",
            "title": "Phase 9 — Farm buildings and animated livestock",
            "items": [
              "Unlock purchasable modular chicken coops, barns, paddocks, fences, gates, feeders and troughs through existing placement and building systems. Begin with chickens and cows. Create reusable animal model/rig families with idle, peck/graze, walk and rest animations, coat variants and named individuals.",
              "AnimalRegistry declares species, housing tags, space, feed, output, production interval, model and care interactions. Feed enables production; no death, illness or permanent loss for absence. Use bounded animal schedules and output trays independent of rendered movement; visually wander within reachable pens, avoid expensive per-tick paths.",
              "Add egg/milk collection, affection as positive optional bonus, hay/fodder crops and farm capacity. Build flour mill, churn and cheese press via existing station jobs. Show housing validation, animals and production ready from farm overview.",
              "Test gate closure, pen resizing, invalid housing, move/sell building with animals, offline feed limits and collection once. Add homestead milestone and second cookbook page."
            ]
          },
          {
            "id": "campaign-10",
            "title": "Phase 10 — Explore the 3D village and meet its residents",
            "items": [
              "Build a small explorable 3D village scene with general store, blacksmith, town hall, disused cafe, market square, river path and 6–8 named residents. Reuse scene portals, building templates, prop families and NPC rigs; only simulate active scene fully. Map shortcuts and fast travel keep phone sessions quick.",
              "Implement data-driven dialogues, resident preferences, relationship milestones, optional walking routines and request board. Interact by tapping resident/building, with accessible quick access. Residents share reusable jobs and interaction slots; no bespoke logic per villager except authored dialogue and quest data.",
              "Story: village lost its agricultural trade and annual Grand Harvest Festival; recover history through conversations, letters and community requests. Unlock decor, tools and land through achievable contributions. No daily gift streaks or real-time exclusive conversations.",
              "Test scene travel, quest prerequisites, persistent dialogue, one-time rewards, NPC accessibility and visibility at all camera angles."
            ]
          },
          {
            "id": "campaign-11",
            "title": "Phase 11 — Restore and operate a physical village cafe",
            "items": [
              "Restore abandoned cafe in stages, using actual 3D buildable interior, counters, tables, chairs, kitchen stations and wall/floor customization. Use semantic furniture requirements, seating and service slots rather than fixed layout. Customers walk in, sit, order, eat and leave; cap active customers and recover blocked routes.",
              "Use the shared pantry and RecipeRegistry, not a second inventory. Implement selectable menus, price, demand, table reservations, ingredient reservation, preparation queue and service job. Offer automatic service and optional active serving, no pressure or lost progress for closing app. Pause unattended customer simulation or settle only explicitly valid orders.",
              "Add 12 cafe dishes, preferences, reputation and financial ledger; model service capacity, ingredient cost and customer comfort with capped decor effects. Keep farming a viable alternative. Unlock market restoration after successful first services.",
              "Test table relocation, multiple queues, stock shortages, closure with guests, scene switching and save/reload mid-order without duplicate payment."
            ]
          },
          {
            "id": "campaign-12",
            "title": "Phase 12 — Orchards, artisan workshops and linked production",
            "items": [
              "Add fruit-tree and vine definitions with seasonal 3D blossoms, fruit stages and recurring harvests, orchard placement and trellises. Keep growth persistent and movement/removal consequences clear. Add berry/herb patches and dedicated orchard area.",
              "Place modular mill, jam kettle, pickling bench, honey extractor, cheese aging rack and drying shed; share station queue, inventory and model parts. Add 20+ recipes linking farm inputs to artisan goods and cafe dishes with meaningful time/capacity differences.",
              "Show physical workshop activity, per-station output, bottlenecks and ingredient graph; provide batch jobs and stock reservations. Add farm-to-table meal quest and positive specialty contracts. No compulsory industrialization of cozy farm.",
              "Audit recipe cycles, raw versus processed income, recurring fruit, inventory overflow, station movement and offline caps."
            ]
          },
          {
            "id": "campaign-13",
            "title": "Phase 13 — Restore the market and village surroundings",
            "items": [
              "Implement restoration projects as data-driven staged scene changes: market stalls, bridge, community garden, bakery facade and public square. Use modular building/prop states and visual before/after transitions, not independent world copies. Accept mixed coins, produce, recipes and relationship milestones with partial progress.",
              "Unlock specialist seed/artisan/decor vendors, predictable market demand and optional contracts. Shop objects visible in 3D, but use shared purchase ledger and catalogue. Add economic summaries, price floors and recovery sources. Let player choose project order where feasible.",
              "Add public decor placement in designated community zones with clear ownership; decorations reuse inventory/placement definitions. Celebrate first revived market and heritage recipe.",
              "Test staged project reload, route topology changes, exact-once unlocks, vendor stock and multiple contribution paths."
            ]
          },
          {
            "id": "campaign-14",
            "title": "Phase 14 — Comfortable farm expansion and automation",
            "items": [
              "Expand owned farm plots in adjoining parcels with previewed boundaries and physical gates/paths; add tool upgrades, sprinklers, rain barrels, compost, greenhouse and storage. Use item components and coverage overlays, not hardcoded coordinate checks. Greenhouse is a reusable scene/building and offers seasonal fallback.",
              "Add configurable helpers with shared job queue and 3D character animation while active. Tasks include water, harvest, feed, collect and restock with stock reserves, capacity, priorities, pause and manual override. Offline aggregation must respect finite seeds/water/feed, output capacity and wages; no invisible teleport sale or duplicate manual claim.",
              "Add ready-to-collect summary, quick navigation, batch jobs, favorites and farm planning view. Keep small farms and hand-operated play viable, no requirement to maximize acreage. Preserve cozy visuals, not a mandatory factory.",
              "Stress-test hundreds of plots, overlapping irrigation/helpers, paused routes, offline progress, rendering budgets and save size."
            ]
          },
          {
            "id": "campaign-15",
            "title": "Phase 15 — Countryside discovery and the lost cookbook",
            "items": [
              "Create three compact explorable 3D regions (riverbank, meadow, woodland) using reusable scene and terrain templates, foliage/rock models and portals. Add safe foraging nodes with timed regeneration and seasonal ingredients. No combat, stamina grind or irreversible depletion.",
              "Recover 6–8 heritage recipes via authored resident quests, restoration, farm/cafe milestones and foraging discoveries. Recipe journal shows hints and prerequisites. Guaranteed routes or market substitutes for all mandatory ingredients; optional rare variants only.",
              "Add regional dishes such as herb loaf, orchard tart, farmhouse stew, honey cake and harvest platter, using existing recipe graph and cooking stations. Reveal festival history through environmental details and conversations.",
              "Test region transitions, resource node claims, scene persistence, quest branches and completion in every season."
            ]
          },
          {
            "id": "campaign-16",
            "title": "Phase 16 — Grand Harvest Festival — complete story finale",
            "items": [
              "Unlock a flexible readiness checklist based on farm, cookbook, cafe and village restoration milestones. Use actual restored village square for a festive 3D scene with modular stalls, banners, lights, tables and animated residents. Let player choose decor and feast menu using existing catalogue and recipes.",
              "Prepare dishes from physical farm and kitchen, reserve contribution inventory, invite residents and choose celebration date at own pace. No mandatory countdown or perfect score. Use staged event state, scripted dialogue and optional camera shots that can be skipped.",
              "Conclude with family letter, estate deed, commemorative recipe and community celebration; show restored farm/village and recognize chosen specialization. Completion and rewards exactly once, continue normal play afterward and allow nonrewarded memory replay.",
              "Test complete campaign from new save, alternate menu paths, save/reload during preparation and event, no lost objects or inventory, accessible celebration on mobile."
            ]
          },
          {
            "id": "campaign-17",
            "title": "Phase 17 — Endless cozy life and full release audit",
            "items": [
              "Unlock repeatable seasonal festivals, optional farm/cafe mastery, decoration sets, collection journal, village requests and personal goals without reset or endless mandatory escalation. Let player enjoy small daily sessions or long building sessions; preserve all regions and achievements.",
              "Polish camera controls, roof/wall visibility, inventory, shop, build tools, accessibility, large touch mode, reduced motion, sound and graphics options. Add photo mode with hide-HUD and camera controls using actual 3D world; document save slots/import/export and safe reset.",
              "Audit costs, crop windows, yields, animal feed, recipe margins, cafe capacity, helpers and campaign pacing; ensure 2–5 minute check-ins are worthwhile and no required forced logins. Benchmark large farm and village on lower quality with shared meshes, instancing, culling and active-scene budgets.",
              "Test fresh start through finale, migrations, offline elapsed boundaries, multi-tab duplicate claim protection, portal transitions, save/reload of all scene types, touch and standalone export. Fix blockers before optional expansions; report actual implemented catalogue counts and performance."
            ]
          }
        ]
      },
      {
        "id": "willowbrook-isometric3d-expansions",
        "title": "Optional 3D Cozy Content & Expansions",
        "description": "29 independent packs for deeper crops, food, decor, animals, buildings and world content.",
        "preamble": "Willowbrook: Farm & Kitchen is an original cozy TRUE isometric 3D farming, cooking and village-restoration game, mobile-first and standalone HTML. Actual 3D meshes and an orthographic camera are mandatory; never replace the world with CSS isometric transforms, flat sprites, or a menu-only idle game. Phase 1 creates the game; every subsequent phase extends existing systems. Use warm low-poly beveled models, modular asset families, stable validated data registries, semantic interaction components, authoritative world/grid state, event-driven jobs, reusable indoor/outdoor scenes, and versioned local saves. Keep the 3D scene central: tap objects to perform actions, optionally watch the player walk to them, with accessible bulk/quick actions for repeated chores. No crop death, animal loss, spoilage or missed-story penalties due to absence; dry crops pause, production uses bounded timestamps, no mandatory real-world deadlines, combat, paid energy or prestige resets. Bundle any permissively licensed engine/assets and licenses for offline HTML export. Implement only this phase, preserve working features and saves, test desktop/mobile and offline export, and update the embedded extension guide when schemas change. This is an optional expansion: implement only after relevant foundations exist; never add mandatory story gates.",
        "phases": [
          {
            "id": "expansion-01",
            "title": "Phase 1 — Botanical garden and flower arrangements",
            "items": [
              "Add 18 flowers with distinct stage meshes, colors, flowerbeds, pots and bouquets; use CropRegistry and reusable plant model factories. Add pollination bonuses and florist requests, safe seasonal pause and bouquet processing.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-02",
            "title": "Phase 2 — Beekeeping and honey workshop",
            "items": [
              "Add physical hive models, flower coverage, honey varieties, wax and candle recipes. Use station production and capped coverage; no colony loss for absence. Display bees cosmetically with bounded particles.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-03",
            "title": "Phase 3 — Fishing and river cooking",
            "items": [
              "Add explorable 3D fishing spots, 12 fish definitions and display models, optional forgiving tap timing or automatic catch mode, fish journal and soup/grill recipes. No energy paywall; claim catch atomically.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-04",
            "title": "Phase 4 — Greenhouse cultivars and seed breeding",
            "items": [
              "Add rare color/flavor cultivars, seed saving and crossbreeding using crop variant IDs, parent records and explicit odds. Use physical greenhouse benches and shared stage meshes; no required random drops.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-05",
            "title": "Phase 5 — Expanded orchards and vineyards",
            "items": [
              "Add apples, pears, peaches, grapes and citrus families with blossoms and fruit models, trellises, optional pruning and juice/dried fruit recipes. Keep season and recurring harvest rules shared.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-06",
            "title": "Phase 6 — Bakery and pastry shop",
            "items": [
              "Add ovens, pastry counter and 20 pastry recipes with visible dish models and reusable dough/filling stages; optional icing decoration and cafe display case. Balance station time and food costs.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-07",
            "title": "Phase 7 — Tea room and coffee corner",
            "items": [
              "Add tea herbs, sourced coffee, drink stations, cups and tea-room decor with existing cafe customer/menu flow. Include afternoon preference patterns and reusable steam animations.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-08",
            "title": "Phase 8 — Cheese cellar and aging racks",
            "items": [
              "Add enterable cellar using scene/building templates, aging racks, soft/hard/flavored cheeses and clear job timers. Ready goods never spoil from absence; validate rack capacity and duplicate claims.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-09",
            "title": "Phase 9 — Farmhouse furniture collection",
            "items": [
              "Add 30 distinct interior props including beds, sofas, rugs, wardrobes, lamps, shelves, tables and wall art with color/material variants; use floor/wall/support placement and shared seat/storage/decor components.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-10",
            "title": "Phase 10 — Garden landscaping collection",
            "items": [
              "Add 30 outdoor props: paths, fences, trellises, ponds, hedges, benches, fountains, planters, garden lamps and pergolas. Use modular geometry, footprints and optional cosmetic water; test batch placement.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-11",
            "title": "Phase 11 — Farm companions and new animal breeds",
            "items": [
              "Add cats, dogs, sheep and goat variants with reusable animal rigs, safe housing and optional affection interactions. Include pet beds and toys; no mandatory care timers or loss.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-12",
            "title": "Phase 12 — Villager stories and social events",
            "items": [
              "Expand resident dialogue, letters, gifts and optional friendship scenes in existing 3D locations. Use data-defined preferences and quest flags; no daily streak requirement.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-13",
            "title": "Phase 13 — Traveling merchants and regional goods",
            "items": [
              "Add visiting carts/stalls with reusable vendor models, predictable stock, specialty ingredients and optional trade requests. Offer alternative sources and no exclusive real-world time windows.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-14",
            "title": "Phase 14 — Seasonal celebrations",
            "items": [
              "Add spring flower fair, summer picnic, autumn market and winter lantern night with reusable decorations, NPC gathering and optional recipes. Replay at player pace, cosmetic rewards once per milestone.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-15",
            "title": "Phase 15 — Farm stand and community baskets",
            "items": [
              "Add placeable self-service stand, baskets and subscription orders with demand, reservations and optional auto-restock. Use same inventory/contract ledger and visible produce displays.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-16",
            "title": "Phase 16 — Recipe experimentation and culinary mastery",
            "items": [
              "Add compatibility-tag substitutions, flavor families, variants and visual dish customization. Preview costs and avoid surprise consumption; cap combinatorial recipes, keep base recipes valid.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-17",
            "title": "Phase 17 — Sustainable farming and compost",
            "items": [
              "Add compost bin, rain barrel variants, crop rotation bonuses and organic soil treatments. Use positive effects only, visual coverage and physical station models; no mandatory decay.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-18",
            "title": "Phase 18 — Mountain lodge and countryside trips",
            "items": [
              "Add two compact 3D locations with modular cabins, foraging and regional food. Use portals and reusable quest/node definitions, no combat or punitive exploration.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-19",
            "title": "Phase 19 — Museum, recipe book and collection almanac",
            "items": [
              "Create a visitable village exhibit building with display shelves and trophies, searchable crop/recipe/fish/animal/decor records and optional milestone rewards. Track unique discoveries by stable ID.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-20",
            "title": "Phase 20 — Guesthouse and farm stays",
            "items": [
              "Add purchasable guest cottage layouts, furnishings, breakfast baskets and optional visitor stays. Reuse cafe service, building and contract systems; cap income and avoid constant attention.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-21",
            "title": "Phase 21 — Advanced farm helpers and accessibility",
            "items": [
              "Add task presets, seed/fodder reserves, batch cooking, ready summary, large touch controls and noncolor status icons. Use shared action queue and prevent competing claims.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-22",
            "title": "Phase 22 — Endless specialty challenges and keepsakes",
            "items": [
              "Add optional non-timed goals for crop collections, menus, farm layouts and community picnics. Award placeable trophies and journal entries, no compulsory power or reset.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-23",
            "title": "Phase 23 — Modular architecture and cottage extensions",
            "items": [
              "Add interchangeable roof styles, porches, doors, windows, wall finishes and additional rooms using existing building templates and portal/occupancy validation. Preserve attached props and jobs during upgrades.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-24",
            "title": "Phase 24 — Outdoor dining and cafe furniture",
            "items": [
              "Add 20 café and patio objects: parasols, booths, chairs, counters, signs and serving trolleys. Reuse seating/service slots and outdoor placement; test guest routes and weather effects without penalties.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-25",
            "title": "Phase 25 — Expanded 3D produce and kitchen utensil library",
            "items": [
              "Add distinct produce meshes, baskets, plates, bowls, pans, jars and countertop decorations via shared model families and named sockets. Use cosmetic props independently of inventory counts; no per-recipe scene scripts.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-26",
            "title": "Phase 26 — Farm terrain and scenic customization",
            "items": [
              "Add gentle terrain presets for flat gardens, terraces, riverside parcels and orchards with shared tile heights, path validation and cheap foliage. Avoid full terrain sculpting until accessible placement and navigation are proven.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-27",
            "title": "Phase 27 — Character outfits and seasonal wardrobes",
            "items": [
              "Add clothing, hair, hats, aprons, boots and seasonal variants using reusable rig materials and sockets. Cosmetic purchase catalogue; preserve character IDs and animations across outfits.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-28",
            "title": "Phase 28 — Developer content-pack toolkit",
            "items": [
              "Add embedded catalogue browser, schema/registration templates, asset previews, validator and example data-only pack. Demonstrate adding a crop, animal variant, furniture item, station recipe and building without core changes. Never execute imported arbitrary scripts.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          },
          {
            "id": "expansion-29",
            "title": "Phase 29 — Photo mode and cozy ambient expansion",
            "items": [
              "Extend existing photo mode with camera bookmarks, time-of-day previews, seasonal scene styling, birds and rain ambience. Keep cosmetic preview separate from actual calendar/growth; respect reduced motion and mobile quality.",
              "Use the existing true 3D asset/model families, semantic registries, world placement, scene portals, item ledger, timers and job components as applicable. Add original stable IDs, model/variant references, prices, unlocks, physical footprints and interaction slots; do not duplicate core systems. Specify content counts, balance and clear player-facing feedback.",
              "Test representative purchases/interactions, camera rotation, touch, relevant offline time, save/reload, placement/route access and standalone export. Preserve the complete main campaign, avoid mandatory new gates and report actual new content."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "deep-earth",
    "title": "Deep Earth: Mining & Haulage",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "deep-earth",
    "description": "Planned physical underground mining and hauling simulator — excavate tunnels, load trucks, process ore and reach the Primordial Vein.",
    "summary": "Planned concept, not yet playable. Begin with a small drill/hauler and abandoned claim; build a physical excavation, transport and processing operation across increasingly deep geological layers. Reach the Primordial Vein and complete the main discovery, then operate and expand indefinitely.",
    "contents": [
      {
        "title": "Proposed mining & transport",
        "items": [
          "Physical excavation — Seeded layered deposits, survey tools and conserved loose-material piles.",
          "Haulage — Manual or assigned drill, loader and truck jobs; finite payloads, tunnels, gradients, traffic and shafts.",
          "Processing — Surface crushers, separators, smelters and linked stockpiles; real throughput and economics."
        ]
      },
      {
        "title": "Proposed progression",
        "items": [
          "Mine development — Fleet dispatch, infrastructure, rail, ventilation, deep-crust engineering and advanced metallurgy.",
          "Final discovery — Reach and sample the Primordial Vein; certify the mine and continue sandbox operations."
        ]
      },
      {
        "title": "Development plans",
        "items": [
          "Campaign — 12 ordered phases.",
          "Optional expansions — 22 independent content packs."
        ]
      }
    ],
    "ideas": [
      {
        "id": "deep-earth-campaign",
        "title": "Main Game — From First Claim to the Primordial Vein",
        "description": "12 ordered phases from first playable version to complete campaign and endless postgame.",
        "preamble": "Deep Earth: Mining & Haulage is an original mobile-friendly standalone HTML mining/logistics simulator with physical excavation, finite vehicle payloads and real material movement. Phase 1 creates the game; later phases extend existing modules. Preserve visual identity, versioned saves, data-driven catalogues, cached topology-aware routing, bounded simulation and mass conservation. Keep manual and automated operation viable, avoid forced check-ins or irreversible offline losses, and implement only the requested phase. Verify the affected loop and standalone export.",
        "phases": [
          {
            "id": "campaign-01",
            "title": "Phase 1 — First mining claim and playable hauler",
            "items": [
              "Create Deep Earth: Mining & Haulage as a standalone HTML/CSS/JS game with a warm industrial illustrated 2D side-on cutaway, touch-first landscape or portrait responsive viewport, pinch/pan or buttons, large contextual controls and no external engine dependency. Start on a small abandoned claim with a combined drill/hauler, surface ore hopper, repair shed, $500 operating cash and a shallow copper/coal deposit.",
              "Build a seeded finite tile/chunk world with material ID, hardness, mass, ore grade, excavation state and stable coordinates. Excavate selected reachable adjacent tiles, generate a real loose-material pile, load it into a finite-capacity hauler, drive through connected tunnels to a surface unload bay and sell weighed ore. Support tap destination and manual directional controls; show cargo tonnes, speed, battery/fuel, job and route. No teleporting mined materials into surface inventory.",
              "Separate data, world simulation, vehicle tasks, routing, material ledger, UI and versioned save. Use a fixed/bounded simulation step with timestamp-based idle accounting only for safe assigned tasks; no full physics catch-up. Add unique localStorage key, autosave, export/import and seed persistence. Provide a guided first load/delivery and recovery tow if stuck or broke.",
              "Deliver only the playable foundation: 3–4 materials, one vehicle, one shallow map and one first contract. Verify touch at 360px, desktop, path invalidation after excavation, mass conservation, capacity, unload once, save/reload and recovery."
            ]
          },
          {
            "id": "campaign-02",
            "title": "Phase 2 — Geology and exploration",
            "items": [
              "Add a data-driven geology catalogue with overburden, coal seams, copper, iron, limestone and silver-bearing rock; generate believable layered strata, veins and pockets with bounded seed parameters. Keep initial ore reachable and never require guessing a hidden tile to progress.",
              "Implement fog of war, sample drilling, surface geological map and affordable scanner with range and confidence. Survey results reveal ore estimates, not exact guaranteed values. Add drill core collection and a survey log; show depth, hardness, grade, approximate tonnage and access route.",
              "Add mining permits tied to depth bands and authored milestones, not random-only drops. Balance ore yield per excavated tonne and travel time; keep valuable ores tied to real deposits rather than spawning in inventory.",
              "Verify seeded determinism, map reload, boundaries, drill exhaustion, no unreachable mandatory vein and consistent ore mass."
            ]
          },
          {
            "id": "campaign-03",
            "title": "Phase 3 — Specialized mining machinery",
            "items": [
              "Introduce separate excavators, loaders and haul trucks, beginning with compact diesel/electric models and a small tracked drill. Define reusable vehicle catalogue fields for dimensions, turn radius, grade limit, cargo capacity, bucket size, drilling rate, speed, fuel/charge and purchase cost.",
              "Represent excavation, loose piles, loading, transport and dumping as distinct validated jobs. A loader transfers a limited bucket from a real pile into a selected hauler; do not duplicate reserved loads or allow overcapacity. Keep the original starter combined vehicle useful in narrow tunnels.",
              "Implement tap-to-assign and optional manual control, visible loading animation, route preview and clear reasons for blocked work. Add garage with vehicle purchase, upgrade, resale and recovery. Introduce simple wear/servicing only during active work, no catastrophic loss while offline.",
              "Test mixed fleet jobs, concurrent loading, reversing, obstruction, equipment footprint/grade restrictions, truck resale with cargo and stuck-vehicle recovery."
            ]
          },
          {
            "id": "campaign-04",
            "title": "Phase 4 — Tunnel construction and road logistics",
            "items": [
              "Create route graph derived from actual passable excavated corridors; support ramps, junctions, passing bays, staging areas and surface roads. Avoid expensive per-vehicle full-world pathfinding; cache routes by vehicle class/topology revision and recalculate on meaningful changes.",
              "Add reusable construction jobs for clearing, widening, road surfaces, tunnel lights and support beams. Use clear footprint and gradient previews. Keep stability a forgiving capacity/efficiency issue, with repairable closures rather than random permanent destruction.",
              "Model traffic through reservations or lane/segment capacity with queue indicators, priority at junctions and recovery for deadlocks. Do not simulate every rock particle. Add heat map for congestion, delivery time and route length, and allow player to inspect blocked sections.",
              "Milestone: construct a reliable two-way route to the first bedrock seam and transport a contract load. Test one-way loops, shared narrow segments, ramp limits, topology edits and no deadlock at unload bay."
            ]
          },
          {
            "id": "campaign-05",
            "title": "Phase 5 — Surface processing and economics",
            "items": [
              "Build a compact physical surface yard with weighbridge, stockpiles, hopper, crusher, washer, separator and smelter. Stations have finite input/output buffers, capacities, recipes, power use and configurable queues; materials move through explicit delivery or conveyor links.",
              "Define ore grade and recovery, tailings, concentrate and refined metal as separate items with conservation accounting; show throughput, bottleneck, cost per tonne and profit. Keep selling raw ore profitable early; refined goods reward investment without infinite buy/sell arbitrage.",
              "Add contracts with delivery quantities, grade requirements and flexible due dates; mandatory campaign orders cannot expire permanently. Include repair, fuel, electricity and basic operating costs; prevent insolvency lockout via starter recovery contract.",
              "Test processing chains, full buffers, disconnected links, partial deliveries, cancellation, duplicate payout and save/reload during jobs."
            ]
          },
          {
            "id": "campaign-06",
            "title": "Phase 6 — Fleet dispatch and automation",
            "items": [
              "Implement central dispatch with recurring tasks: excavate marked area, load from pile, haul to stockpile, resupply, service and return to garage. Define job state machine, reservations, priority, compatible equipment and deterministic cancellation/retry.",
              "Allow route templates, assigned vehicle groups, minimum/maximum stock targets and pause per vehicle. Show fleet utilization, tonnes/hour, queue lengths, fuel/charge and actionable warnings; support jump to vehicle on tap.",
              "Advance offscreen production only through bounded aggregate processing that respects available material, route throughput, station capacity, resources and storage. For uncertain or interrupted routes pause rather than fabricate deliveries. No compulsory timers or login penalties.",
              "Milestone: sustain a small automatic extraction-to-sale loop for several minutes. Stress-test 20 vehicles, contention, job invalidation, offline reconciliation, pause and mobile frame rate."
            ]
          },
          {
            "id": "campaign-07",
            "title": "Phase 7 — Shafts, hoists and deep access",
            "items": [
              "Unlock shaft sinking, lift cages, loading pockets and underground transfer stations at defined depth milestones. Lift trips have payload, travel time, loading and unloading queues; distinguish equipment cages from bulk ore hoists.",
              "Permit vertical access only through valid built shafts, ramps or designed transfer routes. Introduce electric locomotives or rail carts for long corridors; reuse the dispatch and route graph with mode-specific compatibility.",
              "Add depth-dependent power, lighting and ventilation demand as understandable overlays with safety margins. Inadequate service slows or pauses affected work and offers recovery; never destroy a mine because the game was closed.",
              "Test multi-stage truck-to-hoist-to-surface routes, queues, interrupted power, stranded vehicle return, capacity reconciliation and throughput comparison with ramps."
            ]
          },
          {
            "id": "campaign-08",
            "title": "Phase 8 — Crystal caverns and rare deposits",
            "items": [
              "Open a distinct cavern depth band with natural voids, crystal clusters, quartz, cobalt, nickel and gemstone pockets. Preserve physically connected access; use reinforced bridges or alternate ramps over gaps. Introduce core samples and selective mining to protect high-grade deposits.",
              "Add specialized cutters, electric loaders and compact articulated haulers with meaningful tradeoffs, not just linear stat upgrades. Add sorting and gemstone cutting stations using existing processing jobs and inventory.",
              "Introduce authored discoveries from abandoned survey logs and progressively reveal the Primordial Vein hypothesis. Add collectible specimens and optional exploration detours. Ensure required discoveries are deterministic and reachable.",
              "Test cavern geometry, route restrictions, rare material yields, selective excavation, equipment compatibility and progression without grinding random gems."
            ]
          },
          {
            "id": "campaign-09",
            "title": "Phase 9 — Industrial mine complex",
            "items": [
              "Expand the surface yard and underground depots with modular power generation, substations, conveyors, rail transfer and maintenance workshops. Add power routing as network capacity, not per-electron simulation; provide clear deficit priorities and reserve policies.",
              "Add advanced processing for steel, copper wire, alloy components and drill parts using a directed recipe graph. Enable player-produced infrastructure components while retaining market purchase fallback. Establish multi-tier contracts for industrial clients.",
              "Add operator scheduling as optional capacity bonuses, workshop queues and planned maintenance; no management micromanagement required for every driver. Introduce financial statements and project cost previews.",
              "Milestone: complete a high-tonnage automated contract with stable positive margin. Audit bottlenecks, recipe cycles, maintenance/fuel costs, inventory reservations and scalability."
            ]
          },
          {
            "id": "campaign-10",
            "title": "Phase 10 — Deep crust engineering",
            "items": [
              "Unlock deep crust rock formations with high hardness, geothermal heat, water seepage and rare-earth-bearing deposits. Add coolant, drainage pumps, reinforced linings and advanced drilling heads through existing infrastructure definitions.",
              "Represent hazards as forecastable operating constraints with visible zone overlays; equipment automatically stops safely if conditions exceed limits and can be recovered. Do not add combat or sudden catastrophic offline events.",
              "Require a deep access project with staged survey, shaft/ramp construction, supply depot and cooling capacity. Provide multiple valid layouts and no mandatory premium vehicle. Expand geologist reports with expected extraction/haul economics.",
              "Test heat/water recovery, interrupted infrastructure, deep evacuation, ore routing and full progression from lower-tier machinery."
            ]
          },
          {
            "id": "campaign-11",
            "title": "Phase 11 — The Primordial Vein",
            "items": [
              "Create a deterministic final geological expedition unlocked by deep-access milestones and survey evidence, not pure wealth. Reveal a spectacular cavern with an ancient mineral formation, multiple extraction sites and engineered access challenge. Keep a practical industrial tone; the discovery is geological, not a combat boss.",
              "Require an integrated operation: selective drilling, transport of several real sample loads, processing/analysis and delivery to a research consortium. Let the player solve routing with trucks, shafts or rail; provide milestone checklist and reserve required samples.",
              "Finish with a commissioned mine certification, discovery plaque and visual surface celebration. Award unique blueprint/cosmetic and repeatable high-value contracts; do not reset the world or remove existing machinery.",
              "Test the complete campaign, no inaccessible mandatory sample, exact-once completion and the ability to continue mining after the ending."
            ]
          },
          {
            "id": "campaign-12",
            "title": "Phase 12 — Endless operations and release audit",
            "items": [
              "Unlock sandbox concessions and optional mastery goals for logistics efficiency, rare minerals, processing diversity and sustainable operations. Add new seeded claims through a reusable region schema, with shared company ledger and independent map state; no mandatory prestige.",
              "Polish mobile controls, job filters, route inspector, undo for planning, bulk orders, accessibility, reduced motion, tutorial and glossary. Provide save slots and explicit reset confirmation.",
              "Audit ore mass conservation, transport/processor throughput, price floors, fuel/wear, power and offline cap. Benchmark a large mine with chunked rendering and bounded active simulation; profile dispatch/routing rather than assuming performance.",
              "Validate fresh-to-finale save progression, migrations, reload while hauling/processing, multiple-tab claims, no stuck critical jobs and offline export. Keep optional expansion ideas separate until the core is stable."
            ]
          }
        ]
      },
      {
        "id": "deep-earth-expansions",
        "title": "Optional Content & Expansion Updates",
        "description": "22 modular optional updates; implement only after their relevant campaign foundations.",
        "preamble": "Deep Earth: Mining & Haulage is an original mobile-friendly standalone HTML mining/logistics simulator with physical excavation, finite vehicle payloads and real material movement. Phase 1 creates the game; later phases extend existing modules. Preserve visual identity, versioned saves, data-driven catalogues, cached topology-aware routing, bounded simulation and mass conservation. Keep manual and automated operation viable, avoid forced check-ins or irreversible offline losses, and implement only the requested phase. Verify the affected loop and standalone export. This is an optional expansion, not a mandatory campaign gate. Reuse the relevant implemented foundations and preserve all existing progression.",
        "phases": [
          {
            "id": "expansion-01",
            "title": "Phase 1 — Expanded vehicle catalogue",
            "items": [
              "Add compact articulated trucks, rigid dumpers, battery haulers, tracked loaders and heavy drills with distinct size/grade/turn limits and operating costs; use the existing vehicle schema and upgrade slots, compare payload per route-hour and preserve the starter vehicle.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-02",
            "title": "Phase 2 — Vehicle customization workshop",
            "items": [
              "Add tires/tracks, battery packs, engine/drill head, bucket and dump-bed modules, paint and decals; constrain compatibility by chassis, preview tradeoffs and disallow removing cargo capacity below current load.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-03",
            "title": "Phase 3 — Underground rail networks",
            "items": [
              "Extend rail with switches, sidings, train consists and ore wagons; reserve track blocks, support scheduled loading/unloading and deadlock-safe recovery. Compare rail with truck costs.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-04",
            "title": "Phase 4 — Conveyor and ore pass networks",
            "items": [
              "Add belt segments, splitters, mergers, vertical ore passes and surge bins with finite throughput, clear direction and material filters. Use explicit conserved transfer and backpressure.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-05",
            "title": "Phase 5 — Water management and washing",
            "items": [
              "Add sumps, water tanks, recirculating washer, filter press and water consumption; model zone capacity and reusable water, avoid fluid simulation. Provide safe restart after shortages.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-06",
            "title": "Phase 6 — Ventilation and electric fleet",
            "items": [
              "Add fan ducts, air quality zone budgets and charging depots; model electrification as lower ventilation demand with charge logistics. Keep warnings predictive and recovery safe.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-07",
            "title": "Phase 7 — Rare gemstones and lapidary",
            "items": [
              "Add gem types, clarity/size grades and a cutting workshop; use deterministic veins, explicit grade/yield and specimen collection. Balance value against haul/processing time.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-08",
            "title": "Phase 8 — Advanced metallurgy",
            "items": [
              "Add alloy chains, casting, rolling and specialty parts through existing recipes; show source/usage graph, batch jobs and market alternatives. Audit cycles and margins.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-09",
            "title": "Phase 9 — Geothermal energy",
            "items": [
              "Introduce deep heat exchangers, coolant loops and surface generators as modular power infrastructure; tune heat availability and net power without simulating fluid particles.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-10",
            "title": "Phase 10 — Mine surveying instruments",
            "items": [
              "Add seismic surveys, probe drills and geological cross-sections with confidence bands; make upgrades reduce uncertainty and reveal hidden veins without invalidating seed persistence.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-11",
            "title": "Phase 11 — Multiple mining concessions",
            "items": [
              "Add new seeded regions with unique terrain, deposits and permit goals; company fleet transfer takes time and costs, preserve per-site saves and distinguish shared inventory from in-transit cargo.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-12",
            "title": "Phase 12 — Quarry and open-pit operations",
            "items": [
              "Add a shallow open-pit region with benches, ramps, large trucks and crusher placement using existing topology and haul jobs. Provide slope and footprint validation.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-13",
            "title": "Phase 13 — Remote mountain logistics",
            "items": [
              "Introduce a remote concession and surface road freight contracts, intermediate depots and weather-related travel variation; never strand essential supplies permanently.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-14",
            "title": "Phase 14 — Mine rescue and recovery operations",
            "items": [
              "Add fictional optional repair, tow, blocked-shaft and equipment-recovery contracts using safe simulated task abstractions, with clear failure recovery and no injury spectacle.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-15",
            "title": "Phase 15 — Reclamation and environmental restoration",
            "items": [
              "Add tailings storage, water recycling, revegetation and closure projects with visible scenery improvements and optional certification rewards. Preserve active mine routes and provide costs/benefits.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-16",
            "title": "Phase 16 — Company contracts and commodity cycles",
            "items": [
              "Add rotating industrial buyers, bounded regional demand, long-term supply agreements and market trend charts. Protect campaign access and prevent arbitrage or unavoidable loss.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-17",
            "title": "Phase 17 — Equipment leasing and finance",
            "items": [
              "Add transparent fixed-term leases, loans and repayment previews; optional rather than required, no compounding offline debt traps. Include buyout and return with cargo checks.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-18",
            "title": "Phase 18 — Advanced dispatch dashboard",
            "items": [
              "Add throughput Sankey-style summaries, per-segment wait time, route comparison, stock reserve alerts and bulk assignments; optimize bounded metrics collection and keep mobile readable.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-19",
            "title": "Phase 19 — Huge machinery and high-capacity shafts",
            "items": [
              "Add late-game continuous miners, giant loaders and multi-cage hoists with footprint and energy tradeoffs; require appropriate construction and retain smaller vehicles for tight corridors.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-20",
            "title": "Phase 20 — Mine museum and discovery journal",
            "items": [
              "Add geological specimens, historical equipment records and optional exhibition projects. Track first discovery and unique IDs; award cosmetics rather than mandatory efficiency.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-21",
            "title": "Phase 21 — Automation rule templates",
            "items": [
              "Add if-stock-below/above thresholds, alternate destinations, shift policies and priority presets over existing dispatch. Detect cyclic tasks, provide simulation preview and manual override.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          },
          {
            "id": "expansion-22",
            "title": "Phase 22 — Endgame efficiency challenges",
            "items": [
              "Add optional seeded scenarios for maximizing delivered tonnes, reducing energy per tonne or mixed-ore contracts; separate challenge scoring from main save and never require prestige reset.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "healing-hands",
    "title": "Healing Hands: Hospital World",
    "category": "Simulation",
    "planned": false,
    "file": "games/healing-hands-hospital-world-offline.html",
    "theme": "healing-hands",
    "description": "Isometric 3D hospital management — build and decorate hospitals, purchase furniture and equipment, manage staff and expand across a region.",
    "summary": "Healing Hands: Hospital World is an offline isometric 3D hospital management prototype with a rotatable, zoomable view, construction and furnishing tools, a clinic dashboard, staff systems, regional map, and local save import/export. Its longer-term development roadmap remains in Ideas.",
    "contents": [
      {
        "title": "Current HTML export",
        "items": [
          "3D hospital view — rotate, zoom and pan; touch controls and graphics quality settings.",
          "Construction and furnishings — object shop, room tools, asset gallery and build mode.",
          "Clinic management — clinic dashboard, regional map, clock, pause and speed controls.",
          "Save tools — save, export/import and main menu."
        ]
      },
      {
        "title": "Roadmap: true 3D world",
        "items": [
          "Actual 3D — Orthographic rotate/zoom camera, cutaway walls, stylized reusable models, visible patients and staff.",
          "Construction — Shared occupancy, room requirements, furniture footprints, wall/tabletop placement, finishes and previews."
        ]
      },
      {
        "title": "Roadmap: catalogue and extensibility",
        "items": [
          "80+ starter designs — Plants, chairs, benches, desks, cabinets, signs, lights, utility fixtures and hospital equipment; cosmetic variants separate.",
          "Reusable foundations — Asset and item registries, semantic tags, shared behaviors, interaction slots, model families and stable save IDs.",
          "Decoration — Purchase, rotate, move, sell and personalize objects; add content without rewriting core systems."
        ]
      },
      {
        "title": "Roadmap: campaign",
        "items": [
          "Hospital network — Clinic, specialist campuses, staff, fictional illnesses, research, finances and regional expansion.",
          "Finale — National Center of Excellence accreditation followed by endless play."
        ]
      },
      {
        "title": "Development plans",
        "items": [
          "Main game — 18 ordered phases including six foundation passes.",
          "Optional expansions — 31 modular content packs, including seven dedicated object-library expansions."
        ]
      }
    ],
    "ideas": [
      {
        "id": "healing-hands-isometric3d-campaign",
        "title": "Main Game — Isometric 3D Foundations to National Excellence",
        "description": "18 ordered phases: six reusable 3D, catalogue, construction and interaction foundations, followed by the complete regional hospital campaign.",
        "preamble": "Healing Hands: Hospital World is an original, cheerful true isometric 3D hospital management game for mobile and desktop. Use actual 3D geometry, orthographic camera, visible characters and cutaway walls; do not substitute CSS isometric transforms, flat sprites, or a 2D top-down renderer. Phase 1 creates a standalone HTML game; later phases preserve and extend it. Bundle any chosen permissively licensed 3D engine, licenses and assets into offline exports. Separate rendering, simulation, occupancy, navigation, room/item/asset registries, behavior components, economy, unlocks and saves. Every purchasable object uses the same validated catalogue, with reusable model families, semantic types, cosmetic variants, footprints, placement rules and interaction slots. Adding an item should normally mean registering data and optionally a model, not rewriting the shop, placement or patient logic. Preserve stable IDs, versioned saves, scalable graphics, accessible touch controls and event-driven simulation. Fictional conditions and abstract treatment only. Implement only this phase, preserve existing content, verify the affected gameplay and standalone export, and update the embedded developer reference when schemas or extension hooks change.",
        "phases": [
          {
            "id": "foundation-1",
            "title": "Phase 1 — 3D engine, camera and visual foundations",
            "items": [
              "Create the standalone HTML/CSS/JS project and a small empty 3D hospital shell, not a complete hospital yet. Use real WebGL geometry and a lightweight 3D renderer with an orthographic camera at approximately 45° yaw and 35.264° elevation, 90° rotation increments, bounded zoom/pan, and reliable ray picking. Establish cutaway walls, floor grid, real depth and occlusion; never fake isometric 3D with CSS or sprites.",
              "Set a coherent stylized low-poly art direction: rounded/beveled edges, readable silhouettes, warm colors, soft lighting, consistent scale (one tile = one world unit or documented equivalent), normalized pivots and material palette. Use reusable static architectural geometry and separate dynamic objects and characters.",
              "Establish modules for registries, world, renderer, assets, placement, navigation, simulation, UI, save and validation. Bundle engine/runtime/assets with licenses into offline HTML, no CDN dependency for offline play. Use unique versioned save key and safe import/export.",
              "Support touch selection, pan, pinch, rotation and explicit controls with gesture thresholds; no hover-only actions. Provide quality presets, pixel-ratio cap, pooled materials/geometries, cheap shadows and visibility budgets. Verify picking at all rotations, 360px portrait, landscape, desktop, resize, reload, context loss handling and offline export. Write an embedded developer architecture guide."
            ]
          },
          {
            "id": "foundation-2",
            "title": "Phase 2 — Reusable 3D model families and asset library",
            "items": [
              "Build AssetRegistry keyed by stable asset IDs. Each original model factory returns a model root, documented pivot/bounds, named material channels and optional attachment sockets/animated parts. Reuse rounded boxes, cylinders, tubes, leaves, cushions, handles, screens, wheels and similar parts rather than bespoke mesh code in gameplay.",
              "Provide reusable families for pot/plant, chair/bench, desk/table, cabinet/shelf, wall art/sign, bin/dispenser, bed, workstation, medical machine, sink, door, lamp and architectural pieces. Support parameterized proportions, shape, material and color variants; cache shared geometry/materials. Physical size and model bounds must agree with declared placement footprint, but navigation must not derive collision from rendered triangles.",
              "Separate cosmetic variations from semantic item types: three pot shapes and multiple foliage/color combinations share plant behavior; chair variants share seating behavior, while benches can have additional interaction slots. Define material channels such as upholstery/frame/body/accent/foliage. Use one cached thumbnail generator, not a live 3D renderer per shop tile.",
              "Add a developer asset gallery with search, variant preview, pivot/footprint overlays and missing-asset fallback. Demonstrate at least 15 models including 3 different plant shapes, 3 seating shapes and 2 machine bodies. Test hundreds of repeated props, rotation, scale, memory/disposal and offline export. Document how to register a model without touching shop code."
            ]
          },
          {
            "id": "foundation-3",
            "title": "Phase 3 — Universal item catalogue and reusable behavior components",
            "items": [
              "Implement validated ItemRegistry with immutable stable itemId, displayName, category/subcategory, semanticType, tags, modelId, variantIds/default, purchase/resale price, unlockId, placementKind, occupied grid cells/footprint, height/clearance, room permissions, rotation rules, walkability mask, interaction slots, support sockets and component definitions. Validate unique IDs, prices, references, dimensions, rotations and slots. Document units and defaults.",
              "Build behavior registry with composable components: DecorEffect, Seat, SurfaceSupport, Workstation, DiagnosticStation, TreatmentStation, Hygiene, Storage, Vending, PlantCare, Repairable, PowerConsumer and Light as needed. Standardize validate/reserve/use/release/job-provider/effect/save hooks. Do not create fake nonfunctional components: enable only implemented functions and lock future services. Render animation responds to semantic events. Avoid per-item-ID switches.",
              "Placed instances hold instanceId, itemId, variant, site/floor/grid anchor, rotation, parent socket and mutable component state, not generated mesh data. Recover missing item IDs with safe placeholders and sell/replace; missing cosmetic variants fall back to default. Stable IDs and versioned migrations preserve old saves.",
              "Build shop interface with categories, search, tags, price/unlock filters, cached 3D thumbnails, dimensions, compatibility, costs, effects and variant selector. Generic purchase/placement transaction validates before charging. Demonstrate adding a new flowerpot, bench and equipment model through registry entries alone, with no new shop/navigation/placement branches. Provide embedded schema examples and validation report."
            ]
          },
          {
            "id": "foundation-4",
            "title": "Phase 4 — Modular hospital architecture and object placement",
            "items": [
              "Build an authoritative logical grid/occupancy service for rooms, edge-based walls, doors, windows, floors, outdoor plots and object footprints. Support rectangular rooms first, floorId in data for future floors, and room templates. RoomRegistry uses required/optional semantic tags and counts, not specific item IDs: any compatible desk can satisfy a desk requirement.",
              "Implement floor, wall, tabletop and outdoor placement with rotated footprints, access slots, snap points, ghost preview, valid/invalid reasons, rotate, confirm, cancel, move, duplicate, sell, repeat placement and safe undo. Explicit confirmation on touch; camera gestures never buy objects. Validate funds, unlock, occupancy, room permissions, support, doors and reachable use slots before committing.",
              "Support parent-child placement (plants, monitors or lamps on tables), wall-face attachments, and distinct access/maintenance clearance. Move parent with children or prompt; selling resolves children consistently. Update path topology only on committed geometry changes. Reserve active interaction slots and prevent invalid destructive edits or safely reroute occupants.",
              "Add room validation, cutaway visibility, wall/floor finish picker, construction cost preview and generic opening/closing. Test rotated asymmetric furniture, wall attachments, tabletop movement, door access, purchase/refund once, blocked path, save/reload and adding new objects without changing construction logic."
            ]
          },
          {
            "id": "foundation-5",
            "title": "Phase 5 — Extensive starter furniture, decor and equipment catalogue",
            "items": [
              "Target at least 80 distinct purchasable object designs across the following categories, not counting recolors; deliver in batches and report actual count. Give every design an original recognizable 3D silhouette, real dimensions, cost, unlock, tags, preview, model and placement rules. Most cosmetic items are available early; future medical machines may be locked until services exist.",
              "At least 12 plants: terracotta succulent, ceramic cactus, tabletop fern, peace lily, hanging ivy, rubber plant, tall ficus, palm, monstera, topiary, rectangular planter, flowering planter. At least 12 seats: plastic chair, padded chair, armchair, wood bench, metal bench, two-seat unit, three-seat unit, modular sofa, corner sofa, stool, office chair, upholstered bench. Multiple coordinated material/color variants via shared model family, not duplicate behavior.",
              "At least 12 furniture/storage items: reception counter, straight desk, L desk, side table, coffee table, exam desk, tall cabinet, low cabinet, shelf, bookcase, trolley and locker. At least 12 wall/lighting items: prints, noticeboard, clock, directional sign, original poster, wall shelf, wall lamp, pendant lamp, ceiling light, blind, mirror, wall panel. Separate finish registry with 8 wall and 8 floor finishes.",
              "At least 12 comfort/utility items: water cooler, snack dispenser, drink machine, waste bin, recycling bin, radiator, fan, AC, sink, soap dispenser, sanitizer stand, magazine rack. At least 20 operational items: GP workstation, exam couch, diagnostic monitor, scale, exam lamp, basic treatment unit, pharmacy counter, medicine cabinet, hospital bed, bedside cabinet, privacy screen, call panel, wheelchair parking stand, nurse station, janitor cart, repair bench, break table, kitchenette, fictional scanner and specialty machine.",
              "Implement generic comfort/attractiveness/cleanliness effects with capped diminishing returns and clear coverage; no decoration stacking exploit. Different functional models may have meaningful capacity, size, cost and maintenance tradeoffs. Verify purchase/placement/rotation/variant/save for representative designs of every category, filter accuracy, no duplicates and mobile performance."
            ]
          },
          {
            "id": "foundation-6",
            "title": "Phase 6 — 3D characters, navigation and object interaction foundations",
            "items": [
              "Create reusable stylized low-poly character rigs/factories with body/head/hair/clothing/skin-tone variants and roles; use pooled simple idle, walk, sit, work, inspect and carry animations. Character selection and role/status remain readable at zoomed-out camera angles. Avoid unique animation code per person.",
              "Build grid navigation derived from committed room/door/occupancy data. Cache graph/routes by topology revision; use event-driven replanning, bounded path requests, reasonable crowd spacing and visual interpolation independent of simulation tick. Add generic interaction-slot reservations with position, facing, role, capacity and duration; a chair supports sitting, desk supports working, bed supports lying/occupancy, machine supports service/maintenance.",
              "Implement shared job/agent state machine with enter, move, reserve, use, release, cancel and recovery; do not hardcode individual item IDs. Add visual demonstrations for sitting on different chairs, working at alternative desks, tending plants and accessing machines. Test blocked slots, queues, demolition, cancellation, rotated furniture, multiple agents competing, save/reload and performance with hundreds of simple agents. Keep full diagnosis gameplay for next phase."
            ]
          },
          {
            "id": "campaign-01",
            "title": "Phase 7 — First functional clinic: reception to discharge",
            "items": [
              "Extend the completed true isometric 3D renderer, object registry, placement and agent interaction foundations into the first playable clinic. Use the same shop and actual 3D furniture; do not replace any foundation or create a parallel UI. Start with a modest shell and budget.",
              "Provide reception, GP consultation and simple treatment rooms using semantic RoomRegistry requirements and alternative compatible furniture. Hire a receptionist, doctor and nurse. Use visible agents and reserved interaction slots for reception → consultation → treatment → discharge. Let players furnish and decorate the clinic from the starter catalogue.",
              "Create shared data catalogues for room types, equipment, staff roles, fictional illness types and treatments. Use explicit patient state, diagnosis confidence, care outcome, satisfaction, cost and revenue; avoid presenting fictional mechanics as medical advice. Build a bounded simulation clock with pause/1x/2x/4x, path graph caching and versioned local save/export/import under unique key.",
              "Tutorial: build and furnish rooms, hire staff and successfully treat 10 patients with no irreversible bankruptcy. Verify room validity, doors, queues, staff assignment, payment exactly once, pause and 360px touch UI. No full campaign systems yet.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-02",
            "title": "Phase 8 — Rooms, furniture and patient flow",
            "items": [
              "Extend the existing RoomRegistry and placement system with diagnostic office, pharmacy, ward, toilets and staff room. Reuse existing furniture, variants, support sockets, room templates and required semantic tags. Add new definitions or components only where necessary; no parallel builder.",
              "Implement patient route stages, queue selection, wait-time display, seating and reroute when rooms close. Prevent inaccessible destinations and handle deleted rooms/staff without losing patients. Cache walkable graph per layout revision, not per frame.",
              "Add service dashboards for demand, queues, throughput and reasons for delay; allow priorities and queue reassignment with understandable tradeoffs. Provide gentle feedback for poor layouts and a recovery option if essential room removed.",
              "Test crowded hallways, multiple doors, invalid layout, patient cancellation and room moves during operation.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-03",
            "title": "Phase 9 — Staff careers and hospital culture",
            "items": [
              "Add staff catalogue with job role, qualifications, traits, energy, morale, salary, experience and training slots; use fictional specialties such as diagnostic aptitude, bedside charm and gadget expertise. Recruit from a rotating pool with clear stats and costs.",
              "Implement shifts or simplified coverage, rest breaks, staff room, salary review, training courses and manual assignment restrictions. Agents select valid jobs based on qualification, availability and priority; no infinite per-tick searching.",
              "Add janitors for cleaning and equipment maintenance, staff policies, salary budget and optional specialization. Provide clear alerts before understaffing and allow recovery via temporary locum hires.",
              "Test breaks, training, resignations, hiring duplicates, shift coverage, wages and patient flow when assigned staff unavailable.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-04",
            "title": "Phase 10 — Diagnosis and quirky fictional conditions",
            "items": [
              "Introduce 12–16 original fictional conditions (e.g. Echo Ears, Bubble Bones, Chronic Confetti, Midnight Yawns) with severity, prevalence, diagnostic pathway, equipment, specialist role and treatment difficulty. Maintain a clearly comedic fictional setting; never model real diagnostic or medication protocols.",
              "Implement diagnosis confidence as an abstract gameplay score that increases via consultation, diagnostics and staff skill. Set routing policy thresholds and allow informed early treatment choices; add second opinions and referral/transfer if capacity lacking.",
              "Add distinct visual symptoms and room treatment animations, patient records with history and outcomes, illness encyclopedia and discovery milestones. Outcomes depend on capacity, skill and machine condition; avoid graphic harm or permanent failure from inactivity.",
              "Balance new rooms so not every condition requires all steps; test multi-stage paths, missing specialists, repeated referrals, treatment outcome persistence and fair demand distribution.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-05",
            "title": "Phase 11 — Finances, reputation and comfort",
            "items": [
              "Add transparent hospital finances: consultation/treatment income, salary, equipment costs, utilities, repairs, loans and monthly summary. Provide adjustable fictional price policy with satisfaction and demand effects; avoid real healthcare billing claims.",
              "Model reputation, patient happiness, comfort, cleanliness, temperature and wait time as understandable local ratings with modest effects. Add vending, plants, seating, toilets and decoration with coverage overlays; no decorative stat stacking exploits.",
              "Introduce 1–3 star hospital goals with independent criteria such as treated patients, waiting times, financial stability and staff morale. Unlock new equipment and regional permits through attainable milestones; no requirement to perfect every metric.",
              "Test low-cash recovery, loan limits, no duplicate revenue, price extremes, queue stress and the ability to run a small profitable clinic.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-06",
            "title": "Phase 12 — Regional hospital world map",
            "items": [
              "Build a region map with independent hospital sites, starting clinic and 5 progressively unlocked locations: rural general hospital, city diagnostics center, coastal wellness hospital, mountain emergency campus and university teaching hospital. Each location has authored layout, demand mix, constraints and optional star goals.",
              "Store independent layouts, staff, patient queues, finances and local progress under stable site IDs, plus a shared health network record and research unlocks. Switching sites safely pauses or boundedly summarizes inactive ones; never let unattended sites collapse. Provide explicit site resume and reports.",
              "Create milestone path from first clinic to second site and 3-star optional replay; do not force resetting an earlier hospital. Show unlock conditions and recommended next objectives.",
              "Test world navigation, cross-site save isolation, unlock idempotence, inactive time and site-specific cash and staff.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-07",
            "title": "Phase 13 — Specialist departments and treatment machines",
            "items": [
              "Add modular specialty rooms for fictional conditions: sound therapy lab, light chamber, rehabilitation studio, dream analysis suite and mechanical treatment workshop. Each uses original equipment visuals, placement requirements, staffing qualification, throughput and care outcomes.",
              "Introduce equipment wear, scheduled maintenance, upgrade slots and safe shutdown/recovery when machines unavailable. Janitors use existing job system and cannot repair an occupied machine without resolving the patient safely.",
              "Add multi-bed ward capacity, observation stays and discharge planning as abstract simulation; support scheduling and admission constraints. Avoid real medical instructions and keep interactions lighthearted.",
              "Balance staff, room and equipment costs with patient demand; test breakdowns, reservations, waiting lists, transfer and maintenance priorities.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-08",
            "title": "Phase 14 — Research, education and teaching hospitals",
            "items": [
              "Unlock research lab and classroom with project queue, researchers, training curriculum and shared network unlocks. Projects require time, funding and staffing, with transparent milestones; no endless passive research points as mandatory currency.",
              "Introduce teaching hospital site with junior staff and mentors, teaching slots, advanced fictional diagnoses and staff certification. Graduates gain qualifications through existing staff schema; player can hire or transfer them transparently.",
              "Add hospital library, research journal and machine prototype upgrades with clear sidegrades and reliability/cost tradeoffs. Give alternative unlock via milestone if research becomes blocked.",
              "Test research completion once, project cancellation, training interruption, site transfers and shared unlock migration.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-09",
            "title": "Phase 15 — Emergency surges and regional services",
            "items": [
              "Add forecastable emergency events as optional timed patient waves: festival mishaps, fictional seasonal outbreaks, transport disruptions and equipment recalls. Show expected demand, prep checklist and ability to decline nonmandatory events; no graphic medical content.",
              "Add abstract triage categories and ambulance arrival bay, fast-track queues and referral agreements. These are fictional management mechanics, not real medical guidance. Allow temporary staffing, overflow rooms and transfer to a compatible site with explicit travel delay.",
              "Introduce incident summaries and positive rewards for capacity planning rather than harsh penalties; mandatory story events remain retryable. Pausing or closing the app does not silently resolve emergencies or cause deaths.",
              "Stress-test arrival bursts, priority starvation, full queues, safe referrals, event reload and recovery.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-10",
            "title": "Phase 16 — Hospital network and operational strategy",
            "items": [
              "Add company-level dashboard for all hospitals: patient volumes, service quality, staffing, finances, research and star ratings. Support budget grants, staff transfer, specialization agreements and central procurement through explicit ledger transactions.",
              "Model regional patient demand and referrals using bounded summary data, not persistent simulation of every inactive patient. Each site retains its identity and cash; do not duplicate transferred patients/staff/items or require all hospitals open at once.",
              "Allow network policies such as training focus, maintenance budget and access targets with visible effects. Add long-term objectives across multiple sites and optional site templates while preserving local layouts.",
              "Test transfers, paused sites, referral loops, procurement costs, save consistency and performance at several large campuses.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-11",
            "title": "Phase 17 — The National Center of Excellence",
            "items": [
              "Unlock a final flagship hospital site after attainable regional achievements: several functioning hospitals, staff training, treatment variety, stable finances and research. Provide a flexible readiness checklist instead of requiring every optional star.",
              "Create a multi-wing flagship campus challenge with a broad fictional condition mix, teaching and research facilities, emergency capacity and regional referral demand. Stage opening by wing and allow multiple valid layouts, specialization choices and budgets.",
              "Conclude with a fictional National Center of Excellence accreditation after sustained care quality, queue performance, staff wellbeing and financial health. Include a celebratory presentation, network history and original trophy/decor unlock; failure is retryable and never deletes progress.",
              "Verify complete start-to-finale campaign, accreditation exactly once, no impossible requirements, post-award free play and ability to revisit all sites.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          },
          {
            "id": "campaign-12",
            "title": "Phase 18 — Endless hospital management and full release",
            "items": [
              "After accreditation unlock endless free play across all sites, optional 3-star mastery goals, custom hospital scenarios and seeded patient demand profiles. Preserve facilities, staff, research and history; no mandatory prestige or competitive ranking.",
              "Polish build controls, room templates, staff filters, heatmaps, alerts, accessibility, animations, sound toggles and mobile performance. Include clear fictional condition disclaimer and accessible in-game tutorial/glossary.",
              "Audit room economics, treatment confidence, queue flow, staff coverage, reputation, loan recovery and scenario progression. Benchmark hundreds of lightweight agents with event-driven jobs and cached pathfinding; aggregate inactive facilities safely.",
              "Test fresh campaign to finale, save migration, room edits with occupants, transfer transactions, pause/resume, offline export, touch at 360px and reload of emergencies. Fix blockers before optional expansions.",
              "All new rooms, equipment, furniture, characters, decorations and unlocks must use the established validated registries and genuine 3D asset pipeline; add content as definitions and reusable components. Include appropriate interaction slots, model variants, costs, prerequisites and migration/validation checks. Test with camera rotation, touch placement and realistic agent access."
            ]
          }
        ]
      },
      {
        "id": "healing-hands-isometric3d-expansions",
        "title": "Optional 3D Content & Expansion Updates",
        "description": "31 modular expansions, including seven dedicated 3D object/content-library packs.",
        "preamble": "Healing Hands: Hospital World is an original, cheerful true isometric 3D hospital management game for mobile and desktop. Use actual 3D geometry, orthographic camera, visible characters and cutaway walls; do not substitute CSS isometric transforms, flat sprites, or a 2D top-down renderer. Phase 1 creates a standalone HTML game; later phases preserve and extend it. Bundle any chosen permissively licensed 3D engine, licenses and assets into offline exports. Separate rendering, simulation, occupancy, navigation, room/item/asset registries, behavior components, economy, unlocks and saves. Every purchasable object uses the same validated catalogue, with reusable model families, semantic types, cosmetic variants, footprints, placement rules and interaction slots. Adding an item should normally mean registering data and optionally a model, not rewriting the shop, placement or patient logic. Preserve stable IDs, versioned saves, scalable graphics, accessible touch controls and event-driven simulation. Fictional conditions and abstract treatment only. Implement only this phase, preserve existing content, verify the affected gameplay and standalone export, and update the embedded developer reference when schemas or extension hooks change. This is optional. Implement only after its relevant core foundation exists; do not add mandatory campaign gates.",
        "phases": [
          {
            "id": "expansion-01",
            "title": "Phase 1 — Pediatric fantasy clinic",
            "items": [
              "Add a colorful fictional children's clinic site with playful decor, family waiting areas and original gentle conditions; use the same room/queue/qualification schema, avoid real treatment advice and balance capacity.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-02",
            "title": "Phase 2 — Dental and smile department",
            "items": [
              "Add fictional comedic tooth-themed conditions, original chair machines, specialist training and a compact room catalogue. Reuse diagnosis and treatment flow, not a separate game.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-03",
            "title": "Phase 3 — Eye and sound specialist center",
            "items": [
              "Add visual/sound-themed imaginary conditions and distinct diagnostic machines, patient animations and research unlocks; test routing when equipment missing.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-04",
            "title": "Phase 4 — Rehabilitation and wellness campus",
            "items": [
              "Add physical therapy-style fictional recovery rooms, multi-session abstract care, landscaped rest areas and appointment scheduling. Keep gameplay nonmedical and avoid real exercise prescriptions.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-05",
            "title": "Phase 5 — Hospital hotel and long-stay wards",
            "items": [
              "Add modular multi-bed accommodation, visitor lounge, housekeeping, meal service and discharge scheduling; track bed reservations and no duplicate room charges.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-06",
            "title": "Phase 6 — Cafeteria and hospital kitchen",
            "items": [
              "Add kitchen, canteen counter and food supply chain with staff jobs, stock and queues; provide optional morale/comfort benefits without distracting from hospital care.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-07",
            "title": "Phase 7 — Advanced furniture and room themes",
            "items": [
              "Add coordinated room styles, color palettes, furniture variants, art and plants; use reusable object definitions and capped comfort benefits. Support templates, rotation and move/undo.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-08",
            "title": "Phase 8 — Multi-floor campus",
            "items": [
              "Add floors, elevators, stair access and floor-aware path graph with capacity queues. Use clear floor switch and overlays; validate vertical routes before opening rooms.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-09",
            "title": "Phase 9 — Ambulance fleet and dispatch",
            "items": [
              "Add fictional regional transport fleet with garage, availability, travel time and vehicle capacity; reuse referrals and incident framework, avoid real emergency instructions.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-10",
            "title": "Phase 10 — Seasonal regional events",
            "items": [
              "Add original festivals, weather surges and seasonal fictional conditions with forecastable demand, retryable goals and cosmetics. Pause unattended incidents.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-11",
            "title": "Phase 11 — Research institute expansion",
            "items": [
              "Add project dependencies, specialist labs, experimental fictional machines and collaborations across sites; use existing research queue and no medical protocol claims.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-12",
            "title": "Phase 12 — Staff personality and career stories",
            "items": [
              "Add original staff traits, friendships, mentor relationships, career goals and optional dialogue events with mild gameplay effects; avoid micromanagement and preserve assignment rules.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-13",
            "title": "Phase 13 — Hospital maintenance workshop",
            "items": [
              "Add spare parts stock, equipment inspections, repair bays and planned service windows; reuse janitor jobs and safe machine closure. Balance wear and costs.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-14",
            "title": "Phase 14 — Regional procurement and supplies",
            "items": [
              "Add consumable supply categories, vendor contracts, storage and delivery lead times; keep starter supply automatically available and provide shortage recovery. No real medication management.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-15",
            "title": "Phase 15 — Appointment and outpatient scheduling",
            "items": [
              "Add optional bookings with arrival windows, cancellation, reminders inside game and walk-in balancing; abstract consultations and preserve patient records and queue logic.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-16",
            "title": "Phase 16 — Hospital reputation and community outreach",
            "items": [
              "Add public health-themed fictional outreach events, community requests and patient feedback reports; reward access/comfort improvements without real medical advice.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-17",
            "title": "Phase 17 — Custom hospital architect mode",
            "items": [
              "Add blueprint planning, room copy/paste, measurement, cost preview and saved layouts with validation before committing construction. Keep accessible touch gestures.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-18",
            "title": "Phase 18 — Management analytics dashboard",
            "items": [
              "Add per-room utilization, queue distribution, patient pathways, staffing gaps, income/cost trends and layout heatmaps; use bounded event aggregation rather than unbounded logs.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-19",
            "title": "Phase 19 — Luxury and budget hospital scenarios",
            "items": [
              "Add optional distinct management challenges for premium comfort, low-budget rural service and high-throughput urban demand with clear constraints, separate scenario scores and no main-save penalties.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-20",
            "title": "Phase 20 — World expansion: new regions",
            "items": [
              "Add a second region with island clinic, desert campus and snowbound hospital, using reusable site schema and new demand/utility constraints; preserve company progression.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-21",
            "title": "Phase 21 — Original fictional illness content packs",
            "items": [
              "Add 20 data-driven comedic conditions and matching visual symptoms, room compatibility and unlock rules in batches; reuse existing diagnosis framework, audit demand and cure outcomes.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-22",
            "title": "Phase 22 — Hospital awards and collections",
            "items": [
              "Add optional annual awards, trophy display, staff achievement journal and patient-care milestones. Persist unique awards and make repeatable events cosmetic, not mandatory power.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-23",
            "title": "Phase 23 — Advanced automation policies",
            "items": [
              "Add room-open rules by queue, auto-recruit thresholds, maintenance priorities and stock alerts with cost caps, manual overrides and clear explanations; prevent policy conflicts.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "expansion-24",
            "title": "Phase 24 — Sandbox challenge creator",
            "items": [
              "Add user-authored local scenarios using safe bounded map/starting budget/demand/goal settings, validation and export/import; separate sandbox saves and scores from campaign.",
              "Specify costs, prerequisites, unlocks, meaningful tradeoffs and visible feedback using the existing modular data catalogues; do not create parallel inventories or duplicate simulation systems.",
              "Implement touch-friendly controls and clear status/inspection UI, migrate existing saves without resetting, test the new loop under pause/reload and relevant capacity limits, and check that existing campaign progression still works.",
              "Use genuine 3D reusable asset families, the shared item/room registry, placement rules, model variants and behavior components. Add no duplicate shop, construction, navigation or agent system; validate new definitions and test mobile performance."
            ]
          },
          {
            "id": "catalogue-pack-1",
            "title": "Phase 25 — Botanical decor collection",
            "items": [
              "Add 25 genuinely distinct plant/planter products across small tabletop succulents, hanging plants, large tropical plants, flower arrangements, troughs and outdoor planters. Compose pot and foliage model families; add color/material variants, support/height/footprint and optional watering job. No per-plant scripts.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          },
          {
            "id": "catalogue-pack-2",
            "title": "Phase 26 — Designer seating, waiting rooms and lounges",
            "items": [
              "Add at least 20 original chair, bench, sofa, stool and modular lounge products, with different silhouettes, capacities and material variants. Use semantic Seat components and rotated interaction slots; test multi-seat reservations, visual comfort and accessibility clearance.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          },
          {
            "id": "catalogue-pack-3",
            "title": "Phase 27 — Furniture, storage and reception collections",
            "items": [
              "Add 25 desks, counters, cabinets, shelves, lockers, tables, carts and supported tabletop props. Use modular geometry, compatible workstation/storage/support components and nested attachments. Provide matching style sets without restricting mixed designs.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          },
          {
            "id": "catalogue-pack-4",
            "title": "Phase 28 — Wall art, signs, lighting and building finishes",
            "items": [
              "Add 30 original wall/ceiling objects and 20 additional finishes: framed art, signage, clocks, lamps, panels, blinds, floor/wall patterns. Use existing attachment/finish registries, material palettes and optional light components; avoid spawning real expensive point lights for every fixture.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          },
          {
            "id": "catalogue-pack-5",
            "title": "Phase 29 — Medical equipment design library",
            "items": [
              "Add 20 original equipment designs across exam, scanning, treatment, ward, sanitation and maintenance families. Distinguish cosmetic variants from functional capacity/skill/maintenance tradeoffs. Lock unsupported services, expose compatibility, use shared station components and animated named parts.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          },
          {
            "id": "catalogue-pack-6",
            "title": "Phase 30 — Outdoor courtyards and landscaping",
            "items": [
              "Expand outdoor placement to planters, hedges, trees, paths, benches, sculptures, fountains and picnic areas using shared item/asset registries. Ensure connected accessible paths, capped comfort effects, reusable garden maintenance and no collision from purely cosmetic foliage.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          },
          {
            "id": "catalogue-pack-7",
            "title": "Phase 31 — Developer content-pack toolkit and validation",
            "items": [
              "Build an embedded developer-only catalogue browser, model preview, registration template export, schema reference and validation suite. Demonstrate a new plant, chair, machine and room template using data registrations only. Validate duplicate IDs, missing assets, incompatible components, rotated footprints, interaction access, unlock references and old-save recovery. Do not execute arbitrary imported scripts; optionally support validated data-only local packs using known model families.",
              "Add unique stable IDs, categories, price/unlock rules, model/variant references, semantic tags, dimensions, placement permissions, support and interaction slots where relevant. Reuse shared thumbnails and catalogue filters; no hardcoded item-specific shop or placement branches.",
              "Test representative purchases, rotations, moves, sell/refund, variants, access, save/reload and offline export. Record actual new distinct designs and verify prior content still works."
            ]
          }
        ]
      }
    ],
    "updatedAt": "2026-12-09T23:29:00Z"
  },
  {
    "id": "whispering-pines",
    "title": "Whispering Pines",
    "category": "Simulation",
    "description": "Wander a misty, freshly generated 3D forest with rolling terrain, wind-swept foliage and atmospheric sound.",
    "file": "games/whispering-pines-offline.html",
    "theme": "whispering-pines",
    "updatedAt": "2026-12-08T02:48:00Z",
    "summary": "A peaceful first-person wilderness experience, generated from a fresh seed in the browser. Explore a finite 400 × 400 world-unit forest of pines, broadleaf trees, grassy hills, shrubs and rocks. Real-time Three.js WebGL rendering uses instanced scenery, shader-driven wind, procedural clouds and localized shadows. No survival meters, enemies or combat are present.",
    "infoStats": [
      {
        "value": "400 × 400",
        "label": "World units"
      },
      {
        "value": "325",
        "label": "Target trees"
      },
      {
        "value": "6,500",
        "label": "Max grass instances"
      },
      {
        "value": "3",
        "label": "Quality presets"
      }
    ],
    "contents": [
      {
        "title": "Procedural wilderness",
        "items": [
          "Seeded grove — Generate a new terrain and vegetation distribution from the main menu; the current world is finite and generated before play.",
          "Forest terrain — Noise-based hills, a central clearing, slope-sensitive vegetation, a peripheral tree rim and procedural ground colors.",
          "Scenery — Pines, broadleaf trees, shrubs, grass, rocks, twigs, fallen logs and mushrooms."
        ]
      },
      {
        "title": "Exploration & atmosphere",
        "items": [
          "First-person movement — Walk, run, jump, mouse-look and collide with tree trunks; click foliage for a rustling effect.",
          "Ambient presentation — Moving clouds, fog, wind, drifting particles, synthesized birdsong and footsteps.",
          "Controls — Keyboard/mouse and touch joystick, touch look and jump."
        ]
      },
      {
        "title": "Rendering & offline",
        "items": [
          "GPU instancing — Shared low-poly geometry for repeated scenery and shader-based wind sway.",
          "Graphics settings — Low, Medium and High adjust grass count, shadow resolution, pixel ratio and particles.",
          "Offline export — Self-contained HTML includes Three.js r160 and generated assets; no external runtime dependency identified."
        ]
      }
    ],
    "ideas": [
      {
        "id": "forest-performance-world",
        "title": "Performance & Streamed Wilderness Foundation",
        "description": "Recommended sequence: benchmark the working forest, then introduce deterministic chunk streaming, reusable scenery, LOD and richer procedural landscapes without sacrificing smooth movement.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Preserve the forest and establish a real performance baseline",
            "items": [
              "Keep the current playable 400 × 400 grove, controls, menu, seed regeneration and visual atmosphere. Do not rewrite the working renderer or add new gameplay. Add an optional debug panel and repeatable fixed-seed walking/turning route.",
              "Measure uncapped actual requestAnimationFrame intervals (do not calculate FPS using clamped physics delta); report average, p95/p99 frame time, 1% low, worst stalls, draw calls, triangles, live geometries/textures, generation time and approximate allocation counts. Show separate CPU stage timings and GPU timing where supported; label unavailable metrics honestly.",
              "Add independent diagnostic toggles for grass, foliage shadows, particles and wind without changing defaults; preserve quality settings. Capture comparable results before and after each later phase. Aim for 60 FPS on the owner's hardware at the same visual settings; avoid claiming a guarantee."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Reusable terrain and scenery catalogues",
            "items": [
              "Separate world-coordinate height/material sampling, seed/hash utilities, terrain mesh creation, scenery placement, renderer, collision and environment audio into clearly owned reusable modules within the single HTML export. Preserve existing terrain appearance with a legacy seed mode.",
              "Create validated asset registries for pine, broadleaf, grass, shrubs, rock, logs and mushrooms: stable IDs, mesh/material factory, dimensions, placement ranges, biome tags, slope limits, collider shape, LOD and shadow policy. Share geometry/material resources, with deterministic color, scale and rotation variants; never generate new materials per instance.",
              "Keep all scenery creation behind generic registry and instance batch APIs. Demonstrate adding a new tree and rock through catalogue data only. Maintain original performance and offline capability."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Deterministic chunk streaming without frame spikes",
            "items": [
              "Introduce selectable legacy finite world and streamed test world; use 64 × 64 world-unit chunks initially, configurable active radius and a preload ring. Sample global-coordinate continuous height/noise so shared edges, normals and material blends agree; use stable seed + chunk coordinates + feature IDs, independent of load order.",
              "Maintain prioritized chunk queue (near/player direction first), bounded concurrent generation, cancellation/version tokens and pooled chunk meshes. Use a Web Worker for pure CPU terrain/placement if helpful and available in offline HTML; transfer typed arrays; GPU upload remains budgeted on the main thread. Provide time-sliced fallback. Target 1–2 ms main-thread integration slices, configurable; do not synchronously generate a whole ring during movement.",
              "Keep collision-ready near chunks resident before entry, use unload hysteresis and preserve old terrain until replacements are ready. Limit resident chunk count, dispose unique resources, reference-count shared geometry and avoid per-frame full-world traversals. Test negative coordinates, seams, sprinting, turning, returning, teleport, repeated regeneration and 15-minute traversal with no growing memory or recurring stalls. Compare p95/p99 against Phase 1."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Visibility, instancing and scalable foliage",
            "items": [
              "Batch terrain and scenery by chunk, asset family, material and LOD; spatially cull distant/offscreen chunk batches instead of individual full-world scene nodes. Profile draw-call tradeoffs: too-small chunks can cost more than they save.",
              "Add near/mid/far foliage density and mesh LOD with hysteresis or dither fades; use simple far silhouettes and conservative distance fog. Keep grass concentrated near the player; shader-driven wind stays GPU-side. Limit dynamic shadows to meaningful nearby casters and use cheaper distant shading.",
              "Use nearby chunk spatial buckets for collision rather than scanning all tree trunks each frame. Reuse temporary vectors, typed arrays and instance buffers. Test dense forest and open hill scenes at all quality levels; compare baseline visual coverage and frame-time distribution, not FPS alone."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Expansive natural geography and biome catalogue",
            "items": [
              "Extend the global terrain sampler with broad rolling hills, valleys, ridge lines, rocky cliffs, meadows and woodland patches. Use continuous low-frequency region masks to create believable transitions rather than randomly selecting a biome per chunk.",
              "Add configurable climate/biome definitions with terrain materials, tree/groundcover density, species weights, ambient audio and fog palette. Start with pine forest, mixed forest, meadow and rocky upland. New biome data must reuse existing streaming and asset interfaces.",
              "Add seeded landmarks and optional long-distance mountain silhouettes without loading high-detail distant terrain. Preserve traversal, chunk seam correctness, finite-mode compatibility and repeatable seed identity."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Exploration polish and release validation",
            "items": [
              "Add optional time-of-day, weather presets, seed entry, map/compass and scenic landmarks, keeping the game peaceful. Reuse one environment owner and shared shader uniforms; no separate per-object update loops.",
              "Expose view distance, vegetation density, shadow quality and FPS diagnostics independently. Add optional adaptive quality with hysteresis, a fixed user override and visible current setting; never silently reduce simulation quality.",
              "Test long walks, mobile touch, desktop input, repeated new worlds, pause/resume, offline export and memory cleanup. Preserve legacy grove mode as a regression reference until streaming is proven smoother at equivalent density. Document performance results and any unresolved limitations."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "terra-machine-war",
    "title": "Terra-Machine War",
    "category": "Survival",
    "file": "games/terra-machine-war-exp01-phase5-offline.html",
    "theme": "terra-machine-war",
    "description": "First-person 3D zombie survival in a streamed wilderness — scavenge settlements, manage equipment and vitals, claim shelter and discover abandoned regions.",
    "summary": "Terra-Machine War's supplied Expansion 04 Phase 15 export extends the first-person wilderness into a survival experience. Explore a seeded streamed world, manage health, stamina and needs, gather supplies, use equipment, evade or confront shamblers, and claim a refuge. Four regional site types introduce progressively riskier exploration and an evacuation-story field log. The export's recent-updates screen calls this progression Phase 24; its HTML title retains an older expansion label.",
    "contents": [
      {
        "title": "World, exploration & regions",
        "items": [
          "Seeded streamed wilderness with blended terrain, roads, settlements, interiors, weather and day/night.",
          "Regional progression — Abandoned farms, towns, industrial works and military depots have distinct loot, threats and objectives.",
          "Field log — 12 radio, paper and environmental records tell an evacuation story; compass, map and objective tracking guide exploration."
        ]
      },
      {
        "title": "Survival & equipment",
        "items": [
          "Vitals — Health, stamina, hunger, thirst, fatigue and thermal comfort; configurable survival difficulty.",
          "Backpack and equipment — Loot containers, clothing, ammunition, dressings, weapons and magazine management.",
          "Threat — Shamblers react to sound and shelter; bounded spawning and neutral wildlife.",
          "Refuge — Claim an indoor shelter, rest, stash supplies and craft basic survival items."
        ]
      },
      {
        "title": "Controls, presentation & performance",
        "items": [
          "First-person movement, stances, lean, aim, weapon feedback, remappable controls and mobile touch UI.",
          "Graphics presets, experimental realism, render-distance settings, terrain streaming and LOD.",
          "Diagnostics — Dedicated streaming, weapon, entity, wilderness, region, inventory and vitals labs.",
          "Local saves — Sparse world changes, equipment and region progress; supplied build notes retain save v9 and generator 7."
        ]
      }
    ],
    "ideas": [
      {
        "id": "tmw-foundation",
        "title": "01 — Performance-First 3D World Foundation (start here)",
        "description": "Eight ordered technical passes. Build and benchmark an atmospheric, scalable wilderness before adding combat, survival, or complex enemies.",
        "preamble": "Create Terra-Machine War as a NEW standalone first-person 3D browser zombie survival game, separate from Whispering Pines and the original Godot repositories. Phase 1 creates a small working game; every later phase extends it rather than rewriting it. Use genuine Three.js/WebGL rendering (not CSS or fake 3D), low-poly/semi-believable meshes, misty atmospheric wilderness, shared geometry/materials and instanced scenery. Keep the game self-contained/offline with licenses, desktop and touch controls, clean module ownership and data-driven stable IDs. Performance is a hard design constraint: prioritize smooth frame pacing, bounded main-thread work and memory, profiling, reusable systems, and 60 FPS as a measured target on the owner's hardware, not a promise. Do not add features outside the current phase. Preserve working systems, seeded worlds, saves and visuals; measure the same fixed-seed test before/after. If a performance gate fails, fix or roll back the affected feature before proceeding. Do not implement expensive global simulation, per-agent full-world searches, endless physics bodies, or universal editable voxels by default. All proposed future features are optional until their own phases.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Playable 3D benchmark forest",
            "items": [
              "Create a standalone HTML title screen, Start/Pause/Quit, quality menu, offline export, first-person WASD/mouse-look, sprint, jump and touch controls. Use a single true 3D WebGL scene, renderer, camera and requestAnimationFrame loop. Begin with a seeded ~256 × 256 or 400 × 400 world-unit forest with low-poly pines, grass, rocks, rolling hills, fog, shader wind, clouds and ambient sounds. No zombies, weapons, inventories or survival systems yet.",
              "Use shared geometry/materials and instanced batches for repeated scenery, GPU shader wind, a bounded nearby shadow area, simple height sampling and circular/capsule collision. Avoid full physics engines for static decoration, per-tree scene objects and per-frame scenery updates.",
              "Create a persistent developer diagnostics toggle: real unclamped frame intervals, p50/p95/p99 frame time, 1% low, draw calls, triangles, live resources, CPU stage timings and GPU timings if supported. Fixed seed plus repeatable 60-second route and static/turn/sprint tests. At 60 FPS the total frame budget is 16.7 ms; report actual device, resolution and quality. No fake FPS numbers. Establish a visual and performance baseline before moving on."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Shared registries and modular asset foundation",
            "items": [
              "Refactor only as needed into clear modules for Core, Renderer, World, Terrain, ChunkManager, Assets, Environment, Player, Collision, Debug and Save when required. Use a central config and explicit lifecycle methods. One authoritative frame loop and one source of world coordinates; no duplicate managers.",
              "Build reusable data registries for mesh/material families, semantic object types and variants, terrain materials, biomes, collider definitions, item hooks and LOD/shadow rules. Stable IDs, local bounds, dimensions, placement restrictions, interaction tags and optional sockets. Shared resource cache with reference counts. Separate static render batches from gameplay instance data.",
              "Provide at least 3 tree families, 3 shrubs/ferns, 3 rock designs, 2 logs, 3 groundcover designs, with seeded color/scale/rotation variations. Add an asset preview/debug catalogue and prove a new object can be added by registration without changing world/render logic. Keep original scene FPS and appearance."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Seamless deterministic streamed terrain",
            "items": [
              "Add a chunk manager with initial 64 × 64 chunks, 3×3 or 5×5 active ring configurable, preload ring and unload hysteresis. Preserve Phase 1 finite benchmark mode for comparison. Use a continuous global-coordinate terrain sampler and deterministic world seed/hash; placement must not depend on generation order or frame count. Match boundaries/normals/material sampling across chunks.",
              "Separate data generation, mesh build, GPU upload, activation and eviction. Prioritize nearest/ahead chunks with bounded jobs, cancellation and stale-result guards. Use a Web Worker for pure CPU generation when supported, transferring typed arrays, plus time-sliced offline fallback. Budget main-thread integration (e.g. 1–2 ms per frame initially), reuse mesh/instance buffers and avoid large synchronous uploads.",
              "Collision-ready chunks stay active around the player; prioritize ahead of sprint speed, keep previous terrain until safe replacement. Limit resident resources, recycle pools, reference-count shared assets, dispose chunk-owned data and handle world reset. Test negative coordinates, fast sprint, teleport, seams, backtracking and repeated 15-minute runs with bounded memory and no recurring generation stalls. No infinite world-sized arrays."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Chunk culling, terrain and vegetation LOD",
            "items": [
              "Group static objects by chunk/material/asset/LOD; use spatial/frustum and distance culling at batch level, not an expensive JS pass over every blade. Choose batch/chunk size from profiling. Reuse near/far meshes and compact transforms; shader wind uses shared uniforms. Render groundcover only around the player and reduce far density.",
              "Implement near/mid/far terrain mesh resolution with crack-free edge stitching or skirts; LOD transitions use hysteresis, stable seeded distributions and fades where affordable. Restrict shadow casting to nearby important objects, use ambient/fake distant shade and fog as stylistic depth rather than drawing hidden geometry.",
              "Use configurable Low/Medium/High with independent render distance, foliage, resolution, shadows and effects. Optional dynamic resolution/quality must be explicitly switchable and avoid oscillation. Compare same route/quality and equivalent visual density; test GPU- and CPU-bound scenarios, preserve original look and stable frame times."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Geography, biome and environment systems",
            "items": [
              "Create global seeded region fields, broad hills, valleys, clearings, cliffs and forest density zones with smooth transitions. Start with conifer forest, mixed forest, meadow and rocky upland. Add terrain material blending based on slope, altitude and moisture. Avoid imposing random biome borders at chunk edges.",
              "Use biome definitions referencing existing scenery registries and one shared environment controller for lighting, day/night, mist, wind and weather. Provide a signature blue-grey distant fog with readable close detail, forest soundscape and optional rain budget. No per-object weather or lighting polling.",
              "Add deterministic landmarks and trail/road corridor masks derived from stable region data. Ensure scenery is not placed in roads or landmark footprints. Use cheap distant silhouettes; preserve streaming and performance under dense forest and clear vistas."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Modular structures, settlements and interiors",
            "items": [
              "Build a reusable structure catalogue: floors, walls, doors, windows, roofs, stairs, fences, road tiles and furniture; stable local bounds, sockets, material variants, collision proxies and semantic tags. Create a small cabin, shed, roadside house and military outpost from shared modules; no new bespoke placement system for each building.",
              "Introduce deterministic settlement placement, flatten/align foundations in the terrain sampler without visible chunk seams, road links, simple building enter/exit and interior visibility. Batch static sections by material/zone, use coarse collision and nearby interaction activation. Do not simulate every room or prop globally.",
              "Use stable IDs for structure/room/prop instances and future loot markers. Provide reusable authored prefab/JSON-style descriptors so more buildings can be added easily. Validate doors, stairs, roof occlusion, chunk boundaries, interiors, collision and dense settlement render costs before expanding."
            ]
          },
          {
            "id": "phase-7",
            "title": "Phase 7 — Spatial queries, interaction and persistence foundation",
            "items": [
              "Build a shared chunk-local spatial hash or grid for nearby static collision, ray/interaction candidates and future entities. Broadphase nearby buckets only; narrow-phase simple colliders and terrain height. Avoid full-scene raycasts on every frame or costly physics for noninteractable props. Add an interaction prompt via bounded ray query and reusable interactable interface.",
              "Introduce stable world seed, generatorVersion, chunk IDs and deterministic instance IDs; store sparse deltas (opened door, removed item, changed prop) instead of serializing whole generated worlds. Use IndexedDB or a compact versioned local save with error handling; save on explicit action and bounded periodic cadence, not every frame. Export/import and corruption handling; do not imply cross-device synchronization.",
              "Add test props and doors to demonstrate persistent changes across unload/reload and restart. Preserve unloaded chunk state without keeping its render objects resident. Validate save size, migration, chunk versioning and repeated unload cleanup."
            ]
          },
          {
            "id": "phase-8",
            "title": "Phase 8 — Foundation performance acceptance and stress lab",
            "items": [
              "Before adding gameplay, create a developer-only benchmark menu: fixed routes, dense forest, empty terrain, settlement, rapid traversal and mock entity loads (100/250/500 simple render proxies) using the actual world pipeline. No zombie gameplay in this pass. Toggle streaming, shadows, foliage, LOD and spatial collision independently; keep legacy scene as control.",
              "Show real frame-time percentiles, FPS/1% lows, worst spikes, per-stage CPU cost, render counters, resident chunks, queue length, generation/upload times and memory trends. Establish quality-specific budgets and document actual measured limits rather than promising arbitrary hordes. Use desktop owner hardware as baseline and a lower mobile profile if available.",
              "Fix measured bottlenecks and verify no regression in traversal, seed determinism, offline play, loading, pause, touch, saves and long-running memory. Do not progress if streaming introduces repeated visible hitches or causes uncontrolled growth; prefer simplifying content/LOD and reducing active radius over adding complexity.",
              "The inspected owner export already includes a weather/atmosphere update labelled Phase 8. Preserve it and its manual controls; do not assume the original stress/acceptance gate is complete. Complete this gate before Player Phase 1."
            ]
          }
        ]
      },
      {
        "id": "tmw-player-foundation",
        "title": "02 — First-Person Player, Weapons & Survival Foundation (before zombies)",
        "description": "Eight ordered passes for grounded movement, stances, visible equipment, firing range, inventory, vitals and weather exposure. Validate in an isolated Player Lab before adding enemies.",
        "preamble": "Extend the existing Terra-Machine War standalone Three.js/WebGL game; never recreate it. Preserve seeded streamed and finite worlds, chunk lifecycle, asset registries, weather, interaction, sparse saves, offline export, desktop/touch controls and diagnostics. Reuse existing TMW modules, one authoritative input/state/update loop, stable data-driven IDs and bounded spatial queries. Avoid global searches, general-purpose rigid body simulation, unbounded allocations and per-frame DOM churn. All weapons are fictional game items. Implement only this phase; keep lab tests isolated from real saves. Benchmark the same seed, quality, resolution and routes before/after; report actual results, with 60 FPS a target not a promise. Fix regressions before expanding. No zombies, enemy AI, story or broad content packs during this player path.",
        "phases": [
          {
            "id": "player-1",
            "title": "Player Phase 1 — Controller, collision & grounded locomotion",
            "items": [
              "Prerequisite: accepted World Phase 8. Extend tmw-player.js and tmw-input.js, not a second controller. Separate feet/body position, physical collision and smoothed camera. Add configurable walk/jog/sprint, acceleration/deceleration, normalized diagonal speed, slope limits, step-up, gravity and landing. Preserve WASD, touch, pointer lock, pause and chunk streaming.",
              "Upgrade the existing horizontal circle collision incrementally using chunk-local broadphase and height-aware capsule/box/segment proxies for walls, floors, stairs, doors and ceilings; use swept collision or bounded substeps to avoid tunneling. Keep cheap vegetation proxies. Ensure collision-ready streamed borders and no full-scene physics.",
              "Create optional isolated Player Lab with flat pad, slopes, steps, doorway and low ceiling; display speed, slope, grounded state and query counts. Test diagonal movement, frame-rate independence, falls, stairs, collision, pause and touch, then compare original fixed-seed route."
            ]
          },
          {
            "id": "player-2",
            "title": "Player Phase 2 — Stances, leaning & camera feel",
            "items": [
              "Implement standing, crouch and prone as explicit states with smooth camera height, configurable speed and body dimensions. Require headroom before standing; prevent clipping under obstacles, block invalid sprint/jump combinations and support stance transitions during movement. One shared state machine.",
              "Add collision-limited left/right leaning with subtle roll and lateral offset, smooth neutral return and no seeing through walls. Add restrained footstep rhythm, camera bob and landing feedback, adjustable motion intensity and reduced-motion option. Use reusable surface tags for footstep selection.",
              "Provide remappable actions, keyboard/mouse and touch equivalents and hold/toggle options. Q currently opens weather, E interacts and F3 diagnostics; avoid silent key conflicts by assigning alternate lean keys or remapping weather. Clear held controls on pause/focus loss. Test corners, low spaces, doorframes, slopes and mobile input."
            ]
          },
          {
            "id": "player-3",
            "title": "Player Phase 3 — First-person arms, equipped items & aiming",
            "items": [
              "Create a lightweight first-person viewmodel with original reusable arms, hands, sleeves, one fictional training rifle, one sidearm and empty hands. Share geometry/materials, grip transforms, attachment sockets and procedural poses or clips. Keep the world renderer and aim authoritative; avoid viewmodel clipping and incorrect self-shadowing.",
              "Implement draw, holster, idle, walk, sprint-lowered, crouch/prone, aim-down-sights, reload and item-use poses. Add smooth ADS transition, adjustable sensitivity/FOV, subtle configurable sway and consistent grip/camera alignment through stances and leaning. No firing yet.",
              "Add viewmodel preview and lab equipment selector; demonstrate changing sleeves or weapon definition without touching controller logic. Test wall clipping, pause, pointer lock, ADS/stance transitions, touch and reduced motion."
            ]
          },
          {
            "id": "player-4",
            "title": "Player Phase 4 — Fictional weapons, firing range & damage",
            "items": [
              "Create data-driven fictional weapon registry with abstract damage, range, magazine/reserve ammo, cooldown, reload duration, fire mode, recoil, spread, audio and effects. Implement hip-fire, ADS, dry-fire, reload/cancel and ammo HUD plus one melee test tool. Do not simulate real firearm operation.",
              "Add bounded local 3D hit and obstruction queries using the spatial index for terrain, walls, closed doors, props and dummy targets. Keep camera aim and muzzle obstruction consistent. Shared damageable interface, pooled muzzle flash, impacts/tracers and capped decals; no unbounded projectile bodies or global raycasts.",
              "Build isolated shooting range with stationary/reactive dummy targets, various surfaces, cover, resettable ammo and targets; show shot count, hits, damage and effect pool size. Test input, no ammo, reload, pause, obstructions, lean/prone, touch and performance; optional infinite ammo only in lab."
            ]
          },
          {
            "id": "player-5",
            "title": "Player Phase 5 — Reusable items, inventory & equipment",
            "items": [
              "Add stable item definitions/instances, stack and condition rules, equipment slots, hotbar, backpack and configurable weight/capacity. Starter items: fictional weapons/ammo, food, water, bandage, warm jacket, boots, flashlight and basic tools. Shared item/use/container interface for future loot; no large loot packs or crafting.",
              "Connect held items to viewmodel/actions. Equip, unequip, switch, pick up, drop, consume and transfer via atomic transactions. Link Phase 7 supply-cache interaction to minimal test containers without deleting prior world deltas. Mouse/keyboard and touch-friendly inventory; prevent duplication.",
              "Extend versioned saves with player inventory/equipment and backwards-compatible defaults; keep sparse world deltas separate. Test full inventory, invalid transactions, save/import/export, unload/reload, reset and lab-only item grants; never contaminate normal saves."
            ]
          },
          {
            "id": "player-6",
            "title": "Player Phase 6 — Health, stamina, hunger, thirst & fatigue",
            "items": [
              "Create PlayerVitals with health, exertion stamina, hunger, thirst and slower fatigue as separate tunable values. Cheap low-frequency simulation-time updates; immediate damage and consumption event-driven. Movement/sprint effects should be gradual, recoverable and clearly communicated.",
              "Connect food/water, rest, bandages, falls and test damage to shared items and damage interfaces. Simple reusable injury/condition model, initially bleeding/recovery; avoid complex disease or enemy-specific logic and duplicate health systems.",
              "Add restrained icon-based HUD, optional details, warnings and lab sliders/presets for each vital. Adjustable survival difficulty and sandbox freeze-needs toggle. Test pause, save/load, death/reset, recovery and bounded values; no zombies."
            ]
          },
          {
            "id": "player-7",
            "title": "Player Phase 7 — Cold, wetness, clothing & shelter",
            "items": [
              "Extend existing Environment/Weather controller with shared local ambient temperature, rain, wind, time-of-day and wetness exposure. Low-frequency player thermal comfort update using clothing insulation and shelter; weather panel and auto weather must drive the same data. No new global weather simulation.",
              "Use modular structure metadata and bounded roof/indoor queries to detect shelter reliably. Implement warm/cold/wet/dry states, drying, insulation and gradual health/stamina/fatigue effects at extremes. Add simple warmth/rest interaction using shared items and structures, not an expensive fluid/medical model.",
              "Lab presets: clear warm day, cold night, wind/rain, indoor shelter and recovery. Display ambient/feels-like game values, wetness, insulation and comfort. Verify doors, roofs, chunk borders, manual weather, save migration and performance."
            ]
          },
          {
            "id": "player-8",
            "title": "Player Phase 8 — Player Lab integration, handling polish & acceptance",
            "items": [
              "Consolidate optional developer Player Lab: movement course, stance/lean corner tests, shooting range, item/equipment tests, vitals and exposure presets. Reset/teleport, debug cheats and independent feature toggles; keep real world saves isolated. All mechanics must use production modules, not lab-only duplicates.",
              "Benchmark fixed seed, quality and resolution: static/turn/sprint/route, dense vegetation, interiors, repeated firing/reload and combined weather/stances. Report real frame intervals, p50/p95/p99, 1% lows, CPU/GPU timing, query counts, draw calls, resource/pool limits and long-session memory. Fix regressions; 60 FPS is a target, not a promise.",
              "Validate desktop/touch, key conflicts, camera comfort, collision/headroom, obstruction, item duplication, death/reset, backwards-compatible save migration and offline export/reopen. Run a short noncombat trip: gear up, navigate, use range, take shelter, eat/drink/rest and save. Only then proceed to zombie development."
            ]
          }
        ]
      },
      {
        "id": "tmw-survival",
        "title": "03 — Zombies, Combat Integration & Survival Gameplay",
        "description": "Six gameplay passes after both accepted foundations. Reuse player weapons, inventory, needs and damage; add enemy AI, world loot and the actual survival loop.",
        "preamble": "Extend the existing Terra-Machine War standalone Three.js/WebGL game; never recreate it. Preserve seeded streamed and finite worlds, chunk lifecycle, asset registries, weather, interaction, sparse saves, offline export, desktop/touch controls and diagnostics. Reuse existing TMW modules, one authoritative input/state/update loop, stable data-driven IDs and bounded spatial queries. Avoid global searches, general-purpose rigid body simulation, unbounded allocations and per-frame DOM churn. All weapons are fictional game items. Implement only this phase; keep lab tests isolated from real saves. Benchmark the same seed, quality, resolution and routes before/after; report actual results, with 60 FPS a target not a promise. Fix regressions before expanding. Prerequisite: accepted World Phase 8 and Player Phase 8. Add only zombie gameplay scoped to this phase; reuse the completed player modules rather than rebuilding them.",
        "phases": [
          {
            "id": "phase-9",
            "title": "Phase 9 — Reusable entity and zombie prototype",
            "items": [
              "Prerequisite: accepted World Phase 8 and Player Phase 8. Reuse player damage, hit-query, equipment and vitals APIs; do not recreate them. Add an entity registry with type ID, stats, mesh/animation references, bounds, movement/attack policy and spawn rules. Start with one slow shambling zombie, health/damage/death and simple walk/idle/attack animation. Use pooled instances, shared assets and compact arrays; avoid per-agent timers or permanent unique meshes/materials.",
              "Implement nearby movement at a fixed simulation rate (start 20–30 Hz with render interpolation), staggered perception (e.g. 2–5 Hz), and sleep/abstract distant entities. Use the shared spatial index for proximity and collision. Direct pursuit with obstacle checks and bounded local route requests; no each-frame global A* or pairwise all-zombie checks.",
              "Add controlled 10/25/50/100 zombie test presets, record simulation vs rendering costs and increase counts only with acceptable frame pacing. Ensure AI only runs while playing and active; avoid runaway spawn, corpse or animation costs."
            ]
          },
          {
            "id": "phase-10",
            "title": "Phase 10 — Shared navigation and horde scaling",
            "items": [
              "Build local traversability from chunk terrain slopes and simple structure footprints; cache a coarse walkable grid per chunk and invalidate only changed regions. Use direct pursuit when clear; for groups pursuing the same player reuse a local distance/flow field or bounded shared paths, updated at controlled intervals. Do not recompute routes per zombie per frame.",
              "Add cheap separation via nearby spatial buckets with bounded neighbor count, route-request budgets, stuck detection and fallback; keep near collision reliable without dense rigid body simulation. Use near/mid/far AI and animation LOD, batched/instanced animation where practical, pooled corpses/effects and caps.",
              "Create stress presets 50/100/250/500 zombies as experimental loads, not promised gameplay targets. Compare p95/p99 at equal visuals, report simulation time, path queue, active/sleep counts, separation cost and actual sustainable count. Roll back complexity if a simpler solution is faster."
            ]
          },
          {
            "id": "phase-11",
            "title": "Phase 11 — Zombie combat integration, hit feedback & noise",
            "items": [
              "Reuse the accepted fictional weapon catalogue, viewmodels, ammo, reload, melee, damageable and bounded hit APIs from Player Phases 3–5. Connect attacks to zombie damage, reactions, death and pooled effects; use the same player damage receiver and conditions for zombie attacks. No duplicate weapon, inventory or health systems.",
              "Connect bounded sound/noise events (footsteps, doors, shots, melee) to nearby zombie perception through shared spatial buckets; reuse stance and sprint state. Avoid global listeners and full-world queries.",
              "Test lab targets and zombies, walls/closed doors, melee, no-ammo/reload, injuries, pause, deaths, horde stress and capped effects. Preserve controls and lab/save isolation; compare performance."
            ]
          },
          {
            "id": "phase-12",
            "title": "Phase 12 — World loot, containers & survival balance",
            "items": [
              "Extend existing Player Phase 5 items, stacks, inventory/equipment and container/use interfaces with deterministic loot tables and settlement caches, crates and drawers. Stable place IDs and sparse deltas; no reroll on unload, no second inventory.",
              "Balance food, water, ammo, bandages, clothing and tools across location risk/scarcity. Reuse Player Phases 6–7 health, stamina, hunger, thirst, fatigue, cold, wetness and shelter; tune travel and enemy pressure rather than adding duplicate needs.",
              "Test deterministic loot, full inventory, drops, consumption, cache depletion, save/reload, duplication prevention, exposure and preparation. Maintain HUD and CPU/GPU budgets."
            ]
          },
          {
            "id": "phase-13",
            "title": "Phase 13 — Living wilderness, threat and safe shelter",
            "items": [
              "Add zombie spawn regions, settlement threat profiles, limited wander and hearing states, and safe shelter rules. Maintain bounded population by chunk/region and time; spawn out of sight at plausible locations and preserve important encounters. Distant zones use compact state/timestamps, not live AI.",
              "Introduce day/night danger, one wildlife type if budget permits and a recoverable refuge with storage, rest and basic crafting. Reuse existing shelter/exposure, clothing, fatigue, interaction, item, structure and save modules; no separate survival engine.",
              "Provide meaningful travel preparation, scarce supplies and retreat routes. Test safe spawn, offscreen sleep, noise response, night, returning to shelters and memory across several regions."
            ]
          },
          {
            "id": "phase-14",
            "title": "Phase 14 — Integrated survival vertical slice",
            "items": [
              "Create a playable 20–40 minute loop: spawn in forest, locate cabin, scavenge supplies, find a road/abandoned settlement, survive a zombie encounter, acquire equipment and return to shelter. Provide optional goals and difficulty tuning; no forced grind.",
              "Use a concise map/compass and objective log, clear onboarding, death/restart/save policy and accessibility options. Preserve deterministic world and persisted changes. Profile the actual loop with zombies, loot, indoors, foliage and weather enabled together.",
              "Fix collision, spawning, pacing, save bugs and performance before adding large worlds or progression. Document measured sustainable active zombie density and default graphics profile."
            ]
          }
        ]
      },
      {
        "id": "tmw-expansion",
        "title": "04 — Long-Term World, Progression & Replayability",
        "description": "Five optional later expansion passes. Extend proven systems into a complete survival journey without turning the project into an unbounded simulation.",
        "preamble": "Extend the existing Terra-Machine War standalone Three.js/WebGL game; never recreate it. Preserve seeded streamed and finite worlds, chunk lifecycle, asset registries, weather, interaction, sparse saves, offline export, desktop/touch controls and diagnostics. Reuse existing TMW modules, one authoritative input/state/update loop, stable data-driven IDs and bounded spatial queries. Avoid global searches, general-purpose rigid body simulation, unbounded allocations and per-frame DOM churn. All weapons are fictional game items. Implement only this phase; keep lab tests isolated from real saves. Benchmark the same seed, quality, resolution and routes before/after; report actual results, with 60 FPS a target not a promise. Fix regressions before expanding. Prerequisite: accepted world, player and zombie gameplay foundations. Extend only the content/progression scoped to this phase; reuse existing modules.",
        "phases": [
          {
            "id": "phase-15",
            "title": "Phase 15 — Region progression and meaningful discoveries",
            "items": [
              "Expand the biome and location registries with abandoned farms, towns, industrial sites and military facilities, each with distinct loot, risk, landmarks and optional objectives. Use authored reusable templates seeded into region geography; no full-world active simulation.",
              "Create a long-term mystery through scattered radio messages, records and environmental clues; define a flexible progression from shelter to progressively dangerous expeditions. Keep exploration compelling without requiring combat everywhere."
            ]
          },
          {
            "id": "phase-16",
            "title": "Phase 16 — Shelter construction and crafting",
            "items": [
              "Extend the item/structure catalogues with a focused recipe registry and modular repair/build pieces, simple placement validation and sparse persisted modifications. Start with storage, barricades, campfire and a small workbench. Shared colliders/nav invalidation only for affected local cells.",
              "Provide visible material costs, durability, repair and optional shelter upgrades. Do not allow unlimited active physics or world-sized path rebuilds; bound active construction and profile dense refuges."
            ]
          },
          {
            "id": "phase-17",
            "title": "Phase 17 — Caves, bunkers and hard expeditions",
            "items": [
              "Use reusable separately loaded cave/bunker interiors with seeded room/entrance descriptors and portal transitions, keeping surface and interior simulation budgets independent. Build three challenge tiers with darkness, scarce supplies, navigation landmarks, distinct threats and meaningful rewards.",
              "Avoid universal voxel terrain or real-time excavation in this roadmap; evaluate any shallow excavation experiment separately only after profiling and persistence are solved. Reuse loot, interaction, enemy, material and save systems."
            ]
          },
          {
            "id": "phase-18",
            "title": "Phase 18 — Expanded enemy and encounter catalogue",
            "items": [
              "Add a small set of distinct zombie variants (wanderer, runner, armored infected) through shared entity stats, behavior policy and animation registry; optional rare mechanical patrol or eerie site as a later sci-fi twist. Do not multiply independent AI loops or pathfinders.",
              "Build reusable encounter templates, audible cues, retreat options and region difficulty. Use fixed budgets, pooled actors/effects and shared navigation. Test each variant and combined horde performance before increasing active limits."
            ]
          },
          {
            "id": "phase-19",
            "title": "Phase 19 — Complete survival campaign and endless continuation",
            "items": [
              "Connect the prior discoveries to a proposed abandoned research facility finale: recover evidence, prepare at shelter, travel into a high-risk region, complete a multi-stage objective and reach an extraction or communications ending. Preserve freedom to ignore optional missions.",
              "Unlock continuing survival after the conclusion, with new seeds, custom difficulty, optional mastery goals and world export/import. Test full progression, save migrations, long sessions, mobile controls, offline export, and performance at maximum intended density. Avoid online multiplayer or new simulation systems unless separately planned."
            ]
          }
        ]
      }
    ],
    "updatedAt": "2026-12-09T23:29:00Z",
    "infoStats": [
      {
        "value": "4",
        "label": "Region site types"
      },
      {
        "value": "12",
        "label": "Field records"
      },
      {
        "value": "v9",
        "label": "Save format"
      },
      {
        "value": "2",
        "label": "World modes"
      }
    ]
  },
  {
    "id": "blast-thru",
    "title": "Blast Thru — Classic Recreation",
    "category": "Action",
    "file": "games/blast-thru-offline.html",
    "theme": "blast-thru",
    "description": "Classic ball-and-paddle arcade action with armored bricks, fiery chain reactions, blue bonuses and red hazards. Campaign, bonus boards and level editor.",
    "summary": "Blast Thru — Classic Recreation is a fullscreen 16:9 browser brick-breaker. Aim and launch the ball, bounce it off the paddle and clear every required brick. Armored metal takes multiple hits, lava and ember bricks create chain reactions, ghost bricks hide until approached, and permanent blockers reshape the board. Catch helpful blue pickups while avoiding harmful red ones. The current export includes 40 campaign boards, 10 bonus boards, four difficulties, sequential or shuffled runs, saved-run continuation, quick play, custom play, a level editor, codex and local records.",
    "infoStats": [
      {
        "value": "40",
        "label": "Campaign boards"
      },
      {
        "value": "10",
        "label": "Bonus boards"
      },
      {
        "value": "5",
        "label": "Max balls"
      },
      {
        "value": "6",
        "label": "Max lives"
      },
      {
        "value": "16:9",
        "label": "Playfield"
      }
    ],
    "contents": [
      {
        "title": "Arcade modes",
        "items": [
          "Campaign — 40 authored campaign boards plus 10 optional bonus boards; four difficulty levels, sequential or shuffled runs, and saved-run continuation.",
          "Quick play — Start a standalone board or use board previews to select practice play.",
          "Custom play — Create and save maps in the level editor, play custom boards, and export/import map packs.",
          "Codex & records — Browse brick and pickup definitions and local best scores by board and difficulty."
        ]
      },
      {
        "title": "Brick materials & physics",
        "items": [
          "Armor — Gunmetal takes two hits, steel three, silver four and chrome five.",
          "Fire chains — Lava and ember break in one hit and propagate explosions through nearby hot bricks.",
          "Special bricks — Permanent blockers do not count toward board clear; ghost bricks reveal on approach or contact.",
          "Ball physics — Paddle aiming, controlled bounce angle, multiball and speed limits."
        ]
      },
      {
        "title": "Pickups & tools",
        "items": [
          "Blue bonuses — Stretch, slow, multiball, extra life, score bonus, magnet, rockets, steering, explosive ball, slice, dynamite, exploder and end.",
          "Red hazards — Shrink, speed, invisibility, sword, mouth, block dropper and rain.",
          "Developer panel — Test boards, pickup injection, scenarios, speed adjustment and FPS/collision diagnostics.",
          "Controls — Mouse, arrows, touch and keyboard; pause, mute, touch offset and offline export."
        ]
      }
    ],
    "ideas": [
      {
        "id": "blast-thru-classic-refinement-v2",
        "title": "Major Plan 1 — Classic Arcade Refinements & QoL",
        "description": "13 small, independently selectable improvements based on the December 8 uploaded 40-level build. Improve arcade flow, controls, late-board frustration, visual/audio feedback, records and map creation; add only a few optional content mechanics.",
        "preamble": "Extend the actual current Blast Thru — Classic Recreation source, not a new game. The inspected export has 40 original campaign boards, four difficulty presets, 14 brick types, 20 blue/red pickups, a Codex, quick play, shuffle, custom play and a grid editor. Preserve the established 16:9 Canvas 2D arcade look, immediate mouse/touch/keyboard paddle movement, fixed 120 Hz simulation and collision behavior, existing 40 board layouts/IDs, metal durability hierarchy, Slice exception for blockers, blue/red pickup convention, score/life carry in campaign, local progression and custom maps. Confirm current live code before making any change; skip functionality already present. Implement only the selected phase and keep it a small extension. New mechanics must be opt-in or separately selectable if they alter classic scoring or difficulty; do not silently rebalance existing boards. Reuse registries, shared damage/event API, level loader, bounded effects and editor/validation/import/export paths. No RPG systems, upgrade shop, boss campaign, online service, 3D conversion or wholesale remake. Preserve offline export, existing keys and backward compatibility; validate startup, restart, pause, mobile/desktop and applicable tests.",
        "phases": [
          {
            "id": "hud-feedback",
            "title": "Phase 01 — Clearer in-game HUD & pickup feedback",
            "items": [
              "Improve the current score/lives/board/difficulty HUD without obstructing the ball. Add remaining required brick count and completion progress (blockers excluded), current ball count when multiball is active, compact best score for the current mode and a brief new-record indicator. Reuse existing requiredAlive/brick-count helpers rather than scanning each rendered frame unnecessarily.",
              "Upgrade the existing tiny active-effect capsules and draining bars: readable icon, optional seconds remaining, grouped stack count, expiry warning, short pickup-name flash on catch and a clear notice when an effect has no target. Keep good blue and bad red, but use plus/minus or shapes as well. Don't add a second overlapping HUD. Reposition for narrow screens, and keep timers frozen in pause."
            ]
          },
          {
            "id": "late-board",
            "title": "Phase 02 — Last-brick frustration & aiming assistance",
            "items": [
              "When 1–3 required bricks remain, add a subtle optional outline/pulse or offscreen indicator for their location; never mark permanent blockers as targets. Respect ghost visibility: enable explicit last-brick reveal only in an assist setting, and leave ordinary ghost rules unchanged in classic mode. Add a small elapsed-since-last-break cue after a configurable dry spell without changing ball trajectory.",
              "Add a clearly labeled optional serve/magnet-release trajectory preview using actual launch direction (including paddle velocity for magnet throw) and at most the first wall bounce; never promise a trajectory after a collision that changes it. Preserve existing launch behavior. No automatic homing, free damage or forced completion in classic play. Test single ghost, armored final brick, narrow blocker paths, multiball and magnet expiry."
            ]
          },
          {
            "id": "pickup-eligibility",
            "title": "Phase 03 — Smarter pickup drops & useful catches",
            "items": [
              "Review the existing eligiblePickups and rollDrop registry flow. Current export only excludes capped Multiply and 1 Up; End can drop with more than one required brick (its catch is a no-op), Dynamite can drop without live fire bricks and Exploder can drop without ordinary bricks. Add context eligibility for these cases and for impossible multiball when appropriate; keep all current effects, durations and normal drop rates. End should be eligible when exactly one required brick remains, not a generic skip-level pickup. Treat board state changing between drop and catch as a harmless explained no-op.",
              "Use the existing seeded RNG consistently for pickup rolls, weighted selection and other gameplay-relevant random choices where repeatable test runs are requested. Keep cosmetic randomness separate. Audit red/blue rates on four difficulties without silently replacing tuning, including per-level drop overrides; expose observed drop frequencies in the developer panel. Verify no recursive Rain and all caps/expiry rules."
            ]
          },
          {
            "id": "continue-run",
            "title": "Phase 04 — Continue campaign & safe quit",
            "items": [
              "Add a Continue Run button for a single local campaign checkpoint at a safe board-start boundary. Store version, stable level ID, exact sequential/shuffle order, position, difficulty, banked score and carried lives; do not attempt to serialize a moving ball, effects or live collision state. On quitting mid-board, clearly state that the current board will restart from its checkpoint. On resume load the existing board and wait for deliberate launch.",
              "Update the checkpoint after advancing to the next board, never overwrite it with practice, custom, editor or dev play. Confirm before replacing an active run; invalidate on game over/completion or explicit abandon, handle unavailable storage honestly and prevent replay banking duplicate points. Old saves remain valid. No cloud sync is implied."
            ]
          },
          {
            "id": "records",
            "title": "Phase 05 — Per-level records & difficulty clarity",
            "items": [
              "Add separate per-level best score, active clear time, lives lost and completion marks by stable board ID and difficulty. Existing campaign completion uses one shared array even when the screen says cleared on the selected difficulty; preserve these legacy marks as historical/any-difficulty progress rather than pretending they were earned on every setting. Record new difficulty-specific clears separately. Keep campaign run scores, practice, shuffle, custom and playtest appropriately separated.",
              "Show a compact level-results breakdown (board score earned, elapsed active play, lives lost, new record). Add a simple local records screen with best scores and completion by difficulty; no online leaderboard, grind rewards or forced medals. Measure active play consistently and avoid duplicate records or dev/assist runs contaminating classic records."
            ]
          },
          {
            "id": "board-browser",
            "title": "Phase 06 — Visual campaign & custom board browser",
            "items": [
              "Replace the long text-only campaign list with a compact scrollable grid of clickable board thumbnails rendered from the actual map and existing BRICK_TYPES palette/sprite renderer. Show board number/name, completed state, selected difficulty record, and optional brick count. Cache tiny previews and render only visible cards as needed. In custom browsing add the same thumbnails, search, sort by name/recently edited, and favorite flag if desired.",
              "Keep Start Level 1, Shuffle Run and direct practice selection working exactly as before; do not introduce locks on currently selectable levels. Distinguish practice from a continued run clearly. On mobile show a usable two-column grid with scrolling and a full-size preview if clicked; preserve custom map names, IDs and stored data."
            ]
          },
          {
            "id": "control-options",
            "title": "Phase 07 — Controls, fullscreen & comfort options",
            "items": [
              "Retain zero-lag absolute mouse movement and existing relative touch mode. Add persisted keyboard speed and relative touch sensitivity controls with reset-to-current defaults, a real fullscreen button with graceful unsupported fallback and a compact pause/settings screen. Allow an optional dedicated mobile launch button so dragging cannot accidentally serve. Do not change normal physics, paddle dimensions or speed balance.",
              "Fit menus and HUD to landscape/portrait without stretching the 960x540 logical field; make controls reachable and ensure menus scroll on small screens. Clear held keys and queued launches on blur/visibility/pause/state transitions, ignore gameplay shortcuts while editing text, and verify focus-loss pause, fullscreen exit, mouse/touch/keyboard and deliberate resume."
            ]
          },
          {
            "id": "visual-audio",
            "title": "Phase 08 — Arcade impact, sound & background polish",
            "items": [
              "Refine current beveled bricks rather than replace the visual style: distinct damage cracks/pips for remaining metal HP, richer material highlights, more visible ball against each background and brief directional paddle/wall impact sparks. Keep existing lava/ember shockwaves and particle caps; add an optional combo/chain destruction visual count that does not alter scoring. Add low/normal/high effects settings including reduced flash, optional shake only if present or explicitly enabled, and configurable ball trail strength.",
              "Extend the existing synthesized material sounds with deeper low-end explosion thumps, short clean metal hits, satisfying chain pitch layering and restrained original optional arcade music. Add independent SFX/music volume sliders with mute, persist settings and avoid overlapping or clipping too many audio voices. Add 3–4 subtle dark background palettes/texture variants through BACKGROUNDS (e.g. industrial grid, deep space, brushed metal, crimson reactor), no collision changes. Keep board readability and bounded frame cost; honor reduced-motion/flash preference."
            ]
          },
          {
            "id": "editor-tools",
            "title": "Phase 09 — Faster level editor construction tools",
            "items": [
              "The existing editor already supports paint/drag lines, erase, flood fill, undo/redo, background, size, save/import/export and test play. Add horizontal/vertical symmetry painting, rectangle fill/outline, eyedropper, rectangular selection copy/paste and replace-one-material-across-selection. Use the same EditorModel/grid and one undo entry per gesture; preview transformations and clip safely at board edges.",
              "Add keyboard shortcuts that respect text fields, clear unsaved-changes indicator, confirmation before destructive resize/clear/leave, and an optional recoverable local draft. Preserve current playtest return-to-editor state. Add live required count/HP estimate and flag isolated required cells behind blockers without overstating flood-fill as proof of physical solvability. Ensure storage quota and failed imports are reported, not silently treated as saved."
            ]
          },
          {
            "id": "authored-drops",
            "title": "Phase 10 — Editor-defined bonus bricks & pickup placements",
            "items": [
              "Introduce optional per-cell guaranteed pickup metadata on otherwise existing brick types, allowing the editor to mark a brick with a specific blue/red pickup or leave it random/default. Show a small editor-only badge or optional readable in-game icon. When destroyed, a guaranteed drop replaces rather than stacks with the random roll; use the shared damage/drop pipeline and define how splash destroys handle it so the drop occurs at most once. Keep standard brick HP, score and collision unchanged.",
              "Extend level validation, editor snapshots, custom save/load, duplicate, JSON import/export and thumbnail preview with optional coordinate-keyed metadata. Validate IDs and bounds and respect pool limits, prevent stale metadata after erase/resize. Existing campaign and custom maps default to no authored drops. Supply a tiny test board demonstrating a guaranteed Magnet or Slice at a useful location without relying on random chance."
            ]
          },
          {
            "id": "two-bonuses",
            "title": "Phase 11 — Two optional new blue pickups",
            "items": [
              "Add just two optional bonus types through PICKUP_TYPES: Shield, a one-use short-lived safety net that rescues the last ball crossing the bottom and expires after one rescue or a modest duration; Cleanse, an immediate removal of active red timed effects (and their derived modifiers), with no refund of prior deaths or permanent Mouth bites/board descent unless explicitly configured. Shield must not cancel Sword or create extra lives, and lost individual multiballs must not consume it.",
              "Use distinct blue icons, cues, HUD durations and registry-driven Codex entries. Default these to an extended pickup pool or editor-authored maps, not the existing classic drop table, so no old board gets easier silently. Test life loss, effect stacking/expiry, multiball, reset and pause. Do not introduce inventory, activation slots or permanent upgrades."
            ]
          },
          {
            "id": "bonus-boards",
            "title": "Phase 12 — Small optional themed board pack",
            "items": [
              "Create a separate 8–12-board bonus pack, not a replacement or expansion of the original 40-level campaign. Focus on creative formations and satisfying routes: fire-chain spirals, checkerboard pockets, staggered metal ribs, angled corridor challenges using existing blockers, islands, low-density fast-clear patterns and a few deliberately authored pickup puzzles if Phase 10 exists.",
              "Reuse existing level definitions, background registry and custom/pack browser; use stable IDs and separate records. Keep a mix of short satisfying boards and moderate challenges, avoid long uniform layers of 5-HP chrome, and ensure every required brick is reachable using normal play without depending on lucky Slice/End drops. Add pack start/replay/shuffle using the existing run flow. No new story or boss mode."
            ]
          },
          {
            "id": "reliability",
            "title": "Phase 13 — Small technical reliability & offline acceptance",
            "items": [
              "Audit current source for narrow, reproducible issues before patching: spatial-grid queries must use board-local Y while checking live descended brick positions (review rockets, blast and ball query paths under Block Dropper); custom play must use selected difficulty consistently; seeded test drops should be reproducible; campaign progress wording and mode-specific scores should be accurate. Check all required cells for blocker isolation, including real side/top gaps and ball diameter, not merely whether one cell is reachable. Treat these as checks, not assumed confirmed bugs beyond inspected code.",
              "Bound imported dimensions before allocating cell grids; surface localStorage write failures and custom-map limits rather than silently truncating or claiming saved data. Preserve existing data. Test all 40 boards and custom import/export, simultaneous pickup/life loss, final-brick clear, multiball, high speed, pause/focus, restart, effects and playtest. Run JavaScript syntax check, actual browser startup/interaction smoke test and offline export reload; report unresolved issues honestly. Keep changes surgical, no engine rewrite."
            ]
          }
        ]
      }
    ],
    "updatedAt": "2026-12-09T23:29:00Z"
  },
  {
    "id": "pocket-parlour",
    "title": "Pocket Parlour",
    "category": "Puzzle",
    "planned": true,
    "file": null,
    "theme": "pocket-parlour",
    "description": "Planned collection of relaxing card, puzzle and tabletop mini-games, from configurable Pairs and jigsaws to solitaire, poker and classic logic games.",
    "summary": "Planned concept, not yet playable. One standalone, extensible game collection with a shared home menu, independent mini-game settings and saves, original reusable card and puzzle components, and relaxed offline play on mobile or desktop. Poker is fictional-chip practice only.",
    "contents": [
      {
        "title": "Proposed starter games",
        "items": [
          "Pairs — Configurable board sizes, themed matching sets, timed or relaxed play and local two-player.",
          "Jigsaw puzzles — Interlocking pieces, adjustable counts, built-in and custom images, trays and saved assembly.",
          "Cards — Klondike solitaire and Texas Hold’em against computer opponents using fictional chips only.",
          "Logic & board games — Sudoku, sliding puzzles, Tic-Tac-Toe and Connect Four."
        ]
      },
      {
        "title": "Proposed collection features",
        "items": [
          "Shared home menu — Categories, favorites, resume, settings and readable mobile-first layout.",
          "Reusable game modules — Deck, tile/grid, turn, scoring, input and persistence foundations.",
          "Personal progress — Independent saves, difficulty-specific records, optional seeded challenges and export/import."
        ]
      },
      {
        "title": "Optional later additions",
        "items": [
          "Card and tabletop classics — FreeCell, Spider, Pyramid, dominoes, dice games and more.",
          "Puzzle packs — Minesweeper, nonograms, word search, Mahjong solitaire, tangrams and additional jigsaw/memory packs."
        ]
      }
    ],
    "ideas": [
      {
        "id": "collection-foundation",
        "title": "Complete Mini-Game Collection",
        "description": "Nine ordered phases: shared foundations, eight initial mini-games and a polished offline collection.",
        "preamble": "Build Pocket Parlour as one standalone HTML/CSS/JS collection of independent casual card, puzzle and tabletop games for phones and desktop. Phase 1 creates the shell; later phases extend it rather than rewriting working games. Prioritize instant play, configurable difficulty/board sizes, reusable data-driven registries, offline operation and isolated saves. No real-money gambling, mandatory progression, online dependencies or new monetization. Use original assets, test affected modules, preserve existing rules and complete only the selected phase.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Shared collection shell and mini-game architecture",
            "items": [
              "Create a standalone responsive HTML/CSS/JS collection called Pocket Parlour (provisional title), with a welcoming home screen showing mini-game tiles, categories Cards, Puzzles, Logic, Board and Quick Play, search, favorites and recently played. Use a quiet, attractive tabletop aesthetic with soft lighting, readable typography, configurable light/dark theme and consistent buttons. Make portrait phone use a first-class experience and desktop layouts comfortable. Do not recreate the external Ben's Arcade launcher; this is the menu within one standalone game.",
              "Implement a registry GAME_CATALOG with stable ID, title, category, description, icon, supported modes, settings schema, version and module factory. Each game implements mount, start, pause/resume where applicable, serialize/restore, reset and dispose; only one game active, no orphan timers, handlers or animation loops. Shared game shell supplies Home, New Game, Help, Settings, Undo where supported, confirmation for destructive changes, score/time display, and accessible dialogs. Games own their rules and configurable settings; the shell never assumes every game has a timer or score.",
              "Build reusable services for seedable randomness/shuffle, versioned localStorage namespaces per mini-game, preferences, stats/results, input handling, sound, dialogs and scoped cleanup. No remote assets or accounts; work as a self-contained offline HTML export. Persist each game independently and allow Resume from home. Test switching a demo module repeatedly, resize/rotation, keyboard navigation and localStorage failure. Only complete the shell and a simple demo in this phase."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Reusable playing cards and tabletop components",
            "items": [
              "Create a reusable 52-card deck model with ranks, suits, stable card IDs, optional jokers, seeded Fisher-Yates shuffle, draw/deal/discard/recycle and configurable deck count. Separate model from view; support face up/down, card back variants, pip and court card artwork drawn with original SVG/CSS, readable suit symbols, high contrast, responsive sizes, accessible text and optional flip/deal animations. Include generic slots, stacks, piles, drag/drop with click-to-move alternative and a shared table layout.",
              "Add reusable grid/tile board, move history, turn controller, legal action highlighting, win/loss/result hooks and AI policy interface. Do not force cards and grid games to share incompatible rules. Add rule-independent helpers for move validation, undo snapshots and deterministic replay/testing. Include test fixtures for deck uniqueness, shuffling, dealing, pile moves and component disposal."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Pairs / Concentration — configurable memory game",
            "items": [
              "Implement classic matching pairs as the first complete mini-game: choose board dimensions 2×2, 3×4, 4×4, 4×6, 6×6, 6×8 and optional custom even-area sizes with sensible mobile limits. Select playing-card ranks/suits matched by defined pair IDs or themed picture packs (animals, shapes, foods, flags, etc. with original local symbols). Generate exactly two of each pair, seeded shuffle, flip two distinct face-down tiles, keep matches revealed, flip mismatches back after adjustable delay and lock input during resolution. Track moves, matches, time and best scores per settings.",
              "Offer relaxed untimed solo, timed challenge and two-player pass-and-play (matching grants another turn; highest pairs wins). Optional adjustable preview before start, reduced motion, sound and difficulty. Preserve full board and elapsed time on return to hub. Provide replay same seed and new board. Test odd dimensions rejected, duplicate IDs, fast taps, interrupted animations, last pair, resume and large boards on small screens."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Jigsaw puzzles — real interlocking pieces",
            "items": [
              "Add a reusable image/puzzle catalogue with original built-in landscapes, animals, still life, patterns and illustrations, plus optional local user image import (no upload to server; handle storage quota safely). Support 12, 24, 48, 80, 120 and higher piece counts only after profiling; configurable aspect-aware rows/columns, rotation on/off, edge-only filter, sorting tray, preview, ghost image toggle, adjustable snap tolerance and zoom/pan. Use matching deterministic curved tab/slot outlines shared by adjacent pieces, not only rectangular image slices.",
              "Render via Canvas 2D or efficient cached piece masks; drag pieces individually or in joined groups, snap correct neighbors only, support mouse/touch and keyboard-accessible selection/movement where feasible. Keep tray independent from board; prevent accidental loss outside viewport; provide fit-to-screen and optional auto-arrange of loose pieces. Completion requires correct assembly, not merely proximity to arbitrary grid cells. Save seed, positions, group relationships, rotation and image reference; warn if large custom images cannot persist. Test varied aspect ratios, exact complementary edges, group merges, touch zoom, reload and 120-piece performance."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Classic solitaire — Klondike",
            "items": [
              "Reuse card deck and piles to implement seven-column Klondike, four foundations, stock and waste; enforce alternating-color descending tableau moves and ascending same-suit foundations, kings in empty columns, stock draw-one or draw-three and configurable redeals. Allow valid sequences, reveal hidden card after move, drag or tap, undo, hint and optional auto-finish only when safe. Offer standard scoring or relaxed play, seeded daily-like local deals, random deals and optional curated solvable seeds; never guarantee random deals are solvable.",
              "Save exact pile state and move history. Test legal/illegal moves, stock recycle, empty columns, foundation return policy, undo of reveal and completion. Add rules page and per-variant stats."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Texas Hold'em poker — fictional chips only",
            "items": [
              "Implement local offline Texas Hold'em against 1–5 computer opponents with fictional non-purchasable chips only. No real money, deposits, cash-out, prize conversion, online betting or monetized random rewards. Use standard deck, dealer rotation, blinds, hole cards, flop/turn/river, check/call/fold/bet/raise/all-in, minimum raise rules, side pots, ties/split pots, showdown and elimination/rebuy for practice. Offer configurable starting stack, blinds, table size, AI difficulty and quick hand practice. Explain rules and hand rankings.",
              "Build pure reusable five-card evaluator and best-five-of-seven evaluator; test royal/straight flush, wheel straight, kickers, ties and full-house comparisons. AI may use only its own cards and public information; simple bounded equity estimates and personality parameters, no hidden-card cheating. Test heads-up blind order, short all-in not reopening action, multiway side pots, folded contributions, odd-chip allocation and chip conservation. Save only at safe deterministic checkpoints or serialize full turn state. Keep this optional card module separate from the other games."
            ]
          },
          {
            "id": "phase-7",
            "title": "Phase 7 — Sudoku and number logic",
            "items": [
              "Implement reusable grid and constraint validation for classic 9×9 Sudoku, plus optional 4×4 and 6×6 beginner modes. Generate seeded puzzles by removing clues from a valid grid and verifying a unique solution with bounded solver; offer easy/medium/hard based on logical techniques or clearly labeled approximate difficulty. Add pencil notes, digit input, undo/redo, optional conflict highlighting, hints explaining one next move, timer toggle and completion validation. Never reveal solution unless requested.",
              "Use reusable grid renderer, input and undo services. Support touch number pad, keyboard arrows/digits and high contrast highlighting. Save puzzle, entries, notes and seed. Test uniqueness, immutable clues, incorrect full boards, solver limits and resumed puzzles."
            ]
          },
          {
            "id": "phase-8",
            "title": "Phase 8 — Sliding puzzles and quick-play classics",
            "items": [
              "Add 8-puzzle/15-puzzle with 3×3, 4×4 and optional 5×5 boards, numbers or image mode; generate solvable scrambles by legal moves, track moves, optional timer, restart same board and preview. Add Tic-Tac-Toe as a separate registered module with local two-player and difficulty-based AI (perfect minimax on 3×3), plus Connect Four with local two-player and bounded AI. Each gets concise help, settings, undo policy and result reporting.",
              "Reuse tile grid, turn controller and seed helpers; don't combine the games into one monolithic conditional. Test win/draw detection in every direction, blocked moves, AI legal turns, rapid restarting and solvable scrambling."
            ]
          },
          {
            "id": "phase-9",
            "title": "Phase 9 — Collection polish, stats and offline release",
            "items": [
              "Add per-game profiles with best times/scores by rules/difficulty, completed puzzles, wins/losses, streaks only where useful and optional personal milestones; avoid a mandatory economy or unlocking basic games behind grind. Add daily seeded puzzles using local calendar date without implying online competition. Shared settings include sound, theme, reduced motion, text scale where feasible and confirmation. Offer export/import of versioned progress and settings with schema validation, no script execution, size limits and explicit replace/merge choices.",
              "Audit the full collection across desktop/mobile, keyboard/touch, menu navigation, pause/resume, back/restart, offline export and per-game save isolation. Verify inactive modules use no ongoing simulation; avoid large embedded image allocations and cap DPR/effects. Test each rules engine with edge cases, long sessions, rapid switching and corrupted storage. Add a developer-facing registration checklist demonstrating how to add a new mini-game without modifying existing game rules. No multiplayer server, ad integration or shared account required."
            ]
          }
        ]
      },
      {
        "id": "additional-classics",
        "title": "Optional Mini-Game Expansion Packs",
        "description": "Eight independent expansion directions after the foundation is complete; implement individual games in separate passes.",
        "preamble": "Extend the working Pocket Parlour collection using its shared module registry, card/grid components, settings, saves and menu. Keep existing games stable, register each new game independently, test its actual rules and support mobile and desktop. No real-money wagering or monetization. Implement only the selected expansion and preferably one mini-game per pass.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — More traditional card games",
            "items": [
              "Add independent modules for FreeCell, Spider Solitaire (one/two/four suit modes), Pyramid and Golf Solitaire through the existing deck, pile, legal move and save interfaces. Implement one at a time, test rule variants, undo and scoring; include concise rules and no mandatory unlocks."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Blackjack and draw poker",
            "items": [
              "Add optional fictional-chip blackjack and five-card draw against local AI, with clear rules, configurable practice settings and independent virtual balances. No real-money features. Reuse evaluator/deck and turn systems; test ace values, splits/doubles if supported and showdown."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Minesweeper and nonograms",
            "items": [
              "Add seeded Minesweeper with configurable dimensions/mine count, safe first click, flags, flood reveal and optional logic-only generation; add nonograms with clue generation, validated unique puzzles or curated boards, notes and hints. Reuse grids and independent saves."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Crosswords, word search and anagrams",
            "items": [
              "Add configurable word searches, anagram rounds and small curated crosswords using original local word lists/clues. Provide adjustable sizes, hints, accessible letter selection and deterministic replay. Validate word placement and answers."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Mahjong solitaire and tile matching",
            "items": [
              "Create original tile art and a layered Mahjong solitaire board with correct exposed-side/no-cover legality, undo, hint and solvable seeded layouts. Add a separate simple matching-link tile game if desired. Cache tile assets and test geometry."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Checkers, chess and reversi",
            "items": [
              "Add one classic board game per implementation pass with documented rules, legal move generation, local two-player, bounded computer search and optional hints. For chess include check, mate, castling, en passant, promotion and draws; do not claim full rules without tests."
            ]
          },
          {
            "id": "phase-7",
            "title": "Phase 7 — Dice and tabletop games",
            "items": [
              "Add Yahtzee-style five-dice scorecard, dominoes and optional backgammon as independent modules; local solo/AI or pass-and-play, correct scoring/legal moves, reusable dice and tiles, settings and test cases."
            ]
          },
          {
            "id": "phase-8",
            "title": "Phase 8 — Relaxing puzzle packs",
            "items": [
              "Expand jigsaw with image packs, higher piece counts after profiling, rotation challenges and custom image galleries; expand Pairs with additional matching themes, custom pack validation and larger boards. Add optional tangrams and color sorting as separate modules. Preserve all existing saves."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "voidworks",
    "title": "Voidworks",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "voidworks",
    "description": "Planned immersive first-person spaceship engineering and orbital worldbuilding game, starting with a realistic hangar bay and maintenance corridor.",
    "summary": "Planned concept, not yet playable. Begin with one high-fidelity industrial orbital hangar and connected corridor, proving realistic textures, believable lighting and performance-first modular 3D. Grow into physical ship repairs, diagnostics, modular ships, a career and a persistent near-future orbital dockyard with original factions and manufacturers.",
    "contents": [
      {
        "title": "Proposed first environment",
        "items": [
          "Hangar & corridor — True 3D walkable industrial space, utility room, observation nook and docked shuttle.",
          "Realistic visuals — Seamless PBR-style materials, trim sheets, decals, restrained lighting and original environmental details.",
          "Performance — Shared assets, instancing, room visibility, simple collision, quality presets and measured frame-time diagnostics."
        ]
      },
      {
        "title": "Proposed engineering gameplay",
        "items": [
          "Physical repairs — Inspect panels, remove and replace parts, use tools and test connected systems.",
          "Reusable components — Compatible sockets, faults, materials, ship layouts and job definitions.",
          "Career — Contracts, workshop expansion, maintenance and restoration."
        ]
      },
      {
        "title": "Proposed long-term worldbuilding",
        "items": [
          "Orbital shipyard — Streamed dock sectors, cargo areas, command rooms and walkable spacecraft.",
          "Living world — Original factions, ship manufacturers, ambient traffic, schedules and derelict recovery.",
          "Persistent company — Staff, parts logistics, bay management and future habitat expansion."
        ]
      }
    ],
    "ideas": [
      {
        "id": "immersive-shipyard-foundation",
        "title": "Core Immersive Shipyard Foundation",
        "description": "Six phases; Phase 1 is a detailed realistic hangar graphics and performance prototype. Complete before career expansion.",
        "preamble": "Build Voidworks as a standalone first-person true-3D browser experience with original, grounded near-future industrial sci-fi art and long-term orbital worldbuilding. Phase 1 creates a new visual prototype; later phases extend existing working code, assets, saves and controls without rewriting. Prioritize realistic materials, human scale, modular environment/ship/component catalogues, measured performance and bounded simulation. Complete only the selected phase; no giant station or full repair simulation during the initial visual test. Use original assets and explicitly report actual testing and export limitations.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — High-fidelity hangar bay and corridor — visual prototype",
            "items": [
              "Create a new standalone first-person true-3D HTML/CSS/JS sci-fi environment called Voidworks. This phase is a visual and performance proof, not a full game: one atmospheric orbital hangar (suggested approximately 45×28×15 m), a connected maintenance corridor, a small utility room and a raised observation/control nook accessible by stairs. Include a parked shuttle or partial ship hull, a clear human-scale reference and believable industrial architecture. Aim for grounded, near-future hard sci-fi in the spirit of The Expanse, using entirely original designs. Avoid cartoon low-poly appearance, bare flat-colored boxes, excessive neon, generic cyberpunk and an overfilled scene. Prioritize realistic materials, readable depth, cinematic composition and a sense of physical presence.",
              "Build a reusable kit of wall/floor/ceiling panels, corners, bulkheads, beams, door frames, stairs, handrails, grates, pipes, vents, cable trays, light fixtures, terminals, cargo crates and structural ship pieces. Define shared module dimensions and anchors, stable asset IDs, material slots, bounding boxes, simple colliders, optional interaction anchors and LOD variants. Use repeatable world-space or correctly scaled UVs; avoid visibly stretched textures on long walls or pipes. Build rooms from declarative module placements and keep definitions separate from placement data. Use geometry for silhouette, substantial bevels, recessed panels and close-up features; bake tiny fasteners, seams, scratches and fine grooves into textures. Keep sufficient detail near eye level and reduce detail on distant high ceilings.",
              "Create original seamless tileable material maps rather than coloring every box with a flat material. Use seeded procedural Canvas textures or locally embedded original image assets for brushed steel, painted industrial metal, dark rubber, worn deck plates, grating and concrete/composite surfaces. Create paired base-color, roughness and normal/bump maps where the renderer supports them, with physically plausible variation; use sRGB only for color textures and linear data for normals/roughness. Use a shared material/texture registry, repeat UVs with matching texel density, mipmaps and reasonable anisotropic filtering. Generate small 256–512 px textures for secondary surfaces, 512–1024 px for main close-up surfaces, and a higher-resolution shared atlas only if profiling justifies it. Use trim-sheet UV strips for edges/frames and a small reusable decal atlas for numbers, hazard stripes, labels, wear and grime. Avoid huge whole-room images, one material per object, heavy procedural noise evaluated every frame, or remote texture downloads. Test seams and scale at close range, with varied panel instances using shared materials and subtle palette variation.",
              "Use a physically based WebGL renderer (e.g. Three.js if supported), actual perspective camera and real geometry. Set up balanced ambient/hemisphere lighting, a few carefully positioned area-like or spot lights, emissive fixtures, subtle baked-style AO/contact darkening and a shared static low-resolution environment reflection source where helpful. Use tone mapping, sensible exposure, controlled roughness/metalness, realistic contrast, dark but navigable corners, white/amber industrial lights and occasional warning accents. Emissive strips are not automatically real light sources: pair only selected fixtures with actual lights. Limit dynamic shadow casters and shadow lights (start one, increase only if justified); use static shadows or approximate AO for repeated structures. Avoid real-time global illumination, screen-space reflections, expensive volumetrics, many dynamic lights and mandatory bloom. Optional inexpensive bloom/fog only on higher presets. Let the window/control nook reveal a static orbital view with stars and a planet, using inexpensive background geometry/skybox; no simulated universe.",
              "Render repeated identical mesh/material pairs through instancing; merge static geometry per room and material where appropriate, without merging the entire station into one uncullable mesh. Use separate room/sector groups and precomputed bounds, camera frustum culling and conservative room/doorway visibility as appropriate. Keep simple box/capsule collisions in a local spatial index, avoid per-triangle mesh collision and physics for decoration. Use a fixed-step player movement/collision loop with swept movement or substeps; responsive mouse pointer lock, WASD, optional sprint, collision sliding, sensible eye height and stair handling, pause/resume and sensitivity/FOV settings; provide optional touch controls. No combat, NPCs, moving spacecraft simulation, repair jobs or open-world systems in Phase 1.",
              "Add subtle original ambient sound with engine/ventilation hum, distant metal creaks, occasional synthesized announcement tones and material-specific footsteps; audio unlock on interaction and independent sound controls. Implement one reusable raycast interaction with a small prompt, one functional door and one inspectable console. Only active door/interaction updates should run. Include an optional small graphics/performance overlay: FPS and frame-time distribution, renderer draw calls, triangles, visible room groups/instances, texture estimates, active lights and quality settings. Profile a repeatable walk through the hangar, corridor and observation nook including worst-case views; aim for steady 60 FPS at 1080p on a GTX 1080-class desktop, with lower presets for less powerful devices. Report actual measured results and device, never claim target met without testing. Add low/medium/high presets controlling DPR cap/render scale, shadows, detail distance and optional effects; keep collision and layout identical. Avoid unbounded allocations, repeated texture generation and per-frame creation of meshes/materials.",
              "Deliver a polished playable environment, not a technical demo full of debug UI. Include an initial title/start screen, pause, settings, reset position and simple controls guide. Keep dependencies embedded where possible; explicitly test the Perchance export as a standalone HTML file and report if the renderer requires network access. Separate player, materials, geometry catalog, scene/room data, renderer, audio, interactions and diagnostics so future ships and rooms can reuse them. Acceptance: walk uninterrupted through all four spaces, inspect close-up materials and distant views, no obvious seams/z-fighting, no collision leaks, stable visual scale, working door/console, no broken controls after pause/resize; include measured frame metrics and identified bottlenecks. Stop here: no additional locations or repair gameplay until the visual and performance foundation is accepted."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Interaction and inspection foundation",
            "items": [
              "Extend the reusable interaction registry with doors, access panels, lockers, consoles, switches and equipment ports; use raycast reach/visibility, contextual prompts and explicit state transitions rather than one script per prop. Add inspect mode, object labels, simple tool slots and opening/closing animations. Only update active objects; preserve scene batching for static pieces.",
              "Add original station signage, dock status, maintenance notes and a simple job-board mockup; make interfaces feel integrated into the environment, avoid excessive HUD. Add semantic tags for object size, mounting, ports, interaction types and material. Test overlapping interactions, blocked reach, repeated door transitions and persistence hooks."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Machinery and repairable component catalogue",
            "items": [
              "Create data-driven models for relays, fuses, conduits, pumps, batteries, filters, valves, control boards and thruster subassemblies with stable type IDs, visual variants, size, condition, sockets, compatibility, installation state and fault definitions. Assemble equipment from shared geometry, textures and interaction anchors; avoid separate bespoke meshes/scripts for every variant.",
              "Separate component instances from machine definitions and connection topology. Only simulate connected relevant systems using event-driven dirty updates; use simple readable status outputs and reusable inspection panels. Build one test bench with several swappable parts and validate type compatibility and missing components."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — First physical repair job",
            "items": [
              "Add a small docked shuttle with a removable access hatch and a few reachable systems. Create a first contract: inspect, identify blown fuse or disconnected cable, replace/reconnect it, test a coolant valve and verify machine operation. Show visible physical state changes and clear completion criteria; no generic click-to-fill progress bars.",
              "Implement a small inventory with part IDs and mounting slots, safe undo/reset for the test job, repair validation and a job summary. Preserve the existing hangar visual quality and keep simulated equipment limited to the active job."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Atmosphere, sound and material refinement",
            "items": [
              "Review actual frame diagnostics and close-up screenshots before adding detail. Add material variants, refined decals, local sound zones, subtle machinery movement, bounded sparks/steam and door/footstep sounds. Reuse atlases and instanced assets; add expensive effects only behind a quality preset.",
              "Improve believable scale and transitions between brightly lit work areas and quieter corridors. Ensure navigation remains readable. Compare the same repeatable route before/after at all presets; keep visual changes if they meet the measured budget."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Persistent environment and reliable export",
            "items": [
              "Version the local save schema for player location, settings, interactable state, parts, job state and completed tasks; save only state deltas rather than complete geometry. Validate schema and provide reset/backup/export/import with safe limits. Keep deterministic stable room/entity IDs.",
              "Test reload mid-job, missing parts, invalid saves, blocked spawn positions, offline export, audio initialization, mobile/desktop controls and long sessions. Document actual renderer dependencies and performance. Gate the larger career on the accepted scene and stable persistence."
            ]
          }
        ]
      },
      {
        "id": "ship-repair-career",
        "title": "Ship Repair Career Expansion",
        "description": "Six phases for physical tools, diagnostics, modular ship interiors and a working repair career.",
        "preamble": "Build Voidworks as a standalone first-person true-3D browser experience with original, grounded near-future industrial sci-fi art and long-term orbital worldbuilding. Phase 1 creates a new visual prototype; later phases extend existing working code, assets, saves and controls without rewriting. Prioritize realistic materials, human scale, modular environment/ship/component catalogues, measured performance and bounded simulation. Complete only the selected phase; no giant station or full repair simulation during the initial visual test. Use original assets and explicitly report actual testing and export limitations.",
        "phases": [
          {
            "id": "phase-7",
            "title": "Phase 7 — Physical toolset and work actions",
            "items": [
              "Add reusable scanner, wrench, repair torch, cable tool and diagnostic tablet, with tool compatibility and visible feedback. Interactions include access, unfasten, disconnect, remove, install and test. Use simplified fictional engineering and avoid tedious repetitive clicks. Reuse component sockets and inventory."
            ]
          },
          {
            "id": "phase-8",
            "title": "Phase 8 — Diagnostic gameplay and connected faults",
            "items": [
              "Model fictional power, coolant and signal connections as bounded graphs; derive system status from installed parts, faults and switches. Add diagnostic readings, isolate/test actions, fault clues and repair verification. Avoid continuous full-network recomputation; update dirty subsystems and use deterministic test cases."
            ]
          },
          {
            "id": "phase-9",
            "title": "Phase 9 — Modular walkable ship interiors",
            "items": [
              "Create reusable ship-room and corridor kits that share station materials and props, with ship class definitions, room placement, sockets, entry points and component layouts. Add two original ship designs with engineering and cargo areas. Load ship interiors as independent sectors when needed; preserve spatial continuity and stable IDs."
            ]
          },
          {
            "id": "phase-10",
            "title": "Phase 10 — Contract catalogue and varied repairs",
            "items": [
              "Add routine repairs, inspections, emergency failures, salvage refits and restoration contracts using shared objectives, fault templates, ship classes, rewards and difficulty. Seed faults with validation so repairs are solvable; clearly show completion and optional work. No need for new code per individual job."
            ]
          },
          {
            "id": "phase-11",
            "title": "Phase 11 — Workshop career and expansion",
            "items": [
              "Add fictional credits, parts storage, supplier orders, unlockable tools and workshop bays; balance toward meaningful progression rather than grind. Use data-driven catalogues, transparent costs and no real-money purchases. Keep walking and physical repair central."
            ]
          },
          {
            "id": "phase-12",
            "title": "Phase 12 — Advanced engineering systems",
            "items": [
              "Expand linked fictional power, propulsion, cooling, life support, navigation and hull integrity with reusable subsystem definitions and failure propagation bounded by events. Add pressure-test and restart procedures, safety interlocks and complex repairs. Profile larger ships; avoid full fluid/thermal simulation, uncontrolled physics or unnecessary updates."
            ]
          }
        ]
      },
      {
        "id": "orbital-worldbuilding",
        "title": "Orbital Worldbuilding & Long-Term Expansion",
        "description": "Six phases for a large, grounded persistent orbital world built from the accepted foundations.",
        "preamble": "Build Voidworks as a standalone first-person true-3D browser experience with original, grounded near-future industrial sci-fi art and long-term orbital worldbuilding. Phase 1 creates a new visual prototype; later phases extend existing working code, assets, saves and controls without rewriting. Prioritize realistic materials, human scale, modular environment/ship/component catalogues, measured performance and bounded simulation. Complete only the selected phase; no giant station or full repair simulation during the initial visual test. Use original assets and explicitly report actual testing and export limitations.",
        "phases": [
          {
            "id": "phase-13",
            "title": "Phase 13 — Orbital dockyard sectors and streaming",
            "items": [
              "Expand to multiple bays, service tunnels, workshops, cargo zones and command spaces using the original modular kit. Define a sector/portal graph with async staged loading and bounded asset caches, conservative visibility and independent state persistence. Keep nearby sectors detailed and distant sectors inactive; profile walking through boundaries and large sightlines. No entire-station simulation."
            ]
          },
          {
            "id": "phase-14",
            "title": "Phase 14 — Factions, manufacturers and believable worldbuilding",
            "items": [
              "Create original near-future factions, corporate operators, independent crews and ship manufacturers with coherent material palettes, equipment standards, history, signage and ship variants. Use reusable data and compatible sockets rather than duplicating every mesh. Add station directories, logs and contract context; avoid copying names or assets from The Expanse."
            ]
          },
          {
            "id": "phase-15",
            "title": "Phase 15 — Living station and orbital traffic",
            "items": [
              "Add background traffic represented by lightweight distant models or impostors, dock schedules, announcements and optional sparse crew NPCs. Simulate offscreen movement and jobs as coarse state/timestamps, not full physics/AI. Use local active-sector agents and budgeted updates only; ensure ambient life does not compromise frame pacing."
            ]
          },
          {
            "id": "phase-16",
            "title": "Phase 16 — Derelict recovery and restoration",
            "items": [
              "Add abandoned or purchased spacecraft with staged damage surveys, reusable repair tasks, salvage inventory and restoration milestones. Use separately loaded ship instances and sparse condition records. Support rebuilding ships into operational or resale condition; no mandatory combat or universe-scale flight yet."
            ]
          },
          {
            "id": "phase-17",
            "title": "Phase 17 — Shipyard company and station economy",
            "items": [
              "Add staff, parts procurement, bay scheduling, repair contracts, revenue and operating costs with a compact optional management interface. Offscreen jobs advance through discrete events and deadlines; keep the player free to personally perform work. Ensure all systems connect to the existing component and contract catalogues."
            ]
          },
          {
            "id": "phase-18",
            "title": "Phase 18 — Persistent orbital world and long-term expansion gate",
            "items": [
              "Connect repair, career, multiple dockyard sectors, traffic, factions and restoration into a cohesive persistent world. Establish data-driven station/ship templates, optional travel between separately loaded locations and a roadmap toward larger space habitats, without requiring a seamless solar system. Profile worst-case scenes, memory, loading, save migration and long sessions before expanding. Preserve realistic grounded art direction and the personal engineering loop."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "rural-driving-simulator",
    "title": "Rural Driving Simulator",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "rural-driving-simulator",
    "description": "Planned grounded 3D driving simulator: explore quiet country roads, rolling fields and woodland at your own pace.",
    "summary": "Planned concept, not yet playable. Start with a realistic-feeling browser driving prototype rather than a racing game. Develop believable steering, braking, suspension, vehicle weight and cockpit presentation on a small rural road network. Prioritize GPU-assisted rendering, reusable vehicle and environment systems, and measured frame pacing before adding content.",
    "contents": [
      {
        "title": "Proposed driving foundation",
        "items": [
          "Vehicle handling — Tunable steering, acceleration, brakes, traction, suspension and a comfortable cockpit/chase camera.",
          "Rural setting — Winding paved and gravel roads, gentle hills, fields, fences, woodland and scattered farm buildings.",
          "Performance — True WebGL 3D, reusable geometry/materials, instanced scenery, quality presets and repeatable drive benchmarks."
        ]
      },
      {
        "title": "Proposed later direction",
        "items": [
          "Relaxed exploration — Free driving without racing timers or compulsory competition.",
          "Reusable foundation — Vehicle definitions, road and terrain queries, controls and collision suitable for later driving games."
        ]
      }
    ],
    "ideas": [
      {
        "id": "rural-driving-foundation",
        "title": "Core Rural Driving Prototype",
        "description": "Three focused foundation passes to evaluate realistic-feeling browser driving before expanding the game.",
        "preamble": "Build a standalone true-3D WebGL rural driving simulator with original assets, a grounded driving feel and measured performance. Start with a small playable prototype; subsequent phases extend it rather than rewrite it. Preserve working controls, saves and offline behavior. No racing career, large traffic simulation or sprawling map in the foundation. Complete only the selected phase.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Vehicle handling and test road",
            "items": [
              "Create a playable small rural test circuit with one fictional ordinary road car, keyboard/touch controls, acceleration, braking, reverse and speed-sensitive steering. Use tunable simplified vehicle dynamics, traction, suspension response and stable collision; prioritize believable low-speed handling over racing speed.",
              "Add cockpit and chase cameras, speedometer, engine/road audio, reset and handling test presets. Use true GPU-assisted WebGL rendering, simple terrain and a repeatable drive benchmark with real frame times."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Rural environment and reusable roads",
            "items": [
              "Extend the test scene with connected winding paved/gravel roads, gentle slopes, fields, hedges, trees, fences and a few farms. Use reusable road profiles, terrain and scenery registries, material/surface tags, stable placement, instancing and shared assets; keep the map modest.",
              "Connect surface grip/audio and vehicle collision to the same road/terrain data. Add quality presets and compare identical test routes at each setting."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Driving feel and prototype acceptance",
            "items": [
              "Refine camera damping, steering sensitivity, braking, suspension response, engine sounds and low-speed maneuvering. Add optional day/night or weather preview only if the measured budget allows.",
              "Validate hills, corners, gravel, collisions, reset, touch, offline export and repeatable frame-time measurements. Preserve the reusable driving foundation for future vehicle-enabled games."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "marble-ascension",
    "title": "Marble Ascension",
    "category": "Action",
    "planned": true,
    "file": null,
    "theme": "marble-ascension",
    "description": "Planned 3D marble platformer: roll, leap and race across colorful suspended obstacle courses with real momentum, gems and power-ups.",
    "summary": "Planned concept, not yet playable. A modern original Marble Blast Gold-inspired arcade platformer built around a satisfying physics-driven marble, precision obstacle courses and fast time trials. First perfect the handling and reusable construction kit, then build a 100-level campaign and an integrated custom-course editor.",
    "contents": [
      {
        "title": "Proposed core gameplay",
        "items": [
          "Marble physics — Momentum, angular rotation, slopes, traction, jumping, bouncing and limited air steering.",
          "Camera and controls — Independent third-person orbit, camera-relative movement and instant restart.",
          "Time trials — Collect required gems, unlock the finish and improve personal bests and medal times."
        ]
      },
      {
        "title": "Proposed level toolkit",
        "items": [
          "Modular geometry — Platforms, ramps, curved banks, narrow bridges, walls, pillars and stepping stones.",
          "Power-ups — Super jump, speed, bounce, shock absorption, gliding, time bonuses and gravity modifiers.",
          "Hazards — Moving platforms, bumpers, fans, trapdoors, mines, elevators and material-dependent traction."
        ]
      },
      {
        "title": "Proposed campaign and longevity",
        "items": [
          "100 original courses — 20 beginner, 25 intermediate, 30 advanced and 25 expert stages, introduced gradually.",
          "Presentation — Polished marbles, beveled colorful geometry, atmospheric skies, reactive audio and performance settings.",
          "Level creation — Integrated 3D editor, themed courses, ghost runs and portable JSON sharing."
        ]
      }
    ],
    "ideas": [
      {
        "id": "marble-core-foundation",
        "title": "Major Plan 1 — Core Game Foundation",
        "description": "Six ordered passes: perfect physics and camera first, then build a reusable course kit and polish.",
        "preamble": "Build Marble Ascension as an original standalone true-3D WebGL browser marble platformer inspired by Marble Blast Gold, Marble Blast Ultra and Marble It Up! Use original assets, courses and audio; do not copy proprietary content. Phase 1 creates the game; later phases extend the existing working foundation without rewriting it. Prioritize satisfying physically simulated marble handling, reusable data-driven level objects, fast restarts, GPU performance and reliable offline export. Preserve settings, records and stable IDs. Complete only the selected phase; no RPG currencies, shops or unrelated systems.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — 3D rendering and marble physics",
            "items": [
              "Create a high-quality playable standalone true-3D browser game using GPU-accelerated WebGL (prefer Three.js with a reliable standalone export). Build an attractive floating test course with beveled geometry, tiled/checkerboard materials, atmospheric sky, soft shadows and a polished patterned marble whose rotation is visible. Keep rendering and physics separate.",
              "Implement a physically simulated rolling sphere: linear and angular velocity, momentum-based acceleration/deceleration, rolling resistance, gravity on slopes, friction, restitution, stable grounded jump, limited airborne control and convincing impacts. Use a fixed physics timestep (prefer 120 Hz if measured performance permits), interpolated rendering, swept-sphere/continuous collision or equivalent robust substepping, and stable contact resolution on seams, walls, edges, ramps and corners. Do not use scripted fake rolling or frame-dependent motion.",
              "Implement independent third-person orbital camera: WASD camera-relative movement, mouse orbit, Space jump, R instant restart, adjustable sensitivity, responsive damping and camera collision avoidance. Do not auto-turn with every change of marble direction. Keep upcoming obstacles visible.",
              "Separate physics, input, camera, rendering, geometry constructors, surface materials, level definitions, collectible and start/finish triggers, audio and game state. Use consistent units, construction grid, stable IDs and structured data. Match rendered and collision shapes; prepare reusable flat platform, wall, ramp, curved ramp, bridge, pillar and narrow beam constructors.",
              "Create one substantial authored test playground: start pad, long acceleration/braking straight, gentle/steep inclines, narrow elevated bridge, short/long gaps, stepping platforms, banked corners, bowl depression, collision walls, high drop, normal/ice/high-friction/bouncy surfaces, gems and finish. Make the route achievable with the actual physics. Reset quickly on falling out of bounds.",
              "Add a collapsible developer panel for FPS, actual physics rate, velocity/angular velocity, grounded state, current surface, position and contact normal. Add adjustable gravity, acceleration, friction, rolling resistance, jump impulse, bounce, controlled speed and air steering with reset-to-default. Include a minimal timer, gem counter, restart, pause, graphics settings and responsive rolling/jump/landing/gem audio.",
              "Measure frame times and physics cost; reuse meshes/materials, avoid per-frame allocations and irrelevant collision tests. Check slopes, ledges, high-speed impacts, seams, 30/60/120 FPS rendering, restarting and offline export. Do not add a campaign yet; refine movement until the owner approves the handling."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Modular construction system",
            "items": [
              "Extend the existing geometry catalogue with reusable rectangular and shaped platforms, sloped wedges, banked and curved ramps, quarter-pipes, bowls, bridges, rails, walls, narrow beams, steps and pillars. Expose position, dimensions, rotation, material and collision parameters in level data; avoid bespoke level-specific physics code.",
              "Add shared surface presets (standard, ice, oil, grippy, rubber and sand) with visible cues, consistent traction, restitution, rolling resistance and audio. Validate collision/render correspondence, seams, steep transitions and varied marble speeds. Cache common geometry and materials."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Level framework",
            "items": [
              "Implement a versioned course registry with stable level IDs, start pose, finish trigger, required gems, optional time targets, out-of-bounds bounds, object list and metadata. Build shared loading/reset lifecycle and a simple level selector. Finish must remain locked until all required gems are collected.",
              "Implement a fair timer, pause behavior, instant restart, retry after falling, completion screen, personal bests and local save/settings schema. Add a few small original training courses to verify the registry; keep campaign batches for Plan 2. Validate restart, reload and no stale entities or collectibles."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Power-up framework",
            "items": [
              "Create reusable pickup definitions and state/effect handlers with clear icons, audio, activation rules and expiration. Implement super jump, super speed, super bounce, shock absorber and glider/gyrocopter as original equivalents; add time bonus pickup and gravity-direction modifier as immediate effects, not inventory items.",
              "Make jump/speed impulses compatible with collision and caps, gliding with gravity, and gravity changes with contact normals, camera-relative input and restart. Clearly communicate active effects and durations. Add a focused demonstration course and test conflicting pickups, reset and finish."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Interactive obstacles",
            "items": [
              "Implement reusable moving platforms, lifts, rotating platforms, fans, bumpers, tornado-like wind hazards, trapdoors, knockback mines, pistons, conveyors and boost pads. Use data-driven paths, timings, speeds, triggers and force parameters with clear anticipation cues.",
              "Handle moving-surface relative velocity, platform carry, jump inheritance and safe collision resolution; keep fixed-step behavior deterministic where possible. Test mixed obstacles, repeated retries, high-speed contacts and gravity interactions in an authored obstacle laboratory."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Visual and audio polish",
            "items": [
              "Refine original art with beveled edges, patterned materials, readable color-coded hazards, glossy glass/metal marbles, reflective gems, sky gradients and distant clouds. Add restrained particles, contact shadows and optional quality presets. Keep all collision silhouettes clear.",
              "Add rolling audio based on surface and speed, impact intensity, wind, pickup, timed power-up and completion feedback, independent volume controls and accessible contrast/feedback. Validate the whole foundation on desktop and touch-ready layouts; benchmark frame-time stability, memory, resets and standalone export before Plan 2."
            ]
          }
        ]
      },
      {
        "id": "marble-complete-campaign",
        "title": "Major Plan 2 — Complete Campaign",
        "description": "Build 100 original handcrafted levels across four difficulty tiers, then polish progression and replayability.",
        "preamble": "Build Marble Ascension as an original standalone true-3D WebGL browser marble platformer inspired by Marble Blast Gold, Marble Blast Ultra and Marble It Up! Use original assets, courses and audio; do not copy proprietary content. Phase 1 creates the game; later phases extend the existing working foundation without rewriting it. Prioritize satisfying physically simulated marble handling, reusable data-driven level objects, fast restarts, GPU performance and reliable offline export. Preserve settings, records and stable IDs. Complete only the selected phase; no RPG currencies, shops or unrelated systems. Complete and validate Plan 1 before beginning campaign production. Do not change core physics just to make a particular level work; author levels for the accepted handling.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Beginner campaign — 20 levels",
            "items": [
              "Author 20 distinct short courses teaching rolling, stopping, slopes, jumping, gems, narrow paths, surface differences and individual power-ups one at a time. Use data-driven level definitions and existing shared components. Provide contextual tutorial hints only as needed.",
              "Give each course a unique layout/name, clear finish and measured completion targets. Playtest every course for valid gem routes and attainable jumps; no blind drops or impossible obstacles. Unlock sequentially and preserve personal records."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Intermediate campaign — 25 levels",
            "items": [
              "Add 25 original courses combining precision, speed control, multiple jumps, moving platforms, banks, slippery surfaces and power-up timing. Introduce optional faster routes, multiple elevations and varied silhouettes; avoid repeating the same rectangular layout.",
              "Gradually raise difficulty without abrupt spikes. Set achievable qualification and medal targets from representative runs; verify every stage has a safe intended route and fast restart."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Advanced campaign — 30 levels",
            "items": [
              "Add 30 demanding courses with multi-stage routes, moving hazards, tight landings, long momentum jumps, gravity changes and combined power-ups. Include a mix of short technical challenges and longer traversal puzzles.",
              "Use clear visual landmarks and telegraphs; check gravity/camera orientation, checkpoint policy (if introduced for long stages, separate assisted records), fair route timing and reliable reset. Reuse existing object families rather than hardcoding exceptions."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Expert campaign — 25 levels",
            "items": [
              "Author 25 mastery courses emphasizing controlled momentum, chained precision jumps, complex moving machinery, alternate gravity and sophisticated route planning. Conclude with a distinctive multi-section final course testing all major mechanics.",
              "Verify every stage is genuinely finishable without exploits and every target time attainable. Provide a satisfying campaign completion screen while leaving all levels replayable."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Progression and replayability",
            "items": [
              "Finish campaign selection and difficulty unlocks, bronze/silver/gold or equivalent medal thresholds, personal bests, completion percentages and achievement milestones. Unlock original cosmetic marble skins through skill milestones without changing physical properties.",
              "Add a concise statistics view and quick retry/next-course flow. Version progression and keep existing records across updates; validate all 100 level IDs, unlock gates, target times, restart and save/reload. No grind-based upgrades or currency."
            ]
          }
        ]
      },
      {
        "id": "marble-editor-longevity",
        "title": "Major Plan 3 — Level Editor and Longevity",
        "description": "Create an integrated reusable level editor, themed content, ghost racing and portable custom-course sharing.",
        "preamble": "Build Marble Ascension as an original standalone true-3D WebGL browser marble platformer inspired by Marble Blast Gold, Marble Blast Ultra and Marble It Up! Use original assets, courses and audio; do not copy proprietary content. Phase 1 creates the game; later phases extend the existing working foundation without rewriting it. Prioritize satisfying physically simulated marble handling, reusable data-driven level objects, fast restarts, GPU performance and reliable offline export. Preserve settings, records and stable IDs. Complete only the selected phase; no RPG currencies, shops or unrelated systems. Build on the stable Plan 1 level registry and object catalogue. Preserve existing authored campaign levels and progression; custom content has separate records.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Integrated 3D level editor",
            "items": [
              "Create an in-game editor using the same runtime geometry/object registry: orbit/pan camera, grid snapping, select/place/move/rotate/resize/duplicate/delete, multi-select where practical, undo/redo and clear inspector. Include start and finish markers, gems and surface assignment.",
              "Use versioned level data and stable object IDs, not generated mesh dumps. Provide instant test play and return to editing without losing work, safe autosave/drafts, validation of required objects and sample editable courses. Keep game and editor controls separate."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Advanced object configuration",
            "items": [
              "Expose platform path points, travel speed, dwell, rotation, triggers, timing, force directions, gravity volumes, pickup behavior and material presets through reusable inspectors and visual handles. Provide preview/play controls for motion and hazard timing.",
              "Validate property ranges, references and missing assets; prevent invalid physics values and duplicate IDs. Add reusable templates/prefabs and copy/paste of groups, keeping test-play resets independent from edit state."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Environmental themes",
            "items": [
              "Add original interchangeable theme packs: sky gardens, industrial factory, outer space, crystal cavern and futuristic city. Give each distinct skies, materials, lighting, set dressing and audio ambience while preserving visible gameplay signals and matching colliders.",
              "Use shared material/geometry caches, instancing, quality settings and non-colliding decorative props. Add a handful of original showcase courses and editor theme selection; never make a purely visual theme alter physics unexpectedly."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Replay and ghost racing",
            "items": [
              "Record versioned runs using fixed-step input samples or compact position/orientation snapshots with timestamps, course version and physics version. Display a translucent non-colliding personal-best ghost; support pause, restart and disabling ghosts.",
              "Add replay viewing and clear split/delta display where practical. Avoid treating obsolete records as comparable after course/physics changes; test timing consistency, storage bounds and performance. No online leaderboard required."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Custom level sharing",
            "items": [
              "Implement portable JSON import/export with version, title, author label, theme, object definitions and parameters. Validate schema, size, object count, references and finite numbers; never execute imported code. Provide useful errors, migrations and recovery for unknown objects.",
              "Create a custom level library with previews, tags, edit/duplicate/delete/play, separate records and sample shareable courses. Test malformed imports, round trips, storage limits, offline export and clean startup. No backend or multiplayer dependency."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "sector-dominion",
    "title": "Sector Dominion",
    "category": "Strategy",
    "planned": true,
    "file": null,
    "theme": "sector-dominion",
    "description": "Planned turn-based sci-fi conquest: command armies on an angled territorial map, develop regions and resolve battles through animated casualty bars.",
    "summary": "Planned concept, not yet playable. A Total War-inspired strategic campaign focused on territory control, raising armies, movement, economic development and rebuilding after battles. Begin with a visually compelling but deliberately small prototype: an angled interactive sci-fi world map, original factions, adjacent territories, army composition and a quick visual auto-resolver that shows breaking force bars, casualties, retreats and capture results. Expand the campaign systems before considering a separate optional real-time battle mode. Sci-fi is the provisional theme; keep the underlying campaign data independent of the art direction.",
    "contents": [
      {
        "title": "Proposed campaign map",
        "items": [
          "Angled strategic map — A large readable world with irregular contiguous territories, colored borders, terrain, settlements, region labels and army markers.",
          "Turn-based conquest — Select armies, move between adjacent regions, invade, defend borders and end turns.",
          "Faction ownership — Capture territories, identify front lines and follow rival expansion."
        ]
      },
      {
        "title": "Proposed armies & combat",
        "items": [
          "Army composition — Recruit infantry, armor, ranged/support and specialist units with different roles and strengths.",
          "Visual auto-resolve — Compare formations through segmented strength bars, animated losses, brief camera shake and clear winner/retreat results.",
          "Persistent casualties — Surviving formations return to the map with actual remaining strength; rebuild and reinforce before advancing."
        ]
      },
      {
        "title": "Proposed territory management",
        "items": [
          "Economy & recruitment — Regions supply income, production, manpower and strategic bonuses.",
          "Strategic choices — Invest in recruitment, defenses, recovery and valuable locations.",
          "Campaign foundation — Reusable rules, faction data, battle interfaces and saves; no real-time tactical combat in the initial version."
        ]
      }
    ],
    "ideas": [
      {
        "id": "grand-campaign-foundation",
        "title": "01 — Grand Campaign Foundation (start here)",
        "description": "Twelve ordered passes. Phases 1–4 retained; complete VISUAL1A–D (4.1–4.4) next to establish the reference-inspired campaign map and premium UI, then continue Phases 5–8 for combat, AI and acceptance.",
        "preamble": "Build Sector Dominion as a standalone turn-based sci-fi grand strategy browser game, inspired by the campaign-map experience of Total War, with original assets and factions. Phase 1 creates a compact playable prototype; all following phases extend the existing game rather than rewriting it. Use a genuine angled 3D or coherent isometric-style interactive territorial map, reusable data registries, clear visual feedback and a responsive interface. Keep the initial scope barebones, readable and easy to inspect. No real-time tactical battlefield or expensive per-soldier simulation; battles resolve through a fast deterministic aggregate simulation and an animated presentation of its results. Preserve existing controls, rules, stable IDs, saved campaigns, offline export and performance; implement only the selected phase, report actual tests and fix regressions before expanding. Keep rules separate from rendering and theme assets so future medieval-fantasy variants or real-time battle modules can reuse the campaign framework.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Barebones angled conquest prototype",
            "items": [
              "Create the first standalone playable slice, not a giant full game: one fictional sci-fi continent with approximately 18–24 irregular contiguous territories, three original factions, a player army and a few rival armies. Use a genuine 3D angled-down orthographic map or a coherent isometric-style rendered map with raised terrain, water, mountains, settlement markers and readable faction borders. Make the world occupy most of the screen, with pan, zoom, selection highlighting and a compact contextual side panel rather than a spreadsheet UI.",
              "Include minimal working selection, adjacent territory movement, basic recruitment, a simple end-turn action and one attack flow with quick aggregate battle outcome. Show opposing segmented army strength bars and a brief animated loss sequence; persist survivors and ownership changes. Use modest starter unit counts and clearly labeled prototype rules. This is a visual/mechanical proof, not a full campaign.",
              "Keep stable territory/faction/army/unit IDs and explicit adjacency in data, separate campaign state from map rendering, centralize turn and combat actions, and include a reset/sample scenario plus optional diagnostics. Test a complete move/attack/end-turn loop, readable map at several zooms and basic offline export. Do not add diplomacy, tech trees, real-time battles or complex AI in this phase."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Map interaction, territories & faction ownership",
            "items": [
              "Refine the angled campaign map with readable irregular boundaries, raised landforms, roads or routes, settlement icons and selected/hovered/owned/hostile states. Keep underlying territory geometry and adjacency authoritative; validate no overlapping or unreachable playable regions.",
              "Add smooth pan/zoom, fit-map, territory and faction selection, contextual information, army markers and movement previews; make labels scale or hide by zoom. Use shared assets and batched rendering; add mouse and touch controls. Preserve the Phase 1 scenario and IDs."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Turn flow, army creation & movement",
            "items": [
              "Create a single turn manager and action-validation layer for player and AI. Define action points or movement allowances, adjacency, friendly stacking limits and occupied/hostile territory rules. Support select, move, merge and split armies, and show remaining movement and legal destinations.",
              "Use persistent armies containing unit formations with current/max headcount, type, experience and readiness fields. Keep movement animation cosmetic and reject illegal or duplicate actions; reset allowances exactly once per turn. Add a clear end-turn button and compact event log."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Territory economy & basic recruitment",
            "items": [
              "Add territory definitions with population/manpower, income, industrial capacity, settlement tier and recruitment access. Start with a small currency/resource model and a few meaningful region types. Compute per-turn income and upkeep once, with transparent breakdowns and no continuous global simulation.",
              "Add a basic region management panel for recruiting infantry, armor and support formations, construction of one production and one defensive upgrade, and queues with turn-based completion. Validate affordable transactions, captured territory queues, garrisons and save/load; no expansive economy yet."
            ]
          },
          {
            "id": "phase-4.1",
            "title": "Phase 4.1 — VISUAL1A: Cinematic 3D terrain & lighting",
            "items": [
              "Do this immediately after completed Phase 4, before deeper combat. Inspect the existing working map, camera, renderer, territory geometry, elevation, saves and performance. Upgrade the actual interactive map in place; retain existing region IDs, adjacency, ownership, scenario, armies and all economy/recruitment mechanics. Do not reset or rebuild the campaign.",
              "SECTOR DOMINION visual contract: target a premium angled terrestrial campaign map, like a grounded military grand-strategy game on an industrialized alien continent. Rich textured natural terrain, sculpted ridges, deep blue water, conifer forests, amber industrial lights, thin blue/copper/green borders, compact charcoal metal UI, cream typography and muted brass controls. Add subtle near-future sci-fi through original angular city silhouettes, shield pylons, fusion infrastructure, maglev lines, armored vehicles and restrained emissive accents; avoid cartoon tiles, heavy neon, galactic node maps, full hologram overlays and clutter. Use the owner's reference image if attached to the coding session as art direction, not as a static map background or literal UI template. Keep live territory geometry, selection, ownership, army positions and numbers authoritative. All visuals must be browser-conscious, reusable and independent of the campaign rules; never introduce per-soldier tactical simulation.",
              "Give the continent a premium miniature-world appearance with a smoothly varying continuous heightfield: broad rolling hills, long valleys, rugged mountain ridges with rocky/snowy peaks, layered coastal cliffs, beaches, riverbeds, lakes and deep reflective blue-green ocean. Avoid isolated raised polygon tiles, repetitive cones and uniformly flat surfaces. Keep terrain beneath adjacent territories continuous. Use deterministic height/slope material blending for grass, dark soil, exposed stone, snow and arid land; add subtle multi-scale noise and reusable seamless textures or procedural material maps, not a giant image pasted over the map. Preserve coastline and territory pickability.",
              "Use an angled orthographic or low-perspective camera with generous map coverage, soft directional dusk lighting, warm highlights, cool shadows, atmospheric depth, subtle fog/clouds and restrained water reflections. Give elevation a readable silhouette without drowning map labels in darkness. Use a shared lighting/material palette; don't tint the entire world neon. Keep existing pan/zoom and map selection usable.",
              "Prioritize GPU-friendly indexed/chunked terrain meshes, shared materials, baked or inexpensive ambient shading, limited transparent layers, culling and quality presets; no expensive per-region render loops, mandatory real-time reflections or high-cost volumetrics. Measure the same camera views before/after on low/high settings and document actual timings. Verify all Phase 1–4 actions and save/load still work. Capture wide and closer map views for owner approval before continuing."
            ]
          },
          {
            "id": "phase-4.2",
            "title": "Phase 4.2 — VISUAL1B: Living territories, borders & sci-fi settlements",
            "items": [
              "Build on VISUAL1A, not a replacement map. Establish a reusable regional scenery registry with deterministic placement and shared low/medium-detail mesh families for city cores, smaller towns, industrial complexes, mining districts, fortified checkpoints, power/fusion facilities, maglev bridges, comms towers, ports and agricultural settlements. Use 3–5 recognizable silhouettes and modular variations per important category where practical; maintain coherent scale, avoid every territory having the same skyscraper and reserve dense skylines for capitals. Place scenery according to actual region type, terrain and existing buildings where data exists; decorative props are not new economy mechanics.",
              "Use forest clusters and varied tree sizes, roads/rail connecting actual settlement nodes, river crossings, occasional industrial smoke and tiny night-time windows, with instancing/batching, deterministic seed placement, LOD and culling. Keep high mountains and water free of invalid props. Small sci-fi touches: geometric reactor domes, angled metal towers, landing pads, antenna arrays, faint blue energy at infrastructure and low-profile fortress shields. No flying armies or new gameplay systems in this pass.",
              "Render irregular territorial boundaries draped over the heightfield with thin, tasteful faction-colored strokes, lightly tinted interior ground only if necessary, a stronger external front line, hover/selection ring or edge highlight and an amber contested state. Preserve actual adjacency and territory picking; avoid solid saturated land fills and competing bright strokes. Introduce map-scale label hierarchy: large capitals, smaller territory names, zoom-sensitive compact icons; reveal income/manpower/industry only on hover or appropriate zoom. Keep borders legible across mountains, water edges and low quality settings.",
              "Test pan, zoom, pick, capture-preview and ownership redraw without regenerating terrain or disturbing stable region IDs. Compare visual density at far/medium/near zoom; check mobile interaction and GPU/CPU cost. Do not simulate city citizens or individual units."
            ]
          },
          {
            "id": "phase-4.3",
            "title": "Phase 4.3 — VISUAL1C: Premium campaign HUD, army markers & regional panels",
            "items": [
              "Keep the world as the dominant view; build a restrained dark graphite/metal interface with fine beveled borders, muted brass primary actions, legible cream text and restrained faction blue/copper/green indicators. Preserve existing functional controls rather than duplicating them. Add a compact top resource/turn strip with real totals and per-turn deltas, clear navigation for currently implemented screens only, a small collapsible faction legend, contextual right territory inspector, bottom selected-army command strip and a visually distinct End Turn button. Use responsive compact panels/drawers on touch screens; avoid blank giant panes and text-heavy dashboards.",
              "Territory inspector: show region name, ownership/emblem, a reusable local city/terrain preview, real output, terrain effects and currently implemented structures/recruitment/queues. Let owners inspect construction/recruitment within the same visual system, with real cost and remaining turns, disabled states and accessible tooltips. Previews can be reusable rendered scenes, cached original procedural illustrations or actual map camera crops; avoid external images, giant embedded assets or false previews of unbuilt structures.",
              "Use readable miniature sci-fi armored vehicles, infantry banner groups or command tokens on the map as symbolic army markers (one lightweight representation per army, not one model per soldier). Add faction insignia, actual strength labels, selection rings, movement path arrows hugging the terrain, legal destination previews and enemy/contested highlighting. Bottom bar: original reusable unit-class portrait or icon cards for infantry, armor, artillery/support where present, real counts, readiness/supply only if supported, movement allowance and existing legal army actions. Do not invent statistics or enable planned mechanics before their phases.",
              "Create shared design tokens, unit portrait/icon registry, panel components and display-format helpers so all later battle, research, diplomacy and report screens look related. Keep text legible at small sizes, use color plus symbols, keyboard/touch controls and reduced motion. Validate select/move/recruit/end turn, long names, multiple armies, narrow layouts and offline export; report measured performance and compare against the original interface."
            ]
          },
          {
            "id": "phase-4.4",
            "title": "Phase 4.4 — VISUAL1D: Visual acceptance & performance gate",
            "items": [
              "Review VISUAL1A–C as one coherent visual foundation before Phase 5. Compare identical wide and close views against the owner-approved concept: richly dimensional continuous terrain, distinct settlements, realistic dusk lighting, thin faction borders, readable markers and premium military-industrial interface with a restrained sci-fi upgrade. This is a playable interactive map, not a pre-rendered screenshot. Fix actual mismatches rather than adding mechanics.",
              "Add or refine quality presets for terrain detail, vegetation density, city LOD, water, shadows, atmospheric effects and UI animation; preserve identical authoritative campaign state, picking and borders across settings. Profile representative full-map pan/zoom, selection, recruitment and turn changes; report measured frame timing, FPS, draw calls or available renderer statistics, memory/load time where available, and actual tested hardware. Prefer a smooth 60 FPS target on suitable desktop hardware, not a guarantee; keep lower-quality/mobile mode practical. Cache static geometry and avoid rebuilding world meshes on every turn.",
              "Test a complete existing campaign loop (selection, adjacency, moving, basic battle if present, recruitment, end turn, ownership changes and save/reload), original controls, touch/desktop layouts and standalone offline export. Check terrain and props never conceal selectable regions or unit markers; make high-contrast/reduced-motion options usable. Do not change balance, economy, unit stats, AI or resolver rules in this visual pass. Stop after reporting tests, limitations and any necessary focused fixes; then continue Phase 5."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Composition-aware battle resolver",
            "items": [
              "Implement a pure, seeded aggregate battle resolver using current formation strength, offensive/defensive roles, armor/support counters, readiness, terrain, fortifications and morale. Normalize contributions and bound randomness so army composition matters and outcomes are explainable; no per-soldier AI. Provide pre-battle estimates without revealing exact seeded rolls.",
              "Return a structured immutable battle result with winner, losses by formation, surviving headcount, morale changes, retreat/capture decision and ordered presentation events. Use one resolver for player and AI. Add repeatable test scenarios for equal forces, hard counters, outnumbered armies, fortified defense and extreme cases; never let animations alter the outcome.",
              "Keep the existing visual design and pure resolver independent: the combat engine outputs ordered formation-level events suitable for the future cinematic UI, not visual particles or real-time soldiers. Use stable formation IDs, initial/remaining strengths, event deltas and outcome reasons. Show a compact pre-battle card over the map with two original faction emblems, terrain/fortification indicators, composition matchups and forecast ranges. Reuse VISUAL1C cards; preview is not an exact prediction."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Animated auto-resolve, casualties & capture",
            "items": [
              "Create a dedicated short battle overlay: attacker and defender represented by stacked/segmented force bars, formation icons, readable composition and strength totals. Animate the authoritative battle event sequence over a few seconds: segments chip or break off, brief impact flashes, restrained camera shake, morale collapse/retreat and a decisive result. Include reduced-motion and skip/fast-forward, with identical final results.",
              "Show detailed casualty counts, survivors, retreat location and territorial outcome. Commit the result exactly once; depleted units/armies disappear or retreat according to rules, survivors retain actual headcount, and territory ownership changes only on valid victory. Add a battle history entry. Test replay, skip, pause, ties, retreats and repeated attacks.",
              "Make auto-resolve feel like a short cinematic command-room confrontation, not a spreadsheet. Dim or blur the actual selected territory map as backdrop; use two opposed faction panels, original commander/vehicle art or symbolic emblems, a central set of horizontal opposing segmented strength bars arranged by formation class, current headcount, morale and advantage indicators. Preserve graphite/brass styling and cool blue versus copper accents, with green or other actual faction colors as appropriate. Use brief role-specific flashes, metal fragments from lost bar segments, restrained shake, short impact audio and a dramatic victory/defeat/retreat banner. Animate only authoritative ordered events; never show fabricated casualties or resolve combat twice. Provide instant/skip, speed and reduced-motion settings; a clear persistent report shows before/after, losses, survivors, retreat and actual region capture. Return to the same map camera and update army markers and border colors immediately after commit."
            ]
          },
          {
            "id": "phase-7",
            "title": "Phase 7 — Enemy turn AI, expansion & retaliation",
            "items": [
              "Build simple deterministic rival turn logic using the same validated actions, economy, movement and resolver. Prioritize defending threatened regions, affordable recruitment, reachable expansion and reasonable attack odds. Bound candidate evaluations and turn time; no omniscient cheats by default.",
              "Show short AI movement/attack summaries and optional fast turns. Test rival capture, defensive reactions, rebuilding weakened armies, blocked paths, stalemates and multiple turns without runaway resources or duplicate armies.",
              "Show AI turns in the same map presentation: concise faction turn banner, optional camera focus on observed movements, moving symbolic tokens, short border change pulse and compact event summary. Fast turns skip animation without changing rules; do not reveal hidden intel or introduce per-unit motion."
            ]
          },
          {
            "id": "phase-8",
            "title": "Phase 8 — Campaign goals, saves & foundation acceptance",
            "items": [
              "Add simple conquest victory conditions, elimination/defeat rules, campaign restart and optional continue-after-victory. Provide versioned saves for map seed/scenario, turn, faction, territory, armies, queues and battle history with safe defaults and export/import. Keep all actions and auto-resolve outcomes consistent after reload.",
              "Playtest the full loop: recruit, advance, attack, absorb casualties, retreat/reinforce and conquer. Tune starter balance, AI turn duration, camera readability, map performance, mobile UI and offline operation. Report actual test results and preserve a clean foundation before deeper mechanics.",
              "Use a polished campaign summary and victory/defeat screen: actual territorial control, campaign timeline, surviving formations and map snapshot. Reuse UI tokens; test visual quality settings and saved campaign compatibility, including after auto-resolve skip."
            ]
          }
        ]
      },
      {
        "id": "army-identity-strategy",
        "title": "02 — Army Identity & Strategic Depth",
        "description": "Eight focused passes deepen composition, regional strategy, rebuilding and balance using the established VISUAL1A–D campaign art direction.",
        "preamble": "Build Sector Dominion as a standalone turn-based sci-fi grand strategy browser game, inspired by the campaign-map experience of Total War, with original assets and factions. Extend the working campaign foundation from Major Plan 1; do not create a new game. Use a genuine angled 3D or coherent isometric-style interactive territorial map, reusable data registries, clear visual feedback and a responsive interface. Keep the initial scope barebones, readable and easy to inspect. No real-time tactical battlefield or expensive per-soldier simulation; battles resolve through a fast deterministic aggregate simulation and an animated presentation of its results. Preserve existing controls, rules, stable IDs, saved campaigns, offline export and performance; implement only the selected phase, report actual tests and fix regressions before expanding. Keep rules separate from rendering and theme assets so future medieval-fantasy variants or real-time battle modules can reuse the campaign framework. SECTOR DOMINION visual contract: target a premium angled terrestrial campaign map, like a grounded military grand-strategy game on an industrialized alien continent. Rich textured natural terrain, sculpted ridges, deep blue water, conifer forests, amber industrial lights, thin blue/copper/green borders, compact charcoal metal UI, cream typography and muted brass controls. Add subtle near-future sci-fi through original angular city silhouettes, shield pylons, fusion infrastructure, maglev lines, armored vehicles and restrained emissive accents; avoid cartoon tiles, heavy neon, galactic node maps, full hologram overlays and clutter. Use the owner's reference image if attached to the coding session as art direction, not as a static map background or literal UI template. Keep live territory geometry, selection, ownership, army positions and numbers authoritative. All visuals must be browser-conscious, reusable and independent of the campaign rules; never introduce per-soldier tactical simulation. Complete VISUAL1A–D and the relevant foundation phases first; reuse their existing rendering and UI components.",
        "phases": [
          {
            "id": "phase-9",
            "title": "Phase 9 — Reusable unit classes & counters",
            "items": [
              "Extend the existing unit registry with a modest original sci-fi roster: line infantry, heavy infantry, light vehicles, armor, anti-armor, artillery and support. Assign role tags, current/max strength, costs, upkeep, recruitment time and readable strengths/weaknesses. Use a shared counter matrix and existing resolver rather than hardcoding separate battles.",
              "Provide unit cards and a composition reference; test counter combinations and affordability. Keep a useful role for cheaper formations and avoid one dominant unit.",
              "Create consistent reusable original sci-fi unit-class imagery (line infantry, heavy infantry, scout/light vehicle, tank, anti-armor, artillery, support): believable military silhouettes, gunmetal alloys, faction accent panels, restrained technological detail; distinct roles at thumbnail size. Use a shared atlas/cache or lightweight procedural assets; do not depict thousands of units. Reuse portraits in recruitment, army cards, resolver and reports."
            ]
          },
          {
            "id": "phase-10",
            "title": "Phase 10 — Army composition, formations & readiness",
            "items": [
              "Introduce configurable army capacity, formation roles, support limits, experience and readiness using the existing army schema. Composition should affect effective attack, defense and morale with clear diminishing returns; do not add real-time tactics.",
              "Add a pre-battle comparison panel showing relevant advantages, disadvantages and expected outcome ranges. Test mixed vs single-role forces and ensure no duplicated stat logic.",
              "Extend the bottom army panel with formation slots, composition chips, current/max strength and readiness, role/counter icons and an expandable pre-battle forecast. Keep actions context-sensitive and use shared cards, not a separate giant management screen. Represent capacity and diminishing returns with honest numeric indicators."
            ]
          },
          {
            "id": "phase-11",
            "title": "Phase 11 — Region bonuses, terrain & chokepoints",
            "items": [
              "Expand territory tags for mountain passes, river crossings, industrial hubs, resource districts, fortress regions and logistics corridors. Use adjacency and local bonuses consistently in movement, recruitment, defense and auto-resolve.",
              "Make region values and chokepoints visible with togglable map overlays; ensure alternative strategies and no unavoidable permanent bottlenecks.",
              "Make geography matter visually: mountain passes, bridges, industrial rail links, mining/fusion sites and fortress chokepoints should have recognizable map landmarks tied to actual region tags. Add selectable strategic overlays using subtle terrain-conforming highlights and small icons; normal terrain remains beautiful and readable when overlays are off."
            ]
          },
          {
            "id": "phase-12",
            "title": "Phase 12 — Reinforcement, recovery & rebuilding",
            "items": [
              "Introduce turn-based replenishment using existing manpower, local recruitment access and available funds. Let understrength formations recover, merge or be replaced; require sensible recovery time and preserve veteran experience. Add readiness recovery and optional supply penalties for isolated armies.",
              "Show projected replenishment and costs before committing; test retreat/rebuild cycles, insufficient manpower, destroyed formations, captured supply regions and AI recovery. Casualties must remain meaningful without creating irreversible early snowballing.",
              "Add a reinforcement interface showing depleted formation cards, ghosted missing segments, projected recovery per turn, actual cost and available manpower. Reflect damaged/recovering armies via restrained marker badges and strength labels; repair/replenishment animation is cosmetic and cannot alter rules."
            ]
          },
          {
            "id": "phase-13",
            "title": "Phase 13 — Faction specialities & elite formations",
            "items": [
              "Give the three factions distinct visual palettes, recruitment profiles, doctrine modifiers and one or two signature units using existing registries. Preserve common rules and readable counterplay; no separate faction simulation engines.",
              "Add unlock prerequisites and limits for elites, transparent ability descriptions and AI composition preferences. Test faction matchups and avoid stronger faction bonuses merely multiplying army size.",
              "Create a distinct near-future military visual language for each faction: e.g. cool blue disciplined angular alloy armor and clean infrastructure, copper/red rugged heavy industrial armor and foundries, green compact modular adaptive technology and efficient settlements. Names and palette examples are illustrative; retain actual faction IDs and lore. Use unique emblems, signature silhouettes and reusable material accents instead of identical units recolored wholesale; keep icons readable."
            ]
          },
          {
            "id": "phase-14",
            "title": "Phase 14 — Battle reports & strategic intelligence",
            "items": [
              "Extend battle history with losses by unit type, combat modifiers, decisive turning points and a concise explanation of results. Provide before/after army comparisons and inspectable historical reports; reuse resolver outputs, never invent casualty numbers for animation.",
              "Add a lightweight army intel model with observed strengths and uncertainty, optional visibility toggle for debugging and consistent map/UI information.",
              "Make the battle archive a premium command dossier: region thumbnail, opposed faction banners, before/after segmented force bars, role-specific casualties, terrain modifiers, turning-point timeline and retreat/capture badge. Use only stored immutable resolver outputs; never reconstruct imaginary events. Intel markers use uncertainty symbols and range estimates, not false precision."
            ]
          },
          {
            "id": "phase-15",
            "title": "Phase 15 — Threat map, borders & defensive planning",
            "items": [
              "Add map overlays for threatened territories, nearby army reach, supply/recruitment access, fortification levels and strategic value. Use cached per-turn calculations and the authoritative adjacency graph, not every-frame global searches.",
              "Improve enemy decisions with visible threat/defense priorities and limited coordinated reinforcement. Provide useful player warnings without automating campaign decisions.",
              "Add clean togglable threat, supply, fortification and reach overlays on the actual 3D terrain; thin contours, translucent hatching and clear legend instead of opaque bright territory paint. Route and front-line indicators stay aligned while panning/zooming. Use cached per-turn values."
            ]
          },
          {
            "id": "phase-16",
            "title": "Phase 16 — Strategic balance & multi-turn stress test",
            "items": [
              "Run seeded 20–50 turn simulations and player campaigns across multiple start positions; log income, recruitment, losses, faction control, AI action counts, turn time and stalemate/snowball trends. Add optional AI-only test mode and reproducible balance presets.",
              "Tune economic growth, upkeep, reinforcement speed, composition counters and defensive advantages from measured outcomes. Keep settings transparent and preserve older campaign saves.",
              "Include same-seed visual stress tests with numerous army tokens and markers, dense city/forest scenery, overlays and battle history. Profile normal and reduced graphics settings separately from deterministic campaign timings; ensure presentation changes never alter battle results."
            ]
          }
        ]
      },
      {
        "id": "world-flavor-expansion",
        "title": "03 — World Flavor & Long-Term Expansion",
        "description": "Eight later passes expand faction identity, world systems, scenario art and the cinematic auto-resolver; real-time battle integration remains a contract only.",
        "preamble": "Build Sector Dominion as a standalone turn-based sci-fi grand strategy browser game, inspired by the campaign-map experience of Total War, with original assets and factions. Extend the working campaign foundation from Major Plan 1; do not create a new game. Use a genuine angled 3D or coherent isometric-style interactive territorial map, reusable data registries, clear visual feedback and a responsive interface. Keep the initial scope barebones, readable and easy to inspect. No real-time tactical battlefield or expensive per-soldier simulation; battles resolve through a fast deterministic aggregate simulation and an animated presentation of its results. Preserve existing controls, rules, stable IDs, saved campaigns, offline export and performance; implement only the selected phase, report actual tests and fix regressions before expanding. Keep rules separate from rendering and theme assets so future medieval-fantasy variants or real-time battle modules can reuse the campaign framework. SECTOR DOMINION visual contract: target a premium angled terrestrial campaign map, like a grounded military grand-strategy game on an industrialized alien continent. Rich textured natural terrain, sculpted ridges, deep blue water, conifer forests, amber industrial lights, thin blue/copper/green borders, compact charcoal metal UI, cream typography and muted brass controls. Add subtle near-future sci-fi through original angular city silhouettes, shield pylons, fusion infrastructure, maglev lines, armored vehicles and restrained emissive accents; avoid cartoon tiles, heavy neon, galactic node maps, full hologram overlays and clutter. Use the owner's reference image if attached to the coding session as art direction, not as a static map background or literal UI template. Keep live territory geometry, selection, ownership, army positions and numbers authoritative. All visuals must be browser-conscious, reusable and independent of the campaign rules; never introduce per-soldier tactical simulation. Complete VISUAL1A–D and the relevant foundation phases first; reuse their existing rendering and UI components.",
        "phases": [
          {
            "id": "phase-17",
            "title": "Phase 17 — Faction identity & campaign worldbuilding",
            "items": [
              "Develop original sci-fi factions with distinct symbols, architecture, military doctrine, motivations and region naming. Add concise faction dossiers and map visual variations through shared asset/data registries.",
              "Keep campaign rules independent of the sci-fi presentation so a future medieval-fantasy theme could reuse territory, army and economy logic without copying the entire game.",
              "Extend existing art direction with original faction architecture, emblems, unit materials, region name style and concise dossiers. Add restrained science-fiction worldbuilding such as fusion infrastructure, automated freight, orbital relay towers and military doctrine, while retaining the natural continent and realistic scale. Reuse modular assets and avoid turning the map into neon space holograms."
            ]
          },
          {
            "id": "phase-18",
            "title": "Phase 18 — Events, crises & territory incidents",
            "items": [
              "Create a reusable event registry with conditions, choices, costs, cooldowns and bounded outcomes. Start with industrial breakdowns, frontier unrest, resource discoveries and military emergencies that interact with existing region/army state.",
              "Use a compact turn report and seeded event selection; avoid excessive modal interruptions or arbitrary unavoidable losses. Test event persistence and AI handling.",
              "Use small illustrated command briefs or region-specific alert markers for industrial incidents, frontier unrest and discoveries. Reuse local environment previews, subtle map pulses and compact choices; keep the map accessible and avoid excessive modal interruptions."
            ]
          },
          {
            "id": "phase-19",
            "title": "Phase 19 — Research, doctrines & upgrades",
            "items": [
              "Add a compact branching doctrine/research system with a few meaningful military, industrial and logistics choices. Reuse existing unit and region modifiers; make prerequisites and costs clear and keep upgrades bounded.",
              "Support distinct campaign approaches without a huge tech tree. Test save compatibility, AI choices, unlocks and interactions with existing battle estimates.",
              "Use a compact premium research/doctrine interface with original equipment silhouettes, connected branches, prerequisite/cost/turn indicators and restrained sci-fi technical diagrams. Unlocked visuals correspond to actual effects; keep nodes readable and avoid a giant neon skill web."
            ]
          },
          {
            "id": "phase-20",
            "title": "Phase 20 — Diplomacy foundations",
            "items": [
              "Add simple faction relations, peace/war states, non-aggression pacts and optional limited alliances using a centralized diplomacy state machine. Integrate legal movement, attack validation and AI decisions; avoid complex negotiation simulation at first.",
              "Provide a compact faction relations panel and event history. Test agreements, war declaration, betrayal consequences and faction elimination without invalid or stranded armies.",
              "Use faction emblems, short dossier panels, relation indicators and subtle border/route styling for diplomatic states, consistent with the campaign UI. Make war/peace/pact status unambiguous with symbols and text; do not imply actions not yet supported."
            ]
          },
          {
            "id": "phase-21",
            "title": "Phase 21 — Expanded maps & scenario catalogue",
            "items": [
              "Introduce reusable scenario definitions for larger continents, island chains or planetary sectors, varying faction starts, terrain, regional assets and victory rules. Preserve stable region IDs and validated adjacency; ensure all playable regions are reachable as intended.",
              "Add a scenario selector and seeded variations only where sensible. Measure map render, AI turn times, memory and save size at larger territory counts.",
              "Expand scenario art through reusable terrain biomes, regional city kits and material presets: snowbound mountain continent, arid industrial basin, lush river/coastal world, island chain. Maintain thin boundaries, readable city scale, restrained sci-fi infrastructure, deterministic placements and original visual palette; do not use a static map image or require per-scenario custom code."
            ]
          },
          {
            "id": "phase-22",
            "title": "Phase 22 — Advanced campaign presentation & scale polish",
            "items": [
              "Refine original sci-fi terrain, settlements, roads, faction banners, army markers, region hover effects and smooth camera movement while preserving readable borders and selected states. Add subtle ambient effects and responsive UI polish; make animations optional.",
              "Compare identical map scenes across graphics settings and verify zoomed-out readability, mobile controls, offline export and frame pacing.",
              "This is a later scale/polish pass, NOT the first visual overhaul. Preserve the approved VISUAL1A–D foundation. Improve faction-specific city silhouettes, terrain transitions, lighting/weather presets, small ambient industrial effects, visual variety at different zooms, terrain-following labels and LOD/culling only where measured needs justify it. Keep core gameplay unchanged. Compare the expanded scenarios against the approved reference direction; do not restart the renderer."
            ]
          },
          {
            "id": "phase-23",
            "title": "Phase 23 — Expanded cinematic auto-battle presentation",
            "items": [
              "Add optional richer abstract battle presentation using existing aggregate event outputs: formation cards, line shifts, reinforcement markers, morale and cinematic impact cues. Keep the quick auto-resolve option and skip/reduced-motion controls.",
              "Do not add real-time agents or change the resolver based on visuals. Verify identical outcomes, casualty totals and state commits across all presentation modes.",
              "Extend the Phase 6 abstract auto-resolve rather than replacing it. Add optional formation artwork, shifting battle-line indicators, timed support/armor/infantry event cues, distinctive sound layers, morale breaks and a polished post-battle map transition. All animation derives from the existing event stream; do not add real-time ground battles, per-soldier agents or presentation-driven damage. Retain quick/skip and reduced motion."
            ]
          },
          {
            "id": "phase-24",
            "title": "Phase 24 — Future tactical battle integration contract",
            "items": [
              "Define a versioned BattleRequest/BattleResult contract carrying campaign army composition, remaining strength, terrain, modifiers, seed and permitted retreat/capture outcomes. Extract a battle-mode interface so the existing auto-resolver remains the default and a future separate tactical simulation can return compatible results.",
              "Use a mock alternate resolver solely to validate the interface, result validation, transactional state commit, cancellation and save/reload boundaries. Do not build a real-time battlefield, individual units or a second campaign engine in this phase.",
              "Keep the existing visual auto-resolver as the complete default experience. Any future tactical battle module must be optional and separately scoped; use only a mock adapter now. All campaign visuals, save state, army tokens and battle reports consume the same validated results and remain compatible."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "cottage-and-harvest",
    "title": "Cottage & Harvest",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "cottage-and-harvest",
    "description": "Planned first-person 3D cozy farm and cooking simulator — tend a lush garden, walk into a furnished cottage, prepare real meals and eventually sell them at a nearby cafe.",
    "summary": "Planned concept, not yet playable. Explore a beautiful compact countryside at eye level, cultivate crops by hand, store harvests in a physical kitchen and gradually learn tactile food preparation and cafe service. The first milestone is a working garden and walkable cottage; later phases share the same data-driven item, crop, object, storage and recipe systems.",
    "contents": [
      {
        "title": "Proposed first-person world",
        "items": [
          "Garden — Walk between lush raised beds, plant, water, fertilize and harvest visible crops.",
          "Cottage — Enter a real furnished 3D house with a usable kitchen, sink, fridge, freezer and pantry.",
          "Presentation — Grounded cozy stylized realism, natural light, textured materials, subtle ambience and a compact icon-led HUD."
        ]
      },
      {
        "title": "Proposed reusable simulation",
        "items": [
          "Item and crop catalogues — Stable IDs, shared model families, generic interactions and expandable fruit, vegetable, tool and food definitions.",
          "Storage and freshness — Physical containers, shared transfers, ingredient state, handwashing and persistent progression.",
          "Food preparation — Hands-on chopping, washing, mixing, heating and plating using reusable stations and recipes."
        ]
      },
      {
        "title": "Proposed longer-term progression",
        "items": [
          "Local cafe — Walk to a nearby cafe, fulfill orders with your own produce and meals, reinvest earnings.",
          "Customization — Expand and decorate the garden and kitchen through shared objects and material variants.",
          "Performance — GPU-rendered compact 3D world, instanced foliage, adjustable quality and measured frame-time budgets."
        ]
      }
    ],
    "ideas": [
      {
        "id": "garden-to-cafe",
        "title": "Main Plan — From Garden to Cafe",
        "description": "Seven ordered phases. Build and judge a small playable first-person garden and house before extending the same foundations into cooking and cafe service.",
        "preamble": "For Phase 1, create the first playable prototype if no game exists. For all subsequent phases, extend the existing game in place: preserve its first-person 3D visual identity, controls, working systems, item IDs and saves. Use data-driven reusable catalogues and shared interactions; prioritize tactile gameplay, beautiful visuals and measured browser performance. Implement only the current phase and test its acceptance criteria before moving on.",
        "phases": [
          {
            "id": "phase-1",
            "title": "Phase 1 — Playable first-person garden & cottage prototype",
            "items": [
              "Create a playable standalone browser game from scratch (or preserve the prototype if one already exists). Use true GPU-rendered 3D with a first-person eye-level perspective, not an isometric map, text management game or static backdrop. The initial map is deliberately small: a lush enclosed vegetable garden, a walkable path, a modest cozy cottage and a distant rural backdrop.",
              "Prioritize beautiful visuals immediately: warm natural sunlight, soft shadows, rich green vegetation, weathered wooden raised beds, detailed soil and gravel, believable plant silhouettes, textured plaster/wood/stone, flowers and a warmly lit furnished kitchen. Aim for grounded stylized realism, not flat primitive cubes, neon outlines or a generic low-poly demo. Use reusable textured meshes, coherent scale, tileable materials, subtle ambient motion and a restrained palette.",
              "Implement responsive WASD walking, mouse-look/pointer lock, collision with walls, furniture and garden boundaries, sensible eye height and step handling; Escape releases the mouse. Include mobile touch movement/look/interact, adjustable sensitivity and a clear start/pause menu. Walk through a real doorway into the kitchen without teleporting to a menu; place a counter, sink, fridge, freezer, pantry and stove with physical presence.",
              "Implement one shared raycast interaction system with contextual prompts, a short interaction range and a held-item hotbar. Start with two or three crops (tomato, carrot, lettuce), a watering can, fertilizer, seeds and a harvest basket. Make planting, watering, applying fertilizer, visible growth stages and harvesting work end-to-end with a short prototype growth cycle. Show soil darkening and readable feedback; allow refilling the watering can at a tap.",
              "Create the reusable ItemCatalog and CropCatalog from day one, with stable IDs, display name, category/tags, icon/model reference, stack size, storage eligibility and optional crop/food/tool properties. Crop definitions reference seed and produce item IDs, stage meshes, water/fertilizer needs and growth duration. Inventory stores ID and quantity, not hardcoded names; new crops use the same generic handlers. Use a simple data registry for scene props/interactables. Do not add a separate function for each vegetable.",
              "Provide a tiny functional inventory and three distinct physical storage interactables (fridge, freezer, pantry) using the same container system; transfer items in both directions without duplication. Sink handwashing can be a simple animation/state flag initially. No cooking recipes, shop, NPC schedules, economy or big open world yet.",
              "Use a visually attractive minimal HUD: crosshair, contextual action, icon hotbar, compact crop status, visual inventory slots with icons/counts and a small settings panel. Avoid persistent spreadsheet-like lists and oversized overlays. Make all core actions obvious and usable without a tutorial wall of text.",
              "Keep rendering and gameplay separate, use shared geometry/materials and instanced garden foliage, pooled effects, bounded shadow distances, capped resolution/device pixel ratio and adjustable graphics settings. Track FPS/frame time and draw calls in an optional debug overlay. Run plant updates on a low-frequency simulation tick, not per plant every frame. Dispose resources and avoid unbounded timers. Prefer a self-contained export or explicitly disclose required runtime dependencies.",
              "Acceptance: start, walk garden to house and back, plant/water/fertilize, harvest, store/retrieve produce, wash hands, pause/resume and reset without errors. Verify keyboard/mouse and touch if possible; test collisions, item counts and performance at low/high settings. Add basic versioned local saving of inventory, crop state, storage and player location if practical; report what is not yet tested. Stop here so the owner can judge the feel and visuals before expanding."
            ]
          },
          {
            "id": "phase-2",
            "title": "Phase 2 — Reusable world objects, item catalogue & storage foundation",
            "items": [
              "Preserve the Phase 1 scene and controls. Formalize a validated registry of item, crop, model/material, interactable and container definitions with stable IDs, typed optional properties, tags, icon assets and shared behavior components. Separate immutable definitions from item instances (quantity, freshness, preparation state, quality, location). Avoid a class per food.",
              "Make generic pickup, put down, use, inspect, transfer, split stacks and context actions work on all registered objects; use reusable physical interaction points and highlight only the targeted object. Add cupboard, drawer, basket, shelf, fridge and freezer variants; storage rules and capacity are data-driven. Physical open/close and slot views should be consistent, with fridge/freezer/pantry distinct.",
              "Add a small coherent starter catalogue: potatoes, onions, strawberries, herbs, flour, eggs, milk, butter, salt, seeds, tools, bowls and basic cookware. Give items distinct readable icons and appropriately scaled visual meshes; use shared model families, material variants and atlases. Adding a new fruit or container should require a definition and assets, not changes throughout gameplay code.",
              "Introduce a versioned save schema, validation, migrations and atomic transfer operations; save placed objects, container inventories, growth and clock state. Test unknown IDs, full containers, repeated clicks, save/load and item conservation. Provide a developer-only catalogue test panel and a sample new item added entirely through data."
            ]
          },
          {
            "id": "phase-3",
            "title": "Phase 3 — Deeper garden care & rewarding harvesting",
            "items": [
              "Extend the shared crop definitions with stages, moisture, nutrient level, soil type, yield, maturity, regrowth and harvest quality. Add a modest crop range (onions, potatoes, peppers, cucumbers, strawberries, herbs) with distinct growth silhouettes and produce models. Use accelerated but configurable game-time, not real-time waiting.",
              "Build reusable planting beds and individual crop slots; till/plant, water/refill, compost or fertilize, prune where appropriate, harvest and carry baskets. Show visual feedback through damp soil, leaf posture, ripeness and discreet inspection icons; prevent watering or fertilizer spam from being the optimal strategy.",
              "Add a simple day cycle and optional gentle weather with readable forecasts; rain waters eligible outdoor plants. Keep the mood forgiving, with no mandatory harsh crop death or survival meters. Keep simulation independent of rendering and update crops in batches at low frequency.",
              "Test multiple simultaneous crops, harvest yields, regrowth, clock pauses, save/reload and garden expansion performance. Keep the cottage/cafe work deferred."
            ]
          },
          {
            "id": "phase-4",
            "title": "Phase 4 — Physical kitchen, food storage & hygiene",
            "items": [
              "Build out the existing walkable cottage rather than replace it with a cooking screen. Use reusable kitchen modules: counters, cutting boards, sinks, fridge/freezer, cupboards, pantry shelves, stove, oven and worktable. Each station has physical interaction points and a shared state/occupancy model.",
              "Introduce visible ingredient placement on counters, bowls and trays; support carrying a basket, putting ingredients down, picking them up and storing them. Use consistent snapping and simplified physics to avoid items falling through surfaces or getting lost.",
              "Add data-driven food freshness, chilled/frozen/ambient storage compatibility and time-based spoilage with forgiving tuning and clear icons. Add simple handwashing, dirty/clean utensils and wash station interaction. Do not add tedious compulsory hygiene loops; use gentle quality feedback.",
              "Design the kitchen UI as spatial and tactile: fridge shelf slots, pantry icons, labels and station-specific hints, not giant nested text menus. Test persistent station states, food identity, conservation, full storage, item retrieval and handwashing. Keep actual recipes and chopping for the next phase."
            ]
          },
          {
            "id": "phase-5",
            "title": "Phase 5 — Hands-on food preparation & realistic cooking",
            "items": [
              "Create a generic action/recipe graph: raw ingredient -> prepared ingredient -> combined mixture -> cooked/assembled dish. Recipe definitions list quantities, allowed stations/tools, ordered or parallel steps, target durations/temperature ranges and output IDs. Support tags and substitutions where intended; never duplicate cooking logic per recipe.",
              "Implement a small set of physical preparation interactions first: place onion on cutting board, equip knife, chop through repeated controlled actions with visible cut stages, wash vegetables, slice tomato, mix in bowl, heat in pan and plate. Add safe simplified utensil motion and sound; make interactions satisfying without expensive full rigid-body simulation.",
              "Add three to five complete starter dishes such as garden salad, vegetable soup, omelette and roasted vegetables; use actual harvest ingredients plus pantry staples. Include stove heat settings, doneness cues, timers, steam, sizzling and simple texture/model swaps. Let the player learn via visual recipe cards and step hints, not walls of text.",
              "Use the same ItemCatalog, inventory, storage and station systems. Preserve ingredient quantity and transformations; handle interruption, overcooking, cancellation, save/load mid-recipe and cleanup. Test a complete seed-to-plate cycle. Do not open the cafe until this loop feels good."
            ]
          },
          {
            "id": "phase-6",
            "title": "Phase 6 — Nearby cafe, local selling & a gentle progression loop",
            "items": [
              "Add a short walkable lane from the cottage to a small cozy cafe or farm shop, using reusable rural scenery and interior kits. Keep the world compact and use room visibility or zone loading to avoid rendering all interiors simultaneously. No sprawling town yet.",
              "Add a physical service counter, display case, tables and simple customers using lightweight scheduled behavior. Use a small order catalogue based on existing recipes; prepare at home or the cafe using the same stations, deliver plates or packaged produce, receive fictional currency and track customer satisfaction.",
              "Add a modest ledger, seed/staple supplier, reinvestment in beds, cookware, decor and recipes. Ensure the loop is forgiving: no debts, forced rush or mandatory timed failure. Provide readable order tickets, physical food display and satisfying payment feedback rather than a spreadsheet economy.",
              "Test full order fulfillment from garden to cafe, item/currency conservation, customer queues, restocking and persistent progression. Keep the cafe an expansion of the core simulation, not a separate minigame."
            ]
          },
          {
            "id": "phase-7",
            "title": "Phase 7 — Atmosphere, customization & performance acceptance",
            "items": [
              "Refine the whole playable world without rewriting it: soft morning/evening lighting, material detail, layered foliage, birds/insects, kitchen ambience, footsteps, water pours and cooking audio. Add optional decor/paint/material variants through the existing reusable object registry and a small placement system with collision validation.",
              "Provide adjustable UI scale, accessible icon labels, readable contrast, control remapping where practical and graphics presets. Review mobile touch targets, pointer-lock recovery, pause behavior and inventory navigation. Keep HUD sparse and diegetic interactions primary.",
              "Profile representative garden, house and cafe scenes. Record CPU/GPU frame time, draw calls, visible meshes, texture memory estimates and simulation tick cost; stress test a larger garden and many stored items. Apply instancing, shared resources, LOD, culling, shadow budgets and reduced offscreen updates based on evidence rather than blindly reducing visuals.",
              "Run a regression checklist for walking, collision, garden actions, transfers, washing, chopping, cooking, selling, purchases, save migrations and reload. Verify that adding a new fruit, vegetable, meal and decor item is catalogue-driven. Test fresh/offline HTML as far as dependencies allow and document limitations. Leave animals, large village, seasons and additional cafes for separate future expansions."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "deadgrid",
    "title": "DeadGrid2D",
    "category": "Survival",
    "planned": false,
    "file": "games/deadgrid-offline.html",
    "cover": "assets/covers/deadgrid.webp",
    "theme": "deadgrid",
    "description": "Isometric sci-fi survival shooter — explore Meridian Station and battle the alien-infected frontier.",
    "summary": "DeadGrid2D v4.2 is an isometric Canvas 2D sci-fi survival shooter. Explore the inhabited Meridian Station, speak with crew, and deploy via shuttle, or enter the separate prologue combat levels. The supplied offline export includes ten soundtrack tracks.",
    "contents": [
      {
        "title": "Confirmed project direction",
        "items": [
          "Perspective — Isometric Canvas 2D gameplay.",
          "Meridian Station — Peaceful hub with shops, medical and research wings, command, armory, engineering and docking hangar.",
          "Combat — Separate prologue, eight alien-infected enemy types, finite ammunition, weapon switching and sprinting.",
          "Dialogue — Interact with station NPCs using E or click."
        ]
      },
      {
        "title": "Development",
        "items": [
          "Perchance — The owner supplied the editor link in Developer Mode.",
          "Version 4.2 — Original HTML is reconstructed with its ten embedded music tracks when launched; use the game menu to save the complete offline file."
        ]
      }
    ],
    "ideas": [
      {
        "id": "severed-frontier-story-guide",
        "title": "01 — The Severed Frontier: Campaign Story Guide",
        "description": "Ten flexible narrative milestones beginning in the bustling, inhabited Meridian hub of a vast asteroid mining complex. A routine supply and welfare team disappears, a rescue party departs, and an ordinary civilian secretly follows to find a missing friend. A local rescue mystery gradually becomes a system-wide biological outbreak and an escalating alien mystery. Story guidance for the owner to adapt, not a prescribed implementation checklist.",
        "preamble": "Creative campaign guidance for DeadGrid — The Severed Frontier. These notes are reference material, not instructions to implement the whole roadmap or a rigid technical specification. The owner writes their own Perchance prompts and decides scope, mechanics, visuals, pacing and names; implement only what the owner explicitly requests. Build on the existing bustling isometric 2D Meridian Station, its civilian and military populations, combat, modular catalogues, effects, audio and gameplay. The player starts as a civilian with no military rank or official rescue assignment. Meridian is an inhabited logistics and security hub within a much larger asteroid mining complex; nearby facilities are physically separate districts or installations served by ordinary transit, freight and service routes. Human civilization uses independent industrial infrastructure, conventional spacecraft and ordinary communications; there is no literal shared Grid. Keep the early mystery personal and local, reveal the biological and extraterrestrial threat gradually, and keep the friend's fate and other major story choices flexible until the owner decides.",
        "phases": [
          {
            "id": "station",
            "title": "Prologue — Life at Meridian Station",
            "items": [
              "Begin inside the existing bustling Meridian Station, not a deserted refuge after an already-understood disaster. It is the inhabited logistics, civilian and security hub of a vast asteroid mining complex: workers, families, displaced civilians, traders, engineers, medics, security personnel and shuttle crews share a functioning community. Preserve the current station layout, departments, NPCs, architecture and atmosphere; enrich the story through the place that already exists rather than rebuilding it.",
              "The wider complex includes habitation blocks, ore processing plants, equipment depots, medical and research facilities, freight terminals and deep mining sectors. Distances and physical separation make ordinary supply runs, welfare checks and transport between facilities essential. Use believable industrial architecture, conventional communications and transit, not teleporters or a shared energy Grid.",
              "The player is an ordinary civilian resident, perhaps a maintenance worker, cargo handler or informal volunteer; leave the exact occupation and name to the owner. Introduce a close friend in a natural conversation before departure: they have joined a mixed logistics/welfare team making a routine visit to a nearby facility that has missed a scheduled check-in. Let their relationship feel familiar through a small personal exchange or promised reunion, not a long exposition dump.",
              "Show everyday life in the market, mess, medical bay, command area and hangar through small conversations and optional interactions. The supply team leaves with food, medical supplies, tools and a few escorts if appropriate. At this point no one expects a major threat. Give the player a reason to care about Meridian and its people before anything goes wrong."
            ]
          },
          {
            "id": "emergency-response",
            "title": "Chapter I — The Team That Never Returned",
            "items": [
              "The routine supply and welfare team fails to return from a neighboring facility on the same enormous asteroid mining station. Its scheduled check-ins are missed, communications are intermittent or silent, and the final message is unclear. Do not begin with a confirmed alien outbreak, an official player combat briefing or an entire system already collapsing. Initially, people suspect a transport failure, equipment accident, communications fault or medical emergency.",
              "Let the news spread physically through the bustling hub: a station announcement, worried crowds near dispatch, rumors in the mess, family members seeking answers, guards checking schedules and medics preparing beds. Different NPCs react differently; friends and relatives are frightened, while command tries to avoid panic. Keep Meridian functioning and safe, with normal life continuing in the background.",
              "An official rescue team of security personnel, medics and technicians is assembled. Let the player witness their preparations and departure from the hangar or transit gate. The player asks to accompany them because a close friend was on the missing team, but is refused because they are a civilian and the operation could be dangerous. No sudden military rank, elite training or official mission assignment.",
              "Unable to wait for answers, the player chooses to leave without authorization. Use a believable narrative transition such as taking an older maintenance route or slipping away through a secondary service departure while the main team is already gone; the owner can choose the exact route and presentation. Provide basic protective gear and an existing modest weapon in a manner consistent with the player's civilian background and current game systems. Avoid introducing a mandatory stealth minigame or a large new inventory system for this scene.",
              "The first playable expedition follows a local industrial transit corridor, service deck or loading area toward the missing team's destination. Begin with empty workstations, abandoned cargo, damaged lighting, equipment still running, odd blood or organic traces and distant sounds. Let the player find identifiable belongings or a supply manifest from the missing team. Build dread before the first unexpected infected or monster encounter; use existing enemies and combat rather than explaining their origin.",
              "Continue into the welfare facility with short, connected objectives: locate the supply team's last known position, investigate signs of a struggle, find a working terminal or a rescue team message and survive escalating encounters. The official rescue operation is already ahead of the player; use interrupted radio calls, abandoned equipment or signs that it encountered something unexpected. A few survivors may still be hiding.",
              "End with a credible reason to keep searching: evidence the missing friend may have survived and been moved, a fragmentary message, a personal item beside an escape route, or testimony from a rescued worker. Do not automatically kill the friend or reveal their fate here. The player returns to Meridian with disturbing evidence, or reaches a safe extraction point and returns shortly afterward. The station's reaction should be emotional and mixed: relief at the player's return, anger at the unauthorized departure, and genuine fear of what was found. The personal rescue story drives the next chapter."
            ]
          },
          {
            "id": "missing-transit",
            "title": "Chapter II — Beyond the Last Check-In",
            "items": [
              "Follow the evidence from Chapter I through adjacent asteroid facilities: freight yards, service tunnels, accommodation decks and a damaged transit or supply terminal. The player's immediate objective remains finding the missing friend and learning what happened to both teams. Let the player discover separate survivor accounts, abandoned gear and route manifests that suggest people escaped or were moved deeper into the complex.",
              "Meridian now takes the danger seriously, but officials still have incomplete information. A trusted dispatcher, medic, engineer or security officer may begin offering practical help after hearing the player's evidence. Keep the player's identity civilian; any later sanctioned cooperation is earned through events, not an automatic promotion. Preserve optional return trips, preparations and NPC conversations in the existing hub.",
              "Investigate missing freight or a stranded local shuttle as a story lead, with quiet machinery, interrupted power and infected crew. Rescue and extraction can matter more than killing everything. The friend may be glimpsed, heard on a damaged recording or reported alive, but leave the definitive outcome to the owner. Evidence suggests the incident is connected to something carried out of the deep mining sectors, opening the route toward Ground Zero."
            ]
          },
          {
            "id": "ground-zero",
            "title": "Chapter III — Ground Zero",
            "items": [
              "Venture deeper into the asteroid mining complex, beyond the welfare facility, to the original excavation and its ore processing infrastructure, worker shelters and increasingly dangerous tunnels. Establish a sense of real distance and scale through distinct handcrafted areas and transit connections rather than endlessly repeating corridors. The deeper the player goes, the less familiar the environment becomes.",
              "Discover evidence that miners disturbed a dormant extraterrestrial organism beneath the asteroid surface. Its age and nature remain uncertain. Logs, samples and failed containment efforts begin to explain the local disaster without answering every question. Introduce stronger mutations and an optional major encounter in the deepest accessible section. Bring meaningful evidence back to Meridian.",
              "Use the missing friend and original rescue team as recurring human stakes. A later rescue, reunion, unresolved disappearance or loss is a major story decision for the owner; do not force a single outcome. If the personal rescue arc resolves here or later, let the player's motivation naturally expand to protecting the community and other affected people."
            ]
          },
          {
            "id": "contamination",
            "title": "Chapter IV — Contamination",
            "items": [
              "Evidence from the asteroid suggests contaminated cargo or personnel were transferred to other installations before the incident was understood. Follow freight manifests and research transfers to affected refineries, settlements, ships and laboratories. This is the first major widening of the campaign beyond the local asteroid complex; use ordinary shuttle or spacecraft travel where appropriate. Some locations may still have survivors, barricaded enclaves or functioning independent systems.",
              "Vary assignments: rescue, salvage, investigation, restoring equipment, securing an evacuation route and retrieving specimens. The player can now choose to help Meridian's response through trusted contacts while remaining a civilian survivor or volunteer. Give recurring NPCs a personal stake in the discoveries and gradually reveal more advanced mutations. Preserve grounded industrial science fiction; do not turn the colonies into a fantastical interconnected portal network."
            ]
          },
          {
            "id": "quarantine",
            "title": "Chapter V — Quarantine",
            "items": [
              "Meridian understands that the outbreak is biological but not how to stop it. Its civilian and security communities organize containment, medical assistance and evacuation efforts. The player helps secure surviving installations, recover research, close hazardous emergence sites, escort critical personnel and restore local communications or defenses, using existing gameplay and any owner-approved new systems.",
              "Let earlier rescues and discoveries visibly change the bustling home hub: frightened families reunited, missing-person boards updated, new refugees, strained medical facilities, a makeshift research area and changing conversations. Show consequences without turning the hub into a permanently hostile map or repetitive defense chore. A threatened transport or station evacuation can be a dramatic optional story mission."
            ]
          },
          {
            "id": "discovery",
            "title": "Chapter VI — The Discovery",
            "items": [
              "Research reveals that the organism is not simply a terrestrial-style virus. It develops complex structures, changes hosts and may have an ancient extraterrestrial origin. Investigate a sealed research facility and a deeper site connected to the asteroid excavation. Discover evidence suggesting why organisms appear to emerge from strange localized rifts.",
              "Grounded explanation preferred: early apparent portals are biological emergence sites or nests, with later unusual effects possibly tied to ancient extraterrestrial material. Keep the deeper mechanism mysterious until the owner decides; localized alien spatial phenomena are optional later science-fiction revelations, never an established human travel or energy network. Avoid contradicting the biological spread through shipping."
            ]
          },
          {
            "id": "breach",
            "title": "Chapter VII — Breach",
            "items": [
              "The infestation has become more organized and dangerous. The civilian survivor, now experienced through repeated expeditions, works alongside willing allies to enter highly contaminated facilities, deep tunnels and abandoned orbital installations where advanced mutations and unusual emergence sites concentrate. Do not make formal military enlistment a compulsory development.",
              "Use increasingly challenging objectives, new enemy combinations, hazardous surroundings and unique encounters. Identify the primary source, recover the means to reach or neutralize it and prepare with the community at Meridian for the final operation. Keep the stakes grounded in the people the player has met, including survivors and the original missing team where relevant."
            ]
          },
          {
            "id": "eradication",
            "title": "Chapter VIII — Eradication",
            "items": [
              "Launch a final expedition to the primary infestation source: a deep asteroid excavation, buried alien structure or contaminated research complex, as the owner ultimately chooses. Combine tense exploration, major hostile encounters and a decisive confrontation with the source or its guardian. The player participates as a survivor who chose to help, not a chosen hero.",
              "Give the player a concrete goal beyond endless survival: neutralize the primary colony of organisms, contain or destroy its emergence sites, then escape. A successful ending should visibly stabilize the local system, allow meaningful recovery at Meridian and acknowledge rescued survivors, discoveries and the personal story that started with the missing welfare team. Do not imply the entire universe has been cured."
            ]
          },
          {
            "id": "after-frontier",
            "title": "Epilogue — Beyond the Frontier",
            "items": [
              "After the main story, Meridian remains an explorable, lively home and dispatch point. The local outbreak is contained, but other abandoned ships, damaged colonies, isolated survivors and traces of the organism remain. Optional contracts and expeditions can continue without undoing the campaign victory. Reflect the outcome of the missing friend's story and the welfare team's fate as chosen by the owner.",
              "Potential future directions: new moons and planets, enormous derelict spacecraft with multiple decks, independent human settlements, rival salvage crews, corporate or military factions, further alien archaeology and more dangerous distant outbreaks. Add these only as the owner sees fit. Preserve the original arcade survival mode separately if desired; this story is guidance for expansion, not a demand to replace existing gameplay."
            ]
          }
        ]
      },
      {
        "id": "meridian-lived-in-overhaul-v2",
        "title": "02 — Meridian Station: Lived-In World & Interior Overhaul II",
        "description": "Fourteen new, independently copyable implementation passes for DeadGrid2D v4.2 and later. Fix tile-centred furnishing, blocky room silhouettes and repetitive spacing at their source; then rebuild the existing departments as dense, purposeful, human spaces within a vast asteroid mining complex. Preserve the existing 2D art direction and campaign.",
        "preamble": "Implement ONLY the selected phase in the current DeadGrid2D project. This is the SECOND visual overhaul of Meridian, not the original architecture pass and not a new game. The v4.2 offline baseline already has a 58×38 deterministic station, department materials, continuous bulkheads, pressure doors, shops, canopies, modular object/actor registries, anchored locals and an armory clutter experiment. Use those systems rather than recreating them. Meridian is a busy, civilian-and-military logistics hub in a vast asteroid mining complex: displaced families, miners, traders, engineers and security personnel are living in a working industrial facility adapted beyond its original purpose. Aim for grounded, lived-in hard sci-fi, with warm human spaces inside dark utilitarian steel architecture. Match the existing clean, simplified Canvas 2D isometric rendering, 2:1 projection, character size, palette and camera. Do not turn it into real 3D, detailed painted art, neon cyberpunk or an entirely different game. The goal is NOT merely more individual props, symmetrical tile rows, more glowing boxes, stronger bloom or extra NPCs. Make meaningful connected compositions, attached furniture, varying silhouettes, layered decoration and clear circulation. Preserve the existing peaceful station rules, dialogues, vendors, locked rooms, story plan, weapons, prologue/combat, saves/settings, minimap, and working shuttle departure. No new economy, survival systems or campaign scripting unless explicitly requested. Reuse cached procedural artwork, keep placement deterministic, and test the selected area with actual in-game before/after views, collision and performance checks. Do not claim tests you cannot run. If the current game is newer than v4.2, inspect and retain newer working features.",
        "phases": [
          {
            "id": "lived-placement",
            "title": "Phase 1 — Break the tile grid: spatial furnishing & composition foundation",
            "items": [
              "Start with the root cause rather than adding new models. Inspect meridianMap() in levels.js (stamp/edgeStamp, tile characters and regular furniture rows), normalizeLevel().objects, objects.js definitions, and game.js map loading, objKind, collision and depth rendering. In v4.2 most objects occupy a single tile, and objKind stores one object ID per tile; the armory's painter-only ±3px jitter barely changes the visual arrangement and does not move the collision footprint. Keep the structural tile map for floors, walls and doors, but introduce an opt-in station furnishing layer for purposeful interior placements independent of tile centers.",
              "Create a data-driven furniture instance schema using stable IDs, world coordinates or fractional tile coordinates, orientation (supported isometric facings), width/depth/height or explicit footprint, variant/tint, parent attachment and layer. Support multiple small decorations in one tile, long furniture spanning multiple tiles, wall-backed placement and close adjacency. Distinguish physical furniture from visual-only attachments such as mugs, blankets, shelf contents, cables and posters. Reuse object catalogue IDs and existing painters; legacy tile placements must keep working, especially doors, pickups, spawners and combat arenas. Do not simply make visual offsets while retaining inaccurate collisions.",
              "Integrate solid instances with a cheap station-only broad phase (tile buckets or existing spatial index), actual footprint checks, player/NPC movement, minimap representation as appropriate and route validation. Derive depth from the actual base/foot position and account for elongated objects; split large visual assemblies into sortable pieces when necessary. Furniture should not become invisible obstacles or allow walking through beds. Decorative pieces should not create phantom collisions. Keep walls, pressure-door state and mission triggers authoritative in the existing system.",
              "Add reusable composition templates: workstation plus chair/tools; cot plus locker/bag/curtain; dining bench plus table and trays; supply shelf plus boxes; market counter plus rear inventory; checkpoint plus barrier and guard anchor. Use local offsets and deterministic variants, not random scatter each frame. Allow authoring separate seated/standing NPC anchors, light positions and reserved walk lanes. Support visual attachment surfaces and multi-tile objects without requiring a separate simulation per prop.",
              "Build ONE visible comparison area, ideally an existing armory pocket or small concourse corner: replace sparse tile-spaced pieces with a compact functional cluster of mixed sizes, tight adjacency and sub-tile placement. Show actual before/after at the same camera zoom. Confirm route, collision footprint, draw order from all directions and repeatable reload. Do not convert the whole station yet; the purpose is to prove the new foundation with a tangible visual improvement."
            ]
          },
          {
            "id": "lived-architecture",
            "title": "Phase 2 — Architectural rhythm, floor suppression & believable interior structure",
            "items": [
              "Keep the overall 58×38 station footprint initially. Audit the existing room proportions and wide circulation routes in meridianMap rather than simply adding another uniform border of walls. Design a clear main circulation spine, shorter service branches, recessed door approaches, built-in alcoves and defined activity pockets. Where the current plan allows, use shallow wall returns, partial-height dividers, support posts, inset cabinets, corner benches and open room entrances to break the box-room silhouette. Do not cut off accessible areas or open the sealed quarters.",
              "Improve the existing continuous bulkhead renderer rather than reintroducing individual tile-cubes. Add reusable wall-mounted service panels, cable trays, conduits, ventilation grilles, reinforced columns, light housings, recessed door frames, corner trims and occasional exposed service recesses. Use joined runs with shared ends, layered depth and believable mounting; avoid a separate giant object every tile. Keep existing door animation, pressure doors and roof fading behavior.",
              "Reduce contrast of the repeating diamond deck motif in arch.js FLOOR_MATS and cached floor sprites. Prefer larger multi-tile plating patterns, seam breaks, directional service strips, grating runs, patched metal and subtle wear along routes and edges. Keep projection and collision unchanged. Overlay irregular zone-sized rubber mats and worn strips beneath furniture groups rather than making every tile equally ornate. Use muted regional color and practical signage; preserve enough floor contrast to guide movement.",
              "Use a composition map showing busy pockets, deliberately clear routes, and occasional open gathering space. Target most visible furniture as part of meaningful groups, not an arbitrary coverage percentage. Prioritize variation in footprint and spacing: dense against one edge, open service access on the other; a long unit next to a short unit; connected equipment instead of repeated cubes. Capture before/after of the same broad station view and verify door/route readability. This phase sets architectural rhythm; later phases dress each room."
            ]
          },
          {
            "id": "lived-atrium",
            "title": "Phase 3 — Atrium, public concourse & circulation spine",
            "items": [
              "Recompose the central atrium and current promenade without erasing its waystar, observation vista, hydroponics or important routes. Turn the main walking spine into a clearly legible transit path with occasional widened gathering nodes and sheltered edges. Keep the current main promenade lane and cross-station access usable; preserve a continuous accessible route at the player's actual collision diameter plus comfortable passing space.",
              "Instead of evenly spaced small planters, tables and lamps, design a signature public landmark and two or three distinctly shaped social islands. Build one long curved or segmented planter with inset benches, a smaller asymmetrical lounge nook, and an information/notice point with a practical map, timetables or community notices. Give seating backs, cushions, supports, bags, mugs and believable orientation; use joined footprints and meaningful empty seat access. Avoid placing a hologram at every island.",
              "Use existing planter, grove, lounge and info-board assets as building blocks but combine them into connected silhouettes. Add floor stencils, overhead or wall-mounted direction signs, waste bins and water stations at sensible junctions. Make observation glass a real pause point with a narrow bench and side-mounted fixtures. Use subdued deck around the islands, warm pools of light on social groups and cooler light down the walkways.",
              "Place NPC anchor groups near the seats and information board, not in the center of the main travel lane. Keep a few passersby and gaps between groups; do not solve visual density by filling every route with people. The result should feel like a recognizable station public square, not a decorated empty corridor."
            ]
          },
          {
            "id": "lived-market",
            "title": "Phase 4 — Bustling commercial promenade & improvised trade",
            "items": [
              "Rework the existing five permanent shops (SUPPLY, COFFEE, GEAR, SALVAGE, PARCELS) into distinct connected businesses; preserve their identities and actual vendor roles/dialogue. The current regular stall spacing and isolated counters make the market read like a row of boxes. Group two or three frontage segments into continuous shop walls, use shallow L-shaped counter runs, rear shelving, recessed storage and side access for staff. Vary storefront widths and setbacks within available space.",
              "Design each store as a miniature scene: supply has food cases, water packs and stock behind the clerk; coffee has a machine, mugs, a pastry display and a tightly arranged shared seating pocket; gear has hanging suits, helmets and tool racks; salvage has a repair surface and trays of mismatched parts; parcels has labeled bins, luggage and a dispatch cart. Use small drawn attachments to surfaces, not individually collidable objects occupying whole tiles. Keep displays as decoration, not automatic loot.",
              "Introduce a modest improvised refugee-operated market nook with canvas shade or fabric privacy panels, stacked mixed cases, hand-painted signage, a portable work lamp and a few belongings. Keep it indoors and practical: fabrics tied to bulkheads and frames, not an outdoor bazaar transplanted into space. Distinguish official fascia signage from human hand-lettered signs.",
              "Place short asymmetric queues, staff anchors behind their actual counters, tables of different sizes close to shops, and wall-backed resting spots. Keep the existing through-lane clear, vendor interaction reachable and local movement functional. Use warm working light and subtle cyan equipment indicators, not overwhelming colored signage. Test each shop's existing conversation and all cross-market routes."
            ]
          },
          {
            "id": "lived-refugees",
            "title": "Phase 5 — Refugee accommodation & civilian welfare district",
            "items": [
              "Introduce a recognizable civilian/refugee living area within existing underused public or service-side space, subject to route validation. Do not convert the locked crew quarters, medical access, emergency exits or shuttle lane into camps. Inspect available space and choose a compact contiguous footprint; if space is limited, build one convincing pocket rather than enlarge the entire map. The station is a functioning asteroid facility already accommodating displaced people, not a post-apocalyptic ruin.",
              "Build reusable shelter compositions: two to four mismatched cots close together, shared lockable storage, bags tucked beneath beds, folded blankets, a privacy curtain or canvas divider, a reading lamp, water bottles and personal photos. Create family alcoves with different arrangements and restrained fabric colors, hanging laundry between structural supports, stacked suitcases and donated supply boxes. Give cots thin bed frames, uneven bedding silhouettes and small personal items; do not repeat identical cuboid bunk rows.",
              "Provide a small community welfare node with a registration desk, distribution counter, food/water storage, a missing-person/community noticeboard, benches and a modest communal table. Make these joined scenes with reachable queues and standing space. Show human adaptation through taped repairs, handwritten labels, reused crates as seats and occasional toys/books. Keep fire safety and station access believable: no open flame in sleeping areas, no clutter blocking pressure doors.",
              "Use warm portable practical lighting, softer materials and a quieter mood than the military areas. Assign civilian/aid-worker NPC anchors via the existing role/local system or the foundation from Phase 1. Add only cosmetic activities or ambient dialogue if safe; do not introduce refugee resource simulation or advance the missing-team storyline. Verify walking around beds, visual-only fabric occlusion and access to all existing departments."
            ]
          },
          {
            "id": "lived-mess",
            "title": "Phase 6 — Mess hall, communal dining & crew recreation",
            "items": [
              "Replace the six evenly spaced table arrangements in the existing mess with varied dining clusters that fit a real working station. Keep the established canteen servery, drink dispensers, espresso, cold units, card corner and snooker facilities. Use a few long shared tables with continuous benches, one smaller booth against a bulkhead, a cramped coffee table and a recognizable recreation nook. Chairs should sit near tables, not one tile away; support partially tucked chairs and clearly traversable aisles.",
              "Compose a continuous food service workflow: cold storage and preparation behind the counter, serving line and trays in front, nearby drinks, then waste collection on the way out. Connect counter segments, add shelves above or behind, food containers, plates, cups, utensil boxes and small stains. Use surface attachments and reusable meal variants rather than extra solid props for every item.",
              "Create a social recreation corner using existing snooker and game tables, with stools, cue rack, noticeboard, bench and stored belongings. Avoid two identical isolated setups if a shared room composition reads better; retain any working interaction. Add personal traces to the dining area: cups left on edges, displaced chairs, trays on a return shelf, duty notices, a battered table corner and occasional cloth or bags.",
              "Warm pendant or wall lighting should group diners and counters, while circulation stays clearer and slightly cooler. Use lightweight seated/standing anchors and occasional conversations; preserve existing E dialogue, actor scale and access. Verify player can navigate dining clusters without getting stuck between bench and table."
            ]
          },
          {
            "id": "lived-medlab",
            "title": "Phase 7 — Medical & research wings: real work cells, not equipment rows",
            "items": [
              "Preserve the existing two medical canopy wards, stasis pods, pressure door, medical props and research equipment. Replace regularly spaced beds and isolated instrument tiles with believable clinical bays: each bed grouped with its monitor, bedside storage, folded sheet, treatment cart, partial privacy screen and accessible standing space. Align some beds along a common service wall with mounted utility outlets and task lights; use asymmetric trauma treatment and routine-care cells.",
              "Differentiate a reception/triage pocket, routine beds, higher-acuity trauma equipment and stasis corner within the existing room. Use connected cabinets, wheeled carts and an organized clean supply surface, with one or two signs and practical status lights. Keep a clear patient/staff access route around each assembly, existing canopy fade and pressure door unchanged. Do not add healing gameplay.",
              "Recompose science into a continuous shared bench run with sample preparation, analysis instruments and data terminals, plus a separate containment/research station with racks, storage and sealed cabinets. Put microscopes, sample tubes, screens and tools ON work surfaces, at plausible scales and local offsets. Add wall utility rails and occasional technical notices; preserve existing ordinary early-game research and avoid revealing alien story details.",
              "Maintain a clean clinical palette with selective teal/white task light and a restrained lab contrast. Add work anchors facing actual bench surfaces and avoid NPCs standing inside props. Verify depth ordering beside beds, screens and lab benches, route access and existing doors; don't turn these areas into a new simulation."
            ]
          },
          {
            "id": "lived-command",
            "title": "Phase 8 — Command, dispatch & communications operations",
            "items": [
              "Rebuild the existing command composition around its already implemented tactical/traffic table and ops consoles. Replace separate console boxes with a connected angular or curved console bank and integrated seating, a recognizable duty officer desk and a back-wall status board. Put paperwork, maps, headsets, keyboards, small displays and cables on surfaces; use two or three screen sizes and purposeful facing rather than glowing identical cubes.",
              "Show different work functions using a common visual kit: a dispatch station managing transport schedules, a communications position, a logistics/status position and a central briefing spot. Make the space visually coherent as a room in a working asteroid facility; decorative traffic diagrams can show ordinary freight and shuttle movements, without inventing a magical network or campaign events.",
              "Preserve officer conversations, entrances and player access. Place duty NPCs at reachable workstation anchors and an optional small group near the briefing table, leaving the central route and screen visibility intact. Use subdued cool ambient light with task-lit consoles, not screen glare everywhere. Check that the player is never hidden behind a large continuous desk or panel."
            ]
          },
          {
            "id": "lived-security",
            "title": "Phase 9 — Armory, military staging & security: compact functional layouts",
            "items": [
              "Use the existing v3.7 armory experiment as a starting point rather than rerunning it. It already has asymmetrical pockets, grime, coolant puddles and small painter offsets. Convert representative clusters to the new placement/footprint foundation so physical gear can sit close together and against walls. Build larger continuous rack/locker runs, attached accessory shelves and a genuinely connected weapon issue counter; retain existing caches and gameplay semantics.",
              "Make the military area visibly distinct from civilian shelters: organized stackable cases, numbered equipment bays, muted olive/steel colors, strapped cargo, security notices and disciplined but not perfectly symmetric spacing. Add a staging island with connected prep benches, helmets, folded kit, equipment cases and a check-in desk. Keep equipment decorative unless already collectible; do not change weapons, ammo, unlocks or stats.",
              "Refine existing gate/scan arch, decorative turrets, barriers and guard positions into a coherent checkpoint. Group side barriers, scanner equipment, a desk and wall-mounted communications with clear lane markings and adequate passage. Avoid adding extra security mechanics, new restrictions or turret behavior. Provide an adjacent small waiting niche for civilians, separated visually from military issue operations.",
              "Ground the assemblies with contact shadows and localized wear, keep the existing stain/puddle effects subtle and respect walk-through behavior. Make guards and marines stand in logical posts with sight lines, not scattered among stock. Verify pressure doors, gate passage, armory access, player holster rules and actual footprints."
            ]
          },
          {
            "id": "lived-quarters",
            "title": "Phase 10 — Crew accommodation, corridor alcoves & human traces",
            "items": [
              "Retain the existing sealed quarters block and locked doors; do not make private cabins accessible unless the owner requests it. Improve their visible interiors using compact built-in furniture assemblies: wall-backed bunk and storage run, shallow desk, reading lamp, personal photo board, suitcase under the bed and shelves above. Use meaningful room variants rather than decorating every cabin with the same grid-centered objects.",
              "Add lived-in but restrained details to public rest alcoves and corridor edges: a shared narrow bench, noticeboard, jacket hooks, personal locker banks, a water dispenser, small cleaning cart, maintenance sticker and a few bags. Attach small objects to walls or benches rather than putting them in the middle of travel lanes. Use human-scale furniture silhouettes, rounded or tapered elements and fabric accents to soften the blockiness.",
              "Make the corridors feel like they belong to one working settlement: numbered compartments, transit directions, utility panels and occasional localized repairs. Introduce small functional clusters near entrances, with open stretches between them. Do not turn every corridor into a refugee camp or cover every wall with signs. Ensure privacy dividers/canopies and wall occlusion behave as expected and keep all door restrictions intact."
            ]
          },
          {
            "id": "lived-logistics",
            "title": "Phase 11 — Quartermaster, freight handling & industrial stores",
            "items": [
              "Transform existing quartermaster storage into convincing connected freight work cells rather than a checkerboard of crates. Build multi-tile shelving runs using shared frames and mixed container sizes, several tightly stacked pallet clusters, low adjacent cargo piles and a clear dispatch counter linked to a stock terminal and nearby cart. Use variation in stack height and silhouettes; add straps, netting, labels and handles as visual attachments.",
              "Show a believable workflow: incoming cargo staging, sorting/inspection, organized storage, outbound staging, then clear marked trolley access toward the hangar. Keep lanes visibly distinct from dense storage. Fit shelves and counters against real walls where possible; use actual footprints for large cargo structures and leave realistic access faces. Preserve existing pickup semantics and all paths.",
              "Make heavy cargo readable at gameplay zoom: large industrial containers, smaller cases, open parts bins, protective wraps and carts instead of repeated identical cubes. Keep a coherent muted industrial palette with local task lighting. Add work anchors at the dispatch counter and cargo inspection area; do not create freight AI or inventory gameplay. Verify actual solid placement, sorting near tall shelves, and safe route to the shuttle."
            ]
          },
          {
            "id": "lived-engineering",
            "title": "Phase 12 — Engineering & repair: connected machinery, believable depth",
            "items": [
              "Preserve current generators, heat exchangers, pumps, reactor columns, weld benches, fans, coolant lines and maintenance visuals. Compose machinery into linked systems rather than scattered individual boxes: generator bank connected by pipe runs to exchanger/pump assemblies, a shared cable tray to wall service panels, a service catwalk or marked clear lane, and a defined repair work cell.",
              "Design distinctive connected silhouettes: a long base assembly with cylinders and flanges, tall narrow heat exchanger next to low pumps, pipes that visibly enter equipment, overhead-looking cable trays at appropriate wall depth and maintenance panels mounted on actual walls. Use layered 2D geometry and cached repeated components; keep dynamic gauges, fan rotations and welding sparks sparse and local.",
              "Make workshops tight and purposeful: L-shaped workbench, tool board, tool chest, parts bin, removable access panel, cable coil and rolling cart. Add scuffed floor edges and occasional restrained oil/coolant marks concentrated near machinery, not evenly over the whole department. Use amber task lights, cooler utility indicators and grating patches; preserve the clean simplified isometric style.",
              "Keep service access, doors and actual collision footprints safe. Engineers should face their work and stand clear of machines; use existing cosmetic anchor/animation foundations. Do not simulate station power, fuel, repair economy or add new hazards. Confirm machinery occlusion, passage and performance."
            ]
          },
          {
            "id": "lived-hangar",
            "title": "Phase 13 — Docking hangar, industrial shuttle & transport staging",
            "items": [
              "Retain the existing recognizable MSV-02 shuttle/skiff, landing pad, sealed bay pressure doors, fueling/pipe chase, repair equipment and current departure target. Improve the bay as an operational industrial transport space with connected support structures, recognizable loading infrastructure, wall-side cargo stacks, maintenance steps or platforms and designated access lanes. Do not replace the shuttle model with unrelated spacecraft or change the camera.",
              "Create a visual loading story: secured pallets at a staging edge, a handling cart near the ramp, grouped fuel/service equipment connected to the ship, tool cabinets and open repair workbench, and a small waiting/boarding area near the approach. Keep bulky equipment near edges, with broad clear clearance around the vessel. Use painted floor numbering, safety boundaries, direction signs and restrained dock status lights.",
              "Refine silhouette and depth with layered hull panels, protective corner trim and mechanical support details compatible with the existing simple renderer. Add crew/pilot work anchors, an optional passenger queue and occasional maintenance activity. Keep the actual boarding ramp and departure trigger visible, accessible and unobstructed; test launch from Meridian to the intended current campaign destination. Do not change mission flow, rescue storyline or prologue."
            ]
          },
          {
            "id": "lived-final",
            "title": "Phase 14 — Station-wide human activity, visual cohesion & acceptance",
            "items": [
              "Walk the entire station in the actual game after the department passes. Look for empty showroom floors, isolated furniture, repeated center alignment, redundant signs, generic crates, overly strong floor diamonds and rooms that still lack a recognizable focal scene. Correct these with purposeful placement and attached details, not another blanket scatter pass. Compare the same camera views against the original v4.2 station and the Phase 1 proof area.",
              "Improve ambient human activity using the existing actors, vendors, locals and NPC dialogue framework. Give a proportion of the current crowd logical destinations and lightweight work/rest/queue anchors: sit at tables, wait near shops, check a terminal, linger with a friend, stand by a cot, patrol near gates, work in a repair pocket. Use deterministic or staggered updates, reasonable dwell times and role-appropriate positions. Avoid forcing new complex AI, collisions between seated NPCs and furniture, constant speech bubbles or artificial crowds in doorways. Preserve E interaction and any later-added voiceover.",
              "Unify final lighting and readable depth: warmer public/refugee areas, neutral clinic, cooler dispatch, industrial amber in engineering and docks, controlled military lighting. Contact shadows under connected furniture, subtle irregular wear, selective light falloff and layered foreground/roof fading should provide depth without obscuring the player or changing the graphical style. Retain existing low-cost lighting/culling options; add a station-detail quality toggle only if profiling demonstrates value.",
              "Validate deterministic reload, all accessible room routes, solid footprints, door clearances, NPC anchors and dialogue, canopy fading, minimap, stationary vendors, player movement, settings/audio, offline export, main campaign shuttle departure, and parked prologue combat. Keep before/after frame-time measurements at the same zoom, crowd and graphics settings. Cache static floor/prop compositions where useful, cap decorative effects, cull offscreen assemblies, and avoid new per-frame allocations. Report actual results and known limitations. Do not rewrite story, progression or combat to finish a visual overhaul."
            ]
          }
        ]
      },
      {
        "id": "deadgrid-level-campaign-editor",
        "title": "03 — DeadGrid World Builder: Level Editor & Campaign Studio",
        "description": "Twelve independently implementable phases to turn the existing isometric 2D engine into an in-game, visually faithful map-authoring toolkit. Hand-paint tiled architecture, furnish rooms with free-positioned reusable assets, designate rift spawns and mission endpoints, save and play-test named maps, then assemble them into the existing Severed Frontier campaign without rewriting game code.",
        "preamble": "Implement ONLY the selected phase, in order, in the owner's current DeadGrid2D project. Treat the existing Campaign Story Guide and Meridian Lived-In Overhaul II as the intended baseline; first inspect which of their systems have actually been implemented and reuse them. The repository's v4.2 baseline uses levels.js ASCII tile maps (P player, X exit, Z spawner), normalizeLevel, arch.js FLOOR_MATS and continuous bulkheads, objects.js OBJECT_TYPES/objectById, iso.js worldToScreen/screenToWorld, game.js parseMap/loadLevel, tile-indexed G.solids/G.foot/G.objKind, and real rift portal effects. The editor must be a first-class in-game tool accessible from the main menu, not a launcher feature, external editor, 3D rewrite, or separate rendering engine. Keep tiled structural geometry and continuous world-space prop instances as distinct layers. Extend the shared runtime and actual painter/collision pipeline once; do not fake free placement with decorative offsets while collision remains tile-centred. Preserve built-in Meridian, prologue, procedural levels, saves, menus, music, controls, visual overhaul and campaign narrative. Owner-authored geometry and assets must never be silently regenerated or re-scattered. Make each phase independently usable and testable; no later phase implementation, no placeholder buttons, no new game mechanics unrelated to authoring. All authored content must survive future Perchance HTML replacements through explicit portable data exports; browser storage alone is not a backup or cross-device sync.",
        "phases": [
          {
            "id": "editor-data-foundation",
            "title": "Phase 1 — Shared level document, compatibility & editor entry",
            "items": [
              "Add a dedicated Level Editor button to the existing main menu with a clean return path. Introduce a versioned map document with stable map ID, name, description, dimensions, coordinate units, theme, seed, tile/floor and wall layers, object instances, markers, architecture metadata, mission rules and optional extensions. Separate display name from ID and authoring data from runtime mutable state. Keep map format declarative JSON, not embedded executable code.",
              "Implement conversion from the actual existing level definitions: equal-length ASCII rows, materials, guides, windows, queues, signs, canopies, departures, pickups, locals, objectives and object placements. Preserve unknown supported extension fields; use explicit migrations with warnings. Build an adapter to the existing normalizeLevel/parseMap pipeline and a direct load-by-document entry point, avoiding magic campaign indices. Existing LEVELS and genLevel behavior must remain unchanged.",
              "Add a minimal usable editor shell: new blank map with size/theme, open a read-only built-in map as an editable copy, inspect map metadata, preview using the shared isometric camera and renderer, and return to menu. Author a small sample map and compare imported Meridian/prologue snapshots against their original runtime output; no accidental loss of props, lights, doors or exits. Keep authored maps separate from stock content.",
              "Acceptance: new and imported map documents load, round-trip through JSON without semantic loss, and run through the existing game loader; old built-in levels, settings and offline download still work. Do not yet build free placement or campaign tooling."
            ]
          },
          {
            "id": "editor-workspace",
            "title": "Phase 2 — Professional visual workspace, camera & editing controls",
            "items": [
              "Create a usable desktop-first editor: central full-size isometric viewport, top toolbar (New, Open, Save, Undo, Redo, Test, Exit), left tools/layers, right context-sensitive inspector/catalogue, bottom coordinates and selection status. Keep panels collapsible, keyboard shortcuts discoverable, canvas focus isolated from gameplay, and basic touch pan/zoom/selection available where feasible.",
              "Reuse iso.js projection and inverse projection; cursor world position must be accurate at every zoom and pan. Provide wheel zoom around cursor, middle mouse or Space-drag pan, fit-to-map, optional grid, top-down orthographic layout view and isometric preview of the same data. Provide clear placement ghosts, selected outlines, invalid placement feedback, tooltips and toggles for floors/walls/props/gameplay markers/lighting.",
              "Create a common command-based editing transaction system supporting undo/redo, brush-stroke grouping, selection/multi-selection, delete, duplicate, copy/paste, drag, cancel, dirty-state tracking and unsaved exit warnings. Prevent editor state from being mutated by the gameplay preview. Use only one source of truth; do not build a second map engine.",
              "Acceptance: reliably select the intended tile/point under the cursor, undo a multi-tile stroke in one step, zoom/pan without drift, switch view without changing data, and reopen a map without losing edits."
            ]
          },
          {
            "id": "editor-architecture",
            "title": "Phase 3 — Paint tiled floors, rooms, corridors, bulkheads & doors",
            "items": [
              "Implement tile brush, rectangle fill, flood fill, line/drag tools, eraser, room rectangle and corridor tools. Allow empty/void versus traversable floor versus solid structure; create rooms of different shapes by combining brushes. Paint from actual FLOOR_MATS and urban/station floor variations: metal decking, grating, medical surfaces, worn/cracked floors and any later visual-overhaul materials. Separate surface appearance from walkability.",
              "Add a wall/bulkhead tool with snapped runs and correct joins, corners and end caps using existing continuous wall painters. Use doors/pressure doors, gates, windows and trim from the real architecture catalogue; door insertion must replace the correct wall segment and preserve its runtime state, clearance and sight behavior. Keep full-tile walls initially rather than introducing arbitrary geometry or confusing thin-wall edge semantics. Support room cutouts and corridor joins.",
              "Provide named room/zone selection with editable labels, department material brush, guides/safety markings, floor decals, observation windows and canopy/roof regions using current architecture metadata. Allow roof visibility/cutaway while editing. Show walkability overlay and open/closed doors; never make a decoration layer erase structural collision.",
              "Acceptance: create a small mining depot from an empty map with three differently sized connected rooms, a corridor, closed exterior, doors and several floor materials. Playable geometry must match the editor and the real game renderer without automatic layout changes."
            ]
          },
          {
            "id": "editor-instance-runtime",
            "title": "Phase 4 — True off-grid asset instance & collision foundation",
            "items": [
              "Inspect post-overhaul object placement first. In v4.2 a tile has one G.objKind/G.foot slot and placeObject anchors lights at the tile centre; this cannot represent multiple naturally positioned furnishings. Introduce or extend shared per-instance records (instance ID, catalogue asset ID, world x/y, supported orientation, optional supported scale/variant, anchor, footprint and layer). Keep existing tile-based structural solids; translate legacy object placements to centred instances only where appropriate, without duplicate drawing/collision.",
              "Use spatial buckets or another bounded broad phase for prop collision. Movement, AI, projectiles, line of sight, door interaction, and clearance checks must respect actual instance footprint and existing solid=0/1/2 semantics; low blocks remain low blocks. Support multi-tile furniture and nonblocking clutter coexisting with furniture in a tile, and rotated footprints for orientations the real painter supports. For unsupported art rotations/scales, disable controls rather than misalign art and collision.",
              "Refactor the existing painter dispatch to accept actual world anchors; use the shared isometric depth ordering, ground contact points, shadows, lights, culling and occlusion. Reuse existing assets and later overhaul assemblies; avoid one canvas or expensive per-frame allocation per prop. Separate wall-mounted/attached decorative children from independent collision; their positions follow parent transforms where supported.",
              "Acceptance: move a table off-centre, put chairs at its sides, place small clutter on/near it, rotate a supported shelf and walk around them in the actual game. Compare visual footprint to live collision and projectile behavior, and verify imported stock levels remain visually and mechanically equivalent. No general gameplay rewrite."
            ]
          },
          {
            "id": "editor-asset-browser",
            "title": "Phase 5 — Asset catalogue, free placement & lived-in room composition",
            "items": [
              "Build a searchable thumbnail catalogue directly from OBJECT_TYPES and any post-overhaul assembly registries, using the real painter for previews. Categories: architecture, seating, beds, desks, storage, industrial equipment, medical, science, shop, security, lighting, cargo, plants, debris and decoration. Show footprint, walkability, available variants and attachment surfaces. New assets registered later should appear automatically; no copied editor-only asset catalogue.",
              "Make free placement the default for furnishings and decor; offer optional full/half/quarter-tile snapping, wall alignment, rotation step selection and alignment guides. Drag a ghost into position, click to place, select and move via world coordinates, duplicate, multi-select and group. Inspector supports exact coordinates, supported rotation, variant, scale, light settings and lock; warn of structural/solid overlap but allow intentional decoration and valid surface placement. Keep structure tools snapped.",
              "Add authorable reusable furniture groups and room-kit stamps (desk + chair + terminal, bunk + locker, cargo stack, medical bay, workshop, canteen corner). Preview entire footprint and rotate supported group orientations; after stamping, individual items remain editable. Optional decoration scatter brush must be opt-in, bounded to the selection, seeded and previewable, never a mandatory generator.",
              "Acceptance: hand-furnish an asymmetrical cramped mess hall and a repair workshop with deliberate clear paths, attached details and clustered props; there must be no forced tile-centering, equal spacing, or changes when the level is loaded."
            ]
          },
          {
            "id": "editor-atmosphere-npcs",
            "title": "Phase 6 — Lighting, environmental storytelling & peaceful actors",
            "items": [
              "Expose existing lighting/architecture systems through inspector tools: place lamps, signs, signage text, floor wear, stains, roof/canopy regions, windows, ambient color/darkness, music ID and local light presets. Preview lighting on/off, roof fading, occlusion and minimap using the game renderer. Use bounded light counts and existing culling/caches; no arbitrary shader redesign.",
              "Add existing NPC/actor catalogue placements, fixed NPC anchors, local crowd regions, vendor/work/rest anchors and patrol points only where supported by current AI. Give authored NPCs stable IDs, names, roles, facing, interaction/dialogue references and optional simple behavior. Avoid introducing a new AI simulation; if a feature is not yet supported, implement the smallest shared runtime adapter needed or leave its control unavailable.",
              "Support peaceful station, combat and mixed rule presets without assuming all civilians are hostile. Preview player walkways, usable doors, queues, interactions and valid anchor placement. Preserve the campaign's opening bustle and ordinary civilian life. Author an example quiet welfare outpost with personal details, a deserted supply room and contrasting lit/dark zones.",
              "Acceptance: selected lights and NPCs appear where authored, vendors and interactions work, roof/foreground fades do not hide the player, and peaceful maps never spawn enemies by default."
            ]
          },
          {
            "id": "editor-gameplay-markers",
            "title": "Phase 7 — Player start, finish, pickups & mission marker placement",
            "items": [
              "Introduce distinct gameplay marker tools with icons and labels for player start/facing, finish/extraction, shuttle departure, optional entry/return points, health/ammo/weapon pickups, and supported interactable/objective markers. One default player start is required per playable map; multiple named arrival markers may be linked later. Place markers on valid floor; display position, radius and reference ID. Markers are editor-only overlays unless the game already renders their runtime effect.",
              "Configure map rules in an inspector: peaceful or combat, enemy spawning, difficulty tier, existing enemy budget and alive cap, exit open on arrival or after clear/objective, extraction trigger radius, and available supported pickups. Reuse existing player initialization, exit, departure and weapon systems; do not silently change balance or heal/carryover behavior.",
              "Build a first end-to-end custom mission: start in a docking vestibule, collect supplies, pass through doors, and finish at a clearly marked freight lift. Validate start and finish reachability with actual clearance, account for openable doors and avoid markers hidden inside solids. Warn about missing/duplicate starts, invalid IDs and absent required exit.",
              "Acceptance: test the authored starting position and facing, pickup placement, exit gating and finish event in the real game; no placeholder teleport or bypass."
            ]
          },
          {
            "id": "editor-rift-spawners",
            "title": "Phase 8 — Hand-placed enemy rift portals & randomized encounter director",
            "items": [
              "Add a dedicated rift-spawn marker with exact anchor or user-drawn small spawn zone, radius, enabled state, weight, optional group, allowed enemy types/weights from ZOMBIE_TYPES, interval/jitter, per-marker budget and optional concurrent cap. Map-wide settings control total budget, alive/in-flight cap, minimum player distance and start delay; use existing tier and pacing defaults when unspecified. Provide a simple default mode with only position required.",
              "Adapt current spawnZombie/G.spawners and G.portals pipeline so a weighted eligible authored marker is selected at runtime, a real rift materializes at a valid point within its allowed zone, charges, emits an enemy, lingers and collapses with the existing audio/visual effects. Exact marker mode does not wander. No random spawns elsewhere, freeSpot teleport to distant locations, or random-edge fallback on strict authored maps. If all markers are blocked/ineligible, defer, expose a debug reason, and do not consume budget.",
              "Allow simple activation choices (on map start, player enters a named zone, objective/trigger event, or manual scripted event through the later mission editor). Respect occupancy, radius clearance, path access, peaceful rules, in-flight portal accounting and finite wave totals; ensure blocked spawners cannot cause endless clear-to-exit softlocks, with editor validation and explicit diagnostics. Optional seeded test encounters aid reproducing bugs; ordinary runs may vary.",
              "Acceptance: place three rift zones in different rooms, configure weighted randomized bursts, test exact and zone modes, disable one, and prove every enemy originates at an authored eligible marker with the real portal effects. Check no spawns in walls or on the player's arrival point, no cap overshoot, and exit unlock only after the configured completion rule."
            ]
          },
          {
            "id": "editor-map-library",
            "title": "Phase 9 — Named map library, save/load, revisions & portable exports",
            "items": [
              "Create an in-game map library with New, Open, Rename, Duplicate, Delete (confirm), Save and Save As; show thumbnail, dimensions, theme, type, last edited time, validation status and stable ID. Search/filter hub, combat, industrial, medical, mining, etc. Built-ins remain read-only unless duplicated. Saving a map with the same name must not unintentionally overwrite another map.",
              "Use IndexedDB or a suitable durable browser store for map documents, separate from existing player saves/settings. Autosave a recoverable draft, retain a small bounded revision history and keep manual saves explicit; surface storage failures and never report success before persistence. Save/load all layers, markers, asset transforms, group IDs, metadata and extension fields.",
              "Add download/export of individual maps as versioned JSON and import from file, with safe parsing, validation, schema migrations, duplicate-ID conflict choices and missing-asset diagnostics. Add full library backup/restore with preview and conflict handling. No eval or remote code execution. Browser local storage may vanish when Perchance's origin, file or browser changes; explicit JSON backups are the supported way to move maps across devices and later offline HTML exports.",
              "Acceptance: create and name two maps, reload the game/browser, rename without changing IDs, duplicate and edit independently, and import an export into a clean browser session with equivalent layout, props, lights, markers and playable behavior."
            ]
          },
          {
            "id": "editor-playtest-validation",
            "title": "Phase 10 — Instant play-test, validation, debug layers & iteration",
            "items": [
              "Add Test Map and Test From Cursor using a cloned document, the same runtime/collision/rendering and a temporary test profile; return to exact editor camera, selection and unsaved draft. Test mode must never alter live campaign progress, unlocks, ammo saves or source document; reset/retry clears runtime actors and portal state. Explicitly distinguish normal start test from cursor-start test.",
              "Build a validation panel with actionable errors/warnings and click-to-focus on problem positions: missing start/finish, disconnected rooms, doors without clearance, unreachable exit/objectives, invalid spawn zones, conflicting solids, missing catalogue IDs, unsupported transforms, excessive light/prop counts, invalid references and out-of-bounds markers. Use existing validateContent/routeCheck as foundations but add instance-aware actor-radius reachability and openable-door handling; distinguish intentional inaccessible scenery from broken objectives.",
              "Expose optional walkability, collision shapes, blocked sight, spawn radius/eligibility, navigation, light and depth overlays, current FPS/frame timings, actor counts and reproducible test seed. Disable expensive overlays during normal play. Rebuild caches only on relevant edits and retain offscreen culling/static draw caches; test maps at Meridian scale and denser authored scenes on the owner's actual browser.",
              "Acceptance: create a deliberately broken map, click validation errors to fix them, complete a real combat playtest and return to editing with no changes lost. Report before/after runtime performance and known limits rather than inventing targets or claiming parity without measurement."
            ]
          },
          {
            "id": "editor-mission-authoring",
            "title": "Phase 11 — Mission objectives, triggers, dialogue & encounter sequencing",
            "items": [
              "Build a data-driven Mission Inspector on top of the editor, using stable IDs for triggers/zones, NPCs, objectives, doors, spawn groups, items and arrival/exit markers. Offer supported conditions such as enter zone, interact, collect item, defeat group, survive duration or objective complete; actions include show existing dialogue/voiceover, enable/disable rift group, unlock door, update objective, enable extraction and play existing audio cue. Only expose actions with real runtime implementation; no arbitrary code scripting or full visual-programming system.",
              "Support ordered objective lists and optional prerequisites, one-shot/repeat flags, simple named flags, descriptive mission brief, success/failure handling, objective tracker and checkpoint references where supported. Validate missing IDs, cycles that prevent completion, inaccessible objectives and impossible spawn gates. Keep logic independent of map art so visual revisions do not erase story or mission flow.",
              "Use the existing Severed Frontier guide for a small proof mission: reach the missing team's welfare facility, inspect a disturbed supply crate/terminal, discover evidence, trigger an authored rift encounter and reach extraction. Preserve the player's civilian motivation and the gradual reveal. Portal markers are enemy effects, not routine human transit. Do not hardcode an outcome for the missing friend or implement the rest of the story.",
              "Acceptance: create, save, reload and complete this mission using only authoring tools and existing gameplay; test fail/retry and flag reset; confirm objectives and dialogue use the normal HUD and interaction systems."
            ]
          },
          {
            "id": "editor-campaign-studio",
            "title": "Phase 12 — Campaign Studio, chapter sequencing & complete workflow",
            "items": [
              "Add a separate Campaign Editor/Studio reachable from the main menu/editor. Create, name, duplicate, edit and export a versioned campaign document. Organize chapters and missions in a drag-reorder timeline/list, each referencing a saved map by stable ID plus optional pinned revision, entry/exit marker, briefing, completion condition, difficulty and next mission. Support linear sequencing first, repeat visits to a hub and explicit optional branches only if existing mission flags can validate them. Renaming a map never breaks its campaign links.",
              "Use the existing campaign loader and transitions via a small shared campaign runner: new campaign selection, map load by ID, mission complete, next chapter, resume and return to hub. Provide explicit carryover policies for health/ammo/weapons/inventory/checkpoints consistent with existing mechanics; no accidental reset or mutation of stock campaign/prologue. Detect missing/deleted maps, incompatible revisions, dangling transitions, unreachable chapters and endings. Keep stock Severed Frontier and parked prologue separately available.",
              "Export/import a campaign bundle with its referenced map documents and mission data, version/asset dependencies and optional revision pinning. Preview imports and conflicts, and allow selecting a custom campaign to play in a clean compatible offline build. Do not duplicate shared built-in assets/audio or promise cloud sync. Offer an optional built-in content pack path compatible with the game's existing offline-export workflow, without silently rewriting the HTML or overwriting original story.",
              "End-to-end acceptance: manually create and save three maps (Meridian copy or dock, missing welfare team's outpost, freight extraction sector), sequence them as a short custom chapter, complete objectives and rift encounters, transition with the configured carryover, return to a hub if selected, resume, and export/import the campaign on a clean browser. Confirm the original game/campaign, visual overhaul, procedural/prologue levels and offline download are unaffected. Add a concise in-game help page describing the authoring workflow and known limitations."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "deadgrid-3d",
    "title": "DeadGrid 3D",
    "category": "Survival",
    "planned": true,
    "file": null,
    "theme": "deadgrid-3d",
    "description": "Experimental true-3D isometric sci-fi survival shooter — a separate version of DeadGrid.",
    "summary": "A separate development prototype exploring actual 3D geometry and GPU-assisted rendering while retaining the original DeadGrid's angled-down camera, independent aiming and movement, weapons and alien-infected combat. Planned features are not confirmed as implemented.",
    "contents": [
      {
        "title": "Proposed prototype",
        "items": [
          "Rendering — True 3D meshes with an angled isometric follow camera.",
          "Combat — WASD movement, independent mouse aiming, sprinting, finite ammunition, reloading and weapon switching.",
          "Enemies & levels — Distinct alien-infected enemies, handcrafted industrial combat arenas and extraction-based progression."
        ]
      },
      {
        "title": "Development",
        "items": [
          "Separate project — The original DeadGrid2D remains unchanged.",
          "Editor links — Two development versions are available in Perchance. Offline export not yet supplied."
        ]
      }
    ]
  },
  {
    "id": "coop-fantasy-rpg",
    "title": "Co-op Fantasy RPG",
    "category": "Adventure",
    "planned": true,
    "file": null,
    "theme": "coop-fantasy-rpg",
    "description": "Planned cooperative open-world fantasy RPG — explore a shared realm and embark on adventures together.",
    "summary": "A cooperative open-world fantasy role-playing project. The confirmed direction is fantasy role-playing, open-world exploration and co-op play. The title is provisional; camera perspective, combat, progression and networking implementation will be documented once the game export or further design details are supplied.",
    "contents": [
      {
        "title": "Confirmed project direction",
        "items": [
          "Genre — Open-world fantasy RPG.",
          "Multiplayer — Cooperative play is the intended direction."
        ]
      },
      {
        "title": "Potential gameplay (proposed)",
        "items": [
          "Exploration — Discover wilderness, settlements, ruins and dungeons together.",
          "Role-playing — Quests, character progression, equipment and party adventures are possible features, not confirmed implementations."
        ]
      },
      {
        "title": "Development",
        "items": [
          "Perchance — Owner-supplied editor link available in Developer Mode.",
          "Offline export — Not yet registered; this is a non-playable placeholder."
        ]
      }
    ]
  },
  {
    "id": "imperium",
    "title": "Starfall",
    "category": "Strategy",
    "planned": false,
    "file": "games/imperium-offline.html",
    "theme": "imperium",
    "description": "Procedural sci-fi conquest strategy: forge a 3D world, inspect faction sectors, collect credits, recruit squads and explore terrain-linked 3D battle maps.",
    "summary": "Starfall — Alien Conquest is a turn-based strategy foundation with a procedural 3D campaign world and roamable 3D battle maps derived from its geography. Generate Verdant or Xenon worlds with configurable terrain features and sector sizes, inspect faction territory and field intelligence, recruit squads and collect revenue. The game currently supports terrain exploration and basic economy; marching armies, sieges, AI invasions and real-time combat remain future development.",
    "contents": [
      {
        "title": "World forge & strategic geography",
        "items": [
          "Two world themes — Verdant green terrain and Xenon alien landscapes with volcanoes, crystal fields and toxic basins.",
          "Seeded generation — Choose world scale, average sector size, sector-size variation, peak relief, inland lakes and river counts; share a seed and map shape.",
          "Six factions — Vanguard Compact, Mycel Collective, Meridian Exchange, Halcyon Array, Helion Dominion and Freeholds.",
          "Sector intelligence — Inspect terrain, owner, yield, garrison, neighbors, climate, weather, size and sea access."
        ]
      },
      {
        "title": "Terrain-linked 3D battle maps",
        "items": [
          "Load Map — Open a land sector as a roamable 3D scene, then return to the world map.",
          "Shared geography — The local scene samples the world heightfield, terrain albedo and environmental masks, then adds seeded detail and scaled relief.",
          "Local variation — Sector area influences playable map size; local terrain and theme influence environmental detail, vegetation and hazards.",
          "Navigation — Orbit, zoom and WASD roaming; world map minimap, pan, zoom and graphics toggles."
        ]
      },
      {
        "title": "Campaign economy & current scope",
        "items": [
          "Turn-based economy — Earn credits from held sectors and recruit squads for 60 credits.",
          "Time — End Turn advances the shared day/night clock; the battlefield also shares the world clock.",
          "Persistence — Campaign saves keyed to world seed, shape and generation settings; settings stored locally.",
          "Development scope — Foundation only: full marching armies, sieges, diplomacy, AI invasions and battlefield combat are not yet implemented."
        ]
      },
      {
        "title": "Tools & presentation",
        "items": [
          "Campaign and Test — Generate a new world or enter the existing map for exploration.",
          "Download Map Code — Export a readable world-map source pack for development and reuse.",
          "Rendering — Embedded Three.js r160, terrain, borders, labels, shadows and motion options."
        ]
      }
    ],
    "updatedAt": "2026-12-10T07:02:00Z",
    "infoStats": [
      {
        "value": "2",
        "label": "World themes"
      },
      {
        "value": "6",
        "label": "Factions"
      },
      {
        "value": "60 cr",
        "label": "Recruit cost"
      },
      {
        "value": "3D",
        "label": "Linked map views"
      }
    ]
  },
  {
    "id": "fieldline",
    "title": "Verdant Vale",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "fieldline",
    "description": "Grounded 3D military simulator — realistic rural environments, immersive first-person infantry gameplay and accessible controls.",
    "summary": "Verdant Vale is an Arma 3-inspired browser military simulator with realistic visual presentation and a deliberately simplified gameplay experience. The proposed first milestone is a small, convincing rural training area with responsive first-person movement, basic equipment and a playable fictional scenario. Larger maps, AI squads, vehicles and missions are future development directions rather than implemented features.",
    "contents": [
      {
        "title": "Confirmed project direction",
        "items": [
          "Genre — Military simulation inspired by Arma 3, with simplified gameplay rather than arcade-style combat.",
          "Visuals — Realistic, grounded graphics and immersive environments.",
          "Development — Browser-based Perchance project; editor link supplied; no playable export registered yet."
        ]
      },
      {
        "title": "Proposed foundation",
        "items": [
          "Perspective — First-person infantry, with optional third-person view later.",
          "World — Rural terrain, vegetation, roads, farms and small settlements.",
          "Gameplay — Accessible movement, equipment, fictional combat and objectives; emphasize immersion over complicated key bindings.",
          "Performance — GPU-accelerated 3D rendering with scalable settings and reusable assets."
        ]
      }
    ],
    "ideas": [
      {
        "id": "core-foundation",
        "title": "01 — Grounded military simulator foundation",
        "description": "Establish a convincing, performant 3D environment and infantry gameplay before expanding into larger military scenarios.",
        "preamble": "Develop Verdant Vale as a grounded, accessible 3D military simulator inspired by the atmosphere and scale of Arma 3, not a recreation of its proprietary assets or its complex controls. Implement only the requested phase. Preserve existing working systems and visual identity; use reusable data-driven foundations, GPU-accelerated browser rendering, and a self-contained offline export where feasible. Prioritize realistic presentation, responsive interaction, readable gameplay and measurable performance. All factions and scenarios are fictional. Do not overbuild later features.",
        "phases": [
          {
            "id": "prototype",
            "title": "Phase 1 — Realistic rural environment and first-person movement",
            "items": [
              "Create a genuinely 3D, GPU-accelerated browser prototype using WebGL or an equivalent supported renderer. Start with a modest rural test map: broad rolling hills, open fields, gravel roads, a small woodland and a few simple farm buildings. Use realistic proportions and a grounded contemporary military atmosphere rather than blocky or cartoon visuals.",
              "Prioritize convincing terrain materials, seamless procedural or embedded textures, grass and dirt variation, believable trees, atmospheric sky, natural directional lighting, contact shadows, restrained fog and subtle surface detail. Use shared geometry/materials, instancing, distance culling, LOD and configurable render scale. Avoid expensive effects unless they demonstrably improve the scene.",
              "Implement responsive first-person walking, sprinting, crouching, mouse look and collision with terrain and structures. Provide straightforward controls, sensible camera motion and optional sensitivity/graphics settings. A simple free-roam test mode is enough; do not add combat, enemies, vehicles, campaign or elaborate UI yet.",
              "Create reusable terrain, vegetation, building and prop registries with stable IDs and shared resources. Show an optional FPS/frame-time overlay and test performance in open fields and near buildings. Provide a working offline HTML download if supported and verify it independently."
            ]
          },
          {
            "id": "infantry",
            "title": "Phase 2 — Infantry feel, equipment and training range",
            "items": [
              "Add a small fictional training range and a simple in-game equipment interface. Implement a few fictional equipment presets and readable weapon animations, sound, aiming feedback, reload and ammunition as game mechanics.",
              "Keep controls accessible: movement, aim, interact, reload and a small number of equipment actions. Make motion, audio and visual feedback feel grounded without requiring complicated simulation menus or real-world procedural detail.",
              "Use data-driven equipment definitions, shared animation and effects, and a simple health/recovery model. Test controls, collision, equipment switching, HUD and performance."
            ]
          },
          {
            "id": "scenario",
            "title": "Phase 3 — AI and first playable scenario",
            "items": [
              "Add a small number of fictional friendly and opposing NPCs with reusable state-based AI, basic navigation, obstacle awareness and readable reactions. Prioritize reliable gameplay and performance over complex behavior.",
              "Create one compact objective-based fictional mission in the existing rural world, with briefing, clear goals, completion/failure conditions and restart. Include a simple difficulty setting and accessible HUD.",
              "Keep the AI and mission logic reusable, avoid large-scale simulations, and verify NPC movement and objective completion before expanding."
            ]
          },
          {
            "id": "world",
            "title": "Phase 4 — Modular world and vehicle foundations",
            "items": [
              "Expand the existing world with reusable building interiors, roads, fences, vegetation, small settlements and environmental variation. Add streaming or chunk-based management only if profiling supports it.",
              "Prototype one controllable fictional utility vehicle with grounded handling and simple enter/exit controls. Keep physics bounded and separate vehicle definitions from game logic.",
              "Add environmental audio, optional time-of-day presets and graphics quality levels. Test scene density, navigation, performance and offline compatibility."
            ]
          },
          {
            "id": "game-flow",
            "title": "Phase 5 — Complete simulator loop and main menu",
            "items": [
              "Create a polished main menu with Free Roam, Training, Missions/Campaign when available, Settings, Download and Return to Title. Connect only working modes and clearly label unfinished content.",
              "Add reusable mission definitions, basic progression and save compatibility; provide briefing, debriefing and mission selection. Keep the first complete experience modest and replayable.",
              "Audit performance, controls, accessibility, loading and offline export. Expand into larger scenarios, additional environments, squad systems and vehicles only after the foundations are reliable."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "kitchen-companion",
    "title": "Kitchen Companion",
    "category": "Application",
    "planned": true,
    "file": null,
    "theme": "kitchen-companion",
    "description": "Planned mobile-first recipe calculator, smart grocery list, meal planner and personal kitchen assistant.",
    "summary": "Planned standalone Perchance application, not yet playable or registered. A compact Android-first personal kitchen companion with recipe management, sensible ingredient scaling, food checklists, a voice-dictation-friendly grocery list, and future pantry, freezer and weekly meal-prep tools. Separate from the existing Ben's Kitchen homepage recipe utility.",
    "contents": [
      {
        "title": "Core application",
        "items": [
          "Mobile-first recipe catalog with adjustable servings, practical fractions and cooking checklists.",
          "Smart local grocery parsing, category grid and manual review of unfamiliar items.",
          "Personal recipes and preferences saved on-device; offline HTML and JSON backup/import."
        ]
      },
      {
        "title": "Future expansion",
        "items": [
          "Pantry and freezer inventories, meal suggestions, weekly planning and consolidated groceries.",
          "Meal-prep scheduling, estimated nutrition, costs and hands-free-friendly cooking mode."
        ]
      }
    ],
    "ideas": [
      {
        "id": "kitchen-foundation",
        "title": "01 — Mobile kitchen companion foundation",
        "description": "Build the fully working starter application in one coherent initial phase.",
        "preamble": "Build Kitchen Companion as a standalone mobile-first HTML/CSS/JavaScript utility, not a game. Prioritize Android portrait use, compact accessible layouts, real working controls, localStorage persistence with versioned data, and offline HTML export. Implement only this phase, preserve existing data and behavior, reuse modular systems, and test on phone-sized viewports and after reload. Never replace working features with mock buttons or invent unsupported nutrition or conversion data.",
        "phases": [
          {
            "id": "foundation",
            "title": "Phase 1 — Complete mobile-first recipe and grocery framework",
            "items": [
              "Create a polished Android-first portrait application with a sophisticated dark sage-green theme, compact two-column recipe cards, genuine food photographs or embedded image assets, small headings, safe-area-aware bottom navigation and responsive controls. Use Recipes, Groceries, Calculator, Planner and Settings. Avoid desktop-first layouts, excessive scrolling, large banners and placeholder interactions; clearly label features deferred to later phases.",
              "Create a reusable recipe database with stable IDs, meal category, photo, ingredients with base units and rounding rules, serving count, prep/cook times, nutritional estimates, steps, storage and reheating. Implement search, filters, favorites, create/edit/duplicate/delete with validation and confirmation. Include six example recipes for healthy high-protein handheld meal prep, including sage beef and egg burritos with an omelette attached to the tortilla, chicken cheddar pockets, chicken quesadillas and oat bars.",
              "Build an interactive recipe detail view: serving +/- and direct entry; scale whole eggs and wraps sensibly, produce to practical quarters, seasonings to measuring-spoon fractions, and weights to whole grams. Use ingredient and preparation-step checkboxes with reset and cooking timers. Include safe refrigeration/freezing and air fryer reheating guidance and estimated nutrition labels.",
              "Implement a persistent grocery list with manual items, quantities, custom categories, edit/delete, purchase checkboxes, hide/clear purchased, and compact collapsible two-column category tiles. Add scaled recipe ingredients directly. Implement local dictionary longest-phrase parsing for comma-free phone dictation, simple quantities, aliases such as beats→beets, review queue for unfamiliar phrases and locally learned category mappings. Never silently drop unknown text.",
              "Create standalone recipe scaling, common cooking units, Celsius/Fahrenheit, weight and volume conversion; require an ingredient density for weight-to-volume conversions and distinguish US/metric measures. Implement versioned localStorage, robust validation, JSON backup/import with preview and non-destructive recovery, and a genuinely working standalone HTML export. Add an initial Planner view for basic daily breakfast/lunch assignments, or explicitly label advanced planning as upcoming. Test touch inputs, small phones, refresh persistence, checklists, parsing and exports."
            ]
          }
        ]
      },
      {
        "id": "kitchen-planning",
        "title": "02 — Pantry, planning & meal-prep expansions",
        "description": "Extend the working app with inventory, suggestions and an efficient weekly cooking workflow.",
        "preamble": "Build Kitchen Companion as a standalone mobile-first HTML/CSS/JavaScript utility, not a game. Prioritize Android portrait use, compact accessible layouts, real working controls, localStorage persistence with versioned data, and offline HTML export. Implement only this phase, preserve existing data and behavior, reuse modular systems, and test on phone-sized viewports and after reload. Never replace working features with mock buttons or invent unsupported nutrition or conversion data.",
        "phases": [
          {
            "id": "pantry",
            "title": "Phase 2 — Fridge & pantry inventory",
            "items": [
              "Add a compact pantry/fridge registry with ingredient name, amount/unit, location, optional use-by date and notes. Support quick add, edit, consume, restock and move between locations. Match ingredients through stable normalized IDs and learned aliases; preserve ambiguous matches for review.",
              "Add low-stock and optional expiry indicators, search and collapsible categories. Offer a deliberate grocery-to-pantry transfer when purchases are completed; never silently add inventory or subtract stock. Test partial quantities, duplicate items and persistence."
            ]
          },
          {
            "id": "suggestions",
            "title": "Phase 3 — What can I cook?",
            "items": [
              "Compare recipe requirements at the selected serving count against the pantry registry. Show ready to cook, nearly ready, and missing ingredients with clear explanations; avoid treating incompatible units as equivalent or unknown stock as available.",
              "Allow users to filter by meal, time, protein, and freezer/air fryer suitability. Add missing ingredients to groceries with a preview. Suggest substitutions only when they are explicitly defined and compatible; show allergen and nutrition changes where known."
            ]
          },
          {
            "id": "planner",
            "title": "Phase 4 — Weekly meal planner",
            "items": [
              "Build a compact mobile week view with breakfast, lunch, dinner and optional snacks, date navigation, repeat meals and adjustable servings. Allow selecting saved recipes, leftovers or free-text meals. Distinguish cooking a batch from eating one portion so five burritos are not counted as five separate batches.",
              "Store plans locally, support copying a week and editing single days, and show prep days and planned leftovers. Test date changes, replacing recipes and deleting a planned meal without deleting the original recipe."
            ]
          },
          {
            "id": "shopping",
            "title": "Phase 5 — Combined shopping calculator",
            "items": [
              "Generate a grocery preview from selected meals or batch plans. Combine compatible ingredient IDs and units, apply rounding only after totaling when sensible, and offer optional subtraction of confirmed pantry stock. Show recipe contributions and distinguish optional ingredients.",
              "Let users review quantities, resolve ambiguous units, choose categories and add to the existing grocery list. Avoid silent duplicate imports and preserve existing manually entered items and purchased flags."
            ]
          },
          {
            "id": "prep-assistant",
            "title": "Phase 6 — Batch meal-prep assistant",
            "items": [
              "Create a cooking-session builder for several recipes with grouped preparation, shared chopping, equipment requirements and timers. Keep recipe-specific safety and sequencing intact; allow tasks to be reordered when compatible and checked individually.",
              "Show a practical timeline with active versus passive cooking, configurable air fryer capacity and parallel work, not an invented precision schedule. Save session progress and allow reset or resume. Offer a final portioning and storage checklist."
            ]
          },
          {
            "id": "freezer",
            "title": "Phase 7 — Freezer & prepared-meal inventory",
            "items": [
              "Track prepared meal batches by recipe, date, portions, location, storage notes and reheating instructions. Add fast Cooked batch, Eat one, Thaw and Discard actions with undo or confirmation for destructive changes.",
              "Display remaining portions and older batches first; distinguish inventory from planned meals and link consumed portions to the planner without double counting. Support manual corrections, fridge transfers and storage guidance, and test six-burrito batch consumption across a week."
            ]
          }
        ]
      },
      {
        "id": "kitchen-advanced",
        "title": "03 — Nutrition, budgeting & cooking experience",
        "description": "Add useful personal analytics and a focused cooking interface after core workflows are stable.",
        "preamble": "Build Kitchen Companion as a standalone mobile-first HTML/CSS/JavaScript utility, not a game. Prioritize Android portrait use, compact accessible layouts, real working controls, localStorage persistence with versioned data, and offline HTML export. Implement only this phase, preserve existing data and behavior, reuse modular systems, and test on phone-sized viewports and after reload. Never replace working features with mock buttons or invent unsupported nutrition or conversion data.",
        "phases": [
          {
            "id": "nutrition",
            "title": "Phase 8 — Nutrition & daily meal tracking",
            "items": [
              "Add optional daily meal logging with calories, protein, carbs and fat per serving and day totals. Reuse recipe nutrition records and actual consumed portions; allow manual entry and clear estimates or missing values rather than assuming zero.",
              "Build compact weekly summaries and editable personal goals without prescribing medical diets. Keep tracking optional, allow date corrections and export, and test fractional portions and repeated meals."
            ]
          },
          {
            "id": "budget",
            "title": "Phase 9 — Grocery costs & recipe budgeting",
            "items": [
              "Allow users to enter grocery prices manually with package size, unit, store and date, defaulting to CAD with configurable currency. Normalize compatible units and calculate estimated batch and per-portion costs with missing-price warnings.",
              "Show grocery trip estimates, recent price history and weekly meal budget summaries. Distinguish measured purchase totals from recipe cost estimates; do not invent live supermarket prices. Test package conversions, rounding, substitutions and manual price updates."
            ]
          },
          {
            "id": "cooking-mode",
            "title": "Phase 10 — Focused cooking mode",
            "items": [
              "Create a distraction-free full-screen step viewer with readable ingredients/quantities, previous/next, step completion, independent timers and an easy exit preserving progress. Design for one-handed use and wet or messy hands; provide larger touch targets here while keeping the rest compact.",
              "Add optional built-in browser speech synthesis for reading instructions and timer alerts, with mute and accessibility controls; degrade gracefully if speech, notifications or screen wake lock are unavailable. No external voice service required. Test background timer recovery using timestamps, reload/resume, cancellation and offline export."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "stitch-happens",
    "title": "Stitch Happens",
    "category": "Simulation",
    "planned": true,
    "file": null,
    "theme": "stitch-happens",
    "description": "A colorful, humorous hospital management game — build quirky clinics, hire eccentric staff and treat comically fictional illnesses.",
    "summary": "Planned standalone hospital tycoon inspired by Theme Hospital, with playful stylized visuals, exaggerated characters, funny diagnoses and a lively hospital atmosphere. A separate project from Healing Hands: Hospital World.",
    "contents": [
      {
        "title": "Concept",
        "items": [
          "Build and decorate treatment rooms, reception areas and waiting spaces.",
          "Hire doctors, nurses, receptionists and maintenance staff.",
          "Diagnose fictional illnesses and manage queues, finances and hospital reputation.",
          "Emphasize colorful cartoon art, expressive animations and lighthearted humor."
        ]
      }
    ]
  },
  {
    "id": "gpt-theme-hospital",
    "title": "GPT Theme Hospital",
    "category": "Simulation",
    "description": "Build a colourful isometric hospital with rounded cartoon furnishings, expansive green grounds and a compact navy interface.",
    "file": "games/gpt-theme-hospital.html",
    "theme": "gpt-theme-hospital",
    "updatedAt": "2026-12-12T00:28:00Z",
    "summary": "Draw custom tile-snapped orthogonal room outlines, confirm empty rooms, then furnish them with specific medical equipment and shared props. Reception is limited to one; bathrooms and other departments can repeat. The expanded grass grounds remain locked. Patient simulation is planned.",
    "infoStats": [
      {
        "value": "24 × 18",
        "label": "Floor tiles"
      },
      {
        "value": "5",
        "label": "Room types"
      },
      {
        "value": "11",
        "label": "Object types"
      },
      {
        "value": "$30k",
        "label": "Starting cash"
      }
    ],
    "contents": [
      {
        "title": "Hospital construction",
        "items": [
          "Rooms — Reception, GP office, pharmacy, ward and bathroom; custom closed orthogonal outlines, initially empty. One reception; other rooms repeat.",
          "Objects — Room-specific desks, beds, cabinets, toilets and sinks; shared chairs, bins, benches and plants. Selected-room catalogue, rotated footprints and collision checks.",
          "Corridor — Fixed central entrance and protected access aisle. Existing outer walls close room outlines without duplicate walls; manual multiple doors, accessible corridor validation and protected access tiles. Patient routing is future work."
        ]
      },
      {
        "title": "Cartoon grounds & assets",
        "items": ["Landscape — 72 × 66 visible world with deterministic grass patches and tufts; outside the 24 × 18 clinic remains locked.","Visuals — Rounded furnishings, soft shaded foliage, trim and windows, and separate Clinic and Land camera views.","Asset foundation — Persistent catalogue IDs, reusable local-space geometry parts and rotated footprints; no gameplay edits required for new existing-family assets."]
      },
      {
        "title": "Interface & camera",
        "items": [
          "Main menu — New Hospital, Continue, Settings and versioned updates.",
          "Isometric view — Drag to pan, wheel or pinch to zoom, Fit, highlighted selected footprints and right-click cancellation.",
          "Management HUD — Cash, room count and preview clock with pause and speed controls; patient count intentionally unavailable."
        ]
      },
      {
        "title": "Persistence",
        "items": [
          "Device-local save — Layout, cash, clock and time speed persist under a separate hospital save key.",
          "Removal — Select props or rooms; removing a room also removes its furnishings, with no refund."
        ]
      }
    ],
    "ideas": [
      {
        "id": "hospital-foundation",
        "title": "Major Plan 1 — Living Hospital",
        "description": "Phases 1–2 construction, assets and custom rooms implemented; subsequent passes establish room authoring, patient flows and the tycoon economy.",
        "phases": [
          {
            "id": "hospital-01",
            "title": "Phase 1 — Menu & construction foundation",
            "items": [
              "Implemented: standalone isometric sandbox, compact navy HUD, four furnished room presets, two objects, placement validation, camera and local save."
            ]
          },
          {
            "id": "hospital-011",
            "title": "Phase 1.1 — Cartoon graphics & asset foundation",
            "items": ["Implemented: stable-ID declarative asset catalogue, rounded and shaded visual primitives, 72 × 66 landscaped world, protected starter clinic and separate camera fit controls."]
          },
          {
            "id": "hospital-02",
            "title": "Phase 2 — Room construction & corridors",
            "items": [
              "Implemented: draw closed tile-snapped orthogonal wall outlines, confirm empty rooms, manual doors and exterior-wall closure, one reception and repeatable bathrooms, contextual furnishing with shared and specialized assets. Patient movement and required equipment checks remain future work."
            ]
          },
          {
            "id": "hospital-03",
            "title": "Phase 3 — Patient arrivals & navigation",
            "items": [
              "Spawn varied patients outside the clinic, route them to reception and GP offices, add queues and waiting benches, and expose individual patient inspection."
            ]
          },
          {
            "id": "hospital-04",
            "title": "Phase 4 — Staff & diagnosis",
            "items": [
              "Hire receptionists, doctors and nurses. Assign roles and rooms, add fatigue and diagnosis stages, and route patients between accessible staffed departments."
            ]
          },
          {
            "id": "hospital-05",
            "title": "Phase 5 — Treatment & hospital economy",
            "items": [
              "Add fictional illnesses, treatment rooms, outcomes, fees, wages and operating costs. Track reputation, queues and finances."
            ]
          },
          {
            "id": "hospital-06",
            "title": "Phase 6 — Hospital expansion & polish",
            "items": [
              "Add more room types, facilities, land expansion and scenario objectives. Improve animation, visual variety, sound and performance while preserving saves."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "gpt-theme-park",
    "title": "GPT Theme Park",
    "category": "Simulation",
    "planned": false,
    "file": "games/gpt-theme-park.html",
    "theme": "gpt-theme-park",
    "description": "A colourful 3D theme park tycoon interface prototype — explore Sunshine Meadows, browse construction categories and test the main menu and park HUD.",
    "summary": "Build a colorful cartoon theme park inside a walled starter plot, with surrounding land reserved for future purchases. Construct paths, queues and working rides, and manage visitors using a compact navy interface. The entrance frontage includes a coach drop-off bay and marked parking; cars and coaches now bring visitor groups; land purchasing remains future work. Skyloop, a working 12 × 12 looping coaster, operates alongside the carousel with a three-car train and twelve passenger seats.",
    "contents": [
      {
        "title": "Phase 2 — Park construction",
        "items": [
          "Sunshine Meadows — 80 × 80 world units, 40 × 40 buildable tiles, empty grass and a permanent entrance connected to an external road.",
          "Construction — Public paving, queue lanes, a merry-go-round, lemonade stand, tree, flower bed and bench; snapped footprints, rotation, collision checks and cash deductions.",
          "Path editor — Drag rectangular garden and plaza paths up to 16 × 16 tiles. Queue paths use the dedicated ride-owned straight-line tool.",
          "Removal — Select and remove a whole constructed object; no refund in this prototype.",
          "Visitor-safe demolition — Paths cannot be removed if that would strand an active visitor."
        ]
      },
      {
        "title": "Camera & cartoon graphics",
        "items": [
          "Camera — Drag to pan, wheel or pinch to zoom, Q/E or on-screen buttons to rotate, and Fit to view the map.",
          "3D presentation — Bright cartoon colors, smooth foliage, a decorated gate, rounded carousel details and a separate animated title showcase.",
          "Graphics settings — Three render resolutions and optional title-screen Ferris wheel animation.",
          "Portrait mode — Compact touch HUD, a dedicated unobstructed canvas, pan tool, pinch zoom and lower default render quality."
        ]
      },
      {
        "title": "Park interface & persistence",
        "items": [
          "HUD — $25,000 starting cash, clock controls, live guest count and average mood.",
          "Local saves — Construction layouts, cash, clock and speed are saved; existing Phase 1 saves migrate to an empty meadow.",
          "Main menu — Expandable versioned recent updates log; opens by default on desktop."
        ]
      },
      {
        "title": "Phase 3 — Visitor foundation",
        "items": [
          "Arrival & exit — Visitors enter from the external road only when a path reaches the gate. A shared graph prevents off-path walking and guides exits.",
          "Guest profiles — Individual names, male/female gender, ages, access needs, different appearances, wheelchair and walking-aid variants.",
          "Needs & thoughts — Hunger, thirst, toilet need, energy, mood and boredom evolve independently; overhead icons and tap-to-inspect detail.",
          "Early park behavior — Guests wander, get bored and leave. Active visitor records regenerate on reload. Shops and full staffing are pending."
        ]
      },
      {
        "title": "Phase 3.1 — Ride construction & queue topology",
        "items": [
          "Ride placement — Reusable rotated footprints, green/red tile previews and separate blue entrance / orange exit arrows. Placing the merry-go-round automatically selects the queue tool.",
          "Queue topology — Start at the ride entrance, extend only from the free endpoint in straight single-width segments, and connect to public paving. Curved surface and rail transitions, no crossings or branching.",
          "Compatibility — Queue lanes are excluded from wandering guest routes; only assigned ride visitors enter them; legacy unowned queue tiles migrate to plaza paving."
        ]
      },
      {
        "title": "Phase 4 — Operating attractions",
        "items": [
          "The merry-go-round has eight reusable ride slots, including one wheelchair-accessible platform; riders follow the rotating assembly.",
          "Visitors choose random reachable open rides with affordable tickets, use cached public-path routes, and advance along curved queue lanes with FIFO spacing.",
          "Rides start with two passengers after a short loading period or one after a timeout; guests pay on boarding, enjoy the ride and exit onto public paving.",
          "Structure inspector — click in Pan mode for price, open/close, occupancy, queue, condition, cycles, revenue and automatic staffing status. Real staffing and repair mechanics remain pending.",
          "All path types share a longer cascading drop and landing effect, with independent animation setting. Actual render FPS and submitted triangle count appear beneath the menu controls."
        ]
      },
      {
        "title": "Phase 4.1 — Park grounds & interface",
        "items": [
          "Land — 240 × 240 world landscape surrounding the original 80 × 80 owned plot. Outside land is visible but locked; existing saves retain all build coordinates.",
          "Perimeter — Tall decorative park walls connect to the gate, with an extended public road, coach lay-by, pedestrian crossing and marked parking across the road.",
          "Interface — Compact navy-blue panels, horizontal PC construction and camera controls, touch-friendly portrait layout, and separate Park/Land camera fit buttons."
        ]
      },
      {
        "title": "Phase 4.2 — Coaster & construction polish",
        "items": [
          "Preset looping coaster — 12 × 12 footprint, 24 × 24 world units, closed track with lift, drop, one vertical inversion, station, supports and parked train. Construction only; guests do not board yet.",
          "Construction — right-click cancels placement; right-drag still rotates the view. Selected structures receive a cyan tint and footprint outline.",
          "Connected rides — matching visual paving aprons fill gaps inside the existing footprint at connected entrance and exit tiles without changing cash, occupancy or navigation."
        ]
      },
      {
        "title": "Phase 4.3 — Skyloop opens",
        "items": [
          "Skyloop — Themed station with large physical name sign, three moving cars, 12 designated rider positions, lift/drop speed profile and full 3D orientation through the inversion. $9 default admission; 24 simulation seconds per circuit.",
          "Queue extension — Extend a connected queue from its free endpoint, even along adjacent public paths. Only the final tile determines the current connection. Close an occupied ride and let guests finish before changing its queue.",
          "Structure inspector — Model-derived preview, live capacity/queue/condition bars, status badges and highlighted revenue; compact desktop and portrait layouts."
        ]
      },
      {
        "title": "Phase 4.4 — Day & night",
        "items": [
          "Smooth dawn, daylight, warm sunset and cool nights driven by the existing park clock. Construction markers remain readable. Building models and simulation remain unchanged."
        ]
      },
      {
        "title": "Park personality — v0.4.7",
        "items": [
          "Colour-coded category tools, ten original illustrated catalogue cards, tactile button feedback, animated HUD values, live sun/moon clock and collapsible guide. Existing rides, water-channel bridges and game controls retained."
        ]
      },
      {
        "title": "Road arrivals — v0.4.8",
        "items": [
          "Cars arrive, reserve a parking stall and unload family groups; they remain parked until the group returns. Coaches unload larger parties in the lay-by and leave.",
          "Continuous frontage pavement, tapered coach bay, clear road markings and parking entrances. Exterior walking waypoints lead to the existing park gate and public path network.",
          "Vehicle groups share the existing visitor cap; car and coach models use cached geometry. Live transport state regenerates on load. Traffic collision simulation and coach return pickups are future work."
        ]
      },
      {
        "title": "Scenery on paving — v0.5.1",
        "items": [
          "Implemented v0.5.1: trees, benches and flower beds can share public path tiles. The path remains navigable, scenery is removed first, and queue lanes, ride ports and gate access remain clear."
        ]
      },
      {
        "title": "Scenery collection — v0.5.2",
        "items": [
          "Implemented v0.5.2: 21 buildable scenery assets (18 new), in Trees, Flowers, Shrubs, Furniture and Decor. Compact nested category buttons, cached model-derived thumbnails, public-paving placement and original save IDs. Lamps, bins, seating and fountains are decorative only for now."
        ]
      },
      {
        "title": "Grand scenery — v0.5.3",
        "items": [
          "Implemented v0.5.3: five larger scenery assets — 2×2 Grand fountain, Flower island and Garden gazebo, 2×1 Long hedge, and 3×2 Lily pond. Existing groups, model previews, rotation, footprint validation, public-paving overlays and saves are reused. Water and furniture remain decorative."
        ]
      }
    ],
    "ideas": [
      {
        "id": "gpt-park-foundation",
        "title": "Major Plan 1 — Living Theme Park",
        "description": "Phases 1–4 including 2.1, 3.1, 4.1, 4.2 and 4.3 are implemented in v0.4.4. Future work includes shops, staff, expanded attractions and land purchasing. Device testing remains outstanding. Clock-driven ambient lighting is implemented; local lights follow later.",
        "phases": [
          {
            "id": "gpt-park-01",
            "title": "Phase 1 — Main menu & park UI",
            "items": [
              "Create a standalone browser game with a colorful Theme Park World-inspired title screen, New Park, Continue (disabled until a save exists), Settings and a return-to-menu flow. Build a small angled 3D park preview and a compact in-game HUD with icon-based build categories, cash, guest count and time controls. Clearly distinguish working controls from future placeholders."
            ]
          },
          {
            "id": "gpt-park-02",
            "title": "Phase 2 — Camera & construction",
            "items": [
              "Add responsive pan, rotate and zoom controls and a reusable catalogue for placing paths, one ride, one shop and scenery. Validate footprints and deduct construction costs."
            ]
          },
          {
            "id": "gpt-park-021",
            "title": "Phase 2.1 — Path editor & portrait play",
            "items": [
              "Drag a rectangle to lay paths, show an edit grid and live cost, and animate the tiles into place. Keep single-tap placement, pinch/pan navigation and touch-friendly portrait UI; preserve existing saves. Implemented v0.2.1; actual phone and browser testing remains outstanding."
            ]
          },
          {
            "id": "gpt-park-03",
            "title": "Phase 3 — Visitor foundation",
            "items": [
              "Implemented v0.3: road arrivals, shared gate-connected path graph, individual ages, gender, access needs, hunger, thirst, toilet, energy, mood and boredom; wander and leave, with thought icons and inspection. Live visitors regenerate after loading a park. Admission, spending and destinations follow in Phases 4–5 and 8."
            ]
          },
          {
            "id": "gpt-park-031",
            "title": "Phase 3.1 — Ride placement & queue construction",
            "items": [
              "Implemented: reusable rotated building footprints and entrance/exit ports; merry-go-round previews; automatically select the queue tool; straight single-width ride-owned chains, curved corners, no branches/crossings, and public-paving connections. Queue service and visitor decisions remain Phase 4."
            ]
          },
          {
            "id": "gpt-park-04",
            "title": "Phase 4 — Working rides & queues",
            "items": [
              "Implemented v0.4: eight seat slots, spinning carousel, random reachable ride destinations, FIFO spaced queue movement, ticket prices and income, condition foundation, close/open controls and reusable structure inspector. Shared path placement effects and FPS/triangle metrics. Future ride catalogue, real maintenance/staffing and needs fulfillment remain separate passes."
            ]
          },
          {
            "id": "gpt-park-041",
            "title": "Phase 4.1 — Expanded grounds & compact navy UI",
            "items": [
              "Implemented: 9× landscape, original starter plot surrounded by tall perimeter walls, public road and coach bay, parking frontage, dark compact UI and full-landscape overview. Expansion purchases and vehicle simulation remain future work."
            ]
          },
          {
            "id": "gpt-park-042",
            "title": "Phase 4.2 — Coaster prototype & construction polish",
            "items": [
              "Implemented: static preset 12 × 12 looping coaster, rotated shared access ports, reusable closed centreline, one vertical inversion, station and parked train; right-click cancel, selected object highlight, and connected paving aprons. Coaster operation and animation are deferred."
            ]
          },
          {
            "id": "gpt-park-043",
            "title": "Phase 4.3 — Skyloop operation & ride inspector",
            "items": [
              "Implemented: themed named station, operating 12-seat train following the closed 3D track, ride-specific seat transforms, extendable connected queues, model-derived thumbnails and improved management console. Full browser verification outstanding."
            ]
          },
          {
            "id": "gpt-park-044",
            "title": "Phase 4.4 — Player-built Splash Ride",
            "items": [
              "Implemented: point-by-point flat water circuits with undo, rounded channels, four-seat boats and pedestrian underpasses where later public paving crosses a completed channel."
            ]
          },
          {
            "id": "gpt-park-ui-personality",
            "title": "UI refinement — Park personality",
            "items": [
              "Implemented v0.4.7: colourful category accents, illustrated build cards, tactile hover/press feedback, animated changes to cash/guest/mood values, sun/moon clock icon and collapsible park guide. Navy base, existing game controls and portrait layout retained. No simulation or renderer changes."
            ]
          },
          {
            "id": "gpt-park-road-arrivals",
            "title": "Phase 4.8 — Road frontage & visitor transport",
            "items": [
              "Implemented: continuous road and coach lay-by, clear bay markings, improved parking entrances and 72 shared parking stalls, cars with family groups, coach drop-offs, exterior pedestrian routes and family return-to-car departures. Vehicle and visitor capacity limits preserve mobile performance. Future work: traffic yielding, pickup schedules and transport demand simulation."
            ]
          },
          {
            "id": "gpt-park-05",
            "title": "Phase 5 — Shops & visitor needs",
            "items": [
              "Food, drinks, toilets, benches and basic guest hunger, thirst and energy. Give visitors individual thoughts and purposeful destinations without overcomplicating simulation. Detailed implementation is now organized in Major Plan 2 — Visitor Life, Families & All-Ages Park; use its shared needs and facility phases instead of duplicating the systems."
            ]
          },
          {
            "id": "gpt-park-06",
            "title": "Phase 6 — Park atmosphere",
            "items": [
              "Improve rounded cartoon art, playful animations, scenery, ambient audio and day/night lighting. Add decorative variations and a coherent visual identity."
            ]
          },
          {
            "id": "gpt-park-07",
            "title": "Phase 7 — Staff & maintenance",
            "items": [
              "Introduce janitors, mechanics, litter, cleaning and basic breakdowns. Give rides and staff simple inspection panels."
            ]
          },
          {
            "id": "gpt-park-08",
            "title": "Phase 8 — Economy & progression",
            "items": [
              "Introduce admission and ride prices, operating expenses, a compact finances view, park happiness and achievable milestones. Reward expansion and research without excessive micromanagement.",
              "Introduce purchasable adjacent land parcels and relocate the perimeter walls while preserving existing buildings and public frontage."
            ]
          },
          {
            "id": "gpt-park-09",
            "title": "Phase 9 — Attraction catalogue & themes",
            "items": [
              "Expand rides and shop types in small batches. Explore distinct fantasy, spooky and space-themed asset sets while reusing existing construction and service systems."
            ]
          },
          {
            "id": "gpt-park-10",
            "title": "Phase 10 — Explore your park",
            "items": [
              "Experiment with a visitor-level camera and riding selected attractions, inspired by Theme Park World. Keep management controls accessible and treat this as optional."
            ]
          },
          {
            "id": "gpt-park-11",
            "title": "Phase 11 — Scale, mobile & polish",
            "items": [
              "Profile larger parks and crowds on desktop and portrait phones. Optimize mesh batches, rendering resolution and simulation scheduling; improve touch controls, save reliability and accessibility."
            ]
          },
          {
            "id": "gpt-park-scenery-overlays",
            "title": "Scenery refinement — Public paving",
            "items": [
              "Implemented v0.5.1: trees, benches and flower beds can share public path tiles. The path remains navigable, scenery is removed first, and queue lanes, ride ports and gate access remain clear."
            ]
          },
          {
            "id": "gpt-park-scenery-collection",
            "title": "Scenery expansion — Asset families",
            "items": [
              "Implemented v0.5.2: 21 buildable scenery assets (18 new), in Trees, Flowers, Shrubs, Furniture and Decor. Compact nested category buttons, cached model-derived thumbnails, public-paving placement and original save IDs. Lamps, bins, seating and fountains are decorative only for now."
            ]
          },
          {
            "id": "gpt-park-grand-scenery",
            "title": "Scenery expansion — Grand decorations",
            "items": [
              "Implemented v0.5.3: five larger scenery assets — 2×2 Grand fountain, Flower island and Garden gazebo, 2×1 Long hedge, and 3×2 Lily pond. Existing groups, model previews, rotation, footprint validation, public-paving overlays and saves are reused. Water and furniture remain decorative."
            ]
          }
        ]
      },
      {
        "id": "gpt-park-visitor-life",
        "title": "Major Plan 2 — Visitor Life, Families & All-Ages Park",
        "description": "A deeper, semi-realistic visitor simulation in 14 small passes, from shared happiness and age profiles to seating, restaurants, family outings and park-wide demand. Make a successful park welcoming to different ages and personalities without forcing the player to micromanage individual guests. Builds on the current visitor, ride, shop, transport and navigation foundations.",
        "phases": [
          {
            "id": "gpt-park-visitor-01",
            "title": "Phase 1 — Shared needs & happiness",
            "items": [
              "Extract reusable, tunable visitor need and mood rules from visitors.js and existing ride/shop effects. Keep hunger, thirst, toilet need, energy, boredom and happiness on 0–100 scales; comfortably satisfied needs gradually improve happiness, while unmet needs and prolonged discomfort reduce it. Apply time-based rates appropriately while walking, waiting, riding and resting; avoid double-counting service bonuses.",
              "Keep lemonade's existing thirst relief and ride enjoyment working. Add a shared need-relief and happiness-event API so future facilities use stable service definitions rather than hardcoded visitor rules. Test healthy vs neglected guests and different simulation speeds."
            ]
          },
          {
            "id": "gpt-park-visitor-02",
            "title": "Phase 2 — Age profiles & individual personalities",
            "items": [
              "Use the existing Child, Teen, Adult and Older adult age groups with data-driven tendencies for pace, activity intensity, energy use, recovery, thrill preference, appetite, patience and preferred outing length. Apply profiles consistently to car and coach arrivals after their ages are assigned.",
              "Children often favour play and repeated activity, teens often seek excitement, adults balance rides and breaks, older adults often favour gentler activities and longer rests. Vary each individual's traits substantially; age is not a disability or an absolute restriction. Keep mobility/access needs independent and preserve accessible ride seats."
            ]
          },
          {
            "id": "gpt-park-visitor-03",
            "title": "Phase 3 — Purposeful visitor decisions",
            "items": [
              "Replace random ride choice and short fixed wandering timers with a lightweight utility-based activity selector: score reachable opportunities by urgent needs, personal interests, walking distance, affordability, queue length and expected enjoyment. Keep current path graph and cached destination maps; stagger decisions and commit to a sensible target with cooldowns.",
              "Let guests explore, reconsider unavailable destinations and return to activities after a break. Explain the chosen goal and reason in the existing live visitor card; avoid per-frame destination searches and rapid target switching."
            ]
          },
          {
            "id": "gpt-park-visitor-04",
            "title": "Phase 4 — Happiness-based departures & visit duration",
            "items": [
              "Replace the current universal short patience deadline, two-ride limit and abrupt low-mood cutoff with tunable visit intentions, a grace period for reaching services and periodic departure checks (initially every five simulation seconds). Happy guests tend to stay and repeat activities; unhappy guests increasingly want to leave below about 40%, with very low happiness or extreme persistent needs causing urgent departure.",
              "Guests can also leave satisfied when their planned visit is complete, budget is exhausted or the park closes in a future schedule system. Track departure reasons and final mood; preserve safe exit routing and returning families. Tune time scales so expanded parks are viable and no guest remains indefinitely."
            ]
          },
          {
            "id": "gpt-park-visitor-05",
            "title": "Phase 5 — Reusable facility & service foundation",
            "items": [
              "Extend the existing lemonade service and ride interfaces into a common facility registry with stable IDs, supported needs, eligibility, price, capacity, service duration, entry/exit points, reservation/occupancy and optional seat slots. Support free amenities as well as paid services, multiple need effects and clear busy/unavailable states.",
              "Reuse existing build footprints, path access validation, cached route maps, inspectors and safe demolition. Keep existing assets and save IDs; prevent double charges, stranded guests or leaked reservations when facilities close or are removed."
            ]
          },
          {
            "id": "gpt-park-visitor-06",
            "title": "Phase 6 — Functional benches & rest areas",
            "items": [
              "Give existing benches, ornate benches, picnic tables and suitable gazebo assets defined seat positions, capacity and a reusable resting activity. Tired guests seek reachable free seats, walk to them, sit, recover energy and gradually improve mood, then rejoin the path.",
              "Allow older or low-stamina guests to take longer voluntary rests and people of any age to enjoy a break. Show seated visitors, occupancy and reasons in inspectors. Keep paths navigable and wheelchair spaces accessible; prevent seats being reserved forever."
            ]
          },
          {
            "id": "gpt-park-visitor-07",
            "title": "Phase 7 — Food, drinks & essential amenities",
            "items": [
              "Add snack and food stalls, a water/drink option and toilets using the shared service foundation. Hunger, thirst and toilet relief should affect happiness and future activity choices; support reasonable prices, waiting times, free toilet access and accessible entry.",
              "Make the compact catalogue distinguish food, drinks and amenities. Add facility demand, occupancy and missed-service counts so players understand where more capacity is needed. Do not introduce complex inventories or mandatory staff yet."
            ]
          },
          {
            "id": "gpt-park-visitor-08",
            "title": "Phase 8 — Restaurants, outdoor dining & longer stays",
            "items": [
              "Add a casual restaurant with a configurable seating capacity, shared service and table slots; allow adjacent outdoor tables or a connected patio to extend seating using explicit, validated links. Guests order, eat/drink, sit for a while, recover energy, then leave or choose another activity.",
              "Use personal preferences to vary stay duration: some older adults may enjoy a long outdoor meal or people-watching; families can eat together and energetic guests may prefer quick snacks. Show table occupancy, queue and revenue. Ensure a closed or full venue does not trap visitors."
            ]
          },
          {
            "id": "gpt-park-visitor-09",
            "title": "Phase 9 — Play, thrill & gentle attraction variety",
            "items": [
              "Add reusable attraction tags and suitability metadata for play, family rides, thrill rides, gentle scenic experiences and entertainment; support appropriate height/age safety limits where relevant without excluding older guests by age alone.",
              "Introduce a small sample of each missing activity type, such as playground, gentle train or observation attraction, and use existing carousel, Skyloop and Splash Ride where appropriate. Children can alternate play/rides, food and recovery; teens may repeat thrill rides; adults and older guests choose activities they personally enjoy."
            ]
          },
          {
            "id": "gpt-park-visitor-10",
            "title": "Phase 10 — Families, companions & group outings",
            "items": [
              "Extend existing car family and coach group IDs with lightweight companion coordination. Create mixed-age families, adult pairs, older visitors travelling together and other plausible parties; choose shared outings when compatible, allow adults to accompany children, wait nearby, and reunite at a shared meeting point.",
              "Keep individual needs, mood and spending; use a shared group intent and sensible timeout instead of full multi-agent planning. Coordinate meal breaks, supervision, rest, leaving and return to the car without deadlocks. Coach arrivals can split into smaller parties."
            ]
          },
          {
            "id": "gpt-park-visitor-11",
            "title": "Phase 11 — Comfort, scenery & accessible park design",
            "items": [
              "Give locally experienced scenery, shaded seating, gardens, fountains and peaceful areas modest comfort/enjoyment benefits, with distance limits and caps rather than a park-wide stacking bonus. Busy, long walks or extended standing can increase fatigue; pleasant routes and rest stops help.",
              "Make accessible paths, seating and suitable attractions matter for visitors with access needs of all ages. Reuse existing scenery placement and route connectivity; keep decorative choices useful without requiring the player to optimize every tile."
            ]
          },
          {
            "id": "gpt-park-visitor-12",
            "title": "Phase 12 — Queues, value & memorable visits",
            "items": [
              "Introduce age/personality-sensitive wait tolerance, estimated waits and fair value judgments based on price, enjoyment and service quality. Guests can abandon long queues safely, choose alternatives or revisit favourites without repeatedly failing at the same facility.",
              "Track a small set of memorable positive/negative experiences, e.g. enjoyed Skyloop, relaxed in a garden, could not find a toilet. Display concise thoughts and mood reasons; keep numbers bounded and avoid expensive long-term personal histories."
            ]
          },
          {
            "id": "gpt-park-visitor-13",
            "title": "Phase 13 — Guest management dashboard & all-ages demand",
            "items": [
              "Add compact management tabs for age mix, average happiness, unmet needs, facility usage, departure reasons and activity demand. Show counts and percentages by age group and optionally access needs; provide readable map overlays for service shortages or comfort coverage.",
              "Let players choose a family-focused, thrill-focused, relaxed or mixed park through building choices. Show practical feedback such as many tired guests or too few gentle activities, rather than mandatory age quotas. Link satisfaction to future demand and reputation carefully, with no runaway feedback loop."
            ]
          },
          {
            "id": "gpt-park-visitor-14",
            "title": "Phase 14 — Balance, scale & regression testing",
            "items": [
              "Run seeded small and expanded park scenarios with sparse vs well-equipped facilities, varied age profiles, groups, rides and long walking distances. Check need recovery, realistic activity mixes, seating turnover, happy and unhappy exits, affordability, accessible service use and absence of stuck guests.",
              "Benchmark increasing guest counts up to a 500-visitor stress target on representative maps; track decision time, path queries, FPS, triangles and memory on desktop and phone separately. Use shared routes, bounded reservations and staggered updates; keep all features fun at normal game speed and avoid increasing live visitor limits before measured performance supports it. Verify save compatibility and offline/mobile play."
            ]
          }
        ]
      },
      {
        "id": "gpt-park-research",
        "title": "Major Plan 3 — Research, Refits & Park Progression",
        "description": "Discover new attractions, retrofit working rides and grow the park through a few clear investment choices. Six small passes inspired by Theme Park World.",
        "phases": [
          {
            "id": "gpt-park-research-01",
            "title": "Phase 1 — Research desk",
            "items": [
              "Add a compact Research panel under Manage with two tracks: Discover Attractions and Improve Existing Rides. Fund one project at a time from park cash, show cost and time remaining, and advance it on the park clock. Save the active project and completed unlocks using stable IDs. When Major Plan 4 Phase 6C is available, assigned scientists advance this same project through the Research Lab."
            ]
          },
          {
            "id": "gpt-park-research-02",
            "title": "Phase 2 — New attraction blueprints",
            "items": [
              "Unlock one original gentle ride, such as a Windmill Glider, through research. Add it to the existing build catalogue when the project completes. Show its footprint, build cost, capacity and audience in the preview. Keep the starter catalogue available, including existing food stands."
            ]
          },
          {
            "id": "gpt-park-research-03",
            "title": "Phase 3 — Retrofit an operating ride",
            "items": [
              "Start with a Skyloop quicker-loading upgrade. Research unlocks the design park-wide, then the player pays to install it on an individual ride from its inspector. Stop new admissions, let riders finish and resolve the queue safely before work starts. Show an entrance work marker, restore the prior operating setting on completion and save the refit state."
            ]
          },
          {
            "id": "gpt-park-research-04",
            "title": "Phase 4 — Meaningful upgrade choices",
            "items": [
              "Add one alternative refit, such as reduced wear instead of quicker loading, with visible costs and benefits. Reuse ride cycle and condition logic. Connect mechanic installation to Major Plan 4 Phase 6B, and use a timed work order while staffing is disabled."
            ]
          },
          {
            "id": "gpt-park-research-05",
            "title": "Phase 5 — Park milestones and guest demand",
            "items": [
              "Try a few optional milestones, such as operating a gentle ride and a thrill ride together. Reward them with research funding or new project options. Reuse Plan 2 guest demand when available to surface choices like more gentle rides or shorter queues in the Research panel."
            ]
          },
          {
            "id": "gpt-park-research-06",
            "title": "Phase 6 — Signature projects and balancing",
            "items": [
              "Try one late-game blueprint, such as a lantern-lit garden railway. Balance it against upgrading existing rides and buying land. Check saved projects and refits, queue recovery, paused and accelerated time, compact phone controls and offline reload."
            ]
          }
        ]
      },
      {
        "id": "gpt-park-staff",
        "title": "Major Plan 4 — Staff, Facilities & Park Operations",
        "description": "Hire janitors, mechanics and scientists, and give them the staff facilities they need. Reuse Major Plan 2’s needs, happiness, routing and service foundations.",
        "phases": [
          {
            "id": "gpt-park-staff-01",
            "title": "Phase 1 — Staff foundation and starter crew",
            "items": [
              "Start new parks paused and unstaffed. Build a Recruitment Centre, hire the first mechanics and let them roam public paths or patrol two connected tiles. Give workers stable IDs and use the existing path graph and park clock. Add ride attendants and work posts in a later pass.",
              "Use Major Plan 2 Phase 1’s shared needs and happiness rules with staff-specific activity rates. Show hunger, happiness, walking pace and patrol status in a corner inspector. Add stamina, rest and work assignments in later passes."
            ]
          },
          {
            "id": "gpt-park-staff-02",
            "title": "Phase 2 — Staff Lodge and rest breaks",
            "items": [
              "Build a small Staff Lodge with four staff-only seats. Tired workers finish their current task, walk to a free seat, recover energy, then return to their assignment. Show occupancy and who is on break.",
              "Reuse Plan 2’s resting activity, shared facilities and seat reservations as they become available. Keep the Lodge’s seat data compatible with that interface. A full or disconnected Lodge should prompt a clear warning and a retry without stranding workers."
            ]
          },
          {
            "id": "gpt-park-staff-03",
            "title": "Phase 3 — Recruitment Office and qualifications",
            "items": [
              "Add a Recruitment Office with a short applicant list. Show role, trainee or qualified status, hiring cost and wages. Recruit ride attendants, janitors, mechanics and scientists. Explain which tasks each qualification unlocks.",
              "Recruit into the same roster used by the starter crew. Save hires and budgets, prevent double charges, and keep onboarding playable from a new or existing park."
            ]
          },
          {
            "id": "gpt-park-staff-04",
            "title": "Phase 4 — Staff toilets and welfare",
            "items": [
              "Add a Staff Facilities block with a staff-only toilet and handwashing area. Use the same need-relief service contract as Plan 2 guest amenities, with staff eligibility and separate occupancy.",
              "Workers use a reachable facility between safe tasks, relieve toilet need and return to work. Show whether the issue is full facilities, disconnected access or too much walking."
            ]
          },
          {
            "id": "gpt-park-staff-05",
            "title": "Phase 5 — Shifts, end-of-shift and coverage",
            "items": [
              "Start with two simple shift presets. At shift end, workers finish safely, check out at the Staff Lodge and leave through the gate. Stagger breaks and show upcoming coverage gaps in the Staff roster.",
              "An unattended ride finishes its current cycle and suspends admissions if staffing is enabled on that ride. Restore normal operation when qualified coverage returns. Handle route loss and save/load during handovers."
            ]
          },
          {
            "id": "gpt-park-staff-06",
            "title": "Phase 6A — Janitors and park cleaning",
            "items": [
              "Give janitors litter collection, overflowing-bin emptying and public toilet cleaning jobs. Start with automatic assignment to reachable jobs. Add optional work zones once the basic loop works.",
              "Use one shared job list with a reservation per task, route checks and reassignment after breaks or path changes. Surface neglected areas in the roster. Reuse Plan 2’s comfort and happiness effects for dirty guest areas."
            ]
          },
          {
            "id": "gpt-park-staff-construction",
            "title": "Phase 6B — Mechanics, construction and breakdowns",
            "items": [
              "Mechanics build placed buildings and rides. Pilot with Skyloop’s existing staged construction, then extend it through the same construction jobs. Show assigned crew, progress and why work is waiting. Keep the existing timed flow for parks with staffing disabled.",
              "Mechanics also inspect, maintain and repair facilities and rides. Prioritize breakdowns over new work, finish or safely resolve any active ride cycle before repairs, and reopen only if the ride was previously open and has valid access. Preserve unfinished jobs on shift changes and save/load.",
              "Use a Maintenance Depot for dispatch once the work loop is stable. Reuse the same jobs to install Major Plan 3 ride refits."
            ]
          },
          {
            "id": "gpt-park-staff-research",
            "title": "Phase 6C — Scientists and the Research Lab",
            "items": [
              "Build a Research Lab and assign a scientist to a lab post. Scientists advance the funded Major Plan 3 project while on duty. Discover Attractions unlocks new ride blueprints, and Improve Existing Rides unlocks upgrade designs for mechanics to install.",
              "Use the existing research queue, funding, progress and unlock IDs. Pause staffed research when there is no eligible scientist, preserve progress across breaks and shifts, and show the reason in the Research panel. Keep timed research for parks with staffing disabled."
            ]
          },
          {
            "id": "gpt-park-staff-07",
            "title": "Phase 7 — Staff happiness and development",
            "items": [
              "Build on Plan 2’s shared happiness effects. Rest, manageable workloads and good facilities help staff recover. Repeatedly missed breaks or heavy workloads lower happiness gradually. Show the main reason in the worker inspector.",
              "Try one Training Centre course that promotes a trainee to qualified. Keep the first consequences to visible work and retention trends with a grace period before a worker resigns."
            ]
          },
          {
            "id": "gpt-park-staff-08",
            "title": "Phase 8 — Staff dashboard and balance",
            "items": [
              "Add compact views for staffing coverage, wages, happiness, queues for staff facilities and overdue jobs. Use a small set of practical alerts for the player to act on.",
              "Test a small starter park and a larger mixed park. Exercise full facilities, disconnected paths, removal of a workplace, shift handovers, pause and speed changes, saved assignments and mobile/offline play. Stagger worker decisions and reuse route caches."
            ]
          }
        ]
      },
      {
        "id": "gpt-park-extras-v1",
        "title": "Major Plan 5 — Expanded Park Life & Attractions",
        "description": "Independent, bite-sized expansion ideas requested by the park designer. Pick any item in any order once its relevant foundations are available; numbering is for reference only, not a required implementation sequence. Reuse existing visitor, staff, service, research, construction and ride systems from Plans 1–4, preserve the current cartoon 3D style and saved parks, and test each addition separately.",
        "phases": [
          {
            "id": "gpt-park-extra-01",
            "title": "Idea 01 — Visitor litter & disposal bins",
            "items": [
              "After consuming food or drinks, visitors look for a nearby reachable bin with free capacity; if none is available, they may drop litter. Give bins fill levels and visible trash, and connect litter/bin-emptying jobs to the existing janitor system and local guest cleanliness/happiness. Avoid litter spam and keep pathing inexpensive."
            ]
          },
          {
            "id": "gpt-park-extra-02",
            "title": "Idea 02 — Security guards",
            "items": [
              "Add hireable security guards through the existing staff recruitment system, with wages, stamina, shifts and optional patrol zones. Guards respond to occasional vandalism, disruptive visitors or unsafe situations; use a small incident/job system with clear alerts and modest effects on guest comfort."
            ]
          },
          {
            "id": "gpt-park-extra-03",
            "title": "Idea 03 — Selected person POV camera",
            "items": [
              "Allow first-person viewing from any selected visitor or staff member, following their walking direction at appropriate eye height. Continue following the same person when they board, ride and disembark from an attraction; preserve simulation behavior, provide an easy exit to the previous camera view and handle departure or despawn safely."
            ]
          },
          {
            "id": "gpt-park-extra-04",
            "title": "Idea 04 — Improved ride POV cameras",
            "items": [
              "Improve the existing ride camera with seat-level first-person views that follow actual vehicle/seat transforms on coasters, splash rides and flat rides. Add optional seat selection, a stable cinematic tracking view and simple comfort controls; keep the camera clear of geometry and return smoothly to management view."
            ]
          },
          {
            "id": "gpt-park-extra-05",
            "title": "Idea 05 — Individual building prices",
            "items": [
              "When selecting an individual ride, shop or paid facility, let the player adjust its own admission or product prices in the existing inspector. Display sensible defaults, recent revenue and visitor value feedback; use actual per-instance prices in guest decisions and transactions and save them without changing other buildings of the same type."
            ]
          },
          {
            "id": "gpt-park-extra-06",
            "title": "Idea 06 — Trauma & Medical Centre",
            "items": [
              "Add a small first-aid station and a larger Trauma/Medical Centre with distinct footprints, treatment capacity and operating costs. Visitors and staff with occasional minor illness or injuries seek reachable care; more serious cases use the centre. Reuse the facility/service system, keep incidents rare and non-graphic, and provide safe departure/assistance if care is unavailable."
            ]
          },
          {
            "id": "gpt-park-extra-07",
            "title": "Idea 07 — Medical staff",
            "items": [
              "Add recruitable medics or nurses with qualifications, wages, shifts and welfare needs using the existing staff framework. Assign them to medical facilities or nearby assistance calls; care should require available staffing, with clear treatment capacity, response status and workload. Keep medical simulation light."
            ]
          },
          {
            "id": "gpt-park-extra-08",
            "title": "Idea 08 — Science Centre",
            "items": [
              "Add a larger Science Centre with a playful architectural model, interactive exhibits and educational appeal to families and curious guests. Allow an optional staffed research wing to improve the existing research project's efficiency; reuse the Research Lab's scientist jobs, project queue and unlock system, with no second independent research currency."
            ]
          },
          {
            "id": "gpt-park-extra-09",
            "title": "Idea 09 — Aquarium attractions",
            "items": [
              "Introduce an aquarium theme with viewing tanks, an underwater tunnel and marine-life exhibits. Visitors walk through or stop at viewing areas using existing attraction capacity and dwell-time rules; provide animated fish, water effects and ocean-themed scenery without a heavy animal simulation."
            ]
          },
          {
            "id": "gpt-park-extra-10",
            "title": "Idea 10 — Dinosaur attractions",
            "items": [
              "Introduce a prehistoric theme with animated dinosaur models, fossil exhibits, themed viewing trails and a gentle dinosaur-themed ride. Reuse attraction and scenery definitions; keep dinosaurs as safe exhibit/animatronic attractions rather than adding complex animal management."
            ]
          },
          {
            "id": "gpt-park-extra-11",
            "title": "Idea 11 — Theatre & live shows",
            "items": [
              "Add a theatre or amphitheatre with scheduled short performances, seating capacity, ticket pricing and guests arriving before showtime. Reuse queue/boarding logic for admission and release, show the next performance in the inspector, and add simple animated performers and crowd reactions."
            ]
          },
          {
            "id": "gpt-park-extra-12",
            "title": "Idea 12 — Sports & activity attractions",
            "items": [
              "Add a compact sports theme with mini-golf, bowling or a small interactive sports arena. Guests participate in timed sessions using the shared attraction/service system; vary appeal, stamina use, capacity and pricing, with themed scenery and readable playful animations."
            ]
          },
          {
            "id": "gpt-park-extra-13",
            "title": "Idea 13 — Security cameras",
            "items": [
              "Add placeable CCTV cameras on poles or buildings with a visible coverage overlay and optional live camera view. Cameras detect nearby security incidents and alert existing guards through their job system; they do not replace guards. Keep surveillance checks lightweight and use existing security alerts."
            ]
          },
          {
            "id": "gpt-park-extra-14",
            "title": "Idea 14 — Seasons & yearly park calendar",
            "items": [
              "Introduce spring, summer, autumn and winter driven by the in-game calendar, with gradual changes in daylight, temperature, foliage and weather. Let seasons modestly influence visitor clothing, attendance, drink demand and attraction preferences; keep the park playable year-round and save the current date."
            ]
          },
          {
            "id": "gpt-park-extra-15",
            "title": "Idea 15 — Seasonal meshes, props & events",
            "items": [
              "Add seasonal variants of selected existing meshes, such as blossoming trees, autumn leaves and snow-covered roofs, using shared asset IDs and automatic visual swaps. Add optional seasonal decorations, stalls and themed props for spring festivals, summer holidays, Halloween and winter celebrations. Reuse existing attraction and scenery mechanics without duplicating buildings or changing their footprints."
            ]
          },
          {
            "id": "gpt-park-extra-16",
            "title": "Idea 16 — Optional timed park challenges",
            "items": [
              "Add an optional Challenges panel with data-driven objectives, in-game day limits, progress tracking and modest rewards. Example: give 1,000 unique child visitors a balloon within 60 in-game days, tracked through real balloon transactions and guest age IDs. Include other challenges for attendance, ride usage, cleanliness, happiness and profits; save progress, prevent duplicate counts and avoid penalties for declining or failing optional challenges."
            ]
          },
          {
            "id": "gpt-park-extra-17",
            "title": "Idea 17 — Tour guide staff",
            "items": [
              "Recruit tour guides using the existing staff framework, with shifts, wages and stamina. Allow guides to lead small groups of interested visitors along reachable routes between selected rides, exhibits and landmarks, pausing at stops to provide entertainment or educational value. Let guests leave tours to meet needs, keep group pathing inexpensive and show tour status in the staff inspector."
            ]
          }
        ]
      }
    ],
    "infoStats": [
      {
        "value": "240 × 240",
        "label": "World size"
      },
      {
        "value": "40 × 40",
        "label": "Owned tiles"
      },
      {
        "value": "2",
        "label": "Operating rides"
      }
    ],
    "updatedAt": "2026-12-11T20:22:34Z"
  },
  {
    "id": "wobble-park",
    "title": "Wobble Park",
    "category": "Simulation",
    "planned": false,
    "file": "games/wobble-park-offline.html",
    "theme": "wobble-park",
    "description": "A quirky, stylized 3D cartoon theme park tycoon — lay paths, place rides and stalls, and keep visitors happy.",
    "summary": "Episode 1 introduces Meadow Meadows, a colorful 3D park with $25,000 starting cash and a 400-guest goal. Build paths, carousels, stalls and trees, inspect animated guests and manage money and happiness. Staff, maintenance, research and sandbox mode are planned for later episodes.",
    "contents": [
      {
        "title": "Current playable prototype",
        "items": [
          "Meadow Meadows — First campaign scenario, starting cash $25,000 and goal of 400 guests.",
          "Construction — Lay paths, place carousels, stalls and trees, or clear builds.",
          "Park management — Start or pause time, inspect visitors and monitor money, guest count and happiness."
        ]
      },
      {
        "title": "Controls & options",
        "items": [
          "3D camera — Pan, zoom and rotate with keyboard, mouse or touch.",
          "Save and continue — Save park progress and return to the title menu.",
          "Graphics and audio — Render scale, shadows, clouds, audio and camera comfort settings."
        ]
      },
      {
        "title": "Future development",
        "items": [
          "Staff hiring, maintenance, research, additional scenarios and sandbox mode are not yet available."
        ]
      }
    ],
    "updatedAt": "2026-12-11T17:10:00Z",
    "ideas": [
      {
        "id": "wobble-core-tycoon-v1",
        "title": "Major Plan 1 — A Working Theme Park",
        "description": "Turn the current Episode 1 prototype into a functioning Theme Park World-inspired tycoon. Each phase is deliberately small and can be given to Perchance separately. Keep the quirky stylized 3D cartoon art, camera, build toolbar and existing systems. Save new state compatibly and test each phase before proceeding.",
        "phases": [
          {
            "id": "wp-core-01",
            "title": "Phase 1 — Building & path foundations",
            "items": [
              "Make a shared catalogue for placeable objects with footprint, price, rotation and entrance tiles. Preserve existing drag-path tools; fix path connectivity and derive the gate/apron from map size rather than hardcoded coordinates. Give clear feedback for inaccessible buildings."
            ]
          },
          {
            "id": "wp-core-02",
            "title": "Phase 2 — Purposeful visitors",
            "items": [
              "Extend existing guest brains so visitors choose reachable destinations based on hunger, thirst, energy, bladder, thrill preferences and patience instead of random walks. Cache path connectivity, stagger decisions and show their current destination and thought when selected."
            ]
          },
          {
            "id": "wp-core-03",
            "title": "Phase 3 — Working carousel & queues",
            "items": [
              "Make the existing carousel a real attraction: guests approach its entrance, form a visible queue, board in batches, ride, disembark and gain happiness. Add capacity, cycle duration, open/closed state and a simple ride inspection panel."
            ]
          },
          {
            "id": "wp-core-04",
            "title": "Phase 4 — Food and drink stalls",
            "items": [
              "Make the existing snack stall serve guests and restore hunger. Add a drink stand and burger stall using the same service system; visitors pay, queue briefly and receive the appropriate need benefit."
            ]
          },
          {
            "id": "wp-core-05",
            "title": "Phase 5 — Toilets, benches & guest comfort",
            "items": [
              "Add toilets, benches and bins. Guests seek reachable toilets or seating when needed; energy and bladder needs recover appropriately. Make comfort and scenery influence happiness locally rather than across the entire park."
            ]
          },
          {
            "id": "wp-core-06",
            "title": "Phase 6 — Park prices & finances",
            "items": [
              "Add guest spending money, adjustable admission and attraction/shop prices, operating costs and a compact daily income/expense report. Make guests respond to value and insufficient funds; avoid excessive micromanagement."
            ]
          },
          {
            "id": "wp-core-07",
            "title": "Phase 7 — Staff & cleanliness",
            "items": [
              "Introduce hireable janitors who walk along paths, clean litter and empty bins. Add wages, simple task assignment and a staff panel with current job and workload."
            ]
          },
          {
            "id": "wp-core-08",
            "title": "Phase 8 — Ride maintenance",
            "items": [
              "Add ride condition, occasional breakdowns and mechanics who travel to repair rides. Show downtime and maintenance warnings; rides must safely release or reroute guests when closed."
            ]
          },
          {
            "id": "wp-core-09",
            "title": "Phase 9 — Park rating & real objectives",
            "items": [
              "Replace placeholder objective progress with actual milestones. Distinguish cumulative visitors from simultaneous guests (the current simulation caps active guests at 50 while the menu advertises a 400-guest goal). Make happiness, attractions, cleanliness and value influence arrivals and park rating."
            ]
          },
          {
            "id": "wp-core-10",
            "title": "Phase 10 — Save games & time controls",
            "items": [
              "Add normal/fast time speeds and explicit park opening/closing separate from pause. Persist new ride, staff, finance and objective state in versioned saves; preserve valid zero cash and migrate existing parks. Test a complete operating day."
            ]
          }
        ]
      },
      {
        "id": "wobble-attractions-v1",
        "title": "Major Plan 2 — Rides, Scenery & Park Expansion",
        "description": "After the core park loop works, expand the attractions and visual personality in small batches. Every ride should plug into the same queue, boarding, pricing and maintenance systems; reuse shared materials and models. Keep assets playful, rounded, colorful and animated rather than realistic or blocky.",
        "phases": [
          {
            "id": "wp-expand-01",
            "title": "Phase 1 — Gentle ride pack",
            "items": [
              "Add a Ferris wheel, spinning teacups and a miniature train-style flat ride. Give each distinctive animated 3D models, capacity, duration and appeal to different guest preferences."
            ]
          },
          {
            "id": "wp-expand-02",
            "title": "Phase 2 — Thrill ride pack",
            "items": [
              "Add a swinging pirate ship, drop tower and spinning thrill ride. Give them exaggerated cartoon movement, higher excitement and appropriate operating costs."
            ]
          },
          {
            "id": "wp-expand-03",
            "title": "Phase 3 — Preset roller coasters",
            "items": [
              "Add two compact prebuilt roller coaster layouts with animated cars following tracks, visible boarding stations and satisfying hills/turns. Reuse the existing attraction lifecycle; save layout identity and rotation."
            ]
          },
          {
            "id": "wp-expand-04",
            "title": "Phase 4 — Custom coaster construction",
            "items": [
              "Build a small track-piece editor with straights, bends, slopes and station pieces. Validate continuous closed circuits, clearance and reachable entrances before opening; animate trains using the existing coaster runtime."
            ]
          },
          {
            "id": "wp-expand-05",
            "title": "Phase 5 — Water rides & water scenery",
            "items": [
              "Add a splash flume with animated boats and splash effects, plus decorative ponds and fountains. Reuse ride queues and existing placement tools; avoid a complex water simulation."
            ]
          },
          {
            "id": "wp-expand-06",
            "title": "Phase 6 — Arcades & little attractions",
            "items": [
              "Add a shooting-gallery booth, arcade and funhouse with short visit cycles, distinct animations and different price/appeal values."
            ]
          },
          {
            "id": "wp-expand-07",
            "title": "Phase 7 — Scenery & decorative construction",
            "items": [
              "Add flowers, hedges, fences, lamps, benches, signs and several tree variants. Support decorative placement and rotation; give nearby scenery modest guest appeal without blocking walking routes unexpectedly."
            ]
          },
          {
            "id": "wp-expand-08",
            "title": "Phase 8 — Themed park districts",
            "items": [
              "Introduce three themed asset collections: candy/cartoon, pirate and spooky. Use distinct ride skins, stalls, scenery and path materials with consistent exaggerated shapes; reward cohesive local theming lightly."
            ]
          },
          {
            "id": "wp-expand-09",
            "title": "Phase 9 — Terrain & landscaping",
            "items": [
              "Add simple terrain height editing, grass/sand/rock painting and decorative water placement. Keep path slopes and ride footprints valid; preview invalid terrain and avoid changing occupied areas unexpectedly."
            ]
          },
          {
            "id": "wp-expand-10",
            "title": "Phase 10 — Ride research & unlocks",
            "items": [
              "Add a modest research budget and a catalogue of unlockable attractions and scenery. Reveal new options gradually as the park grows; keep sandbox unrestricted and avoid a large technology tree."
            ]
          }
        ]
      },
      {
        "id": "wobble-world-v1",
        "title": "Major Plan 3 — A Flourishing Park & Campaign",
        "description": "Build on the completed first two plans to make a lively, replayable theme park management game. Add character, management choices and progressively harder parks without making the game an overly complex simulator.",
        "phases": [
          {
            "id": "wp-world-01",
            "title": "Phase 1 — Guest personalities & park life",
            "items": [
              "Give visitors more recognizable personalities, preferences, expressions and short thought bubbles. Add families or small friend groups with shared destinations while retaining inexpensive movement and decision updates."
            ]
          },
          {
            "id": "wp-world-02",
            "title": "Phase 2 — Entertainers & park atmosphere",
            "items": [
              "Hire cartoon mascot entertainers who roam paths and cheer nearby guests. Add small reactions, balloons, crowd sounds and localized ride/shop audio with adjustable volume."
            ]
          },
          {
            "id": "wp-world-03",
            "title": "Phase 3 — Park management dashboard",
            "items": [
              "Create compact tabbed views for rides, guests, staff and finances. Highlight long queues, broken rides, unhappy visitors, litter and unprofitable shops; clicking an alert focuses the affected object."
            ]
          },
          {
            "id": "wp-world-04",
            "title": "Phase 4 — Weather & day/night atmosphere",
            "items": [
              "Introduce gentle day/night lighting and occasional rain or sunshine with modest effects on visitor preferences and ride demand. Keep performance-friendly lighting, optional effects and clear forecasts."
            ]
          },
          {
            "id": "wp-world-05",
            "title": "Phase 5 — Park expansion & marketing",
            "items": [
              "Let players unlock adjacent land parcels and run simple advertising campaigns that temporarily boost visitor interest. Connect arrivals to reputation, value and available attractions; keep spending and benefits transparent."
            ]
          },
          {
            "id": "wp-world-06",
            "title": "Phase 6 — Sandbox mode",
            "items": [
              "Enable the existing Sandbox menu option with map size, terrain/theme, starting cash and unlimited-money/unlock toggles. Use the same park simulation and separate saves from campaign."
            ]
          },
          {
            "id": "wp-world-07",
            "title": "Phase 7 — Campaign scenarios",
            "items": [
              "Expand Meadow Meadows into a sequence of increasingly challenging authored parks: a small starter meadow, a neglected park to restore, a compact urban park, a pirate-themed park and a large flagship park. Give each distinct terrain, budget, starting infrastructure and achievable guest/rating/profit goals."
            ]
          },
          {
            "id": "wp-world-08",
            "title": "Phase 8 — Campaign progression & rewards",
            "items": [
              "Unlock the next scenario on completion, save medals and best results, and allow replay or continued free building after victory. Award optional themed scenery or ride skins without forcing grinding."
            ]
          },
          {
            "id": "wp-world-09",
            "title": "Phase 9 — Large park performance & final polish",
            "items": [
              "Test a flourishing park with hundreds of active guests and many rides. Use cached path graphs, staggered decisions, shared geometry/materials and instancing or LOD where measured necessary; ensure saves, queues, staff, finances and goals remain correct. Polish sounds, animations and the existing interface."
            ]
          }
        ]
      }
    ]
  }
];
// Public owner-supplied Perchance credentials; never use personal account passwords here.
const DEVELOPMENT = {
  "wobble-park": [["f8witu2bxf#edit", null]],
  "stitch-happens": [["i8bfp9gxtg#edit", null]],
  "fieldline": [["vgreb9jbqn#edit", null]],
  "coop-fantasy-rpg": [["j5op4d8yve#edit", null]],
  "imperium": [["xjes875qy6#edit", null]],
  "cottage-and-harvest": [["opx83hxzlx#edit", null]],
"deadgrid": [["5wyqw0vynk#edit", null]],
  "deadgrid-3d": [["9www19qcip#edit", null], ["t9h363jv7u#edit", null]],
  "marble-ascension": [["wnpx5na4yn#edit", null]],
  "sector-dominion": [["9q65uemuog#edit", null]],
  "rural-driving-simulator": [["3hl6jjqcne#edit:new", null]],
  "voidworks": [["2awgg30wwh#edit:new", null]],
  "pocket-parlour": [["qy8hmncwd9#edit:new", null]],
  "blast-thru": [["c0nqu61rrr#edit", null]],
  "terra-machine-war": [["nghobn2slj#edit", null]],
  "whispering-pines": [["p0ocyr41vc#edit", null]],
  "willowbrook": [["wbaf6ziqx1#edit", null]],
  "healing-hands": [["6u8ho7duz6#edit", null]],
  "demonstar-rebuild": [["v6eg53upp0#edit", null]],
  "snooker-3d": [["7xywxjugkz#edit", null]],
  "neon-requiem": [["pxp3vjvt9j#edit", null]],
  "galactic-foundry": [["2kwi3wvnq5", null]],
  "neonstar": [
    [
      "338dxv9fws#edit",
      "IPwuzTOSYbh1DWhBqM9M"
    ]
  ],
  "word-modo": [
    [
      "j9lu3frcun#edit",
      null
    ]
  ],
  "nexus-command": [["zlr9j19qk6#edit", null]],
  "castle-wars": [["7n1shxbafm#edit",null]],
  "dark-signal": [
    [
      "knreq3azwr#edit",
      "M23PRq7XH5bfDOPJSqIv"
    ]
  ],
  "neon-bastion": [
    [
      "pjdi06heta#edit:new",
      null
    ]
  ],
  "planetfall": [
    [
      "93jhq4kl32#edit",
      "IbMJZEwxUVYOyOVzSyT9"
    ]
  ],
  "stellar-bastion": [
    [
      "plz2rq66u4#edit",
      null
    ]
  ],
  "embervale": [
    [
      "xib42cr3jl#edit",
      null
    ]
  ],
  "fractured-horizons": [
    [
      "xbseisk58s#edit",
      null
    ]
  ],
  "stellar-forge": [
    [
      "mo8a9g9t2x#edit",
      "BgX8apguC7wBGmPY20N0"
    ]
  ],
  "rts-movement-lab": [
    [
      "kq66wojy10#edit",
      null
    ]
  ],
  "terra-ascendant": [
    [
      "8otbrhk7tp#edit",
      null
    ]
  ],
  "snooker-club": [
    [
      "6xvrdyac6p#edit",
      null
    ]
  ],
  "starfall-frontier": [
    [
      "wqaf2xjszi#edit",
      null
    ]
  ]
,
  "castle-of-bricks": [["6ooo2beqzs#edit", null]]
};

