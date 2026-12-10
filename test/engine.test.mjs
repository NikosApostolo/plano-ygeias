import assert from 'node:assert/strict';
import { test } from 'node:test';
import { foods } from '../dist/foods.mjs';
import { prices } from '../dist/prices.mjs';
import { recipes } from '../dist/recipes.mjs';
import { basket, budgetSwap, dayNutrition, demo, estimate, exercise, makePlan, nutrients, optionsFor,
 purchaseGrams, safeRecipe, validate, weightTrend } from '../dist/engine.mjs';

const date = '2026-11-24';
const weekly = p => makePlan(p,estimate(p,date));
const oneIngredient = (id,grams) => [{id:'fixture',items:{[id]:grams}}];
const fixturePlan = [[{id:'fixture',scale:1}]];
const dryLentils = {store:'Fixture',price:2,pack:500,date,region:''};

test('Mifflin–St Jeor and maintenance arithmetic match independent reference calculations', () => {
 const e=estimate(demo,date);
 assert.equal(e.ree,1622.75);
 assert.equal(e.maintenance,2231.28125);
 assert.equal(e.start,1975);
 assert.equal(e.pace,0.3125);
 assert.equal(e.target,82);
 assert.equal(estimate({...demo,coef:'male'},date).ree-e.ree,166);
 assert.equal(estimate({...demo,goalMode:'maintain'},date).start,2225);
 assert.equal(estimate({...demo,timeMode:'date',date:'2027-03-16'},date).weeks,16);
});

test('Invalid forms and overly fast timelines cannot produce a plan', () => {
 assert.deepEqual(validate({...demo,goal:0},date),['goal']);
 assert.deepEqual(validate({...demo,date,timeMode:'date'},date),['date']);
 assert.deepEqual(validate({...demo,date:'2027-02-29',timeMode:'date'},date),['date']);
 const p={...demo,weeks:1};
 const e=estimate(p,date);
 assert.equal(e.minimumWeeks,6);
 assert.equal(weekly(p),null);
 assert.ok(weekly({...p,weeks:e.minimumWeeks}));
});

test('Restricted profiles, low intakes and missing coefficients block personalization', () => {
 for(const [override,why] of [
  [{age:17},'age'],[{pregnancy:true},'pregnancy'],[{ed:true},'ed'],[{medical:true},'medical'],
  [{goal:40},'target'],[{weight:45},'underweight'],[{coef:''},'coefficient'],[{otherAllergy:true},'allergy'],
  [{age:65,height:140,weight:50,activity:'seated'},'intake'],
 ]){
   const p={...demo,...override};
   assert.ok(estimate(p,date).reasons.includes(why),why);
   assert.equal(weekly(p),null,why);
 }
 assert.ok(exercise({...demo,medical:true},estimate(demo,date)).every(x=>x===null));
 assert.ok(exercise({...demo,limitation:'review'},estimate(demo,date)).every(x=>x===null));
});

test('Current BMI below 25 allows weight-loss planning above the underweight threshold', () => {
 const p={...demo,height:180,weight:80,coef:'male',goalMode:'target',goal:76};
 assert.deepEqual(validate(p,date),[]);
 const e=estimate(p,date);
 assert.ok(e.bmi<25);
 assert.deepEqual(e.reasons,[]);
 assert.equal(weekly(p)?.length,7);
 assert.equal(weekly({...p,goalMode:'lose',goal:4})?.length,7);
 const boundary={...p,height:200,goal:74};
 assert.equal(estimate(boundary,date).targetBmi,18.5);
 assert.equal(weekly(boundary)?.length,7);
 const tooLow={...boundary,goal:73.9};
 assert.deepEqual(validate(tooLow,date),[]);
 assert.ok(estimate(tooLow,date).reasons.includes('target'));
 assert.equal(weekly(tooLow),null);
});

test('Seven days contain four meals, and calories sum from ingredient values and edible grams', () => {
 const plan=weekly(demo);
 assert.equal(plan.length,7);
 for(const day of plan){
   assert.equal(day.length,4);
   const independent=day.flatMap(({id,scale})=>Object.entries(recipes.find(r=>r.id===id).items)
    .map(([ingredient,grams])=>Math.max(1,Math.round(grams*scale))*foods[ingredient].n[0]))
    .reduce((a,b)=>a+b,0)/100;
   assert.ok(Math.abs(independent-dayNutrition(day)[0])<1e-8);
   assert.ok(Math.abs(independent-1975)<25);
 }
 const ref=[{id:'reference',items:{yogurt:200,oats:50,banana:120,walnut:15}}];
 assert.ok(Math.abs(nutrients({id:'reference',scale:1},ref)[0]-540.4)<1e-8);
});

test('Vegetarian plans and all offered swaps respect exclusions', () => {
 const p={...demo,diet:'veg',allergens:['dairy','nuts']};
 const plan=weekly(p);
 assert.ok(plan);
 let total=0;
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
   const offered=[plan[i][j],...optionsFor(plan,i,j,p)];
   total+=offered.length-1;
   for(const entry of offered)assert.ok(safeRecipe(recipes.find(x=>x.id===entry.id),p));
 }
 assert.ok(total>0);
});

test('Allocated lentil cost and full-pack checkout match the independent shopping example', () => {
 const config={book:oneIngredient('lentils',200),overrides:{lentils:dryLentils},today:date};
 const original=basket(fixturePlan,config);
 assert.equal(original.cost,.8);
 assert.equal(original.total,2);
 assert.equal(original.rows[0].left,300);
 const withPantry=basket(fixturePlan,{...config,pantry:{lentils:250}});
 assert.equal(withPantry.cost,.8);
 assert.equal(withPantry.total,0);
 assert.equal(withPantry.rows[0].left,50);
 const twoPortions=basket([...fixturePlan,...fixturePlan],config);
 assert.equal(twoPortions.total,2);
 assert.equal(twoPortions.rows[0].left,100);
});

test('Snapshot rows cover all ingredients and checkout matches independent pack rounding', () => {
 assert.deepEqual(Object.keys(prices).sort(),Object.keys(foods).sort());
 const plan=weekly(demo);
 const b=basket(plan,{today:date,store:'Σκλαβενίτης'});
 let cents=0;
 for(const row of b.rows){
   const offer=prices[row.id].find(x=>x.store==='Σκλαβενίτης');
   const gross=Math.ceil(row.g/(offer.yield??foods[row.id].yield??1)-1e-9);
   cents+=Math.round(offer.price*100*(offer.loose?gross/offer.pack:Math.ceil(gross/offer.pack)));
 }
 assert.equal(b.total,cents/100);
 assert.equal(b.total,65.10);
 assert.equal(purchaseGrams('sardines',70,{yield:.7}),100);
});

test('Incomplete baskets, price age, promotions and budget comparisons are explicit', () => {
 const plan=weekly(demo);
 const normal=basket(plan,{today:date});
 assert.equal(normal.complete,true);
 assert.ok(normal.stale>0);
 assert.ok(basket(plan,{today:'2026-12-09'}).stale>normal.stale);
 const missing=basket(plan,{today:date,overrides:{lentils:null}});
 assert.equal(missing.complete,false);
 assert.equal(missing.cashKnown,missing.needed-1);
 assert.ok(!missing.stores.includes('Σκλαβενίτης'));
 const p={...demo,budget:12};
 const proposed=budgetSwap(plan,p,{today:date});
 assert.ok(proposed);
 assert.equal(Math.round((basket(proposed.next,{today:date}).total-normal.total)*100)/100,proposed.delta);
 assert.ok(proposed.delta<0);
});

test('Weight history groups dates by local-calendar Monday', () => {
 assert.deepEqual(weightTrend({'2026-11-24':87,'2026-11-28':86,'2026-11-30':85}),[
  {date:'2026-11-23',count:2,mean:86.5},{date:'2026-11-30',count:1,mean:85},
 ]);
});

test('A meal swap updates weekly grocery quantities and the selected day only', () => {
 const p={...demo,allergens:['dairy']};
 const plan=weekly(p);
 const day=0, slot=0;
 const alternative=optionsFor(plan,day,slot,p)[0];
 assert.ok(alternative);
 const next=plan.with(day,plan[day].with(slot,alternative));
 for(let i=1;i<7;i++)assert.equal(next[i],plan[i]);
 const independent=next[day].reduce((total,meal)=>{
  const recipe=recipes.find(r=>r.id===meal.id);
  return total+Object.entries(recipe.items).reduce((sum,[id,g])=>sum+Math.round(g*meal.scale)*foods[id].n[0]/100,0);
 },0);
 assert.ok(Math.abs(dayNutrition(next[day])[0]-independent)<1e-8);
 const config={today:date};
 const before=basket(plan,config), after=basket(next,config);
 for(const id of new Set([...before.rows,...after.rows].map(r=>r.id))){
  const edible=entry=>Math.round((recipes.find(r=>r.id===entry.id).items[id]??0)*entry.scale);
  const expected=(before.rows.find(r=>r.id===id)?.g??0)-edible(plan[day][slot])+edible(alternative);
  assert.equal(after.rows.find(r=>r.id===id)?.g??0,expected);
 }
});

test('Price age and promotion status have separate flags', () => {
 const ref={book:oneIngredient('lentils',200),today:date};
 const get=entry=>basket(fixturePlan,{...ref,overrides:{lentils:entry}}).rows[0];
 assert.equal(get({...dryLentils,date:'2026-11-09'}).oldPrice,true);
 assert.equal(get({...dryLentils,date:'2026-11-10'}).oldPrice,false);
 assert.equal(get({...dryLentils,promo:true}).unconfirmedPromo,true);
 const expired=get({...dryLentils,promo:true,until:'2026-11-23'});
 assert.equal(expired.expiredPromo,true);
 assert.equal(expired.unconfirmedPromo,false);
 assert.equal(expired.stale,true);
 assert.equal(get({...dryLentils,promo:true,until:date}).unconfirmedPromo,false);
});

test('Workout schedules respect location, selected equipment and available minutes', () => {
 const gym={...demo,venue:'gym',gymStrength:'machines',gymCardio:['treadmill','bike','elliptical']};
 const days=exercise(gym,estimate(gym,date));
 assert.deepEqual(days.filter(x=>x.type==='cardio').map(x=>x.key),['treadmill','bike','elliptical']);
 assert.ok(days[1].moves.includes('legPress')&&days[1].moves.includes('cableRow'));
 assert.ok(days[4].moves.includes('pulldown'));
 const cases={none:'wRaise',band:'bandRow',weights:'dbRow'};
 for(const [equipment,expected] of Object.entries(cases)){
  const home={...gym,venue:'home',equipment};
  const workouts=exercise(home,estimate(home,date));
  assert.ok(workouts[1].moves.includes(expected));
  assert.ok(workouts.filter(x=>x.type==='cardio').every(x=>x.key==='walk'));
  const legacy={...home,venue:undefined};
  assert.deepEqual(exercise(legacy,estimate(legacy,date)),workouts);
 }
 for(const level of ['beginner','some','regular'])for(let minutes=5;minutes<=40;minutes++){
  const p={...gym,level,minutes};
  const workout=exercise(p,estimate(p,date))[1];
  assert.ok(workout.moves.length>0&&workout.time<=minutes);
 }
 const low={...gym,gymCardio:['elliptical'],limitation:'low'};
 const adapted=exercise(low,estimate(low,date));
 assert.ok(adapted.every(x=>x.type==='rest'||x.key==='walk'&&x.mode===0));
});

test('Workout calorie examples use the selected mode and account for strength breaks', () => {
 const p={...demo,weight:80,venue:'gym',gymStrength:'machines',gymCardio:['bike']};
 const [bike,strength]=exercise(p,estimate(p,date));
 // 80 kg and 20 min at 3.5–4 MET give 98–112 kcal before rounding.
 assert.deepEqual(bike.calories,[90,120]);
 // Six minutes of sets, four minutes of warm-up/cool-down and six minutes of recovery at 1.3 MET.
 const energy=[3,3.5].map(met=>80*0.0175*(6*met+4*2.3+6*1.3));
 assert.ok(Math.abs(energy[0]-49)<1e-8&&Math.abs(energy[1]-53.2)<1e-8);
 assert.equal(strength.time,16);
 assert.deepEqual(strength.calories,[40,60]);
 const older={...p,age:63,gymCardio:['treadmill']};
 assert.equal(exercise(older,estimate(older,date))[0].calories,null);
 const olderBike={...older,gymCardio:['bike']};
 assert.deepEqual(exercise(olderBike,estimate(olderBike,date))[0].calories,[90,100]);
 const missing={...p,weight:undefined};
 assert.equal(exercise(missing,estimate(missing,date))[0].calories,null);
 assert.equal(estimate({...p,venue:'home'},date).start,estimate(p,date).start);
});

test('the expanded bilingual catalog surfaces every new recipe in a plan or compatible swap', () => {
 const originalCounts={breakfast:5,lunch:6,dinner:6,snack:4};
 const expanded=recipes.slice(21);
 assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
 for(const [type,count] of Object.entries(originalCounts)){
  assert.equal(recipes.filter(r=>r.type===type).length,count+4);
 }
 for(const r of expanded){
  assert.match(r.title[0],/\p{Script=Greek}/u);
  assert.match(r.steps[0],/\p{Script=Greek}/u);
  assert.match(r.title[1],/[A-Za-z]/);
  assert.match(r.steps[1],/[A-Za-z]/);
  assert.ok(r.active>0 && r.active<=r.time);
  assert.ok(Object.entries(r.items).every(([id,g])=>Object.hasOwn(foods,id)&&Number.isInteger(g)&&g>0));
 }

 const available=new Set();
 for(const profile of [demo,{...demo,goalMode:'maintain'},{...demo,diet:'veg',allergens:['nuts','fish']}]){
  const plan=weekly(profile);
  assert.ok(plan);
  assert.equal(basket(plan,{today:date}).complete,true);
  for(const [i,meals] of plan.entries()) for(const [j,meal] of meals.entries()){
   const choices=[meal,...optionsFor(plan,i,j,profile)];
   for(const choice of choices){
    const recipe=recipes.find(r=>r.id===choice.id);
    assert.ok(recipe.active<=profile.cook);
    assert.ok(safeRecipe(recipe,profile));
    assert.ok(Number.isFinite(nutrients(choice)[0]));
    available.add(choice.id);
   }
  }
 }
 assert.deepEqual(expanded.filter(r=>!available.has(r.id)),[]);
});

test('retailer coverage keeps a partial basket separate from mixed prices', () => {
 const book=[{id:'fixture',items:{lentils:250,apple:300}}];
 const config={book,today:date,pantry:{lentils:50,apple:100}};
 const mixed=basket(fixturePlan,config);
 assert.deepEqual(mixed.coverage,[
  {name:'Σκλαβενίτης',needed:2,priced:2},{name:'Μασούτης',needed:2,priced:1},
 ]);
 assert.equal(mixed.complete,true);
 // 200 g dry lentils need one 500 g pack (€1.20), while 300 edible g
 // of apple require 334 g as sold. The pantry leaves 234 g at €2.20/kg.
 assert.equal(mixed.total,1.71);
 assert.ok(Math.abs(mixed.cost-(250/500*1.20+334/1000*2.20))<1e-10);
 const partial=basket(fixturePlan,{...config,store:'Μασούτης'});
 assert.equal(partial.complete,false);
 assert.equal(partial.total,.89);
 assert.deepEqual(partial.rows.filter(r=>r.cash===null).map(r=>r.id),['apple']);
 const covered=basket(fixturePlan,{...config,store:'Μασούτης',pantry:{apple:334}});
 assert.equal(covered.complete,true);
 assert.equal(covered.total,.89);
});

test('coverage uses the selected listing yield and excludes a regional price elsewhere', () => {
 const book=oneIngredient('sardines',70);
 const regional={...dryLentils,store:'Local fixture',region:'Αττική',pack:100,price:2,yield:.5};
 const config={book,today:date,pantry:{sardines:100},overrides:{sardines:regional}};
 const matching=basket(fixturePlan,{...config,region:' αττική '});
 assert.deepEqual(matching.coverage,[
  {name:'Local fixture',needed:1,priced:1},{name:'Σκλαβενίτης',needed:0,priced:0},
 ]);
 assert.equal(matching.rows[0].need,40);
 assert.equal(matching.total,2);
 for(const region of ['', 'Κρήτη']){
  const elsewhere=basket(fixturePlan,{...config,region});
  assert.equal(elsewhere.rows[0].entry.store,'Σκλαβενίτης');
  assert.equal(elsewhere.rows[0].need,0);
 }
});

test('nutrition and retail records cover ingredient IDs and preserve units and dates', () => {
 for(const [id,food] of Object.entries(foods)){
  assert.ok(Number.isInteger(food.fdc));
  assert.equal(food.state.length,2);
  assert.ok(food.state.every(Boolean));
  assert.equal(food.n.length,5);
  assert.ok(food.n.every(value=>Number.isFinite(value)&&value>=0));
  assert.ok((food.yield??1)>0&&(food.yield??1)<=1);
  for(const entry of prices[id]){
   assert.ok(entry.pack>0&&entry.price>=0);
   assert.match(entry.date,/^\d{4}-\d{2}-\d{2}$/);
   assert.equal(new URL(entry.url).protocol,'https:');
  }
 }
 for(const recipe of recipes) assert.ok(Object.keys(recipe.items).every(id=>Object.hasOwn(foods,id)));
 assert.match(foods.lentils.state[1],/dry/);
 assert.match(foods.chicken.state[1],/raw/);
 assert.match(foods.sardines.state[1],/drained/);
});

test('budget comparisons distinguish known overruns and uncertain savings', async()=>{
 const {budgetDifference}=await import('../dist/engine.mjs');
 const full={total:53,complete:true,stale:0};
 assert.equal(budgetDifference(full,48),5);
 assert.equal(budgetDifference({...full,complete:false},48),5);
 assert.equal(budgetDifference({...full,complete:false},60),null);
 assert.equal(budgetDifference({...full,stale:1},60),null);
 assert.equal(budgetDifference(full,60),-7);
 const p={...demo,budget:1}, plan=weekly(p), swap=budgetSwap(plan,p);
 assert.ok(swap.delta<0);
 assert.ok(budgetDifference(basket(swap.next),1)>0);
});

test('prep filters use hands-on minutes and paired portions sum rounded grams',async()=>{
 const {recipesForSlot,pairedPortions}=await import('../dist/engine.mjs');
 const slow=recipes.find(r=>r.time>r.active);
 assert.ok(recipesForSlot({...demo,cook:slow.active},slow.type).includes(slow));
 assert.ok(!recipesForSlot({...demo,cook:slow.active-1},slow.type).includes(slow));
 const book=oneIngredient('lentils',101);
 const plan=[[null,{id:'fixture',scale:.75}],[null,{id:'fixture',scale:1.15}]];
 assert.deepEqual(pairedPortions(plan,1,1,book),{first:0,items:[['lentils',192]]});
 assert.equal(pairedPortions(plan,0,0,book),null);
});
