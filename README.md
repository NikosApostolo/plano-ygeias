# Πλάνο Υγείας

A Greek-first, browser-local prototype for planning seven days of Mediterranean-style meals, groceries and checkout costs. The interface also supports English.

**[Open the full web app](https://plano-ygeias.nickaposto04.chatgpt.site/)** — no sign-in required. Set a goal, build a menu, swap meals, and plan your groceries. The optional everyday movement guide is linked in the footer.

## Run locally

With Python 3 installed, serve the static files and open [http://localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --directory dist
```

On Codex Cloud, port 8000 is reserved. From the repository root run `python3 -m http.server 3000 --bind 0.0.0.0 --directory dist`. Python 3 and Node.js 24 or later are sufficient for local development and the test suite.

Run the automated tests with:

```sh
node --test
```

## Use the planner

1. Set a weight-maintenance or weight-loss goal and enter the details used to estimate daily energy needs.
2. Open the weekly menu, pick a day, and swap a meal to see the effect on that day's calories and, where prices are complete, the weekly checkout estimate.
3. Check off groceries as you shop. Open **Pantry stock**, **Retailers and prices**, or **Local prices** when you need them. Weight check-ins are optional.

The recipe library has 37 recipes and can be filtered by meal type. The update adds four breakfasts, four lunches, four dinners, and four snacks. It uses ingredients with existing nutrition records and retail listings.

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

### Recipes and everyday movement

Recipe totals multiply each [USDA FoodData Central SR Legacy](https://fdc.nal.usda.gov/download-datasets/) nutrient value per 100 g by the edible grams and divide by 100. USDA total carbohydrate includes fibre. Ingredient links identify the underlying record. Meal plans respect selected ingredient exclusions, and the displayed nutrients do not certify micronutrient adequacy. See the [Greek National Nutrition Guide](https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/greece/en/) and the [FoodSafety.gov storage guidelines](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts).

The optional [CDC adult activity guidance](https://www.cdc.gov/physical-activity-basics/guidelines/adults.html) complements the meal planner. The planner uses no exercise schedule, workout calorie estimate, or equipment input. Previously saved profiles continue to load.

### Grocery estimates

The dated retail snapshot comes from checked online listings. The sources for each observed price are linked on the shopping screen. A documented, permitted automated feed was not verified for [PosoKanei](https://www.gov.gr/en/services/1002419/sugkrise-timon-katanalotikon-proionton-lianopoleton-posokanei) or [e‑Καταναλωτής](https://ekatanalotis.gr/). Local overrides stay on the device. Prices older than 14 days and expired or unconfirmed promotions are flagged. Snapshot prices can differ from local store prices.

Ingredient cost uses the as-sold amount proportionally to the pack price, including food already at home. Checkout deducts pantry stock and rounds the remaining requirement up to whole packs for packaged foods. For items sold loose, checkout uses the remaining weight. Foods with peel, shell, or packing liquid use the recorded or estimated edible fraction to convert recipe grams to purchase grams. Missing prices are shown explicitly, and checkout totals with missing prices are partial.
