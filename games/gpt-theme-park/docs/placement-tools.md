# Placement tools

`ui/placement/tool-registry.js` registers tools by stable ID. Definitions are wired in `app.js`, where the active selection and temporary editing sessions live. The registry checks tools in registration order and considers the ordinary building fallback last.

For a new tool, register a definition with an ID, a `matches` function for its active session, and a `preview` function. The preview uses the existing model planner to set the ghost and status, including validation failures. Supply `commit(point, touch, tile)` for a click, tap or pinned placement. Call the model's transaction again at commit time so stale previews cannot authorize a purchase or bypass access checks.

| Optional callback or field | Role |
| --- | --- |
| `dragStart(point)` and `dragCommit(point, touch, drag, moved)` | Return drag state or decline the drag. Apply the transaction on release. |
| `dragMove(drag, tile)` | Update accumulated state during a held drag, as the land brush does. |
| `cancel(source)` and `undo()` | Customize cancellation or handle right-click undo. The shared Done and Escape actions clear placement by default. |
| `rotate()` and `middleRotation()` | Allow a quarter turn and supply the asset ID for middle-drag rotation. |
| `pinnedTouch()` | Enable the existing movable preview and mobile Place button. |
| `controls`, `cursorHint`, `randomize()`, `doneLabel`, `doneTitle` | List toolbar button IDs marked with `data-placement-control` and opt into the shared pointer controls. |

The shared pointer layer owns capture, panning, orbit, pinch, cancellation, and ride-access shortcuts. Keep input listeners there. Preview and status callbacks should leave the park state untouched. Costs, save data, construction and safety checks remain in existing model transactions.

The placement registry regression includes a test-only tool that registers against the same contract and is selected ahead of the building fallback.


v0.5.610: successful new queue-based building placement seeds the rotated entrance through `M.placeQueue` and an empty exit through `M.placePaths`. Both are best-effort paid transactions; no occupied tile is replaced. Rebuild once, select the existing queue tool, and anchor to the authoritative entrance/tail. Track markers and normal queue segment validation remain available. Inspector Build more shares catalogue eligibility and the regular `choose` action, not a parallel asset placement path.

### ACCESS-01A — shared frontage markers and starter paving

Use `ParkModel.placementAccess(build)` for placement and grid-overlay arrows; `buildingPorts(build)` and `accessMap` remain dedicated ride/queue contracts. A `shared` marker draws opposing entrance/exit arrows on one candidate tile. `seedFrontageAccess(park,build)` reuses the paid public-path placement transaction on new and relocated buildings. Compatible paving is reused; occupied, incompatible, unaffordable or invalid access tiles are left alone and reported. Paths remain independent public construction. Rebuild once after seeding. ACCESS-01B uses the same ordered frontage candidates for live shop/carnival access and placement. Central tiles are preferred when connected; legacy edge connections remain valid. Local queues, dedicated ride ports, specialized staff/medical providers and existing saves remain unchanged.


ACCESS-01C: explicit queue-free service/carnival development fixtures project validated local exterior entrance and exit sockets through `placementAccess`; identical sockets render as shared. Both use the existing paid plaza transaction and connectivity resolver. Existing single-port walk-up rides also use shared arrows and starter plaza paving. Dedicated queue ports remain separate. Public explicit layouts and live separate egress remain gated until ACCESS-01D.
