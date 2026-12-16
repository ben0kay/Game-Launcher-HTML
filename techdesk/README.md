# TechDesk

Desktop-first local IT support workspace. [TECH-01–13 roadmap](roadmap.html). TECH-02 is implemented; TECH-01 remains partial.

- `codex-model.js`: DOM-free schema v1, article/category stable IDs, validation, upsert, archive/restore, category management and local filter. Plain data in/out.
- `storage.js`: `nexus-techdesk-v1` key; validated read/write, refuses invalid versions and stale-tab writes. Starter example is untested. JSON export; import/restore and private sync remain TECH-12.
- `codex-ui.js`: editor, library, detail pane, copy-only commands, category controls, optional sanitized image (200 KiB cap), export. Plain-text DOM rendering; quota failures do not discard existing data.
- `index.html` and `techdesk.css`: shared Nexus shell and feature-local responsive layout.

Category selectors and workspace modules are organized A–Z. Keep the product general-purpose; user-named categories and reusable nested sections are planned in TECH-02A, individual model records in TECH-04, and a general pinned quick-command panel in TECH-05.

Only generic, non-sensitive knowledge. No customer identities, credentials, confidential employer material, remote-session screenshots or raw logs. Local storage is browser/profile/origin-specific, not encrypted; clearing site data removes the library. Export regularly and keep backups secure. No auto-execution or network upload.

Run `node tests/test-techdesk-codex.cjs` and `node core/check.cjs`. Browser checks: create/edit/archive/restore, reload, filters, category rename, related articles, screenshot, clipboard and export on desktop and mobile. Model tests do not replace browser smoke testing.
