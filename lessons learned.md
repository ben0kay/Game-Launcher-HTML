# Lessons learned

Read this file before starting repository changes. Record resolved regressions here with their cause, fix and preventive check. Keep entries concise and actionable; do not record speculative causes as facts.

## LL-001 — Classic browser script dependency order

- **Resolved:** 2026-12-14, GPT Theme Park v0.5.324; commit `15c97a86c4e2d1af2fc3af6838cea76b3731b750`.
- **Symptom:** The game failed to initialize after COASTER-05B. Coaster construction accessed the shared track mathematics module before it was loaded.
- **Root cause:** `simulation/tracks/track-core.js` (ParkTrackCore) appeared too late in the classic browser script list. The dependent module's CommonJS fallback attempted to call `require`, which is unavailable in the browser. Node tests can pass because CommonJS resolves the dependency there.
- **Fix:** Load Track Core before track profiles, coaster construction and ParkModel. Keep the HTML script list and service-worker precache URLs/version aligned.
- **Prevention:** Check initialization dependencies whenever adding or moving scripts, not just their syntax. Run `node tests/test-gpt-theme-park-startup.cjs`, which evaluates the actual classic script order through ParkModel without CommonJS; also exercise New Park in browser smoke testing. Maintain the dependency order in standalone exports and offline startup. Do not introduce a duplicate mathematics module or a browser-only require shim to hide the error.
