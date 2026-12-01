# Mezello — Woolworths grocery price strategy

## Non-negotiable constraints

- No paid pricing API, API key, credit balance, subscription, external price-provider account or risk of automatic charges.
- No Woolworths login or stored Woolworths credentials.
- No automated scraping, crawling, indexing or retrieval of Woolworths website content.
- Woolworths prices are entered by the user from their own paper receipts, eReceipts or order confirmations and stored locally on the device.

Woolworths' current online terms restrict automated robots, spiders and site-search/retrieval tools from retrieving or indexing its website content (clause 1.4(b)(viii)). The terms also restrict reproducing, storing in a retrieval system or distributing site materials without consent (clause 5.2(a)(iii)). Mezello therefore does not automate access to woolworths.com.au. Official terms: https://www.woolworths.com.au/shop/services/terms-and-conditions.

## Current approach — version 0.7.x

1. The user selects Woolworths in the Shop screen.
2. The user pastes receipt or order lines into the Woolworths price book in this format:

   Product name | Mezello ingredient | pack quantity | unit | price paid | pack/weight

3. Mezello checks the ingredient name against the 176-recipe catalogue and validates the unit.
4. The price engine converts the price paid into a comparable per-kg, per-litre or count-unit rate.
5. Fixed-size packs use checkout-style rounding: if the shopping list requires more than one pack, the basket estimate includes the required number of whole packs.
6. Variable-weight products use the weighed mode and are costed proportionally from the entered weight/volume and amount paid.
7. The newest matching receipt price for an ingredient and compatible unit is used. Receipt history remains available for review and removal.

Example fixed pack:

   Woolworths Chicken Breast Fillets 1kg | Chicken breast | 1 | kg | 12.00 | pack

Example weighed item:

   Loose chicken breast 500g | Chicken breast | 500 | g | 6.00 | weight

## Budget integrity

- Receipt-matched lines are labelled Woolworths receipt prices and show the product, pack size, mode and date.
- Fixed packs are rounded up to whole packs. This is intended to reflect the cost to buy the required pack quantity, not merely the fraction consumed in a recipe.
- Weighed lines are costed proportionally using the recorded rate.
- Unmatched items may use the built-in guide price, labelled Guide estimate; they are never presented as Woolworths shelf prices.
- Unknown items remain unpriced and are never counted as free.
- Receipt prices older than 60 days are flagged as stale and do not qualify a basket as fully verified against Woolworths.
- A basket is only labelled within or over budget when every required item has a recent compatible Woolworths receipt price. Partial totals are estimates, not verified budget outcomes.
- Prices from receipts are historical prices the user actually paid; they may differ from today's shelf price, another store, a promotion or checkout total.

## Data storage and privacy

- Receipt price data is stored in local browser storage on the user's device.
- No receipt data is sent to a pricing provider or retailer by this feature.
- Woolworths receipt prices are included in Mezello's JSON backup and restore.
- Clearing the browser's site data removes the local price book unless it has been backed up.

## Future improvements without paid services

- Add local receipt-photo assistance to reduce manual entry, without automatically transmitting receipt images to an external service.
- Improve product-to-ingredient matching for branded variants and multi-packs.
- Support a verified official Woolworths receipt export format if Woolworths provides one.
- Consider official machine-readable price data only if Woolworths makes it available with terms that allow this use.
- Keep every price's source and date visible.

## Commercial-release checks

- Review Woolworths terms again before introducing any new retailer data collection method.
- Do not store or redistribute Woolworths product catalogue images or descriptions without permission.
- Keep user-entered receipt prices distinct from official current shelf prices.