# GPT Theme Hospital

Standalone isometric Canvas 2D construction sandbox. Open index.html via the site's launcher or a static server. [Roadmap](ROADMAP.md) · [Asset creation guide](docs/asset-creation.md) · [Contributor rules](AGENTS.md).

| Owner | Responsibility |
| --- | --- |
| assets.js | Compatibility facade for HospitalAssets |
| assets/registry.js | Validated immutable catalogue and orientation |
| assets/catalogue.js | Explicit ordered registrations only |
| assets/shared/primitives.js | Local-space rounded, cylinder and ball descriptors |
| assets/shared/recipes.js | Shared chair, desk, bed and plant recipes |
| assets/props/furniture/ | Chair, bench, doctor desk and reception desk |
| assets/props/medical/ | Examination bed, ward bed and medicine cabinet |
| assets/props/decoration/ | Plant |
| assets/props/sanitation/ | Toilet, sink and waste bin |
| assets/rooms/ | Reception, GP, pharmacy, ward and bathroom definitions; legacy models where present |
| model.js / land.js | Construction, saved state and world bounds |
| scene.js / app.js | Rendering / input and UI; scene.preview shares world drawing helpers |
| asset-library.js / asset-library-ui.js | Registry-driven developer catalogue, search, pagination and bounded thumbnail lifecycle |

All 11 props and five rooms have individual folders. Each prop has definition.js and model.js; rooms retain legacy model recipes when present. Bathroom is definition-only. All 16 asset IDs remain available; no simulation or visual change in 01A–01B.

Open the visual asset catalogue from Settings on the main menu or during construction. It lists all registered props, room types and shared recipe/primitive exports; rooms show actual empty construction, not the legacy preset. The rotation toggle is cosmetic and never edits the hospital. Cache: at most 24 240×144 canvases; cleared on close.

Tests: from repository root, node tests/test-gpt-theme-hospital-assets.cjs, node tests/test-gpt-theme-hospital-asset-library.cjs, node tests/test-gpt-theme-hospital.cjs and node core/check.cjs.
