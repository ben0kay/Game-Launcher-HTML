# Global Service Monitor
Owner: service-monitor/. Stable native nested routes, Home Quick Launch, shared Nexus registry, themes, UI helpers, diagnostics and roadmap. No moves of existing files or new global runtime.
 
STATUS-01 and STATUS-02 only. Ten official source records are listed, not connected. Meta Business is not a consumer Facebook/Instagram/WhatsApp monitor. Candidate Statuspage API paths are not live-verified here. No requests, timers, history or credentials in this release. Unknown is not an outage.

- model.js: validated readings, state vocabulary, freshness and counts. Observation time means receipt time, not incident time or page update time. Unknown/stale/failure never counts as confirmed operational.
- adapters.js: pure provider normalization, including Statuspage indicator mapping; link-only adapters do not produce readings.
- providers.js: stable registry and category definitions; endpoints are candidate metadata until STATUS-03.
- engine.js: transport-independent ingest/fail/snapshot, bounded by registered service count, rejects out-of-order readings and preserves last known reading on collection failure.
- app.js / monitor.css: compact dashboard, filter controls, official links, no fake uptime.
- roadmap.html: STATUS-01–12. Live integrations, automated collectors, persistence, components, history and alerts deferred.

References: https://www.githubstatus.com/api, https://www.cloudflarestatus.com/api, https://status.claude.com/api, https://status.cloud.google.com/, https://www.google.com/appsstatus/dashboard/. Verify provider-specific permissions, endpoint schema and request policy before STATUS-03; use official APIs, not scraped HTML. Future snapshot collection should reuse existing Nexus data branch and URL configuration patterns without adding a second global architecture.

Focused regression: node tests/test-service-monitor.cjs. Browser and live API verification are separate.
