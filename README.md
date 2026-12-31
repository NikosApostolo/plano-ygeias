# Πλάνο Υγείας

**[Open the meal planner · Άνοιξε το Πλάνο Υγείας](https://nikosapostolo.github.io/plano-ygeias/)**

Plan a week of Mediterranean meals, check what to buy and estimate the checkout cost in euros. The app opens in Greek and also supports English. It runs in your browser and saves your choices on that device.

[Run the planner](#run-locally) · [Use the planner](#use-the-planner)

The home screen shows today’s meals and the estimated cost for the whole week. Select **EN** to switch to English.

![Greek weekly planner with meals and grocery costs](docs/dashboard.jpg)

**Try the demo.** The listed grocery prices are a November 2026 snapshot. Check the date and enter local prices before relying on the budget. Open a meal to see ingredient quantities, then mark something you already own in the grocery list. The estimated bill changes with the packs you still need to buy. A missing price makes the estimate incomplete.

## Optional exercise plan

Choose home or gym in your profile, then set your experience and available time. For home workouts, choose the equipment you have. The dashboard shows an example week with two strength sessions, two cardio sessions and recovery days. Choose “No routine” to switch it off. A reported movement limitation or an eligibility warning suppresses the routine.

This is a general planning aid. It cannot assess technique, injury risk, nutritional adequacy or medical needs. The sample week may fall short of [WHO activity recommendations](https://www.who.int/europe/news-room/fact-sheets/item/physical-activity). It does not add exercise calories to meal targets.

## Run locally

With Python 3 installed, serve the static files and open [http://localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

The planner runs without a server account. Your entries stay in this browser. Clearing site data removes them.

Run the calculation and storage tests from the repository root with Node.js 24 or later.

```sh
node --test
```

The optional Chromium smoke test exercises Greek and English at 390 px and 1440 px, including partial baskets and cancelling or confirming a budget swap. Its runner expects the local server on port 3000. [Browser test setup and screenshot options](docs/architecture.md#έλεγχος-σε-browser)

## Use the planner

1. **Set your goal.** Choose weight maintenance or weight loss. Add your cooking time per meal, dietary exclusions and optional weekly grocery budget.
2. **Plan your week.** Choose a day to see breakfast, lunch, dinner and a snack. Open a recipe for portion weights and instructions, or preview a swap to see the change in daily calories and, when both baskets are fully priced, weekly checkout cost. The library contains 37 recipes: 9 breakfasts, 10 lunches, 10 dinners and 8 snacks.
3. **Shop for what is missing.** Select a mixed basket or a single retailer. Enter what you have under **Pantry stock**, check off items, export the list to CSV or print the plan. **Local prices** lets you update a listing on your device.
4. **Track progress if you wish.** Weight check-ins and weekly averages are available under **Progress**. Your profile, meal changes, prices and check-ins are stored in this browser. On a shared device, use **Profile → Delete device data** to remove them.

### Cooking time and two-day portions

**Prep time per meal** limits the hands-on minutes for each recipe and its suggested swaps. A recipe with 10 minutes of active prep and 30 minutes of waiting fits a 15-minute limit. Its total time is 40 minutes. Recipes that need overnight soaking flag that extra time separately.

With **Cook for today and tomorrow** enabled, the planner can repeat lunch or dinner on consecutive days. Open **Cook together** beside a paired meal to see both days and the combined ingredient weights. For example, if Monday's serving needs 75 g of dry lentils and Tuesday's needs 90 g, prepare 165 g for the two portions.

### Reading your weekly budget

The weekly budget is a shopping target. The grocery screen shows it alongside **Estimated checkout**. If a fully priced basket exceeds your target, the app looks for a compatible single-meal swap that lowers the bill. Review the replacement, estimated saving, new checkout and any remaining overrun. Confirm to update the menu and shopping list, or close the preview to keep the current plan. If no qualifying swap is found, the screen says so.

**Partial total** means some items you still need have no price. Open **Prices missing** to see them. If priced items alone already exceed the budget, the app shows that overrun. A positive budget balance is shown only when the basket is complete and its prices and promotions pass the freshness checks.

## Structure and documentation

- [Κατασκευή και συντήρηση](docs/architecture.md) covers each module, the data flow, worked examples and maintenance of recipes, prices, translations and calculation rules.
- [Ασφάλεια και αποθήκευση δεδομένων](docs/security-review.md) explains the technical review, browser storage, device-data deletion and verification limits.
- `dist/` contains the complete static app. `test/` contains Node.js regression tests.

## Calculation methods and sources

### Calorie estimates and eligibility

Estimated resting energy expenditure is `10 × weight in kg + 6.25 × height in cm − 5 × age in years + c`. The constant `c` is −161 for the female equation and +5 for the male equation. The prototype estimates maintenance by multiplying resting expenditure by 1.20 (mostly seated), 1.375 (light activity), 1.55 (moderate activity), or 1.725 (very active). These activity factors are approximate. The daily calorie target uses reported usual activity.

For weight-loss goals, the prototype subtracts 12% of estimated maintenance, capped at 500 kcal per day. Maintenance goals use the maintenance estimate directly. Both estimates round to the nearest 25 kcal. The requested pace is the weight difference divided by the selected duration. The prototype flags a requested pace above 0.9 kg per week and offers a longer duration. It does not predict a completion date.

Personalization is limited to ages 20–65. The screening rules also pause plans for pregnancy, breastfeeding, a reported eating disorder or medical concern, an unsupported allergy, or a missing calorie-estimate field. The prototype screens for underweight at BMI below 18.5. It accepts a lower target weight even when current BMI is below 25. A current or target BMI below 18.5 blocks automated weight-loss guidance. The user's goal stays saved, and the app withholds a calorie target at or below 1,200 kcal per day. Clinical review of these prototype eligibility rules is pending.

- [Mifflin et al., 1990](https://pubmed.ncbi.nlm.nih.gov/2305711/)
- [CDC adult BMI categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html)
- [CDC weight-loss guidance](https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html)
- [NICE NG246 dietary approaches](https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet)
- [NIDDK Body Weight Planner](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner)

### Recipes

Recipe totals multiply each [USDA FoodData Central SR Legacy](https://fdc.nal.usda.gov/download-datasets/) nutrient value per 100 g by the edible grams and divide by 100. USDA total carbohydrate includes fibre. Ingredient links identify the underlying record. Meal plans respect selected ingredient exclusions, and the displayed nutrients do not certify micronutrient adequacy. See the [Greek National Nutrition Guide](https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/greece/en/) and the [FoodSafety.gov storage guidelines](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts).


### Grocery estimates

The browser uses the recorded retail snapshot, dated **24 November 2026**. It does not retrieve live prices. The catalogue has 24 ingredient listings from **Σκλαβενίτης** and 3 from **Μασούτης**. Coverage in the app counts only items still needed for the selected week and pantry. The mixed view uses the first available listing for each item, with an applicable local price taking precedence. The single-retailer view keeps that store selected even if its coverage is partial and shows which ingredients have no price.

The estimate at checkout deducts pantry stock and rounds packaged items up to whole packs. Loose items are priced by the remaining weight. The separate ingredient value uses the proportional cost of the as-sold quantity, including ingredients already at home. Quantities in recipes refer to the edible portion in the documented food state. An offer-specific or ingredient-level edible fraction converts to as-sold weight. Exact checkout prices depend on location, package weight, availability and promotion terms.

For example, using 200 g from a 500 g pack priced at €2 contributes €0.80 to ingredient value. With an empty pantry, one whole pack adds €2 to checkout and leaves 300 g. If you already have 200 g at home, checkout for that item is €0.

To update the snapshot, check the official listing for the same product and add the product link, observation date, price, net or drained weight, sale unit and applicable region to `dist/prices.mjs`. For promotions, record the expiry and any conditions such as loyalty membership. Omit unverified prices. If an offer expires or the price is older than 14 days, the app flags the historical figure. An offer with no known expiry is marked unconfirmed. Personal price entries can still be managed under **Local prices**.

An access check on 10 December 2026 tried ΑΒ Βασιλόπουλος, My market, Κρητικός and Market In. The Cloud network proxy denied access to those sites, as well as the existing retailers and USDA FoodData Central. No retailer listings or nutrition records were independently refreshed in this update. Automated checks validate the structure, documented states and calculations of the existing records.

## Offline build

To create a portable archive from this version, install esbuild 0.25.12 on your PATH and run `python3 scripts/package.py`. Browser storage is separate for different origins. See [the architecture notes](docs/architecture.md) for the meal and basket logic. Exercise options are in `dist/movement.mjs`.
