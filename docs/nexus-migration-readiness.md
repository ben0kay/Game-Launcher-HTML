# MIG-04 — Pre-migration readiness and rollback

**Status: partial — do not rename until gates pass.** Reviewed 2026-12-13, baseline `bed3a304a9d690a9a2d0a0f695ecea41b55d5aee`. Current repository and website remain ben0kay/Game-Launcher-HTML and https://ben0kay.github.io/Game-Launcher-HTML/. Target remains ben0kay/Nexus and https://ben0kay.github.io/Nexus/.

## Verified recovery point

Created and independently read back [backup/nexus-pre-migration-2026-12-13](https://github.com/ben0kay/Game-Launcher-HTML/tree/backup/nexus-pre-migration-2026-12-13) at `bed3a304a9d690a9a2d0a0f695ecea41b55d5aee`. This preserves a recoverable source revision; it is not a backup of personal browser data or credentials. The connector provides branch creation but no tag creation. To add the requested immutable-by-convention tag from a local checkout, run:

```sh
git fetch origin
git tag nexus-pre-migration-2026-12-13 bed3a304a9d690a9a2d0a0f695ecea41b55d5aee
git push origin refs/tags/nexus-pre-migration-2026-12-13
```

Do not overwrite an existing tag. Keep the branch and tag until post-cutover verification. The branch is a backup reference, not an assertion that the source revision passed all checks.

### Branch heads observed before preparation
| Branch | Commit |
| --- | --- |
| main | `bed3a304a9d690a9a2d0a0f695ecea41b55d5aee` |
| news-data | `4355576f539b2077d1e5cac9fd19158161a89a18` |
| entertainment-data | `6254e6a24f1b6834f42334b67d4a37bc071e18fc` |
| verify/org-01-baseline | `3936130dc0af270266339bbf25ce2973484f17fd` |

Snapshot branch heads change routinely. Record fresh heads again just before rename. Keep the existing repository rather than recreating it.

## Observed test and data results

- [MIG-03 portal checks, run 49117553467](https://github.com/ben0kay/Game-Launcher-HTML/actions/runs/49117553467): independent migration-check passed; all navigation/UI/responsive/theme/config/catalogue generators passed. Full suite failed on an obsolete dashboard script-version fixture in test-app-registry.cjs, which MIG-04 corrects without weakening order checks. Theme Park independent regression suite reported 29 failures; browser smoke failed on normal HUD layout assertion. Do not conflate these with URL resolver failures.
- [Baseline portal checks, run 49118096796](https://github.com/ben0kay/Game-Launcher-HTML/actions/runs/49118096796): migration-check passed; overall static and browser jobs failed. These results predate MIG-04 changes.
- [News collector 49117553416](https://github.com/ben0kay/Game-Launcher-HTML/actions/runs/49117553416) succeeded after MIG-03. Read the actual news-data/latest.json: generated 2026-12-13 13:49:21 UTC, 1,800 articles. This verifies branch retrieval, not every publisher or live Pages browser request.
- [Entertainment collector 49117553459](https://github.com/ben0kay/Game-Launcher-HTML/actions/runs/49117553459) succeeded. Actual snapshot generated 2026-12-13 13:49:13 UTC: TVmaze schedule ok, 6 entries; all five TMDB feeds unconfigured. TMDB_READ_TOKEN is the required secret name, not a verified secret value. Register after the rename as the owner requested. Movie data cannot yet be verified.
- The administrative Pages, Actions permissions, secret-list and tag endpoints were denied by the connector; actual Pages publishing settings and administrative permissions remain unverified. Workflows declare contents:write for collectors and contents:read for validation, but those are declarations, not account-level settings.

## Changes in this phase

- Kitchen and Theme Park offline workers use new scope-qualified cache namespaces outside legacy prefixes. Only obsolete versions of the same worker scope are cleaned. This prevents an old worker from deleting a new-scope cache and preserves legacy/unrelated caches. Same-origin localStorage and all existing game/recipe keys, schemas, registration paths, manifests and precache asset versions are unchanged. No browser data is exported or cleared. Legacy caches may take disk space until explicit reviewed cleanup after cutover.
- Added tests/test-nexus-offline-scopes.cjs to exercise both lifecycle handlers under both prefixes with shared cache state; adjusted the existing Theme Park offline fixture to assert scope isolation. At baseline, 153 Theme Park precache asset entries existed and all HTML script/style references were covered. This is a source inventory, not a guarantee that the offline install will work on a real device.
- Added tests/browser-migration.cjs and independent migration-browser CI job. Same-origin HTTP aliases exercise both /Game-Launcher-HTML/ and /Nexus/, all registered portal route links without JS, six URL consumers at desktop and phone widths, representative game entry points, a disposable storage marker, and both kitchen/Theme Park workers installed together and reloaded offline. External services are blocked for deterministic browser checks; actual data retrieval checked separately above. Real browser results must be reviewed, not assumed from adding tests.
- Corrected the stale app-registry dashboard query-version fixture; dependency ordering remains required. Existing global gameplay regressions are not waived or silently changed.

## Before MIG-05: mandatory readiness gates

1. Review the MIG-04 commit's migration-check and migration-browser results, generator status, full regression suite, and the exact latest main revision. Resolve any migration-caused failure. Existing Theme Park/static failures must be investigated or explicitly accepted with evidence of baseline parity; do not silently downgrade checks. Repeat if concurrent changes affect readiness.
2. Owner checks [Pages settings](https://github.com/ben0kay/Game-Launcher-HTML/settings/pages), [Actions permissions](https://github.com/ben0kay/Game-Launcher-HTML/settings/actions), and [Actions secret names](https://github.com/ben0kay/Game-Launcher-HTML/settings/secrets/actions). Record actual Pages build type, source branch/folder (or workflow), custom domain if any, permissions and secret presence without values. Confirm Nexus name available. Add pre-migration tag if possible.
3. Check real current Pages site and representative game launches, on desktop and phone. Confirm both snapshot branches still accessible and current; expected TMDB unconfigured until owner supplies token, not a rename regression. Verify offline installation with disposable profile and retain old installed shortcuts until replacement works.
4. Back up personal game saves using existing export features where available, and note browser/device-specific storage. Same-origin access should preserve normal storage but installed app identity changes. A Git backup does not preserve local browser data.
5. Only then authorize MIG-05. Rename the existing repository, update core/site-config.json, regenerate with node core/sync-config.cjs (and update canonical docs), check main deployment and collector branches. Do not assume old project Pages URLs redirect. Update bookmarks, remotes and installed shortcuts; register TMDB on the final address.

## Rollback

Stop changes if the new site or data endpoints fail. Capture errors, current commit/branch heads and settings. Revert the specific config or migration commits against current main without force-pushing or erasing concurrent changes. If needed and the old name is available, rename back, restore canonical config and regenerate, then verify Pages publishing and collectors. Use the verified backup branch as a reference for restoring specific files, not a destructive reset. Do not clear browser storage or delete legacy caches. Preserve data branch histories. Report actual recovery and unresolved items.

## Commands for repeatable checks

`node core/check.cjs` (full static suite); `node tests/test-nexus-offline-scopes.cjs`; `node tests/test-gpt-theme-park-offline.cjs`; `node tests/browser-migration.cjs` with the existing CI Playwright/Chromium test tooling. No runtime dependencies added.

## MIG-05 cutover record — 2026-12-13

The owner confirmed Pages Deploy from a branch, main / (root), no custom domain, enforced HTTPS, Actions enabled, and Nexus name availability via settings screenshots. The owner explicitly waived personal saved-game backups and performed the GitHub rename. The repository was read successfully as `ben0kay/Nexus` at pre-config-cutover commit `d85b5151ec7bf2fa5ac92e399a98f1464e7e8084`; all five branches were present, including the recovery branch at `bed3a304a9d690a9a2d0a0f695ecea41b55d5aee` and both data branches. Prior migration-specific static and dual-prefix Chromium jobs passed (run 49120207686); broader Theme Park and Creation Studio checks failed and are not claimed resolved. No new repository, storage clearing, or force push. Administrative secret listing and immutable tag remain unverified/unavailable. Canonical config, generated anchors and browser script versions were updated after rename. Post-cutover deployment and collector execution must be checked in MIG-06. The owner must update local remote, bookmarks and any installed shortcuts. Historical references above document the pre-cutover state.

## MIG-06 verification

See [post-migration verification](nexus-migration-verification.md) for the successful renamed Pages deployment, collector results, migration-specific Chromium and static tests, baseline comparison, and outstanding direct public endpoint/device checks. The owner confirmed local checkout migration. Keep the recovery branch.
