# Verification, documentation and delivery

Read [AGENTS.md](../../AGENTS.md) first.

## 7A. Nexus homepage — mandatory What's New entry for every commit

- For **every intentional commit to main** (including new features, fixes, game uploads, metadata, link changes and documentation), update `nexus-whats-new.js` in that same commit. This applies across the repository. GPT Theme Park-only updates use the game’s own release notes instead.
- Prepend one concise entry with a unique stable `id`, actual commit date in America/Toronto (`YYYY-MM-DD`), short `area`, and a plain-language `summary` of the change. Use the optional `href` for a relevant existing relative page link. Keep entries newest first and preserve older entries. Do not invent deployment or testing claims. No need to include a commit SHA in its own entry.
- Use one short summary for all changes in the commit rather than several bullets for individual files. Related historical commits may be grouped when backfilling. If a change is solely maintenance, describe it briefly. Never put credentials, personal appointments, private notes or sensitive details in the public changelog.
- Automated routine snapshot commits to the separate `news-data` branch are exempt; do not flood the homepage with collection refreshes. Do not create a second recursive commit merely to log the changelog update.
- Verify the new entry exists, has a valid date and unique ID, and the dashboard still renders the newest five with older entries available under the expandable archive. Include the changelog in the final diff review.

## Static validation (all contributors)

Run `node core/check.cjs` from the repository root. It checks all four generators for drift, syntax-checks shared/application scripts (not standalone game exports), and runs every `tests/test-*.cjs` regression test. New tests matching that naming convention run automatically. CI uses the same command. Tests that simulate DOM or storage do not replace a browser.

## Browser validation (disposable test profile)

The browser smoke suite uses Playwright/Chromium in CI with a local static server. It checks navigation, desktop branch indicators, mobile layout, themes, Dev Options tab selection, Recipes in-page navigation, offline shell, and Studio settings tabs. External services may be blocked or unavailable; report the distinction between shell and actual external functionality. Do not assert a live deployment or test on the owner's device without evidence. Manual live check: open the published homepage and representative nested pages, verify the expected commit content, inspect console and network, use desktop and phone widths, exercise keyboard/focus and compare cached/offline behavior. Verify GPS with real permissions separately; game exports require individual smoke tests. Compare performance under equivalent device/cache conditions.

## Review and rollback

Use latest main head, check changed paths, preserve concurrent work, avoid force-push. Commit requested changes plus generated assets, documentation and one What's New entry atomically. Check CI and report failed, pending or unavailable tests explicitly; inspect deployment separately. If a regression needs rollback, revert the specific commit or smallest affected change against current main (never reset/force-push or delete user data); update What's New and run checks again. Keep unrelated changes intact. Do not mark CORE-10 fully verified if browser/offline or Pages verification remains outstanding.
