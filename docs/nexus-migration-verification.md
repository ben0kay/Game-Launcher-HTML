# MIG-06 — Post-migration verification

Reviewed 2026-12-13, at the MIG-05 main commit `cc9020dfc956a0cc5f638920f6679b3fbbbd616c`. The existing repository is now [ben0kay/Nexus](https://github.com/ben0kay/Nexus). Canonical website: https://ben0kay.github.io/Nexus/. The owner confirmed the local folder and remote migration are done.

## Verified post-rename results

| Check | Evidence |
| --- | --- |
| GitHub Pages deployment | [Run 49120686792](https://github.com/ben0kay/Nexus/actions/runs/49120686792), successful build, status and deployment at the exact reviewed revision. Deploy log evaluated environment URL https://ben0kay.github.io/Nexus/. |
| Migration-specific regression checks | [Run 49120687965](https://github.com/ben0kay/Nexus/actions/runs/49120687965), migration-check success: generated canonical links/config, URL consumers, path encoding, hardcode guard, offline scope fixtures, application registry and Theme Park offline asset coverage. |
| Dual-prefix Chromium | Same run, migration-browser success: all registered routes and relative navigation, six URL consumers at desktop/phone sizes, representative game routes and same-origin disposable storage. Both real offline workers coexisted at both paths and reloaded offline. This used a local HTTP server and disposable Chromium profile, not the owner's device or live Pages. |
| News collector | [Run 49120687970](https://github.com/ben0kay/Nexus/actions/runs/49120687970) success; read actual post-rename news-data/latest.json generated 2026-12-13 14:19:51 UTC, 1,800 articles. |
| Entertainment collector | [Run 49120687997](https://github.com/ben0kay/Nexus/actions/runs/49120687997) success; actual entertainment-data/latest.json generated 2026-12-13 14:19:54 UTC, TVmaze ok with six entries; five TMDB feeds unconfigured. This is an existing missing credential, not a rename failure. |
| Repository branches | Five branches verified: main, news-data, entertainment-data, verify/org-01-baseline and backup/nexus-pre-migration-2026-12-13. Recovery reference still points to bed3a304a9d690a9a2d0a0f695ecea41b55d5aee. |
| Local checkout | Owner confirmed folder/remote work completed. No access to the actual computer or local browser saves. |

## Baseline comparison — unrelated failures remain open

Compared the immediate pre-config-switch revision `4a5e5fd423e6528fc0a3f30f298d8f2ba8740caf` ([run 49120639303](https://github.com/ben0kay/Nexus/actions/runs/49120639303)) with the MIG-05 revision ([run 49120687965](https://github.com/ben0kay/Nexus/actions/runs/49120687965)). Both had 36 Theme Park regression failures, the same Creation Studio unknown token --nexus-font-size-11, and the same normal HUD layout assertion. The parsed exception-bearing test names also matched. Both migration-specific jobs succeeded. This establishes observed parity for these reported results, not a clean full regression suite or proof that every test executed. The full suite stops at the design-token failure; do not waive or weaken checks. No game or Studio behavior changed in MIG-06.

## Public endpoint and device verification

The Pages deployment succeeded. Independent direct public HTTP access was unavailable in this chat environment (DNS/web access failure, not evidence of an outage). Added [Nexus live endpoint check](https://github.com/ben0kay/Nexus/actions/workflows/nexus-live-check.yml), runnable manually and on configuration/check changes, using the existing config and registered routes. It checks the deployed browser configuration, page URLs, canonical anchors, representative game entry pages, and fresh raw snapshot schema/CORS. Bounded retries allow for Pages publication. This is HTTP verification, not a live gameplay or device test. At authoring time its first execution has not been observed; review its actual result before closing MIG-06. Existing local/browser regression jobs remain unchanged.

The owner may need to replace old bookmarks, installed shortcuts and VS Code/Codex workspace references; no legacy repository or redirect created. Personal save backup was explicitly waived. Do not clear storage or old caches. The direct device check remains owner-side. The recovery branch substitutes for the unavailable tag operation; no tag or secret-list access claimed.

## TMDB registration

Use the new application URL https://ben0kay.github.io/Nexus/entertainment.html, personal non-commercial Developer Plan, and create the repository Actions secret named TMDB_READ_TOKEN with the API Read Access Token (never commit or share its value). [Repository secrets](https://github.com/ben0kay/Nexus/settings/secrets/actions) and [collector](https://github.com/ben0kay/Nexus/actions/workflows/entertainment.yml). Registering the external account and supplying credentials are owner actions, not migration-code failures. Run the collector after setup and verify TMDB source health.

## Disposition

Rename, source/config migration, Pages deployment, observed regression parity, data publication and local migration browser verification are confirmed. Direct public endpoint probe and owner-device verification are still outstanding. Keep MIG-06 partial until actual endpoint results are reviewed. Keep the rollback branch and historical old-prefix regression fixtures.
