# Changelog

## 0.0.1 — Foundation build

- Created the iPhone-first Mezello PWA shell and navigation.
- Added home, weekly planner, recipe discovery, shopping list, pantry and settings screens.
- Added household-based recipe scaling and pantry deductions.
- Added manual supermarket selection and an optional budget preference.
- Added local persistence, JSON backup and restore.
- Added PWA manifest, icon artwork and service-worker caching.
- Added GitHub Pages deployment workflow.
## 0.0.2 — iPhone polish and reliability

- Added online/offline and local-save status.
- Preserved the existing on-device storage key so saved plans and pantry entries remain in place.
- Validated backup files before allowing a restore, with confirmation before replacing current data.
- Improved Safari backup download handling and added a clipboard fallback for shopping lists.
- Added g/kg and ml/L conversions when subtracting pantry quantities.
- Improved keyboard access to recipe cards and modal dialogs.
- Increased key touch targets for iPhone use.
- Version-stamped the app shell and service-worker cache on each deployment.

## 0.0.3 — Interface icon rendering fix

- Wired the navigation icon placeholders to the existing SVG icon set.
- Standardised inline SVG sizing and stroke styling so action buttons display their icons.
- Replaced the header's black PNG mark with the existing cream-and-olive SVG Mezello mark.
- Kept the existing on-device storage key and data format unchanged.

## 0.0.4 — Brand and settings icon refinement

- Reworked the Mezello saucepan mark as a clean, consistent SVG.
- Replaced the custom settings glyph with a simpler, balanced gear icon.
- Kept the app's existing on-device storage key and saved-data structure.

## 0.0.5 — Approved primary logo

- Replaced the recreated header icon and separate wordmark text with the original horizontal Mezello brand lock-up from the approved identity board.
- Added the logo image to the offline app-shell cache.
- Kept the existing on-device storage key unchanged.

## 0.0.6 — Budget-led meal plan builder

- Added a first-run weekly planner flow for budget, supermarket and 3/5/7 dinners.
- Added dinner-plan generation for the selected number of days and connected it to the existing combined shopping list.
- Preserved breakfast and lunch slots while replacing current-week dinners.
- Added clear messaging that a budget target is not a verified basket estimate until a price source is integrated.
- Kept local data storage and existing saved plans intact.

## 0.0.7 — Connected meal plans and shopping list

- Added a generated-plan record for the current week, including chosen dinner IDs, budget and supermarket.
- Recalculates the combined shopping list immediately after building a plan and shows the current item count.
- Added a visible link from the Plan screen to the refreshed Shop tab.
- Added a Shop summary showing which current-week dinners the list is built from.
- Added dinner swapping; swaps recalculate the list and clear previous check-offs so stale items are not marked as collected.
- Merges manual grocery entries into matching recipe ingredients where the name and unit match.
- Expanded the dinner recipe library with seven additional meals.
- Preserved the existing on-device storage key.

### 0.0.7 follow-up

- Corrected generated-week metadata validation so the Shop tab retains its generated-plan context after the app is reopened.
- Clarified the Shop banner wording: it reflects the plan in the list, not a supermarket trolley.
- Confirmation toast now reports the number of refreshed shopping items.

## 0.0.8 — update delivery repair

- Bumped the app shell and service-worker cache to 0.0.8.
- Checks for an updated service worker on initial launch, when the app returns to the foreground, and when connectivity returns.
- Keeps automatic activation and reload when a new service worker takes control.
- The Pages workflow stamps each deployment commit into the shell URLs and cache name, so releases use a fresh cache namespace.

## 0.1.0 — 72-recipe foundation

- Added 72 recipes across 24 breakfasts, 24 lunches and 24 dinners.
- Each recipe has a unique photo URL, meal type, serving count, cook time, ingredients with quantities and aisle categories, method, dietary labels and common ingredient-allergen flags.
- Added recipe filters for meal type and vegetarian, vegan, pescatarian, gluten-free, dairy-free, egg-free, nut-free, low-carb and high-protein preferences.
- Meal pickers now show only recipes for the selected breakfast, lunch or dinner slot.
- Build My Plan filters the dinner pool by selected dietary preference and validates enough matching recipes exist before replacing the current plan.
- Recipe details show dietary labels and common declared ingredient allergens with a warning to check packaged labels and cross-contact.
- Preserved the existing local storage key and the existing saved recipe IDs.

## 0.2.0 — Intelligent full-week planning

- The planner can generate breakfasts, lunches and dinners independently, up to seven of each per week.
- Meal dates are spread across the week; recipe selection avoids duplicates within each meal type.
- Dietary preferences and comma-separated ingredient exclusions are applied to all generated meal types.
- Individual locked meals remain in place during regeneration.
- Breakfast, lunch and dinner slots all support swapping; swaps are checked against the active dietary preference and ingredient exclusions.
- Users can lock and unlock any planned meal.
- Added copy-to-next-week with confirmation before replacing an existing future week.
- The shopping list aggregates every planned meal type and still scales quantities to the household and deducts pantry stock.
- Preserved the existing local storage key and recipe IDs.
- Budget amounts remain targets until verified supermarket pricing is integrated.

- Upgrade migration preserves the saved dinner count from 0.1.0; zero dinners is also a supported selection.

## 0.3.0 — Coles and Woolworths price intelligence (alpha)

- Added a price-data connector for Coles and Woolworths using API.SH's structured product search endpoints.
- Added device-local API-key setup and connection testing; the key is stored separately from the app state, backups and public repository.
- Added an optional Australian postcode for Coles nearest-store pricing.
- Woolworths results are explicitly labelled as signed-out online catalogue prices, not verified local shelf prices.
- Added 24-hour local price-search caching and a preview of the number of provider searches before refreshing.
- Added product matching by ingredient name, availability, package size and unit dimension.
- Added pack-count calculations so basket estimates include whole packs needed, rather than only the fraction of an ingredient consumed.
- Added Coles vs Woolworths basket comparison, per-product links, price timestamps and match counts.
- Budget status is only shown when every shopping-list line has a confident product and compatible pack-size match; incomplete totals are labelled partial and cannot be called within budget.
- Limited the app's supermarket choices to Coles and Woolworths.
- Preserved the existing local-storage key and saved meal-plan structure.
- The API key is not included in backup exports. Direct browser use is intended for private testing only; a public multi-user release needs a server-side key proxy and retailer data-use review.

## 0.4.0 — Price-aware meal selection

- Added a price-aware recipe-swap optimiser for the current weekly plan.
- The optimiser searches the selected retailer only, confirms estimated provider credits before making calls, and reuses 24-hour cached results.
- Candidate recipes follow current dietary preferences and exclusions; locked meals are never swapped.
- Candidate choices are evaluated against the full combined shopping basket, including pantry deductions and manual shopping lines.
- The optimiser prefers fewer unpriced items, then a lower whole-pack basket subtotal, and applies up to two greedy passes.
- Complete baskets can be compared with the saved weekly budget target. Partial subtotals remain explicitly incomplete and are never described as within budget.
- The algorithm searches a limited candidate pool; it does not guarantee a global minimum or budget fit.


## 0.5.0 — Offline local grocery price book

- Removed the API.SH integration, API key storage, external price searches and paid-credit requests.
- Added a built-in indicative Australian grocery price guide with editable prices stored locally on the device.
- Added a local price-book editor and local-only basket estimates and meal-swap optimiser.
- Added price-book export and restore with the existing JSON backup workflow.
- Clearly labels all built-in prices as estimates, not live Coles or Woolworths shelf prices.
- Preserved existing meal plans, recipes, pantry data and the on-device app state key.


## 0.5.1 — Recipe photo matching

- Replaced the random, position-based recipe photo assignment with an explicit recipe-ID-to-image map for all 72 recipes.
- Matched each breakfast, lunch and dinner card to a dish-specific photograph selected for that recipe.
- Added a validation check that every recipe has a distinct image URL.
- Kept recipe names, ingredients, methods, saved recipe IDs, app layout and branding unchanged.


## 0.6.0 — Expanded lunch and dinner library

- Added 52 new lunch recipes and 52 new dinner recipes (104 new options total).
- Expanded each category from 24 to 76 recipes; breakfast remains at 24.
- Added detailed ingredient quantities, aisle categories, preparation methods, cook times, servings, dietary tags and allergen declarations.
- Loaded expansions through separate modules to preserve the original recipe catalogue and saved recipe identifiers.
- Added a branded photo-coming-soon image for new recipes without a verified matching dish photograph.


## 0.6.1 — Complete recipe photography

- Added matching food photography to all 52 new lunch and all 52 new dinner recipes.
- Removed all photo-coming-soon placeholders from the 176-recipe catalogue.
- Kept image assignment keyed by recipe ID so recipe ordering cannot shuffle images.
- Preserved recipe names, ingredients, methods, servings, tags, favourites and saved plan identifiers.
- Documented photo-source and licensing review requirements.


## 0.7.0 — Woolworths receipt-based budget pricing

- Added a local Woolworths receipt price book stored in browser storage.
- Added bulk receipt-line entry with exact Mezello ingredient matching and pack/unit validation.
- Converts receipt prices into comparable ingredient rates and applies the latest matching dated price to the shopping list.
- Displays Woolworths receipt subtotals, guide-estimate subtotals and unpriced items separately.
- Includes receipt prices in JSON backup and restore. No API, account, subscription, paid requests or automated retailer website retrieval.

## 0.7.1 — More realistic Woolworths basket costs

- Fixed-size products now round up to the number of packs required for the shopping-list quantity, so the estimate reflects checkout packs rather than only the recipe portion cost.
- Added a weighed-item option for variable-weight products such as loose produce, priced proportionally per kg or litre.
- Flags receipt prices older than 60 days; stale prices do not count as a verified Woolworths budget result.
- Clarified the pack-versus-weighed choice and source detail in the Shop screen.


## 0.7.2 — Weekly meal review and quick swaps

- Added a full seven-day meal overview after the weekly plan builder runs.
- Shows all planned breakfasts, lunches and dinners in day sections, each with the recipe photo and cook-time detail.
- Added per-meal Change, Lock/Unlock and Remove controls, plus Add controls for empty slots.
- Added a searchable photo-led replacement picker. Selecting a replacement changes just that meal, preserves the rest of the week and refreshes the shopping list.
- Retained the Day view for focused editing and added a Week overview / Day view toggle.
- Updated the offline cache namespace.


## 0.7.3 — Coles store price book

- Added a dedicated Coles price book alongside the existing Woolworths price book.
- Switching the Shop retailer now switches the applied price data; Coles entries never leak into Woolworths totals and vice versa.
- Added bulk Coles price entry from product details the user checks or from receipts, using exact Mezello ingredient mapping.
- Fixed-size packs round up to whole packs; weighed items are costed proportionally per kg or litre.
- Budget status only verifies against the selected store when every shopping item has a recent saved price. Guide estimates and unpriced items remain separate.
- Added separate Coles price book backup and restore support.
- No paid API, retailer sign-in, automated retailer website requests or scraping is used.


## 0.7.4 — Coles NSW Metro catalogue import

- Added a bundled NSW Metro Coles catalogue snapshot for 2–8 December 2026, with eight ingredient-matched products.
- Automatically imports the catalogue into the local Coles price book once per catalogue ID.
- Added catalogue source, region, page and offer-date metadata to saved price records and the Shop breakdown.
- Prevented future-dated catalogue prices from affecting the current basket before their start date.
- Expired catalogue promotions are marked stale and cannot make a basket appear verified within budget.
- Added the catalogue to offline app-shell caching and updated the visible app version to 0.7.4.
