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

The app documents the Mifflin–St Jeor equation, approximate activity factors, a conservative prototype intake rule, and the eligibility rules. Weight-goal dates give the requested pace. The app leaves the predicted completion date unavailable because it does not have a verified dynamic projection model. Dietitians and clinical reviewers should validate the eligibility and intake rules before any public deployment. The sample meal plan reports estimated energy and macronutrients and does not certify micronutrient adequacy.

No documented, permitted automated feed was verified for PosoKanei or e‑Καταναλωτής. The static price snapshot is editable from the app, and prices are flagged when stale, unconfirmed, or missing. The snapshot describes online listings and can differ from local store prices. The user can inspect the original listing for each value.
