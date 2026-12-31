import { foods } from './foods.mjs';
import { prices } from './prices.mjs';
import { recipes } from './recipes.mjs';

export const dayMs = 86400000;
export const slots = ['breakfast','lunch','dinner','snack'];
export const reasonOrder = ['age','pregnancy','ed','medical','target','underweight','allergy','coefficient','intake'];
export const activity = { seated:1.2, light:1.375, moderate:1.55, active:1.725 };
export const demo = {
 age:36,height:175,weight:87,coef:'female',goalMode:'lose',goal:5,timeMode:'weeks',weeks:16,date:'',
 activity:'light',diet:'any',allergens:[],otherAllergy:false, cook:20,budget:48,region:'Αττική',
 batch:true,pregnancy:false,ed:false,medical:false,
};
export function dayNumber(date) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
 const value=Date.parse(date+'T00:00:00Z');
 return Number.isFinite(value) && new Date(value).toISOString().slice(0,10)===date ? value/dayMs : NaN;
}
export function localDate(date=new Date()) {
 return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
}
export function estimate(p, today=localDate()) {
 const bmi=p.weight/(p.height/100)**2;
 const target=p.goalMode==='maintain'?p.weight:p.goalMode==='target'?p.goal:p.weight-p.goal;
 const loss=p.weight-target;
 const weeks=p.timeMode==='date'?(dayNumber(p.date)-dayNumber(today))/7:Number(p.weeks);
 const targetBmi=target/(p.height/100)**2;
 const pace=weeks>0?loss/weeks:null;
 const reasons=[];
 if(p.age<20||p.age>65) reasons.push('age');
 if(p.pregnancy) reasons.push('pregnancy');
 if(p.ed) reasons.push('ed');
 if(p.medical) reasons.push('medical');
 if(p.goalMode!=='maintain'&&targetBmi<18.5) reasons.push('target');
 if(bmi<18.5) reasons.push('underweight');
 if(p.otherAllergy) reasons.push('allergy');
 if(!['female','male'].includes(p.coef)) reasons.push('coefficient');
 const eligible=reasons.every(x=>x==='target'||x==='underweight');
 const ree=eligible?10*p.weight+6.25*p.height-5*p.age+(p.coef==='male'?5:-161):null;
 const maintenance=ree===null?null:ree*activity[p.activity];
 // Conservative product rule. This estimate has no time-to-goal prediction.
 const start=maintenance===null?null:Math.round((maintenance-(p.goalMode==='maintain'?0:Math.min(maintenance*.12,500)))/25)*25;
 if(start!==null&&start<=1200) reasons.push('intake');
 const borderline=pace!==null&&pace>0.9;
 return {bmi,target,targetBmi,loss,weeks,pace,ree,maintenance,start:reasons.length?null:start,reasons,
   borderline,minimumWeeks: loss>0?Math.ceil(loss/.9):0,mode:p.goalMode==='maintain'?'maintain':'loss'};
}
export function validate(p,today=localDate()) {
 const bad=[];
 for(const [key,min,max] of [['age',1,120],['height',100,250],['weight',30,350],['cook',5,240]]) {
   if(!Number.isFinite(p[key])||p[key]<min||p[key]>max) bad.push(key);
 }
 if(p.budget!==null&&(!Number.isFinite(p.budget)||p.budget<0||p.budget>10000)) bad.push('budget');
 if(p.goalMode!=='maintain') {
   const target=p.goalMode==='target'?p.goal:p.weight-p.goal;
   if(!Number.isFinite(p.goal)||target<=0||target>=p.weight) bad.push('goal');
   if(p.timeMode==='date'&&!(dayNumber(p.date)>dayNumber(today))) bad.push('date');
   if(p.timeMode==='weeks'&&(!Number.isFinite(p.weeks)||p.weeks<1||p.weeks>260)) bad.push('weeks');
 }
 return bad;
}
const sum=(a,b)=>a.map((v,i)=>v+b[i]);
export const safeRecipe=(r,p)=>Object.keys(r.items).every(id=>
  (p.diet!=='veg'||foods[id].vegetarian)&&!foods[id].allergens.some(x=>p.allergens.includes(x)));
export const ingredients=(entry,book=recipes)=>Object.entries(book.find(x=>x.id===entry.id).items)
  .map(([id,g])=>[id,Math.max(1,Math.round(g*entry.scale))]);
export function pairedPortions(plan,day,slot,book=recipes){
 if(slot!==1&&slot!==2) return null;
 for(let first=0;first+1<plan.length;first++){
  const meal=plan[first][slot], next=plan[first+1][slot];
  if(meal.id!==next.id) continue;
  if(day===first||day===first+1){
   const totals=new Map(ingredients(meal,book));
   for(const [id,g] of ingredients(next,book)) totals.set(id,totals.get(id)+g);
   return {first,items:[...totals]};
  }
  first++;
 }
 return null;
}

export function budgetDifference(basket,budget){
 if(budget===null) return null;
 const delta=(Math.round(basket.total*100)-Math.round(budget*100))/100;
 if(delta<=0&&(!basket.complete||basket.stale)) return null;
 return delta;
}
export const nutrients=(entry,book=recipes)=>ingredients(entry,book).reduce((total,[id,g])=>sum(total,foods[id].n.map(v=>v*g/100)),[0,0,0,0,0]);
export const dayNutrition=(day,book=recipes)=>day.reduce((a,e)=>sum(a,nutrients(e,book)),[0,0,0,0,0]);
const produceIds=new Set(['banana','apple','orange','carrot','tomato','cucumber','onion','greens','zucchini']);
export const recipesForSlot=(p,type,book=recipes)=>
 book.filter(r=>r.type===type&&r.active<=p.cook&&safeRecipe(r,p));

export function makePlan(p, e, book=recipes) {
 if(e.start===null||e.borderline) return null;
 const pool=slots.map(type=>recipesForSlot(p,type,book));
 if(pool.some(x=>!x.length)) return null;

 // A recipe's rounded ingredient weights depend only on its scale.
 const measured=new Map();
 function measure(recipe, scale){
   const key=recipe.id+':'+scale;
   if(!measured.has(key)){
     let calories=0, fibre=0, produce=0;
     for(const [id,grams] of Object.entries(recipe.items)){
       const g=Math.max(1,Math.round(grams*scale));
       calories+=foods[id].n[0]*g/100;
       fibre+=foods[id].n[4]*g/100;
       if(produceIds.has(id)) produce+=g;
     }
     measured.set(key,{calories,fibre,produce});
   }
   return measured.get(key);
 }
 const baseCalories=new Map(pool.flat().map(recipe=>[recipe.id,measure(recipe,1).calories]));
 const candidates=[];
 for(const b of pool[0]) for(const l of pool[1]) for(const d of pool[2]) for(const s of pool[3]){
   const variants=[b,l,d,s];
   const base=variants.reduce((total,r)=>total+baseCalories.get(r.id),0);
   const scale=Math.round(e.start/base*100)/100;
   if(scale<.60||scale>1.60) continue;
   let calories=0, fibre=0, produce=0;
   for(const recipe of variants){
     const n=measure(recipe,scale);
     calories+=n.calories;
     fibre+=n.fibre;
     produce+=n.produce;
   }
   if(calories<=1200) continue;
   const nutritionRank=Math.abs(1-scale)*40+Math.max(0,25-fibre)*4+Math.max(0,400-produce)*.04;
   candidates.push({variants,scale,nutritionRank});
 }
 if(!candidates.length) return null;

 const use={};
 const plan=[];
 for(let i=0;i<7;i++){
   let best=null, score=Infinity;
   const previous=plan[i-1];
   const batchDay=p.batch&&(i===1||i===3);
   const preferred=pool.map((recipes,j)=>recipes[(i+j*3)%recipes.length].id);
   for(const candidate of candidates){
     const varietyRank=candidate.variants.reduce((total,r,j)=>{
       const repeat=previous?.[j].id===r.id;
       return total+(use[r.id]||0)*16+(repeat?(batchDay&&(j===1||j===2)?-24:27):0)
         +(preferred[j]===r.id?-7:0);
     },0);
     const rank=varietyRank+candidate.nutritionRank;
     if(rank<score){best=candidate;score=rank;}
   }
   const day=best.variants.map(({id})=>({id,scale:best.scale}));
   for(const {id} of day) use[id]=(use[id]||0)+1;
   plan.push(day);
 }
 return plan;
}
export const purchaseGrams=(id,g,listing)=>Math.ceil(g/(listing?.yield??foods[id].yield??1)-1e-9);
export function priceOptions(id,overrides={},region='') {
 const inRegion=entry=>!entry.region||entry.region.trim().toLowerCase()===region.trim().toLowerCase();
 const stock=(prices[id]??[]).filter(inRegion);
 if(!Object.hasOwn(overrides,id)) return stock;
 const local=overrides[id];
 return local?(inRegion(local)?[local,...stock]:stock):[];
}
export function purchase(need,entry){
 const count=entry.loose?null:Math.ceil(need/entry.pack);
 // Multiply in cents before dividing so half-cent amounts round up.
 const cents=Number((entry.price*100).toFixed(8));
 const cash=Math.round(entry.loose?need*cents/entry.pack:count*cents)/100;
 return {count, cash,
   purchased:entry.loose?need:count*entry.pack};
}
export function basket(plan, config={}) {
 return calculateBasket(plan,config);
}

function calculateBasket(plan, {book=recipes, pantry={}, overrides={}, region='', store='', today=localDate()}, cache) {
 const all={}; const listings=new Map();
 for(const day of plan??[]) for(const meal of day) {
   const portions=cache?.meals.get(meal)??ingredients(meal,book);
   cache?.meals.set(meal,portions);
   for(const [id,g] of portions) all[id]=(all[id]||0)+g;
 }
 for(const [id,g] of Object.entries(all)){
   const choices=cache?.prices.get(id)??priceOptions(id,overrides,region);
   cache?.prices.set(id,choices);
   listings.set(id,choices);
   const entry=store?choices.find(x=>x.store===store):choices[0];
   const required=purchaseGrams(id,g,entry);
   const available=Math.max(0, Number(pantry[id])||0);
   const need=Math.max(0,required-available);
   const oldPrice=!!entry&&dayNumber(today)-dayNumber(entry.date)>14;
   const expiry=dayNumber(entry?.until);
   const expiredPromo=!!entry?.promo&&Number.isFinite(expiry)&&expiry<dayNumber(today);
   const unconfirmedPromo=!!entry?.promo&&!Number.isFinite(expiry);
   const stale=oldPrice||expiredPromo||unconfirmedPromo;
   const cost=entry?required/entry.pack*entry.price:null;
   const buy=entry?purchase(need,entry):{count:null,cash:need===0?0:null,purchased:0};
   all[id]={id,g,required,available,need,entry,stale,oldPrice,expiredPromo,unconfirmedPromo,cost,...buy,left:Math.max(0,available+buy.purchased-required)};
 }
 const rows=Object.values(all);
 const needed=rows.filter(r=>r.need>0);
 const cashKnown=needed.filter(r=>r.cash!==null);
 const ingredientKnown=rows.filter(r=>r.cost!==null);
 const cost=ingredientKnown.reduce((v,r)=>v+r.cost,0);
 const checkout=cashKnown.reduce((v,r)=>v+r.cash,0);
 // Internal swap candidates only need coverage for the selected store.
 const selectedStores=cache?new Set():new Set([...listings.values()].flatMap(choices=>choices.map(entry=>entry.store)));
 if(store) selectedStores.add(store);
 const coverage=[...selectedStores].map(name=>{
   let needed=0, priced=0;
   for(const row of rows){
     const listing=listings.get(row.id).find(entry=>entry.store===name);
     if(purchaseGrams(row.id,row.g,listing)<=row.available) continue;
     needed++;
     if(listing) priced++;
   }
   return {name,needed,priced};
 });
 return {rows,needed:needed.length,cashKnown:cashKnown.length,ingredientKnown:ingredientKnown.length,
   complete:needed.length===cashKnown.length,total:Math.round(checkout*100)/100,cost,
   stale:rows.filter(r=>r.stale).length,
   coverage,stores:coverage.filter(x=>x.needed===x.priced).map(x=>x.name)};
}
export function optionsFor(plan, day, slot,p,book=recipes){
 const entry=plan[day][slot], current=nutrients(entry,book)[0];
 return book.filter(r=>r.type===slots[slot]&&r.id!==entry.id&&r.active<=p.cook&&safeRecipe(r,p)).flatMap(r=>{
   const scale=Math.round(current/nutrients({id:r.id,scale:1},book)[0]*100)/100;
   if(scale<.6||scale>1.6) return [];
   const alternative={id:r.id,scale}, next=plan[day].with(slot,alternative);
   return dayNutrition(next,book)[0]>1200?[alternative]:[];
 });
}
export function budgetSwap(plan,p,config={}){
 // Alternatives share unchanged meals and prices only within this search.
 const cache={meals:new Map(),prices:new Map()};
 const old=calculateBasket(plan,config,cache);
 if(p.budget===null||old.total<=p.budget) return null;
 const book=config.book??recipes;
 const unknownSignature=x=>JSON.stringify(x.rows.filter(r=>r.need>0&&r.cash===null)
   .map(r=>[r.id,r.need]).sort(([a],[b])=>a.localeCompare(b)));
 const unknown=unknownSignature(old);
 let best=null;
 for(let day=0;day<plan.length;day++) for(let slot=0;slot<slots.length;slot++){
   for(const alternative of optionsFor(plan,day,slot,p,book)){
     const next=plan.with(day,plan[day].with(slot,alternative));
     const after=calculateBasket(next,config,cache);
     if(config.store&&!after.stores.includes(config.store))continue;
     const delta=Math.round((after.total-old.total)*100)/100;
     // Compare the same unpriced requirements, so missing prices never count as savings.
     if(unknown!==unknownSignature(after)) continue;
     if(delta<0&&(!best||delta<best.delta)) best={day,slot,alternative,delta,next,diff:nutrients(alternative,book).map((v,i)=>v-nutrients(plan[day][slot],book)[i]),partial:!old.complete};
   }
 }
 return best;
}
export function weightTrend(entries){
 const bins={};
 for(const [date,w] of Object.entries(entries)){
   const d=dayNumber(date);
   const monday=d-((d+3)%7+7)%7;
   (bins[monday]??=[]).push(w);
 }
 return Object.entries(bins).sort(([a],[b])=>Number(a)-Number(b)).map(([monday,ns])=>({
  date:new Date(Number(monday)*dayMs).toISOString().slice(0,10),count:ns.length,mean:ns.reduce((a,b)=>a+b,0)/ns.length
 }));
}
