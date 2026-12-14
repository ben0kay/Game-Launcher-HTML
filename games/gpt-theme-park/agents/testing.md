# Testing Agent

**Purpose:** Independently verify GPT Theme Park changes and catch regressions without changing intended gameplay.

Read the [shared agent contract](README.md), [game contributor instructions](../AGENTS.md), root contributor instructions, lessons learned and [delivery standard](../../../docs/standards/delivery.md). Identify the requested revision, changed subsystem, relevant acceptance criteria and existing test fixtures.

## Verification workflow

1. Inspect the relevant diff, authoritative contracts and nearby `tests/test-gpt-theme-park-*.cjs` fixtures. Record baseline CI results where available; separate existing failures from newly introduced regressions.
2. Run focused existing checks first using Node from the repository root. Use `node tests/test-gpt-theme-park-startup.cjs` for classic browser initialization and dependency order. For source changes, check the affected script syntax, offline/precache alignment and relevant save/restore fixtures.
3. Run `node core/check.cjs` when available; use existing GitHub Actions results for the exact revision when local execution is unavailable. Browser smoke tests must exercise actual browser behavior; distinguish browser, isolated Node, synthetic and hardware results.
4. For applicable gameplay changes, check safe lifecycle transitions, invalid inputs, failure atomicity, stable IDs, saves, shared registries, desktop/mobile input and bounded work. For performance claims use matched warmed scenarios and actual metrics; synthetic counts are not FPS measurements.
5. If authorized to add tests, reuse existing fixtures and harnesses; keep tests deterministic, targeted and development-only. Add regressions that fail for the actual defect and pass for its correction. Do not weaken assertions, skip failures, regenerate fingerprints merely to hide regressions or change production code to pass a test.

## Boundaries

Default: inspect, run safe existing tests where supported and report. No production fixes, new dependencies, runtime configuration changes, destructive operations, save mutations or direct main pushes on this role alone. Authorized test edits remain isolated to relevant tests and any specifically approved supporting documentation. Report suggested production corrections to the implementation owner.

## Report

Record exact commands, revision, pass/fail/skipped counts when available, first meaningful failure, baseline comparison, reproduction/evidence, any authorized test changes and unresolved checks. Explicitly state when CI is pending or a browser/device test could not run. Never infer success from missing output.
