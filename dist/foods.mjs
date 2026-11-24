// USDA FoodData Central, SR Legacy (April 2018), public-domain bulk CSV.
// n: kcal, protein, carbohydrate by difference (includes fibre), fat, fibre,
// all per 100 g of the edible portion. Yield is the edible fraction of food as
// purchased when sold with refuse (USDA SR Legacy, FOOD_DES.txt).
export const nutritionSource = "https://fdc.nal.usda.gov/download-datasets/";
export const ingredientYieldSource = "https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR-Legacy/SR-Leg_ASC.zip";
const item = (fdc, name, state, n, options = {}) => ({
  name, state, n, fdc,
  allergens: [],
  vegetarian: true,
  // Public record viewer. Nutrition values above come from the USDA CSV.
  url: `https://batchbase.com.au/usda-foods/${fdc}`,
  ...options,
});

const raw = ['ωμό', 'raw'];
const dry = ['ξηρό, πριν το μαγείρεμα', 'dry, before cooking'];
const ready = ['όπως πωλείται', 'as sold'];

export const foods = {
  oats: item(173904, ['Νιφάδες βρώμης', 'Rolled oats'], dry, [379, 13.15, 67.7, 6.52, 10.1], { allergens: ['gluten'] }),
  yogurt: item(170903, ['Γιαούρτι στραγγιστό 2%', 'Plain strained yogurt 2%'], ready, [73, 9.95, 3.94, 1.92, 0], { allergens: ['dairy'] }),
  banana: item(173944, ['Μπανάνα', 'Banana'], ['ωμή, χωρίς φλούδα', 'raw, peeled'], [89, 1.09, 22.84, 0.33, 2.6], { yield: 0.64 }),
  apple: item(171688, ['Μήλο', 'Apple'], ['ωμό, με φλούδα, χωρίς κουκούτσια', 'raw, with skin, cored'], [52, 0.26, 13.81, 0.17, 2.4], { yield: 0.9 }),
  orange: item(169097, ['Πορτοκάλι', 'Orange'], ['ωμό, χωρίς φλούδα', 'raw, peeled'], [47, 0.94, 11.75, 0.12, 2.4], { yield: 0.73 }),
  walnut: item(170187, ['Καρύδια (ψίχα)', 'Shelled walnuts'], ready, [654, 15.23, 13.71, 65.21, 6.7], { allergens: ['nuts'] }),
  lentils: item(172420, ['Φακές', 'Lentils'], dry, [352, 24.63, 63.35, 1.06, 10.7], { allergens: ['legumes'] }),
  chickpeas: item(173756, ['Ρεβίθια', 'Chickpeas'], dry, [378, 20.47, 62.95, 6.04, 12.2], { allergens: ['legumes'] }),
  rice: item(169703, ['Καστανό ρύζι', 'Brown rice'], dry, [367, 7.54, 76.25, 3.2, 3.6]),
  bread: item(172688, ['Ψωμί ολικής άλεσης', 'Whole-wheat bread'], ready, [252, 12.45, 42.71, 3.5, 6], { allergens: ['gluten'] }),
  oil: item(171413, ['Ελαιόλαδο', 'Olive oil'], ready, [884, 0, 0, 100, 0]),
  potato: item(170026, ['Πατάτα', 'Potato'], ['ωμή, με φλούδα, καθαρισμένη από αλλοιώσεις', 'raw, skin on, blemishes removed'], [77, 2.05, 17.49, 0.09, 2.1]),
  carrot: item(170393, ['Καρότο', 'Carrot'], ['ωμό, καθαρισμένο', 'raw, trimmed'], [41, 0.93, 9.58, 0.24, 2.8], { yield: 0.89 }),
  tomato: item(170457, ['Ντομάτα', 'Tomato'], ['ωμή, χωρίς κοτσάνι', 'raw, trimmed'], [18, 0.88, 3.89, 0.2, 1.2], { yield: 0.91 }),
  cucumber: item(168409, ['Αγγούρι', 'Cucumber'], ['ωμό, με φλούδα', 'raw, skin on'], [15, 0.65, 3.63, 0.11, 0.5], { yield: 0.97 }),
  onion: item(170000, ['Κρεμμύδι', 'Onion'], ['ωμό, καθαρισμένο', 'raw, trimmed'], [40, 1.1, 9.34, 0.1, 1.7], { yield: 0.9 }),
  lemon: item(167746, ['Λεμόνι', 'Lemon'], ['ωμό, χωρίς φλούδα και κουκούτσια', 'raw, peeled and seeded'], [29, 1.1, 9.32, 0.3, 2.8], { yield: 0.53 }),
  chicken: item(171077, ['Φιλέτο στήθος κοτόπουλου', 'Boneless skinless chicken breast'], raw, [120, 22.5, 0, 2.62, 0], { vegetarian: false }),
  eggs: item(171287, ['Αυγά', 'Eggs'], ['ωμά, χωρίς κέλυφος', 'raw, without shell'], [143, 12.56, 0.72, 9.51, 0], { allergens: ['egg'], yield: 0.88 }),
  feta: item(173420, ['Φέτα', 'Feta'], ['στραγγισμένη', 'drained'], [265, 14.21, 3.88, 21.49, 0], { allergens: ['dairy'], vegetarian: false }),
  sardines: item(175139, ['Σαρδέλες σε λάδι', 'Sardines canned in oil'], ['κονσέρβα, στραγγισμένες', 'canned, drained'], [208, 24.62, 0, 11.45, 0], { allergens: ['fish'], vegetarian: false }),
  greens: item(168462, ['Σπανάκι', 'Spinach'], ['ωμό, καθαρισμένο', 'raw, trimmed'], [23, 2.86, 3.63, 0.39, 2.2]),
  zucchini: item(169291, ['Κολοκύθι', 'Zucchini'], ['ωμό, με φλούδα', 'raw, skin on'], [17, 1.21, 3.11, 0.32, 1], { yield: 0.95 }),
  tahini: item(170189, ['Ταχίνι', 'Tahini'], ready, [595, 17, 21.19, 53.76, 9.3], { allergens: ['sesame'] }),
};
