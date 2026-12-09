import test from 'node:test';
import assert from 'node:assert/strict';
import { demo, estimate, localDate, makePlan, optionsFor } from '../dist/engine.mjs';
import { recipes } from '../dist/recipes.mjs';
import { priceOverride, restoreState, webUrl } from '../dist/storage.mjs';

const restore = value => restoreState(JSON.stringify(value));

test('missing or malformed records start with the empty device state', () => {
 for(const input of [null,'','{','[]','false']){
  const state=restoreState(input);
  assert.equal(state.profile,null);
  assert.equal(state.plan,null);
  assert.deepEqual(state.weights,{});
 }
});

test('legacy home profiles keep equipment and valid saved swaps', () => {
 const {venue,gymStrength,gymCardio,...legacy}=demo;
 const profile={...legacy,gender:'discarded'};
 const plan=makePlan(profile,estimate(profile));
 const alternative=optionsFor(plan,0,0,profile)[0];
 assert.ok(alternative);
 const swapped=plan.with(0,plan[0].with(0,alternative));
 const state=restore({profile,plan:swapped,lang:1});
 assert.deepEqual(state.plan,swapped);
 assert.equal(state.profile.venue,'home');
 assert.equal(state.profile.equipment,demo.equipment);
 assert.ok(!Object.hasOwn(state.profile,'gender'));
 assert.equal(state.lang,1);
});

test('invalid plans and incompatible recipes cannot override eligibility', () => {
 const plan=makePlan(demo,estimate(demo));
 const altered=plan.with(0,plan[0].with(0,{id:'unknown',scale:1}));
 assert.equal(restore({profile:demo,plan:altered}).plan,null);
 assert.equal(restore({profile:{...demo,medical:true},plan}).plan,null);
 assert.equal(restore({profile:{...demo,allergens:['unrecognized']},plan}).plan,null);
 assert.equal(restore({profile:{...demo,allergens:['unrecognized']}}).profile.otherAllergy,true);
 assert.equal(restore({profile:{...demo,activity:'unknown'},plan}).profile,null);
 assert.equal(restore({profile:{...demo,allergens:null},plan}).profile,null);
});

test('invalid values are discarded independently while valid entries survive', () => {
 const recipe=recipes[0];
 const valid={store:'Test shop',pack:500,price:2,date:localDate(),yield:.9,url:'https://example.com/product'};
 const state=restore({
  profile:demo, lang:'en', pantry:{lentils:250,apple:-1},
  prices:{lentils:valid,apple:{...valid,pack:0},orange:null},
  weights:{'2026-02-28':75,'2026-02-30':74,'2026-02-27':'74'},
  edits:{[recipe.id]:{items:{...recipe.items,unknown:100}}}, checked:['lentils','unknown','lentils'],
 });
 assert.equal(state.lang,0);
 assert.deepEqual(state.pantry,{lentils:250});
 assert.equal(state.prices.lentils.url,valid.url);
 assert.equal(state.prices.apple,undefined);
 assert.equal(state.prices.orange,null);
 assert.deepEqual(state.weights,{'2026-02-28':75});
 assert.deepEqual(state.edits[recipe.id].items,recipe.items);
 assert.deepEqual(state.checked,['lentils']);
});

test('source links require an absolute HTTP(S) URL without embedded credentials', () => {
 for(const value of ['mailto:shop@example.com','//example.com','https://','https://user:pass@example.com/']){
  assert.equal(webUrl(value),'');
 }
 assert.equal(webUrl('https://example.com/item'),'https://example.com/item');
 const price={store:'Test shop',pack:500,price:0,date:localDate(),yield:1,url:'mailto:shop@example.com'};
 assert.equal(priceOverride(price),undefined);
 assert.equal(restore({prices:{apple:price}}).prices.apple.url,'');
 assert.equal(priceOverride({...price,url:'',date:'2099-01-01'}),undefined);
});
