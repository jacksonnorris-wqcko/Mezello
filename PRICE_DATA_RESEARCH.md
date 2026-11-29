# Mezello — Australian grocery price data research

Research checked 30 November 2026.

## Current leading candidate: WhichGrocer API

WhichGrocer's API terms explicitly grant a licence to use returned product data inside an application, including paid consumer apps and trials. The terms require API calls to come from a backend, prohibit shipping API keys in a public client-side app, require visible attribution ("Product data by WhichGrocer"), and state that prices are retailer catalogue prices rather than store/postcode prices. Catalogue records are updated at least twice weekly and include updated_at timestamps. If API access ends or a retailer feed is withdrawn, cached data and derived mappings that reproduce the data must be deleted within the stated period.

Before production use, confirm the intended consumer app use, coverage (especially IGA), plan pricing/credit use, and permitted storage/refresh behaviour directly with WhichGrocer. An API account and key have not been provisioned for Mezello.

## Retailer API / scraping constraints

- Coles website terms limit content use to personal purposes unless Coles gives express written consent and prohibit copying/reproducing website content for other purposes.
- Woolworths website terms expressly prohibit use of robots, spiders, site-search/retrieval applications or other mechanisms to retrieve/index its site.
- Neither retailer's official public developer API has been identified in this research.
- Community scraper listings exist, but they are not a substitute for a dependable licensed data contract.

## Implementation requirements

1. Use a backend proxy (e.g. a secured serverless function) for the WhichGrocer key. Never embed the key in app.js, HTML, or the public GitHub repository.
2. Match each recipe ingredient to an appropriate product/pack size, with a confidence level and a user-visible review path for ambiguous matches.
3. Preserve store catalogue, source timestamp, unit price, current promotion, pack size and product URL.
4. Label the estimate as a catalogue estimate, not a local-store guarantee or checkout price.
5. Mark missing/unmatched products as unpriced; do not count them as $0.
6. Obtain explicit agreement on price caching and deletion flows before enabling a persistent local catalogue.

## Sources

- WhichGrocer API Terms: https://www.whichgrocer.com/developers/terms
- Coles website terms: https://www.coles.com.au/important-information/terms/website-terms-conditions
- Woolworths terms: https://www.woolworths.com.au/shop/services/terms-and-conditions
- mise product workflow reference: https://mise-app.com.au/
