import { foods } from './foods.mjs';
import { recipes } from './recipes.mjs';
import { activity, dayNumber, demo, dayNutrition, estimate, localDate, recipesForSlot, slots, validate } from './engine.mjs';

export const storageKey = 'plano-ygeias-v1';
export const emptyState = () => ({
 lang:0, profile:null, plan:null, today:localDate(), pantry:{}, prices:{}, edits:{},
 weights:{}, store:'', checked:[], isDemo:false,
});

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const within = (value,min,max) => Number.isFinite(value) && value>=min && value<=max;
const string = (value,max) => typeof value === 'string' ? value.trim().slice(0,max) : '';
const date = value => typeof value === 'string' && Number.isFinite(dayNumber(value));
const selections = (values,allowed) => Array.isArray(values) ? [...new Set(values.filter(x=>allowed.includes(x)))] : [];
const pick = (value,allowed,fallback) => allowed.includes(value) ? value : fallback;
const allergenCodes = [...new Set(Object.values(foods).flatMap(food=>food.allergens))];

export function webUrl(value) {
 if(typeof value !== 'string' || value.length>400) return '';
 try {
   const url=new URL(value);
   return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?value.trim():'';
 } catch {
   return '';
 }
}

export function priceOverride(value,today=localDate()) {
 if(!record(value)||!within(value.price,0,1000)||!Number.isInteger(value.pack)||
    !within(value.pack,1,50000)||!within(value.yield,.01,1)||!date(value.date)||value.date>today) return undefined;
 const store=string(value.store,80);
 const url=webUrl(value.url);
 if(!store||(value.url&&!url)||(value.until&&!date(value.until))) return undefined;
 return {price:value.price,pack:value.pack,yield:value.yield,date:value.date,until:value.until||'',
   store,region:string(value.region,70),url,loose:value.loose===true,promo:value.promo===true};
}

function restoreProfile(value,today) {
 if(!record(value)) return null;
 const profile=Object.fromEntries(Object.keys(demo).map(key=>[key,value[key]]));
 if(!['lose','target','maintain'].includes(profile.goalMode)||
    !['weeks','date'].includes(profile.timeMode)||!Object.hasOwn(activity,profile.activity)||
    !['any','veg'].includes(profile.diet)||!Array.isArray(profile.allergens)||
    ['pregnancy','ed','medical','otherAllergy'].some(key=>typeof profile[key]!=='boolean')) return null;
 profile.otherAllergy ||= profile.allergens.some(code=>!allergenCodes.includes(code));
 profile.allergens=selections(profile.allergens,allergenCodes);
 profile.coef=pick(profile.coef,['female','male'],'');
 profile.region=string(profile.region,70);
 profile.budget??=null;
 profile.batch=profile.batch===true;
 profile.level=pick(profile.level,['beginner','some','regular'],'beginner');
 profile.venue=pick(profile.venue,['gym','home'],'home');
 profile.equipment=pick(profile.equipment,['none','band','weights'],'none');
 profile.gymStrength=pick(profile.gymStrength,['none','machines','weights'],'none');
 profile.gymCardio=selections(profile.gymCardio,['treadmill','bike','elliptical']);
 profile.limitation=pick(profile.limitation,['none','low','review'],'review');
 return validate(profile,today).length?null:profile;
}

function restorePlan(value,profile,today,book) {
 if(!profile||!Array.isArray(value)||value.length!==7) return null;
 const eligibility=estimate(profile,today);
 if(eligibility.start===null||eligibility.borderline) return null;
 const allowed=slots.map(slot=>new Set(recipesForSlot(profile,slot,book).map(recipe=>recipe.id)));
 if(!value.every(day=>Array.isArray(day)&&day.length===slots.length&&day.every((meal,i)=>
   record(meal)&&allowed[i].has(meal.id)&&within(meal.scale,.6,1.6)))) return null;
 const plan=value.map(day=>day.map(({id,scale})=>({id,scale})));
 return plan.every(day=>dayNutrition(day,book)[0]>1200)?plan:null;
}

export function restoreState(saved) {
 const state=emptyState();
 let value;
 try { value=JSON.parse(saved); } catch { return state; }
 if(!record(value)) return state;
 if(date(value.today)&&value.today<=state.today) state.today=value.today;
 state.lang=value.lang===1?1:0;
 state.profile=restoreProfile(value.profile,state.today);
 state.isDemo=!!state.profile&&value.isDemo===true;
 for(const id of Object.keys(foods)){
   if(record(value.pantry)&&within(value.pantry[id],0,100000)) state.pantry[id]=value.pantry[id];
   if(record(value.prices)&&Object.hasOwn(value.prices,id)){
     const entry=value.prices[id]===null?null:priceOverride({...value.prices[id],url:webUrl(value.prices[id]?.url)});
     if(entry!==undefined) state.prices[id]=entry;
   }
 }
 for(const recipe of recipes){
   const items=record(value.edits)?value.edits[recipe.id]?.items:null;
   const ids=Object.keys(recipe.items);
   if(record(items)&&ids.every(id=>Number.isInteger(items[id])&&within(items[id],1,1200))){
     state.edits[recipe.id]={items:Object.fromEntries(ids.map(id=>[id,items[id]]))};
   }
 }
 for(const [key,weight] of Object.entries(record(value.weights)?value.weights:{})){
   if(date(key)&&key<=localDate()&&within(weight,30,350)) state.weights[key]=weight;
 }
 const book=recipes.map(recipe=>({...recipe,...state.edits[recipe.id]}));
 state.plan=restorePlan(value.plan,state.profile,state.today,book);
 state.store=string(value.store,80);
 state.checked=selections(value.checked,Object.keys(foods));
 return state;
}
