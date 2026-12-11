# Dedicated roadmaps and game expansion plans

Read [AGENTS.md](../../AGENTS.md) first.

## Shared dedicated roadmap standard

All dedicated development roadmap pages (Nexus Core, News Station and Creation Studio tools) use `roadmap/roadmap.css` and `roadmap/roadmap.js` with a `nexus-roadmap` main, `[data-roadmap]` layout, native `details.road-phase` cards and stable phase IDs. Use the shared summary classes `road-num`, `road-phase-title`, `road-status implemented|partial|planned`, and `road-detail`. Shared behavior derives progress and phase index from summaries, handles expand/collapse and opens linked phases. Maintain static index/stats as a no-JS fallback and keep status repository-based, not browser-local; “Implemented foundation” counts as partial. Keep content and phase IDs intact during style changes. Put every future roadmap appearance or interaction change in the shared files rather than page-specific CSS/JS. Game-specific Ideas dialogs remain the existing separate shared arcade component; do not alter game saves or phase completion keys. Run `node tests/test-roadmaps.cjs` when changing roadmap files.

Dedicated roadmap directory entries come from application metadata (`roadmap`, `roadmapOrder`, optional `roadmapLabel`). Copy a real existing roadmap shell, register the parent tool and roadmap destination, use stable phase IDs and ensure static index entries and status totals match the actual phases. Empty roadmaps must provide a clear empty state. Do not hardcode a total in tests for each new phase; assert structural parity and preserve existing phase IDs. Game Ideas are separate: follow [Arcade](arcade.md#4a-developer-mode--expansion-paths-and-ideas). Mark implementation only after relevant work; distinguish foundation/partial from verified completion.
