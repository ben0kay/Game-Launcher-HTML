# Map configuration

[maps/sunshine-meadows.js](../maps/sunshine-meadows.js) defines the shipped map. Distances for terrain, frontage and parking use world units. Build bounds, the legacy key grid and entrance spans use tile coordinates with exclusive upper bounds. The tile size is two world units. [maps/configuration.js](../maps/configuration.js) validates and compiles the definition at startup. Terrain meshes, path roots, ownership checks, the camera and arrival routes read the compiled values.

## Tile keys and saves

Sunshine Meadows keeps the original 118-column legacy rectangle and the appended 304-column extended grid. Keep both rectangles, their origins and strides fixed. The extended grid intentionally has holes where the original rectangle already supplies keys. Park version, coordinates, land prices and saved patrol keys stay unchanged. A differently named map can use a compact grid and saves carry its map ID. Unmarked saves belong to Sunshine Meadows. A change to an existing map's key grid requires an explicit migration and old-save fixtures.

Each map is limited to 131,072 key entries, including legacy holes. The shared path graph uses two 32-bit arrays sized to that map. A route field uses one 32-bit array of the same length. Cars and coaches retain their current active vehicle caps and use a fixed number of waypoints per trip. Map dimensions or the number of parking stalls do not increase the waypoint count.

## Extend a map

- Add a definition with a unique ID. The factory and tests can instantiate other layouts. The public game still opens Sunshine Meadows.
- Declare the starter rectangle, build bounds and visible world. Entrances declare a stable ID, cardinal `side` (defaults to south), and an ordered span along X for north/south or Z for east/west. The compiler derives perimeter openings, reserved tiles and public path roots. The first descriptor remains the permanent management entrance, camera focus and car/coach destination. Additional descriptors may specify an arrival district, checkpoint configuration and initial admission availability. Passenger allocation and physical gates beyond the existing south frontage are future work.
- `ParkGate` resolves entrances by ID and caches connected access tiles by public-path topology identity. Admission availability is independent of public exit access. New transport and checkpoint providers can pass an entrance ID into the existing ticket transaction without creating a second ledger.
- GATE-05: optional frontage `eastRoadX` creates a connected north-running leg outside the build grid. The compiler exposes frozen axis-aligned `roadSegments`, road end coordinates and optional `eastReserve`; road art and car/coach lane turns consume the same configuration. Maps without a bend keep straight frontage. Optional `plazaWidth` localizes paved arrival space. Sunshine Meadows moves existing exterior infrastructure south by 24 world units without changing build tile keys. The east reserve is visible meadow/metadata only; ownership and construction are later GATE phases.
- Declare parking rows and their aisle indexes, driveway centres and stall spacing. Stall destinations and parking paint share the compiled coordinates. The coach bay uses authored stops and the configured active stop.
- Extend the waterfront with ordered shore points and optional parking, coach and dock reserve rectangles. These describe space for later development. The present waterfront remains static terrain.

Use the [map regression](../../../tests/test-gpt-theme-park-map-configuration.cjs) for the shipped tile keys and a two-entrance fixture. Run the environment mesh parity, transport, camera, save migration and offline cache tests after editing a map or its consumers.
