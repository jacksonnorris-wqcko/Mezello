# Mezello — Grocery price strategy

## Non-negotiable constraints

- No paid pricing API, API key, credit balance, subscription, external price-provider account or risk of automatic charges.
- No retailer login or stored retailer credentials.
- No automated scraping, crawling, indexing or retrieval of Coles or Woolworths website content.
- Store prices are entered by the user from a product page they check or their own receipts and stored locally on the device.

## Coles — current source review

Coles told the ACCC public hearing on 21 November 2024 that it made its online pricing available to price-comparison services and that it supported public prices being available for scraping to improve customer transparency. The Coles CEO said she preferred publishing prices on the website rather than sending a static price file because prices change dynamically.
Source: https://www.accc.gov.au/system/files/transcript-supermarkets-inquiry-coles-21-november-2024.pdf

The current Coles website terms nevertheless say the website and its content may only be used for personal purposes unless Coles gives express written consent, and prohibit copying or reproducing the website or its content. The current intellectual-property clause excludes pricing data from its defined Content, but that should not be treated as general permission for commercial scraping or republication.
Official terms: https://www.coles.com.au/important-information/terms/website-terms-conditions

The current Coles robots.txt disallows search pages and several special/checkout paths. It allows some product-page URL patterns, but robots.txt allowances do not override the website terms or grant commercial republication rights.
Official file: https://www.coles.com.au/robots.txt

Coles customer-facing terms say product prices are based on the customer's identified Coles store, are not real-time and may change without notice. This makes price date and store context important.
Product/app terms: https://www.coles.com.au/about/coles-app/terms

Therefore, Mezello's current implementation does not scrape Coles. It lets the user enter prices they have checked on Coles product pages or Coles receipts. For commercial automated collection, obtain Coles' written permission or a documented licence first.

## Woolworths — current source review

Woolworths' online terms restrict automated robots, spiders and site-search/retrieval tools from retrieving or indexing its website content. Mezello therefore does not automate access to woolworths.com.au.
Official terms: https://www.woolworths.com.au/shop/services/terms-and-conditions

## Current approach — version 0.7.3

1. The user selects Coles or Woolworths in the Shop screen.
2. Each retailer has a separate local price book.
3. For Coles, the user enters product name, Mezello ingredient, pack quantity, unit, price and sale mode from a product page they personally check or a Coles receipt. For Woolworths, the user can enter receipt/eReceipt prices.
4. Bulk line format:

   Product name | Mezello ingredient | pack quantity | unit | price paid | pack/weight

5. Mezello validates the ingredient name and unit against the 176-recipe catalogue.
6. The price engine converts the price into a comparable per-kg, per-litre or count-unit rate.
7. Fixed packs round up to the number of whole packs needed for the shopping-list quantity. Products sold by variable weight are costed proportionally.
8. The newest matching price for the selected retailer, ingredient and unit dimension is applied. The entry date is visible; prices older than 60 days are flagged as stale.
9. Coles and Woolworths price books are included separately in the JSON backup/restore.

Example Coles fixed pack:

   Coles RSPCA Chicken Breast Fillets 1kg | Chicken breast | 1 | kg | 11.50 | pack

Example Coles weighed product:

   Coles Baby Spinach 120g | Baby spinach | 120 | g | 2.50 | weight

## Budget integrity

- Lines matched to the selected store are labelled with that retailer and the entered product/pack details.
- Fixed-size packs are rounded up to whole packs; the basket estimate represents purchase packs, not only the recipe portion consumed.
- Weighed products are costed proportionally using the entered rate.
- Unmatched items may use the built-in guide price, labelled Guide estimate; they are never presented as a current Coles or Woolworths shelf price.
- Unknown items remain unpriced and are never counted as free.
- Saved store prices older than 60 days are flagged as stale and cannot make a budget appear verified.
- A basket is only labelled within or over budget when every required line has a recent compatible price saved for the selected retailer.
- Coles prices can depend on the selected store and are not real-time checkout guarantees. Check the product page/cart before relying on a final amount.

## Data storage and privacy

- Coles and Woolworths price records are stored in local browser storage on the user's device.
- The feature does not send receipt or price data to a pricing provider or retailer.
- Each store's price book is included separately in Mezello's JSON backup and restore.
- Clearing browser site data removes the local price books unless backed up.

## Commercial-release checks

- Obtain written Coles permission or another valid licence before introducing automated price collection or commercially reusing any retailer catalogue material.
- Do not store or redistribute retailer product photos, product descriptions or logos without permission.
- Keep user-entered prices distinct from official current shelf prices, and show retailer, product, pack and price date.