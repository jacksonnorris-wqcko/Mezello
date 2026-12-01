# Mezello

**Plan • Cook • Shop**

Mezello is an iPhone-first meal planning and grocery companion. Version **0.7.4** includes separate Coles and Woolworths local price books alongside the expanded recipe library in a responsive, installable Progressive Web App built around the approved olive-and-cream visual identity.

## Version 0.0.1 includes

- Home overview and weekly meal planner with breakfast, lunch and dinner slots.
- Starter recipe library with search, filters, favourites, ingredients and cooking methods.
- Add recipes to specific days and meal types.
- Automatically combined shopping list based on the weekly plan.
- Household serving adjustment (adults and children) that scales ingredient quantities.
- Pantry tracking; matching pantry quantities are deducted from the shopping list.
- Manual supermarket selection: Coles, Woolworths, Aldi, IGA or Other.
- Optional weekly budget target with store-specific Coles and Woolworths price entries, clearly labelled guide estimates and unknown items kept unpriced.
- Manual grocery and pantry items.
- Local persistence and JSON export/import.
- PWA manifest and service worker for offline app-shell support.

## iPhone setup

1. Open the deployed site in Safari on iPhone.
2. Tap Share.
3. Choose Add to Home Screen.
4. Open Mezello from the new Home Screen icon.

Open the app once while online. The app shell is then cached for subsequent offline use. Recipe photography loads remotely and may need a connection until cached. All 176 recipes have individually assigned dish photography.

## GitHub Pages deployment

The repository includes a Pages workflow. In GitHub, open Settings → Pages and set Build and deployment → Source to GitHub Actions if it is not already selected. Pushes to main then publish the static PWA. No build step or package manager is required.

## Data and integration boundaries in 0.0.1

- Meal plans, pantry data and preferences are stored in this browser using localStorage.
- No sign-in, cloud sync or Supabase connection is configured yet.
- Supermarket selection controls which locally recorded price book is used. Coles prices can be entered from product pages the user checks or receipts; Woolworths prices can be entered from receipts. There is no live feed, automated website retrieval or trolley integration.
- Shopping quantities are calculated from recipe data and household size. Basket estimates use saved prices for the selected store where available, guide estimates for gaps and clear unpriced labels for unknown items. They are not live shelf prices or guaranteed checkout totals.
- Initial household values are sample defaults and can be changed in Settings.

Export a JSON backup from Settings → Your data before clearing browser data or changing devices.

## Project structure

- index.html — PWA shell and iPhone metadata.
- styles.css — mobile-first Mezello design system.
- app.js — app state, meal planning, recipes, pantry and shopping-list logic.
- manifest.webmanifest — install metadata.
- sw.js — offline app-shell caching and image runtime caching.
- assets/mezello-icon.svg — PWA icon artwork.
- .github/workflows/pages.yml — GitHub Pages deployment.

## Release

**0.0.1 — Foundation build.** This release is a useful, testable single-device application. Cloud accounts, household sharing, live supermarket prices, direct cart integrations and nutrition data are future milestones, not included features.
## Version 0.0.2 reliability updates

This release keeps the existing on-device data key so existing 0.0.1 plans and pantry entries remain in place. Backup restore validates the file and asks before replacing current data. Pantry deductions now convert between g/kg and ml/L. The app shows online/offline and local-save status, and the deployment stamps each app-shell build so changed JavaScript and stylesheets are fetched as a new release.

## Version 0.0.3 icon fix

Navigation placeholders now render the existing SVG icon set, inline button icons have consistent sizing and styling, and the header uses the SVG Mezello mark. No saved data migration is required.

## Product direction — budget-led meal planning

Mezello's core planning flow is intended to work in this order:

1. Set a weekly grocery budget in AUD.
2. Select the supermarket (Coles, Woolworths, ALDI or IGA).
3. Choose how many meals or dinners to plan.
4. Generate a week of meals sized to the household and budget.
5. Produce one aisle-organised shopping list with shared ingredients combined and pantry quantities deducted.
6. Allow meal swaps and regenerate the list and estimate.

Budget fit must be based on store-specific, dated price data. Mezello uses user-entered Coles product/receipt prices or Woolworths receipt prices for the selected store. Missing store prices remain clearly labelled as guide estimates or unpriced; they are never presented as current shelf prices or counted as free. A basket is only confirmed against the selected store when every required line has a recent compatible saved price.

## Version 0.0.5 brand asset

The top navigation now uses the original approved horizontal Mezello logo lock-up (pot symbol, wordmark and Plan • Cook • Shop tagline), rather than a recreated icon and text. The asset is included in the service-worker precache for offline display.

## Version 0.0.6 — budget-led plan builder

Set a weekly AUD target, choose a supermarket and select 3, 5 or 7 dinners. Mezello generates a dinner plan and updates the combined shopping list, including pantry deductions. Existing breakfasts and lunches remain untouched. The chosen budget and supermarket are saved. This early builder version used the budget as a target only; the 0.7.x releases add a local, receipt-based Woolworths price book.

## Version 0.0.7 — plan-to-shop connection

The Shop tab calculates directly from the current week's meal plan every time it renders. Building a plan writes the selected dinners to the plan, clears stale check-offs, recalculates the ingredient list and records the generated plan context. The Plan tab shows the number of shopping items and a direct action to open Shop. Swapping a dinner updates the same underlying plan and causes Shop to recalculate. Matching manual grocery lines are merged into recipe ingredients when name and unit match.

### 0.0.8 — reliable app update checks

Mezello checks for a service-worker update on launch, when the PWA returns to the foreground, and when the device reconnects. New workers activate immediately and the page reloads once the new worker takes control. Each Pages deployment has a unique cache namespace based on its commit.

## Version 0.1.0 — Recipe library

The app contains 176 recipes across 24 breakfasts, 76 lunches and 76 dinners. Every recipe has a serving count, cook time, ingredient quantities, aisle categories, method steps, dietary tags and common ingredient-allergen declarations. All 176 recipes now have an individually assigned dish photograph. Search and filters cover meal type and dietary needs. Meal pickers offer only recipes appropriate to the selected slot, and Build My Plan filters the dinner selection by the saved dietary preference.

Dietary tags describe the ingredients listed in the recipe. They are not a medical or allergen-safety guarantee. Check exact packaged-product labels, advisory statements and kitchen cross-contact, particularly for allergies and coeliac disease.

## Version 0.2.0 — Intelligent full-week planning

Choose how many breakfasts, lunches and dinners to plan independently. Mezello spreads those meals through the week, honours dietary preferences and excluded ingredients, avoids repeats within a meal type, supports locks and swaps for every meal slot, and can copy the current plan to the following week. The combined shopping list includes every planned meal type and continues to scale quantities to the household and deduct pantry stock.

At this historical stage, weekly budget amounts remained user-set targets. Versions 0.7.x add local Coles and Woolworths price books; live online retailer feeds remain unavailable.


### 0.2.0 compatibility note

Existing 0.1.0 local data retains its saved dinner count when upgraded. Users can choose zero dinners as part of a breakfast-and-lunch-only weekly plan.

## Version 0.3.0 — Retired API pricing experiment
The API.SH integration was removed in version 0.5.0. Mezello no longer requires an API key, external account, paid credits or provider requests.

## Version 0.4.0 — Price-aware recipe swaps (superseded)
The retailer-connected optimiser was replaced in version 0.5.0 with a local-only price-book optimiser.

## Version 0.5.0 — Offline grocery price book
Mezello includes indicative grocery guide prices, editable on-device prices, local basket estimates and local meal swaps. Prices are estimates rather than live supermarket shelf prices. The price book is included in JSON backups. No API, account or paid service is used.

Use **Find lower-cost meals** in the Plan screen after entering prices for the selected retailer. Mezello tests candidate meal swaps against the whole weekly basket using locally saved store prices, clearly labelled guide estimates and unpriced lines. It keeps locked meals, dietary filters, ingredient exclusions, household scaling and pantry deductions. A basket is only confirmed within or over budget when every required line has a recent, compatible price saved for the selected store; the app does not search or crawl retailer websites.

The optimiser uses a limited candidate pool and a two-pass greedy search; it does not guarantee the mathematically cheapest possible week. Partial subtotals are not budget guarantees.


## Version 0.6.0 — Expanded lunch and dinner library
- Added 52 new lunches and 52 new dinners, taking the library from 72 to 176 recipes.
- Every new recipe includes ingredient quantities, aisle categories, method steps, cook time, servings, dietary tags and declared common allergens.
- Added separate lunch and dinner data modules so the original 72 recipe IDs and saved plans remain unchanged.
- Added a branded photo placeholder for new dishes that do not yet have an individually matched photograph; existing dish photography is not reused for unrelated meals.


## Version 0.6.1 — Complete recipe photography
- Added a recipe-specific photograph for every new lunch and dinner recipe.
- Removed the remaining photo-coming-soon placeholders from the full 176-recipe catalogue.
- Preserved all recipe IDs, ingredients, methods, dietary tags and meal planner integration.


## Version 0.7.0 — Woolworths receipt-based budget pricing

- Added a local Woolworths receipt price book. Users can paste product, ingredient, pack size, unit and price-paid details from their own Woolworths receipts, eReceipts or order confirmations.
- Converts pack prices into compatible recipe ingredient costs per kg, litre or count unit.
- Uses the newest matching receipt price for each exact ingredient and unit dimension; older entries remain available for review and removal.
- Shows Woolworths receipt totals, guide-estimate totals and unpriced lines separately.
- Includes receipt prices in JSON backup and restore. No API, account, subscription or automated Woolworths website retrieval is used.

## Version 0.7.1 — More realistic Woolworths basket costs

- Fixed-size products now round up to the number of packs required to fulfil the combined shopping-list quantity, rather than pricing only the fraction used in recipes.
- Added a weighed-item mode for loose produce or other variable-weight goods; these use the per-kg or per-litre rate proportionally.
- Flags receipt prices older than 60 days. Stale prices remain visible as a reference but cannot make the Woolworths budget result appear verified.
- Makes pack-versus-weighed pricing explicit in receipt entry and shopping-list line details.


## Version 0.7.2 — Weekly meal review and quick swaps

- After building a week, the planner opens a seven-day overview showing planned breakfasts, lunches and dinners together.
- Each meal card shows its own recipe photo, cook time and level, with individual Change, Lock/Unlock and Remove controls.
- Change opens a photo-led recipe picker with search across recipe names, descriptions and ingredients. Tapping a replacement immediately changes only that meal slot.
- Empty meal slots can be filled from the weekly overview without rebuilding the week.
- A Day view remains available for the previous focused day-by-day planner. Shopping-list quantities and budget estimates recalculate after each individual meal change.


## Version 0.7.3 — Coles store price book

- Added a separate Coles price book alongside the existing Woolworths price book. Switching the Shop store applies only that retailer's entries.
- Users can enter prices copied from a Coles product page for their chosen store or from a Coles receipt. Bulk lines use: Product | Mezello ingredient | quantity | unit | price paid | pack/weight.
- Fixed packs round up to whole packs required; loose products marked weight are costed proportionally. Prices are dated and become stale after 60 days.
- The Shop budget panel shows Coles-matched lines, guide estimates and unpriced items separately. It only confirms the basket against Coles when all shopping lines have a recent saved Coles price.
- Coles and Woolworths price books are both stored locally and included separately in JSON backup/restore.
- No API, retailer login, paid service, automated crawling, scraping or website requests are used. Prices must be checked/entered by the user; Coles online prices can be store-specific and are not guaranteed checkout prices.


## Version 0.7.4 — Coles NSW Metro catalogue import

- Bundles a curated set of Coles NSW Metro catalogue prices dated 2–8 December 2026 and imports them into the local Coles price book on first launch.
- The initial mapped products include chicken breast, free-range eggs, feta, balsamic vinegar, white potatoes, peanut butter, jasmine rice and muesli.
- Fixed packs use whole-pack rounding; chicken breast is priced by weight.
- Prices include the catalogue start date, promotion end date where applicable, source document, page and region.
- Future-dated offers are not applied before their start date. Expired specials are flagged and cannot verify a basket as within budget.
- The catalogue is NSW Metro, not a store-specific Shellharbour shelf-price feed. Product availability, selected-store restrictions and checkout prices must still be checked locally.
- No Coles account, credentials, API or automated retailer-site scraping is used. Future catalogue snapshots can be added as new bundled data files and will import once per catalogue ID.
