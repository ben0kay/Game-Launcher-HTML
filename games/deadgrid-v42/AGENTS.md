# AGENTS.md — DeadGrid2D development standards

Scope: the original DeadGrid2D (The Severed Frontier), including this directory and its companion launcher `../deadgrid-offline.html`. This is not Deadgrid GPT or DeadGrid 3D. Read the repository-level [AGENTS.md](../../AGENTS.md) first.

## Owner's development preferences

Build upon the existing game rather than recreating it. The owner prioritizes modular, reusable code foundations and a clean, predictable file and folder structure. Code organization is a required part of every implementation, not optional cleanup. A developer should be able to find and modify one feature without accidentally breaking unrelated gameplay or core systems.

- Give each module a clear responsibility. Keep entry points and the game loop small; delegate mechanics, rendering, data, input and UI to their owning modules.
- Reuse and extend existing foundations before introducing new ones. Avoid duplicated systems, hardcoded content-specific branches and unnecessary abstractions.
- Prefer data-driven definitions and registries with stable IDs for weapons, enemies, props, levels, effects and other expandable content. Keep configuration separate from behavior.
- Group related files into clearly named feature folders. Avoid both oversized catch-all scripts and excessive fragmentation into tiny files.
- Use explicit, narrow interfaces between systems. Avoid circular dependencies, hidden global coupling and unrelated changes to core files. New features should be independently testable and, where practical, removable or disableable without rewriting the engine.

## Suggested organization for editable source

Follow existing conventions wherever they work. The following are examples, not a requirement to create empty directories or reorganize the game all at once:

| Folder | Responsibility |
| --- | --- |
| `core/` | Game loop, timing, shared state and lifecycle |
| `simulation/` | Movement, collision, combat, AI and interactions |
| `rendering/` | Isometric projection, camera, sprites, architecture and effects |
| `content/` | Weapons, enemies, objects, level definitions and registries |
| `world/` | Map loading, world geometry, level authoring and placement |
| `ui/` | HUD, menus, dialogue and editor interfaces |
| `input/`, `audio/`, `persistence/` | Controls, sound and save/load respectively |

Extract cohesive responsibilities incrementally when touching existing oversized files. Do not impose arbitrary line-count targets, rename unrelated code or introduce a new framework just to achieve this structure.

## Protect the existing game

- Preserve the Canvas 2D isometric presentation, existing Meridian Station, combat, controls, audio, saved progression, stable IDs and working features unless the owner explicitly requests changes.
- This repository currently contains a packaged v4.2 HTML template and split soundtrack assets rather than a fully separated source tree. Do not confuse the packaging layout with the desired source architecture. Do not split or rewrite the shipped export solely to satisfy these guidelines. For future editable source, apply the modular structure incrementally; keep packaging and source separate when practical.
- Preserve the launcher URL, offline reconstruction and integrity checks. If a future authorized source change requires regenerating the export, update the packaging metadata and verify the reconstructed result together. Do not manually alter unrelated soundtrack files.
- Implement only the requested feature or phase. Inspect the existing code and dependencies first; avoid speculative refactors or changes to other games or the Nexus portal.
- Keep performance in mind: avoid unnecessary per-frame allocations, repeated work, expensive global scans and running inactive feature logic. Preserve desktop/mobile behavior where supported.
- Review the diff, run relevant focused tests and repository checks, and verify affected gameplay, loading and save compatibility when possible. Report actual results and any checks that could not be run.

