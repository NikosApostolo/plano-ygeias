# Πλάνο Υγείας

A Greek-first, browser-local prototype for planning seven days of Mediterranean-style meals, activity, groceries and checkout costs. The interface also supports English.

## Run locally

With Python 3 installed, serve the static files and open [http://localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --directory dist
```

Run calculation tests with Node.js 24 or later.

```sh
node --test
```

## Project files

| File | Contents |
| --- | --- |
| `dist/index.html`, `dist/style.css`, `dist/app.mjs` | Bilingual browser interface |
| `dist/engine.mjs` | Profile validation, eligibility, meal combinations, calorie and cost calculations |
| `dist/recipes.mjs` | Editable ingredient quantities and preparation instructions |
| `dist/foods.mjs` | USDA FoodData Central SR Legacy records and estimated edible yields |
| `dist/prices.mjs` | Source-linked retailer snapshot checked on 24 November 2026 |
| `test/engine.test.mjs` | Calculation and eligibility regression tests |

The prototype needs no app account or API keys. User profile data, local overrides, and check-ins stay in the browser. A host can separately require access to the private site.

## Calculation methods and sources

### Calorie estimates and eligibility

Estimated resting energy expenditure is `10 × weight in kg + 6.25 × height in cm − 5 × age in years + c`. The constant `c` is −161 for the female equation and +5 for the male equation. The prototype estimates maintenance by multiplying resting expenditure by 1.20 (mostly seated), 1.375 (light activity), 1.55 (moderate activity), or 1.725 (very active). These activity factors are approximate. Planned workouts do not adjust the daily calorie target.

For weight-loss goals, the prototype subtracts 12% of estimated maintenance, capped at 500 kcal per day. Maintenance goals use the maintenance estimate directly. Both estimates round to the nearest 25 kcal. The requested pace is the weight difference divided by the selected duration. The prototype flags a requested pace above 0.9 kg per week and offers a longer duration. It does not predict a completion date.

Personalization is limited to ages 20–65. The screening rules also pause plans for pregnancy, breastfeeding, a reported eating disorder or medical concern, an unsupported allergy, or a missing calorie-estimate field. The prototype screens for underweight at BMI below 18.5. It accepts a lower target weight even when current BMI is below 25. A current or target BMI below 18.5 blocks automated weight-loss guidance. The user's goal stays saved, and the app withholds a calorie target at or below 1,200 kcal per day. These are prototype eligibility rules and require clinical review before public release.

- [Mifflin et al., 1990](https://pubmed.ncbi.nlm.nih.gov/2305711/)
- [CDC adult BMI categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html)
- [CDC weight-loss guidance](https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html)
- [NICE NG246 dietary approaches](https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet)
- [NIDDK Body Weight Planner](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner)

### Recipes and activity

Recipe totals multiply each [USDA FoodData Central SR Legacy](https://fdc.nal.usda.gov/download-datasets/) nutrient value per 100 g by the edible grams and divide by 100. USDA total carbohydrate includes fibre. Ingredient links identify the underlying record. Meal plans respect selected ingredient exclusions, and the displayed nutrients do not certify micronutrient adequacy. See the [Greek National Nutrition Guide](https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/greece/en/) and the [FoodSafety.gov storage guidelines](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts).

Exercise sessions vary by starting experience, available time, equipment and reported limitations. The longer-term reference is the [CDC adult activity guidance](https://www.cdc.gov/physical-activity-basics/guidelines/adults.html).

### Grocery estimates

The dated retail snapshot comes from checked online listings. The sources for each observed price are linked on the shopping screen. A documented, permitted automated feed was not verified for [PosoKanei](https://www.gov.gr/en/services/1002419/sugkrise-timon-katanalotikon-proionton-lianopoleton-posokanei) or [e‑Καταναλωτής](https://ekatanalotis.gr/). Local overrides stay on the device. Prices older than 14 days and expired or unconfirmed promotions are flagged. Snapshot prices can differ from local store prices.

Ingredient cost uses the as-sold amount proportionally to the pack price, including food already at home. Checkout deducts pantry stock and rounds the remaining requirement up to whole packs for packaged foods. For items sold loose, checkout uses the remaining weight. Foods with peel, shell, or packing liquid use the recorded or estimated edible fraction to convert recipe grams to purchase grams. Missing prices are shown explicitly, and checkout totals with missing prices are partial.
