# TechDesk

Desktop-first local IT support workspace. [TECH-01–13 roadmap](roadmap.html). TECH-02 and TECH-02A are implemented; TECH-01 remains partial. The next phase is TECH-03 (shared search contract and article search, then register device and command providers as they arrive).

- `codex-model.js`: DOM-free schema v2 (read-time v1 migration, same local storage key), article/category stable IDs, validation, upsert, archive/restore, category management and local filter. Plain data in/out.
- `storage.js`: `nexus-techdesk-v1` key; validated read/write, refuses invalid versions and stale-tab writes. Starter example is untested. JSON export; import/restore and private sync remain TECH-12.
- `codex-ui.js`: editor, library, detail pane, copy-only commands, category controls, optional sanitized image (200 KiB cap), export. Plain-text DOM rendering; quota failures do not discard existing data.
- `category-icons.js`: local SVG icon registry keyed by stable category ID, with inherited/folder fallback for user-defined categories. No external icon dependency or storage changes.
- `index.html` and `techdesk.css`: shared Nexus shell and feature-local responsive layout.

TECH-02A: sticky alphabetical square icon tiles (compact on phones) and an icon-labelled vertical category tree with stepped indentation with editable parent relationships. The existing article categoryId remains the leaf or parent ID; filtering includes descendants. Add or rename categories using Manage categories; choose a parent or leave it blank for a main category. The compact issue/fix/reference table previews existing article fields; open an entry for the full editor. V1 data is migrated in memory, preserving IDs and article content, and saved as v2 only on an explicit edit. Individual model records remain TECH-04, and the pinned quick-command panel remains TECH-05. Use separate stable model records integrated into the existing hierarchy rather than consuming the 200-category limit with one category per model. Existing local filtering is not yet universal search. Basic export is available; validated restore remains outstanding.

Only generic, non-sensitive knowledge. No customer identities, credentials, confidential employer material, remote-session screenshots or raw logs. Local storage is browser/profile/origin-specific, not encrypted; clearing site data removes the library. Export regularly and keep backups secure. No auto-execution or network upload.

Run `node tests/test-techdesk-codex.cjs` and `node core/check.cjs`. Browser checks: create/edit/archive/restore, reload, filters, category rename/reparent, nested filtering, sticky category bar, issue table, related articles, screenshot, clipboard and export on desktop and mobile. Model tests do not replace browser smoke testing.
