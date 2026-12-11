# Nexus Terrain Format v1

A portable JSON document, independent of any game engine. Load locally using nexus-terrain-loader.js, which exposes NexusTerrain.read(document), sample(t,u,v), waterAt(t,u,v), biomeAt(t,u,v). No network required.

Coordinates: square width/length terrain.world in metres, northwest origin, X east, Z south, Y up. Normalized u and v in [0,1]. Elevations are metres. Heightfield samples at both endpoints; spacing world/(n-1). Row-major index z*n+x. Mesh preview uses a reduced grid, but exported heights are full resolution.

Document: format "nexus-terrain", version 1, generator, name, coordinates, settings, edits, landmarks, terrain. Settings + edits are the regeneration recipe, while terrain is the saved snapshot. Do not regenerate noise to import an exact map. Unknown versions must be rejected.

Arrays: {type,length,encoding:"base64-le",data}. f32 IEEE754 little-endian, i32 signed little-endian, u8 bytes. terrain.heights has n*n samples (128/256/512/1024 square). terrain.environment: seed, waterHeight (null if disabled), biomeResolution, biomes, counts, props. Biome IDs: 0 water,1 shore/sand,2 grassland,3 forest,4 scrub/dryland,5 rock,6 snow. Props: id,type,u,v,h,height,radius,shade; h/height/radius are metres. terrain.geography: n,wet (0 dry,1 river,2 basin),levels (metres),flow,parent (index or -1). Water is approximate coarse-grid/local level plus global plane; use waterAt to combine. terrain.manual: n,biome (0 no override),density (0–2),excluded,landmarks. Landmarks contain id,name,u,v. Feature definitions currently reserved in settings.features, no production types; future schemas may extend the format with new data.

Preset: format "nexus-preset", version 1, name, settings; no height snapshot or edits. Loading a preset resets edits and regenerates its seed. Presets may be reused with another seed.

Height PNG: full-resolution 16-bit grayscale, row-major, min/max metres in companion JSON and PNG text metadata. Decode min + pixel/65535*(max-min). Colour, biome, water and slope PNGs are derived maps at up to 512². Slope grayscale maps 0–90 degrees to 0–255. OBJ is land-only preview at up to 192² in metres, no materials/props/water.

For Perchance: give the AI this spec and the downloadable loader. Ask it to implement a file picker, call read, create terrain from heights and use spatial chunks/LOD and batched props. It is not a native Perchance format. Test importer in the target game. No secrets or executable code are stored in exported terrain JSON. 

Geography v2 (optional geography.version=2) uses bilinear wet-cell coverage > .22 and weighted local water elevation. Updated loader handles both old and new water snapshots.

Phase 7 additive v1 extension: settings.features = manual instances, settings.featureRules = automatic placement recipes; terrain.features = resolved instances with type, id, u/v, normalized radius, strength, rotation degrees, falloff, params and source; terrain.featureProps = resolved stone descriptors with h/height/radius in metres and featureId. Do not execute imported data. Old v1 files without these fields remain supported.

Phase 8: featureProps.type may also be crystal, geyser, arch or cave-mouth; optional rotation is degrees. These are renderable descriptors, not underground geometry or simulated fluids. Feature rules now store per-type params; the resolved instances contain their actual values. Update older target-game loaders to support the added types.

Phase 9 additive extension: biome IDs 7 wetland, 8 tundra; optional environment.temperature and moisture are packed f32 arrays at biomeResolution, Celsius and 0–1 respectively. NexusTerrain.climateAt returns nearest samples or null for old files. Environment props may be rock, grass, flower as well as tree/shrub; trees may include species pine/oak/birch. Existing IDs and legacy file loading preserved. Use updated loader in consuming games.

Phase 09A–C additive extension: optional packed u8 environment.forestMask at biomeResolution: 0 unsuitable, 1 open eligible land, 2 regular forest, 3 dense forest. NexusTerrain.forestAt(t,u,v) returns nearest class or null for older snapshots. Tree props now include species pine/spruce/oak/birch and optional forestClass 2 or 3. Density targets are trees per hectare before multiplier and sampling; exported props remain the bounded resolved preview population (not the full density target). Ecology preset and custom weights are in settings; old single-family treeMix migrates to custom weights on regeneration. Existing exact snapshots remain loadable.
