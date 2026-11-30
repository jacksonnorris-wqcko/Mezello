# Mezello — budget-led meal planner

## Product promise

Set what you can spend, choose where you shop, and let Mezello build a practical set of meals and one matching grocery list.

This is a core product workflow, not a secondary budget field in Settings.

## Planning inputs

- Weekly grocery budget in AUD.
- Supermarket: Coles, Woolworths, ALDI or IGA.
- Number of meals/dinners to generate (initial choices: 3, 5 or 7).
- Household size, already stored in Settings.
- Pantry stock, used before adding new purchases.
- Later preference controls: dietary needs, exclusions, cook time and cuisine.

## Generated result

- Meal plan for the selected number of days.
- Estimated shop total and remaining budget.
- Store-specific item matches, pack sizes and quantities where data supports them.
- One combined shopping list grouped by aisle/category.
- Shared ingredients merged across meals.
- Pantry quantities deducted, including compatible unit conversions.
- Per-recipe and per-serving cost estimates where all required prices are known.
- Clear list of ingredients that could not be priced.

## Interactions

- Swap one meal and recalculate the estimate and list.
- Regenerate all meals while keeping the selected budget, store and household.
- Lock meals the household wants to keep.
- Show when a budget cannot realistically cover the selected number of meals instead of silently exceeding it.

## Price integrity

- Store prices must be associated with a source, store/location where applicable, and last-updated timestamp.
- Never present sample or stale prices as live prices.
- Never treat an unpriced ingredient as $0.
- Clearly separate estimated basket cost from checkout total.
- Do not claim budget compliance while material ingredients remain unpriced.

## Build dependencies

1. Expand the recipe library and normalise ingredients, quantities and pack units.
2. Select and validate a lawful, maintainable supermarket price-data source for Australia.
3. Build store-specific product matching and price snapshots.
4. Build the budget optimiser to select meal combinations under the budget.
5. Connect the optimiser to the existing meal plan, pantry and shopping list.
6. Test with real household baskets before presenting the estimate as reliable.

## First implementation milestone — 0.0.6

The app now collects budget, supermarket and dinner count (3, 5 or 7), generates dinners for the current week and refreshes the existing aisle-organised list. It deliberately labels the budget as a target because product pricing is not yet connected. This is a flow prototype, not a budget optimiser.

## 0.0.7 — connected plan and shopping list milestone

- The shopping list reads the current week plan and household serving count directly.
- Generated weeks record the selected recipes, supermarket, budget target and build date.
- After generation, the app calculates the refreshed shopping item count and exposes a direct Shop link.
- The Shop tab states which current-week plan it reflects.
- Dinner swaps update the underlying plan and shopping calculation; old checked items reset after a swap.
- Recipe ingredients and matching manual grocery lines are combined when ingredient names and units match.
- Seven dinner recipes were added to improve generator variety.

## 0.1.0 — Recipe content foundation

- 176 recipes across 24 breakfasts, 76 lunches and 76 dinners, including 52 new lunches and 52 new dinners in version 0.6.0.
- Each recipe has a distinct photo URL, ingredient quantities and aisle categories, method, servings, time, dietary attributes and common ingredient-allergen flags.
- Supported dietary preferences: vegetarian, vegan, pescatarian, gluten-free, dairy-free, egg-free, nut-free, low-carb and high-protein.
- Recipe browser filters by meal type, dietary preference and lifestyle tags; search covers names, descriptions and ingredients.
- Breakfast and lunch pickers are restricted to matching meal types.
- Build My Plan filters dinners by selected preference and validates that enough matching choices exist before replacing the current dinner plan.
- Recipe details display common allergens declared by the recipe ingredients and warn users to check product labels and cross-contact.

## 0.2.0 — Intelligent meal planning

- Generate breakfast, lunch and dinner recipes independently, with 0–7 of each meal type.
- Spread selected meals across the current week.
- Apply dietary preferences and comma-separated ingredient exclusions to generated meals and recipe swaps.
- Avoid duplicate recipes within each meal type in the same week.
- Lock and unlock individual meals; locked recipes remain in place during regeneration.
- Swap breakfast, lunch or dinner with a recipe matching the active dietary settings.
- Copy the current week to the following week, including lock status, with replacement confirmation if the destination week already contains meals.
- The shopping list includes every planned meal type and refreshes after generation, swap, removal, copy or household-size changes.
- Keep budget as a target only; price-based optimisation is not part of this release.

## 0.3.0 — Coles and Woolworths price intelligence alpha

- Retailers in scope: Coles and Woolworths only.
- Product catalogue lookup uses API.SH structured search endpoints; no retailer login or personal retailer credentials are stored.
- API key is stored in a separate device-local setting and excluded from backup exports and source code.
- Coles nearest-store price lookup accepts an Australian postcode.
- Woolworths signed-out catalogue prices are labelled as online prices; postcode does not imply physical-store pricing.
- Cache search results locally for 24 hours and show approximate provider calls before refresh.
- Match shopping-list ingredient names to product listings, require a compatible pack-size dimension, and calculate whole-pack quantities.
- Show retailer-specific basket estimates and product links.
- Only mark a basket as within or over budget when every required line is priced with a compatible pack size. Partial totals must remain explicitly incomplete.
- Commercial/public release requires a secure server-side key proxy and review of source retailer terms and data-use permissions.
- Next intelligence milestone: price-aware recipe selection and swap search against a fully matched basket.

## 0.4.0 — Price-aware meal selection

- Search candidate ingredients at the chosen retailer only.
- Candidate recipes use active dietary preference and ingredient exclusions.
- Locked meals are immutable during optimisation.
- Evaluate whole-pack basket cost for the full plan, pantry-deducted ingredients and manual shopping lines.
- Use up to ten candidates per planned meal type plus current selections; run up to two greedy swap passes.
- Prefer fewer unpriced shopping lines, then a lower matched basket subtotal.
- Require a complete price match before claiming a plan is within or over the budget target.
- Report partial subtotals and unmatched lines separately; unmatched ingredients are never treated as zero cost.
- This heuristic is not a global optimisation guarantee.
