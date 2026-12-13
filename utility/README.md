# Utility Toolbox module contract

- `catalogue.js` is the authoritative list of stable tool IDs and categories. Keep existing IDs when names change. Each descriptor declares its phase, status and optional module metadata.
- `preferences.js` stores only launcher view, category, favourites and recent tool IDs under a versioned device-local key. Never store tool inputs here or include this history in global preference backups.
- `module-loader.js` deduplicates in-flight requests, verifies registration and permits retry on failure. `app.js` owns workspace navigation and cleanup.
- To implement a tool, add its engine and UI in `utility/tools/` (split further by responsibility as needed), mark its descriptor available and set `module: {id: 'stable-module-id', path: 'utility/tools/stable-module-id.js?v=1'}`. Register the mount function using `NexusUtilityModules.register(id, (container, tool) => { ... })`. A synchronous mount may return a cleanup callback for timers, listeners and resources. No engine loads until selected. Never perform work in a planned preview.
- Keep the portal shell, shared tokens and roadmap footer intact. Test the engine separately, add launcher regressions and update the roadmap and What's New.
