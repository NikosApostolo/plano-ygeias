# Πλάνο Υγείας

A Greek-first, browser-local prototype for planning seven days of Mediterranean-style meals, activity, groceries and checkout costs. The interface also supports English.

**[Open the public demo](https://plano-ygeias-demo.nickaposto04.chatgpt.site/)** — no sign-in required. Browse a sample weekly menu, home and gym workouts, and an interactive grocery-cost estimate.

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
| `dist/workouts.mjs` | Gym and home training, session timing and exercise-energy estimates |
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

Exercise sessions vary by starting experience, available time, location, equipment and reported limitations. The schedule uses three cardio days, two strength days when appropriate, and recovery days. Stored profiles from previous versions default to home training and retain their equipment choice. The longer-term reference is the [CDC adult activity guidance](https://www.cdc.gov/physical-activity-basics/guidelines/adults.html).

#### Exercise calories

Each value is an approximate **gross** session total, including the energy normally used during the same time at rest. For each segment, the calculation is `kcal = MET × reference oxygen uptake × body weight (kg) × duration (min) / 200`. This uses approximately 5 kcal per litre of oxygen. The reference oxygen uptake is 3.5 mL/kg/min for adults under 60 and 2.7 mL/kg/min for ages 60 and older. Segment totals are summed separately at the low and high intensities. The lower limit is rounded down and the upper limit up to the nearest 10 kcal, with at least a 10 kcal span. These bounds are reference scenarios and rounding, not statistical prediction intervals. Workout estimates do not adjust the food-energy target.

- Walking and zero-incline treadmill estimates use the [Adult Compendium walking entries](https://pacompendium.com/walking/) (17151, 17152, 17170, 17190 and 17346, 17349, 17352, 17355). The [Older Adult Compendium](https://pacompendium.com/older-adult-compendium/) provides older-adult walking codes 1715160, 1715260, 1715360, 1717060, 1719060. The app leaves older-adult treadmill calories blank when it lacks a matching entry.
- Stationary cycling uses the Adult Compendium bicycling codes 01210, 01214 and 01216 for roughly 25–60 W. Matching older-adult entries are 0101160 and 0101760. The Older Adult Compendium offers a light-elliptical reference (0204760), while the Adult Compendium entry corresponds to moderate effort (02048). The app leaves the older-adult very-light bike estimate blank, since the loaded table has no matching very-light entry. See the [Adult Compendium](https://pacompendium.com/adult-compendium/) and [conditioning codes](https://pacompendium.com/conditioning-exercise/).
- For strength, each exercise includes 45 seconds per set, about 60 seconds between sets, and 30 seconds for transitions. Warm-up and cool-down use a combined 2 or 4 minutes depending on the time available. The calculation weights these periods and rounds the scheduled duration up to a whole minute, with the remaining fraction counted as recovery. Bodyweight and light-band work use calisthenics codes 02024 and 02022 as proxies. Machines and dumbbells use light resistance anchors 02056 and 02054. Warm-up uses an easy walking proxy (17150), and recovery uses quiet standing (07040). The older-adult calculation uses 0205360, 0202260 or 0205460 for resistance work, 1715160 for warm-up, and 0704060 for recovery. These categories approximate mixed movements and set effort. See the [conditioning codes](https://pacompendium.com/conditioning-exercise/) and [inactivity codes](https://pacompendium.com/inactivity/).
- The [2024 Adult Compendium paper](https://doi.org/10.1016/j.jshs.2023.10.010) and [MET documentation](https://pacompendium.com/corrected-mets/) describe the reference units and their limitations.

### Grocery estimates

The dated retail snapshot comes from checked online listings. The sources for each observed price are linked on the shopping screen. A documented, permitted automated feed was not verified for [PosoKanei](https://www.gov.gr/en/services/1002419/sugkrise-timon-katanalotikon-proionton-lianopoleton-posokanei) or [e‑Καταναλωτής](https://ekatanalotis.gr/). Local overrides stay on the device. Prices older than 14 days and expired or unconfirmed promotions are flagged. Snapshot prices can differ from local store prices.

Ingredient cost uses the as-sold amount proportionally to the pack price, including food already at home. Checkout deducts pantry stock and rounds the remaining requirement up to whole packs for packaged foods. For items sold loose, checkout uses the remaining weight. Foods with peel, shell, or packing liquid use the recorded or estimated edible fraction to convert recipe grams to purchase grams. Missing prices are shown explicitly, and checkout totals with missing prices are partial.
