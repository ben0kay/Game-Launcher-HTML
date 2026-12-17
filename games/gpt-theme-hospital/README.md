# GPT Theme Hospital

Standalone isometric Canvas 2D construction sandbox. Open index.html via the site's launcher or a static server. [Roadmap](ROADMAP.md) · [Asset creation guide](docs/asset-creation.md) · [Contributor rules](AGENTS.md).

| Owner | Responsibility |
| --- | --- |
| assets.js | Compatibility facade for HospitalAssets |
| assets/registry.js | Validated immutable catalogue and orientation |
| assets/catalogue.js | Explicit ordered registrations, transitional room/prop definitions |
| assets/shared/primitives.js | Local-space rounded, cylinder and ball descriptors |
| assets/shared/recipes.js | Shared chair, desk, bed and plant recipes |
| assets/props/furniture/ | Chair and doctor desk pilot folders |
| assets/props/medical/ | Examination and ward bed pilot folders |
| model.js / land.js | Construction, saved state and world bounds |
| scene.js / app.js | Rendering / input and UI |

Four pilot props migrated; 12 remaining definitions retain their original ordered records until 01B. All 16 asset IDs remain available. No simulation or visual change in 01A.

Tests: from repository root, node tests/test-gpt-theme-hospital-assets.cjs, node tests/test-gpt-theme-hospital.cjs and node core/check.cjs.
