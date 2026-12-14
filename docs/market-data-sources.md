# MARKET-02 — Market data foundation
Reviewed 2026-12-13. Nexus is a public GitHub Pages site, so access to a free API is not by itself permission to publish prices.

| Source | Coverage, pricing and constraints | Decision |
|---|---|---|
| TradingView widgets | Free branded embeds; TSX delayed stocks/indices, US Nasdaq/NYSE/Arca delayed stocks via Cboe One. Individual symbols and historical range availability can vary. Widgets are display only; no data export or price API. | Enable provider-hosted Symbol Overview for a small educational catalogue. |
| Twelve Data | Basic individual tier advertises 800 daily credits; Canadian end-of-day coverage is on higher plans. Public display and redistribution require appropriate rights; business pricing/agreements differ. | Do not publish snapshots from a personal key. |
| Alpha Vantage | Free standard allowance is 25 requests/day; global daily time-series documentation, with premium/entitlement constraints for certain feeds. Terms and actual redistribution rights must be confirmed for a public site. | Not enabled. |

Official references:
- https://www.tradingview.com/widget-docs/markets/north-america/
- https://www.tradingview.com/widget-docs/faq/data/
- https://www.tradingview.com/widget-docs/widgets/charts/symbol-overview/demos/technical-chart/
- https://www.tradingview.com/widget/
- https://twelvedata.com/pricing
- https://support.twelvedata.com/en/articles/12682324-end-of-day-eod-pricing-market-data
- https://twelvedata.com/terms
- https://www.alphavantage.co/support/api-key/
- https://www.alphavantage.co/documentation/
- https://www.alphavantage.co/terms_of_service/

## Architecture and limits
- `markets/instruments.js`: stable listing IDs (exchange MIC and ticker), currency, instrument type, display-provider symbol. The sample list is educational, not an investment recommendation or exhaustive directory.
- `markets/providers.js`: official Symbol Overview embed configuration and external links. The third-party script runs within a sandboxed frame without same-origin permission, not inside the Nexus document. No raw data extraction, caching or automatic quote collection.
- `markets/app.js`: one selected frame (default benchmark overview or detailed listing), provider branding and source link; manual reload is throttled, offline status and no-JS fallback. Frame load is not confirmation that quote data is available. No timer polling from Nexus; the external widget controls its own updates.
- `markets/quote-model.js`: future native quote validation, provider authorization flag, quote and receipt timestamps, ISO currency, delayed/EOD/realtime/unknown classification, bounded in-memory last-known cache. Authorization must be independently verified; setting a flag is not a licence. No native provider configured and no local or repository storage of quotes.

MARKET-02 is partial: test live display/availability on published Pages, secure a permitted native data feed if needed for own charts, confirm delay and historical coverage and implement bounded native collection/retries only after licensing. Never put credentials in public code or publish restricted price data. Preserve the clearly separate fictional educational example. No automatic trade execution or investment advice.

## MARKET-03 — Provider-hosted benchmark overview
- Official legacy Market Overview widget configuration: https://www.tradingview.com/widget-docs/widgets/watchlists/market-overview
- The four stable benchmark records use TSX:TSX, SP:SPX, NASDAQ:IXIC and DJ:DJI, not ETF or CFD proxies. INDX is an internal namespace for non-exchange index providers. Direct symbol pages were confirmed; widget entitlement is not confirmed by symbol-page availability.
- The overview and detailed chart share the same sandboxed frame lifecycle. The provider renders its own changes, trend, and available market status; no data extraction, quote polling or local storage. If quote time or session is not displayed it is unknown. Index levels are points, with CAD/USD reference markets.
- MARKET-03 remains partial pending real browser verification and licensed native quote/session metadata for independent cards and analytics. No fake closed/open state is inferred from the local clock.
