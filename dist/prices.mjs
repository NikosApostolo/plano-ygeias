// Manually checked retailer listings, 24 November 2026.
// The date is the date of retrieval. Prices can vary by time and delivery postcode.
const date = '2026-11-24';
const sk = 'https://www.sklavenitis.gr';
const mas = 'https://www.masoutis.gr/categories/en/masoutis-products?item=2&subdescr=pasta---pulses&subitem=577';
const fruit = '/freska-froyta-lachanika/froyta';
const veg = '/freska-froyta-lachanika/lachanika';
const pulses = '/trofima-pantopoleioy/ospria';
const vegMix = veg + '/ntomates-ntomatinia-aggoyria/';

function sklavenitis(product, pack, price, path, details = {}) {
  return {store: 'Σκλαβενίτης', region: '', product, pack, price, date, url: sk + path, promo: false, ...details};
}

function masoutis(product, pack, price, details = {}) {
  return {store: 'Μασούτης', region: '', product, pack, price, date, url: mas, promo: false, ...details};
}

// “pack” is grams for recipe/checkout arithmetic. A loose listing uses a 1 kg
// reference quantity. Approximate weights and yields are explicitly flagged.
// An offer can include `until` (YYYY-MM-DD) and bilingual `terms` [el, en].
export const prices = {
  oats: [
    sklavenitis('MILLHOUSE Νιφάδες Βρώμης', 500, 1.08, '/eidi-proinoy-rofimata/'),
  ],
  yogurt: [
    sklavenitis('ΜΑΡΑΤΑ Γιαούρτι Στραγγιστό 2%', 1000, 2.70, '/giaoyrtia-kremes-galaktos-epidorpia-psygeioy/giaoyrtia/giaoyrtia-agelados-straggista/'),
  ],
  banana: [
    sklavenitis('Μπανάνες CHIQUITA Εισαγωγής', 1000, 1.53, fruit + '/mpananes/', {loose: true, promo: true}),
  ],
  apple: [
    sklavenitis('Μήλα Τζόνα Γκολντ Εγχώρια', 1000, 2.20, fruit + '/mila-achladia-kydonia-aktinidia-rodia/', {loose: true}),
  ],
  orange: [
    sklavenitis('Πορτοκάλια Ναβαλίνες Χυμού Εγχώρια', 2000, 1.94, fruit + '/portokalia-mantarinia-lemonia-alla-esperidoeidi/portokalia-navalines-humou-eghoria/', {approximate: true, packLabel: '≈ 2 kg'}),
  ],
  walnut: [
    sklavenitis('ΣΚΛΑΒΕΝΙΤΗΣ Καρύδια Ψίχα Εισαγωγής', 200, 3.20, '/xiroi-karpoi-snak/xiroi-karpoi-apoxiramena-froyta/amygdala-karydia/sklavenitis-karudia-psiha-mi-alatismena-eisagogis-200gr/'),
  ],
  lentils: [
    sklavenitis('ΣΚΛΑΒΕΝΙΤΗΣ Φακές ψιλές Ελληνικές', 500, 1.20, pulses + '/fakes/sklavenitis-fakes-psiles-ellinikes-500gr-243303/'),
    masoutis('MrGrand Φακές Ψιλές', 500, 0.89),
  ],
  chickpeas: [
    sklavenitis('ΣΚΛΑΒΕΝΙΤΗΣ Ρεβίθια χονδρά Εισαγωγής', 500, 1.40, pulses + '/revithia-fava-alla-ospria/sklavenitis-revuthia-hondra-eisagogis-500gr/'),
    masoutis('Μασούτης Από Τον Τόπο Μας Ρεβύθια Μέτρια Θεσσαλίας', 500, 1.39),
  ],
  rice: [
    sklavenitis('ΣΚΛΑΒΕΝΙΤΗΣ Ρύζι Καστανό Parboiled Ελληνικό', 500, 1.05, '/trofima-pantopoleioy/ryzia/kastana-agria-ryzia/sklavenitis-ruzi-kastano-parboiled-500gr-1583544/'),
    masoutis('Μασούτης Από Τον Τόπο Μας Ρύζι Καστανό Θεσσαλονίκης', 500, 0.89),
  ],
  bread: [
    sklavenitis('ΚΑΤΣΕΛΗΣ Ψωμί Τοστ Διπλοζυμωτό Ολικής Άλεσης', 500, 1.53, '/eidi-artozacharoplasteioy/psomi-typopoiimeno/psomi-gia-tost-sikalis-olikis'),
  ],
  oil: [
    // One litre weighs around 913 g at 20 °C (Codex relative density: 0.910–0.916).
    sklavenitis('ΜΑΡΑΤΑ Εξαιρετικό Παρθένο Ελαιόλαδο', 913, 7.20, '/trofima-pantopoleioy/ladia-lipi/elaiolada/marata-elaiolado-exairetika-partheno-1lt/', {approximate: true, packLabel: '1 L (≈ 913 g)'}),
  ],
  potato: [
    sklavenitis('Πατάτες Εγχώριες', 1000, 0.83, veg + '/patates-glykopatates-kolokasia-giam/patates-ellinikes-238554/', {loose: true}),
  ],
  carrot: [
    sklavenitis('Καρότα συσκευασμένα Εγχώρια', 500, 0.48, veg + '/lachana-karota-mprokola-koynoypidia/karota-ellinika-243610/', {approximate: true, packLabel: '≈ 500 g'}),
  ],
  tomato: [
    sklavenitis('Ντομάτες Εγχώριες', 1000, 2.78, vegMix, {loose: true}),
  ],
  cucumber: [
    sklavenitis('Αγγουράκια Εγχώρια', 1000, 2.35, vegMix, {loose: true}),
  ],
  onion: [
    sklavenitis('Κρεμμύδια Ξερά Ξανθά Εγχώρια', 1000, 0.72, veg + '/kremmydia-skorda-volvoi', {loose: true}),
  ],
  lemon: [
    sklavenitis('Λεμόνια Εγχώρια', 1000, 1.25, fruit + '/portokalia-mantarinia-lemonia-alla-esperidoeidi/lemonia-ellinika-227034/', {loose: true, promo: true}),
  ],
  chicken: [
    sklavenitis('Κοτόπουλο Στήθος ΠΙΝΔΟΣ Ελεύθερης Βοσκής φιλέτο Ελληνικό', 350, 5.92, '/fresko-kreas/freska-poylerika/kotopoylo-stithos/stithos-fileto-kotopoulou-pindos-eleutheris-voskis-elliniko-1588537/', {approximate: true, promo: true, packLabel: '≈ 350 g'}),
  ],
  eggs: [
    // The retailer reports an egg size range of 63–73 g, including shell.
    sklavenitis('Αυγά ΧΡΥΣΑ ΑΥΓΑ Μεγάλα', 408, 1.95, '/ayga-voytyra-margarines-nopes-zymes-zomoi-psygeioy/ayga/ayga-klasika/auga-hrusa-auga-large-6tem-63-73gr-5163068/', {approximate: true, packLabel: '6 × 63–73 g'}),
  ],
  feta: [
    sklavenitis('Φέτα Ηπείρου ΚΑΡΑΛΗΣ ΠΟΠ', 200, 2.70, '/turokomika-futika-anapliromata/feta-leyka-tyria/feta/karalis-feta-pop-200gr-1221842/'),
  ],
  sardines: [
    sklavenitis('TRATA Σαρδέλες σε Φυτικό Λάδι', 100, 2.64, '/trofima-pantopoleioy/konserves-kompostes/psaria-thalassina-se-konserva/trata-sardeles-se-futiko-ladi-100gr/', {yield: 0.70, packLabel: '100 g / 70 g drained'}),
  ],
  greens: [
    sklavenitis('Σπανάκι ΦΡΕΣΚΟΥΛΗΣ', 375, 2.20, '/freska-froyta-lachanika/kommena-lahanika/kommena-lahanika/salata-spanaki-freskoulis-375gr-1461747/'),
  ],
  zucchini: [
    sklavenitis('Κολοκύθια Εγχώρια', 1000, 1.35, veg + '/melitzanes-kolokythia-piperies/', {loose: true}),
  ],
  tahini: [
    sklavenitis('ΜΑΡΑΤΑ Ταχίνι', 300, 1.95, '/eidi-proinoy-rofimata/pralines-tachini-fystikovoytyro/tachini/'),
  ],
};
