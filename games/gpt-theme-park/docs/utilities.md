# Utility demand — UTIL-01A/B/C/D/E and UTIL-02A/B

The two stable resource IDs are `electricity` and `water`. The optional asset declaration is compiled and frozen by the existing registry. `simulation/utilities/manager.js` owns validation, cached demand, metering and settlement. Physical supply is still unlimited.

## Authoring profiles

Legacy declarations such as `utilities: {electricityKw: 18, waterLitresPerHour: 500}` remain valid. Absent profiles are neutral. All rates/quantities must be finite and nonnegative; unknown fields and schedules are rejected. Nested records are frozen. Example:

```js
utilities: {
  electricityKw: 8,
  idle: {electricityKw: 1},
  active: {electricityKw: 8},
  standby: {electricityKw: 0.2},
  perDispatch: {electricityKwh: 0.05}
}
```

- Base, idle, active and standby records accept `electricityKw` and `waterLitresPerHour`; omitted resource fields in a record mean zero (not inherited).
- Construction overrides all states with zero demand. An explicitly active ride keeps its active draw during closure/drain; otherwise unavailable buildings use standby or zero. Available buildings use idle or the base profile. Activity is transient, not an additional save field.
- `perService` and `perDispatch` accept `electricityKwh` and `waterLitres`, incremental quantities beyond continuous rates. Only declare genuinely additional consumption. `schedule: 'night'` gates continuous draw to 21:00–05:30 park time; it follows the fixed Night phase, not gradual visual glow.
- No asset-ID branches or guest scans. New activity types must use committed lifecycle hooks, not quotes, queue entry or visual animation.

## UTIL-01E pilots (provisional gameplay values)

| Asset | Continuous rate | Additional quantity |
| --- | --- | --- |
| Merry-go-round | idle 1 / active 8 / standby 0.2 kW | 0.05 kWh per dispatch |
| Splash Ride | idle 8 kW / 100 L/h; active 45 kW / 800 L/h; standby 2 kW / 25 L/h | 12 L makeup water per dispatch |
| Universal toilet | 1.5 kW; no continuous water | 6 L per completed service |
| Garden Restaurant | 18 kW / 500 L/h | 0.12 kWh and 10 L per completed service |
| Tall park lamp | 0.08 kW during Night | none |

These are the original pilots, retained in UTIL-02A. Passive assets remain neutral. Splash and fountain water represents makeup losses, not recirculation. Exterior map-owned transport infrastructure is not metered.

## UTIL-02A provisional expanded profiles

The existing authored definitions are the sole source of truth. Rates below are idle / running / standby kW; existing full operating ride ratings are retained.

| Asset | Electricity kW |
| --- | --- |
| Mini Swing Roundabout | 0.6 / 3 / 0.15 |
| Little Meadow Railway | 3 / 12 / 0.6 |
| Ferris Wheel (legacy) | 4 / 20 / 1 (3.2 / 16 / 0.8) |
| Cyclone | 5 / 25 / 1 |
| Abyss Drop | 12 / 90 / 3 |
| Kraken (legacy) | 10 / 55 / 2 (9 / 45 / 2) |
| Skyloop | 15 / 75 / 3 |
| Steel Viper | 20 / 100 / 4 |
| Open-air Stage (legacy) | 1.5 / 12 / 0.4 (2 / 16 / 0.5) |

Stages retain 20/25 L/h while idle or active and zero standby water. Public toilets draw their existing electricity and 3/6/8 L per successful use (outhouse/universal/premium); no continuous water. Lemonade Stand: 1.5 kW, 10 L/h, plus 0.015 kWh and 0.5 L per completed sale. Burger Stand: 3 kW, 20 L/h, plus 0.08 kWh and 2 L per sale. Space Science Center: 22 kW, 50 L/h, plus 1 L per completed visit. Garden lantern: 0.04 kW during Night only. Other existing fixed-load profiles (staff facilities/research, carnivals, security, gift shop, fountains, etc.) remain continuous while available. Staff-only services and carnival rounds do not yet use the public service hook; do not declare unsupported incremental profiles. Gate closure alone does not change idle loads; existing building availability and activity determine modes. No new asset or behavior registry.

The existing building utility card shows live continuous draw, all configured modes, night-only schedule and event quantities (up to three decimal places). Event quantities are not instantaneous rates or dollar charges. Balance against real park usage later; do not introduce new simulation work simply to populate UI. Isolated checks used the actual manager and shared inspector; full catalogue/inspector CI and mobile/browser appearance remain pending.

## Runtime and UI

`ParkModel.utilities` exposes `resources`, `profileFor(assetId)`, `demandFor(building)`, `sync(builds)`, `sample()`, `snapshot()`, `bind(park)`, `tick(at)`, `setTariff(resourceId, dollars)`, `billingSnapshot()`, `demandBreakdown()`, `setActive(building, boolean, at)` and `record(building, event, at)`. Event names are `perService` and `perDispatch`. Only registered placed building identities are billed for events. The caller owns exactly-once event delivery. Rides invoke dispatch after launch and update active state through their existing tick; shops invoke the shared callback only after successful service completion. The visitor controller supplies end-of-slice park timestamps. Future-timestamped committed events are buffered in the manager in chronological order, with unchanged active-state updates suppressed. The app advances the authoritative park clock before draining these events through tick(), then continues construction and other frame work. Mid-frame sample() calls at the old clock do not consume future events. The transient queue is cleared on bind and drained at the frame boundary; no new save fields or independent timer.

Membership is refreshed at existing rebuild points, and existing minute/statistics sampling reconciles operational changes. Separate ordinary/night aggregate buckets allow constant-time activity updates and analytical night integration without rescanning consumers at dawn/dusk. No independent timer or per-guest scan; the existing ride loop has a small extra flag check and the visitor slice computes a timestamp. Actual large-park CPU overhead is unmeasured.

Snapshots expose instantaneous kW, L/h, consumers and activeConsumers (nonzero continuous draw, not necessarily occupied buildings). The selected-building inspector includes event-only resources and per-service/dispatch notes; Finance → Utilities reads park totals and actual aggregate meter usage. Forecast is still a hypothetical rate-based estimate, not a prediction of event charges or varying schedules.

## UTIL-02B: utility management presentation

Finance → Utilities retains the existing compact/maximized panel, period selector and scenario inputs. Three charts display actual metered electricity (kWh), water (L), and actual accrued charges versus paid utility expenses, grouped by the existing day/week/month/year finance bins. Exact-value tables, first/current partial day markers and untracked gaps distinguish known history from missing data. Old finance ledger payments remain visible independently of the new meter history; accrued charges use the actual tariff in force at each event/interval, and are not cash payments. Midnight payments may include earlier arrears.

The optional v1 meter extension is `history:{since,today,days}`: `since` is the absolute park minute tracking starts; `today` stores [kWh,L,electricity accrued dollars,water accrued dollars]; completed records are [one-based park day,...today]. Keep at most 364 completed days plus current day. The existing add() and midnight boundaries maintain these four aggregate totals; no new loop, clock or building-level history. Normalize validates finite nonnegative values, contiguous bounded days and the tracking boundary. Old v1 meters without history retain their totals/tariffs/debt and begin history at their saved minute; no historical reconstruction, retroactive charges or offline accrual.

`demandBreakdown()` exposes categories and top five current placed consumers per resource using the existing cached consumer rates, respecting night schedule and live activity state. It is lazily requested only on the visible Utilities tab and cached by published demand snapshot identity. Category percentage and hourly cost are instantaneous continuous-load estimates, not historical building attribution or event charges. Top consumer labels include tile coordinates when available. No availability resampling or visitor scan. Existing UI refresh cadence and unchanged-render guard are retained.

Period paid, lifetime paid and actual outstanding balances are distinct. A separate 24-hour current-draw estimate uses actual tariffs; the editable scenario continues to use hypothetical hours/tariffs. Neither is a bill or prediction of future operation, events or scheduled load. No balance values, utility profiles, tariffs or supplier restrictions changed.

Focused tests: `tests/test-gpt-theme-park-finance-panel.cjs` and `tests/test-gpt-theme-park-utility-billing.cjs` cover historical gaps, partial days, tariff changes, unpaid accrual, payment timing, bounded history, old meter preservation, save validation, current load ranking, chart/summary values and visible-only reads. The finance-panel regression and new manager/history block passed with actual modules in an isolated JavaScript harness; full Node/CI, mobile/browser layout and device measurements remain pending.

## Metering and settlement

The saved v1 `utilityMeter` retains the exact metered minute, cumulative/today quantities, tariffs and outstanding amounts. Default tariffs: $0.15/kWh and $2/1,000 L. Time-weighted continuous draw is integrated before rate changes; incremental quantities are added once at the committed event. Midnight settles affordable whole cents through ParkFinance, electricity then water; fractions and arrears carry forward. Legacy saves start at their saved clock without debt; no offline accrual or shortages. Static operational changes still use the existing coarse sampling boundaries.

## Review status and clock correction

Codex implementation: [1048ccd](https://github.com/ben0kay/Nexus/commit/1048ccd1fe4a255d54b36992fd8152244d6f5f18). In [CI run 49703460690](https://github.com/ben0kay/Nexus/actions/runs/49703460690), utilities, utility-billing, Splash and startup tests passed, including failed service exclusion, retained drain load, event totals, v1 reload and a 2,001-consumer no-rescan fixture. Overall CI failed; existing asset organization fingerprints include intentionally changed definitions and need targeted reconciliation (retain nonutility/geometry parity).

**UTIL-01E.1 correction:** the former clock-ordering blocker is addressed by deferring future committed events until the authoritative frame clock advances. Same-frame staff refreshes remain at the old clock; midnight settlements occur only when the finance ledger can legally accept their timestamps. Activity transitions and event quantities retain slice timestamps, and unchanged ride activity does not enqueue work. Actual manager/ledger/calendar isolated checks passed for midnight settlement, same-frame sampling, exact duration-weighted quantities, duplicate suppression and v1 normalization; an actual shop lifecycle plus app-order regression is added for CI. The restaurant parity fixture reconstructs only the original utility declaration for its historical fingerprint and separately asserts the new profile; geometry checks are unchanged. Full Node/CI, browser/mobile and representative large-park performance verification remain pending.

Remaining work: complete integrated verification, reconcile any remaining affected regression fixtures without weakening nonutility parity, then measured economic balance. UTIL-02B finance presentation is implemented. Additional staff/carnival activity hooks are deferred until separately justified. UTIL-03–06 physical networks, supplier capacity, generation and storage remain planned. Keep stable resource IDs, shared engine and authoring contract.
