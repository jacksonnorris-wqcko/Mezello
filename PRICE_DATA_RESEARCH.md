# Mezello — Grocery price strategy

## Decision: no external pricing API

Mezello will not use API.SH, WhichGrocer, another paid data provider, or any integration that requires an account, API key, credit balance or risk of automatic charges.

## Current approach

- Ship an indicative Australian grocery price guide inside the app.
- Store user-edited prices in local browser storage on the device.
- Let users update guide prices from their own receipts and supermarket visits.
- Clearly label all totals as planning estimates, not live Coles or Woolworths prices.
- Keep unknown ingredients unpriced; never count them as free.
- Include the local price book in user backup exports and restores.

## Future improvements without paid services

- Improve ingredient-to-price-category matching and unit conversions.
- Add receipt entry/import to help users update prices more quickly.
- Add price history and last-updated dates for user-entered prices.
- Consider publicly available, legally reusable datasets only after checking their licence, freshness and coverage. No retailer scraping or unauthorised automated access.

## Product integrity

The built-in figures are rough guide values and are not sourced live from retailers. They must never be presented as current shelf prices, store-specific prices, or guaranteed checkout totals.
