# Lessons learned

Read this file before starting repository changes. Record resolved regressions here with their cause, fix and preventive check. Keep entries concise and actionable; do not record speculative causes as facts.

## LL-001 — Classic browser script dependency order

- **Resolved:** 2026-12-14, GPT Theme Park v0.5.324; commit `15c97a86c4e2d1af2fc3af6838cea76b3731b750`.
- **Symptom:** The game failed to initialize after COASTER-05B. Coaster construction accessed the shared track mathematics module before it was loaded.
- **Root cause:** `simulation/tracks/track-core.js` (ParkTrackCore) appeared too late in the classic browser script list. The dependent module's CommonJS fallback attempted to call `require`, which is unavailable in the browser. Node tests can pass because CommonJS resolves the dependency there.
- **Fix:** Load Track Core before track profiles, coaster construction and ParkModel. Keep the HTML script list and service-worker precache URLs/version aligned.
- **Prevention:** Check initialization dependencies whenever adding or moving scripts, not just their syntax. Run `node tests/test-gpt-theme-park-startup.cjs`, which evaluates the actual classic script order through ParkModel without CommonJS; also exercise New Park in browser smoke testing. Maintain the dependency order in standalone exports and offline startup. Do not introduce a duplicate mathematics module or a browser-only require shim to hide the error.

## LL-002 — Generated inspector layout and button theme

- **Code correction:** 2026-12-14, GPT Theme Park v0.5.362; live browser/device verification pending.
- **Symptom:** Splash Ride's operating settings made its inspector fill almost the entire screen; Apply and Reset looked like grey native buttons.
- **Cause:** The configuration section was an unspanned third grid child, so it occupied the thumbnail's narrow column. Generated buttons did not use the existing navy action rules, and the common inspector inherited the full-width bottom panel without a viewport-relative height cap.
- **Fix:** Span both inspector columns, use reusable compact setting rows and themed action classes, bound and scroll the shared inspector, and keep its close header visible. No simulation changes.
- **Prevention:** Check layout and theme as well as generated control behavior; test multiple descriptors at desktop and mobile widths. Keep configuration UI independent of asset IDs.

## LL-003 — Discovery renderer variable shadowing

- **Code correction:** 2026-12-15, Entertainment Hub; live device verification pending.
- **Symptom:** Overview showed cards; Movies and TV showed counts but no results.
- **Cause:** The loop variable `section` shadowed the discovery section function in the iterable expression, causing a temporal dead zone ReferenceError before any shelf rendered.
- **Fix:** Name the selector `discoverySection` and the loop variable `shelf`; retain the shared card and data models.
- **Prevention:** Exercise actual tab switching, populated card output, compact/poster switching and empty/filter reset in `tests/test-entertainment-refresh.cjs`, not only model totals.


## LL-004 — Required app element missing from game shell

- **Resolved in code:** 2026-12-15, GPT Theme Park v0.5.571; live browser verification pending.
- **Symptom:** Menu animation never starts and saved-map list remains at its initial empty state.
- **Cause:** WILD-17A looked up `play-as-visitor`, absent from HTML, then assigned `.hidden` on null before the final `refreshLoad();ensureFrame()` calls. Browser smoke reported the null assignment.
- **Fix:** Restore the required button, initially hidden, under the existing desktop capability policy. No storage changes.
- **Prevention:** Startup test verifies literal app `$()` lookups against shell IDs; browser smoke must exercise initialization, not merely parse scripts.

## LL-005 — Camera HUD follows expanding inspector

- **Code correction:** 2026-12-16, GPT Theme Park v0.5.637; browser verification pending.
- **Cause:** Compass clearance measured the entire bottom footer, which contains inspectors and catalogue panels, rather than its fixed navigation controls.
- **Fix:** Measure only visible bottom controls during normal play; preserve active placement clearance. Keep camera HUD separate from panel geometry.
- **Prevention:** Regression fixture changes footer height without changing toolbar bounds and verifies no compass position write. Check inspector open/close at desktop and mobile widths.

## LL-006 — Tank Warfare HUD input excluded from pointer events

- **Code correction:** 2026-12-17, Tank Warfare v0.4.1; live browser verification pending.
- **Cause:** HUD disables pointer events globally, while its whitelist covered only buttons, links and selects, not the newly added bloom checkbox or its label.
- **Prevention:** Action panel accepts pointer events; native form input focus bypasses driving shortcuts. Test pointer/label clicks and keyboard activation whenever adding a HUD input. Keep expensive graphics changes at frame boundaries and avoid forced vegetation priming during quality changes.

## Tank Warfare — Initial AI movement is not long-run mobility

- **Corrected:** 2026-12-17, Tank Warfare v0.6.1 source; browser verification pending.
- **Cause:** Recovery checked failed throttle movement but missed blocked turns. Fixed steering commands persisted between staggered decisions; crowded offset collision probes could prevent pivots. The initial regression only checked that tanks had once departed spawn.
- **Prevention:** Test cumulative distance and maximum stationary duration over several minutes, including moving player interactions. Detect blocked rotation, track progress separately from turning, and retain conservative symmetric dynamic collision and authoritative static probes.
