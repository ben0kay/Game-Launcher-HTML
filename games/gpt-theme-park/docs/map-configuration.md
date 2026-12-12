# Map configuration

[maps/sunshine-meadows.js](../maps/sunshine-meadows.js) defines the shipped map. Distances for terrain, frontage and parking use world units. Build bounds, the legacy key grid and entrance spans use tile coordinates with exclusive upper bounds. The tile size is two world units. [maps/configuration.js](../maps/configuration.js) validates and compiles the definition at startup. Terrain meshes, path roots, ownership checks, the camera and arrival routes read the compiled values.

## Tile keys and saves

Sunshine Meadows keeps the original 118-column legacy rectangle and the appended 304-column extended grid. Keep both rectangles, their origins and strides fixed. The extended grid intentionally has holes where the original rectangle already supplies keys. Park version, coordinates, land prices and saved patrol keys stay unchanged. A differently named map can use a compact grid and saves carry its map ID. Unmarked saves belong to Sunshine Meadows. A change to an existing map's key grid requires an explicit migration and old-save fixtures.

Each map is limited to 131,072 key entries, including legacy holes. The shared path graph uses two 32-bit arrays sized to that map. A route field uses one 32-bit array of the same length. Cars and coaches retain their current active vehicle caps and use a fixed number of waypoints per trip. Map dimensions or the number of parking stalls do not increase the waypoint count.

## Extend a map

- Add a definition with a unique ID. The factory and tests can instantiate other layouts. The public game still opens Sunshine Meadows.
- Declare the starter rectangle, build bounds and visible world. Entrances sit on the south frontage. Their ordered tile spans define path roots, reserved tiles and perimeter openings. The first entrance is the current external arrival and camera focus point. Additional entrances can connect public paths and draw their own crossings. Routing vehicles and external groups to multiple destinations is a later feature.
- Declare parking rows and their aisle indexes, driveway centres and stall spacing. Stall destinations and parking paint share the compiled coordinates. The coach bay uses authored stops and the configured active stop.
- Extend the waterfront with ordered shore points and optional parking, coach and dock reserve rectangles. These describe space for later development. The present waterfront remains static terrain.

Use the [map regression](../../../tests/test-gpt-theme-park-map-configuration.cjs) for the shipped tile keys and a two-entrance fixture. Run the environment mesh parity, transport, camera, save migration and offline cache tests after editing a map or its consumers.
