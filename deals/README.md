# Deals & Savings Station

Owner: deals/. Native nested category; shared registry generates navigation, history and roadmap directory. No duplicate portal framework or unrelated file moves.

- model.js: validated offers and coupon data.
- providers.js: directory and independent adapters. CheapShark supports CORS and requires redirect links; browser requests preferred (https://apidocs.cheapshark.com/). USD and US region explicit; no Canadian price guarantee. No scraping, server-side bulk collection or credentials.
- storage.js: versioned local personal records, excluded from preference backups. Saved prices are snapshots. No private data in Git.
- app.js and deals.css: local UI; shared tokens and tabs.
- roadmap.html: eleven stable phases with actionable sub-phases. Next batch: DEALS-01B (dashboard), 02B (retailer catalogue), 06A (favourites), 07A (regional flyers). Then 02C/03B–D for authorized offer contracts and feeds, followed by offer cards, comparison/history, Recipes bridge and savings analytics. Keep feature ownership in deals/, existing storage IDs and shared Nexus UI/URL/collector contracts; do not move unrelated files or fake unavailable data. No public coupon feed, licensed flyer import, history or notifications yet. Evaluate Awin, CJ and Flipp publisher access. Scheduled collectors must respect licensing, rate limits, retention and existing data-branch architecture.
