import { foods } from './foods.mjs';
import { recipes } from './recipes.mjs';
import { cardioDetails, moves } from './workouts.mjs';
import { prices } from './prices.mjs';
import { demo, slots, localDate, dayNumber, validate, estimate, makePlan, basket, ingredients, nutrients,
 dayNutrition, optionsFor, budgetSwap, exercise, weightTrend, safeRecipe, recipesForSlot } from './engine.mjs';

import { storageKey, emptyState, restoreState, priceOverride, webUrl } from './storage.mjs';

let state=emptyState(), storageWarning='';
try { state=restoreState(localStorage.getItem(storageKey)); }
catch { storageWarning='access'; }
let lang=state.lang, day=0, showOnlySafe=true, printFrom='dashboard';
const qs=s=>document.querySelector(s);
const tr=(el,en)=>lang?en:el;
const pair=arr=>arr[lang];
const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=(v,d=0)=>new Intl.NumberFormat(lang?'en-IE':'el-GR',{maximumFractionDigits:d}).format(v);
const eur=v=>new Intl.NumberFormat(lang?'en-IE':'el-GR',{style:'currency',currency:'EUR'}).format(v);
const sign=v=>v>0?'+':'';
const locale=()=>lang?'en-IE':'el-GR';
const printDate=s=>s&&Number.isFinite(dayNumber(s))?new Intl.DateTimeFormat(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T00:00Z')):'—';
const days=()=>lang?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['Δευ','Τρί','Τετ','Πέμ','Παρ','Σάβ','Κυρ'];
const dayNames=()=>lang?['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']:['Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο','Κυριακή'];
const names=()=>tr(['Πρωινό','Μεσημεριανό','Βραδινό','Σνακ'],['Breakfast','Lunch','Dinner','Snack']);
const nutrientsName=()=>tr(['Θερμίδες','Πρωτεΐνη','Υδατάνθρακες','Λιπαρά','Φυτικές ίνες'],['Calories','Protein','Carbohydrates','Fat','Fibre']);
const iconPaths={
 leaf:'<path d="M4 15c0-6 6-10 16-11-1 9-4 16-10 16-2 0-4-1-5-3m-2 4 11-11"/>',
 home:'<path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/>',
 fork:'<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18m11 0V3c-3 2-4 5-4 10h4"/>',
 bag:'<path d="M5 8h14l2 13H3L5 8zM9 9V6a3 3 0 0 1 6 0v3"/>',
 trend:'<path d="M4 3v17h17M7 15l4-4 3 3 5-7"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
 user:'<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 lock:'<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 1 1 6 0v3m-3 4v2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 fire:'<path d="M12 22c-4 0-7-3-7-7 0-3 2-5 4-7-1 4 2 4 2 4 3-2 3-6 1-10 5 3 7 8 7 13 0 4-3 7-7 7z"/>',
 walk:'<circle cx="14" cy="4" r="2"/><path d="m7 21 4-6m3 6-1-5-3-3 3-5 3 4h4M5 12l3-4h5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
 moon:'<path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 edit:'<path d="m4 15 11-11 5 5L9 20H4v-5zM13 6l5 5"/>',
 print:'<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4"/>',
};
const icon=(id)=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${iconPaths[id]??iconPaths.info}</svg>`;
const pageMenu=()=>[
 ['dashboard',tr('Αρχική','Overview'),'home'],['meals',tr('Γεύματα','Meals'),'fork'],
 ['grocery',tr('Αγορές','Groceries'),'bag'],['activity',tr('Άσκηση','Activity'),'walk'],
 ['progress',tr('Πρόοδος','Progress'),'trend'],['profile',tr('Προφίλ','Profile'),'user']
];
const page=()=>location.hash==='#print'||pageMenu().some(([id])=>location.hash==='#'+id)?location.hash.slice(1):'dashboard';
const profile=()=>state.profile??demo;
const planBook=()=>recipes.map(r=>state.edits[r.id]?{...r,...state.edits[r.id]}:r);
let lastPlan, lastPlanKey;
const data=()=>{
 const p=profile(), e=estimate(p,state.today), book=planBook();
 const planKey=JSON.stringify([p,state.today,state.edits]);
 if(!state.plan&&planKey!==lastPlanKey){lastPlan=makePlan(p,e,book);lastPlanKey=planKey;}
 const plan=state.plan??lastPlan;
 const cfg={book,pantry:state.pantry,overrides:state.prices,region:p.region,store:state.store};
 let b=basket(plan,cfg);
 if(cfg.store&&!b.stores.includes(cfg.store)){
   cfg.store='';
   b=basket(plan,cfg);
 }
 return {p,e,plan,b,book,cfg,workouts:exercise(p,e)};
};
const storageMessage=()=>storageWarning==='delete'
 ?tr('Η διαγραφή απέτυχε. Δοκίμασε ξανά ή καθάρισε τα δεδομένα του ιστοτόπου από τις ρυθμίσεις του browser.','Deletion failed. Try again or clear this site’s data in your browser settings.')
 :tr('Ο browser δεν επιτρέπει την τοπική αποθήκευση.','This browser is blocking local storage.');
function showStorageWarning(){
 const notice=qs('#storage-warning');
 notice.hidden=!storageWarning;
 notice.textContent=storageWarning?storageMessage():'';
}
function save(){
 try { localStorage.setItem(storageKey,JSON.stringify(state)); storageWarning=''; }
 catch { storageWarning='access'; }
 showStorageWarning();
}
let toastTimer;
function toast(message){clearTimeout(toastTimer);qs('#toast').textContent=message;toastTimer=setTimeout(()=>{qs('#toast').textContent='';},3600);}
const go=id=>page()===id?render(true):location.hash=id;
const btn=(text,action,identity='',cls='',symbol='')=>`<button class="button ${cls}" type="button" data-action="${action}" ${identity}>${symbol?icon(symbol):''}<span>${esc(text)}</span></button>`;
const link=(text,href,cls='',symbol='')=>`<a class="button ${cls}" href="#${href}">${symbol?icon(symbol):''}<span>${esc(text)}</span></a>`;
const source=(url,label)=>{
 const href=webUrl(url);
 return href?`<a class="source-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:esc(label);
};
const note=(txt,warn=false)=>`<div class="notice${warn?' warn':''}">${txt}</div>`;
const textNotice=(txt,warn=false)=>note(esc(txt),warn);
const title=(name,sub='',actions='',eyebrow='')=>`<div class="intro"><div>${eyebrow?`<p class="eyebrow">${icon('calendar')} ${esc(eyebrow)}</p>`:''}<h1>${esc(name)}</h1>${sub?`<p class="muted">${esc(sub)}</p>`:''}</div>${actions?`<div class="actions">${actions}</div>`:''}</div>`;
const head=(name,sub='',actions='')=>`<div class="section-head"><div><h2>${esc(name)}</h2>${sub?`<p class="muted small">${esc(sub)}</p>`:''}</div>${actions}</div>`;
const stat=(label,value,sub,symbol)=>`<div class="stat"><div class="stat-icon">${icon(symbol)}</div><div><span class="label">${esc(label)}</span><strong>${esc(value)}</strong><p>${esc(sub)}</p></div></div>`;
const priceTag=(b)=>b.needed===0?eur(0):b.cashKnown===0?'—':eur(b.total);
const priceHint=b=>{
 const missing=b.needed-b.cashKnown;
 if(missing===0)return tr('Εκτίμηση','Estimate');
 return missing===1?tr('Λείπει 1 τιμή','1 price missing'):tr(`Λείπουν ${missing} τιμές`,`${missing} prices missing`);
};
const nSummary=n=>`${fmt(n[0])} kcal · ${fmt(n[1],1)} g ${tr('πρωτεΐνης','protein')} · ${fmt(n[4],1)} g ${tr('ινών','fibre')}`;

const reasons={
 age:['Το δοκιμαστικό εργαλείο δίνει εξατομικευμένα πλάνα μόνο στις ηλικίες 20–65.','This prototype personalizes plans only for ages 20–65.'],
 pregnancy:['Η εγκυμοσύνη και ο θηλασμός απαιτούν εξατομικευμένη φροντίδα.','Pregnancy and breastfeeding require individual care.'],
 ed:['Για ιστορικό διατροφικής διαταραχής προτίμησε υποστήριξη από κατάλληλο επαγγελματία.','For an eating-disorder history, seek support from a qualified professional.'],
 medical:['Η κατάσταση ή η αγωγή που δήλωσες χρειάζεται αξιολόγηση από επαγγελματία υγείας.','The condition or medication you reported needs review by a health professional.'],
 target:['Ο στόχος αποθηκεύτηκε. Το βάρος-στόχος είναι κάτω από το όριο για χαμηλό βάρος, οπότε δεν δημιουργείται πλάνο απώλειας. Δοκίμασε υψηλότερο βάρος-στόχο ή συντήρηση.','Your goal is saved. The target weight is below the underweight threshold, so a weight-loss plan is unavailable. Try a higher target weight or maintenance.'],
 underweight:['Ο τρέχων ΔΜΣ σου είναι κάτω από το όριο του εργαλείου για εξατομικευμένο πλάνο. Για προσωπικές οδηγίες, μίλησε με επαγγελματία υγείας.','Your current BMI is below the tool’s limit for a personalized plan. For individual guidance, speak with a health professional.'],
 allergy:['Η βιβλιοθήκη δεν μπορεί να ελέγξει την αλλεργία ή τη διατροφική ανάγκη που δήλωσες.','The recipe library cannot check the allergy or dietary requirement you reported.'],
 coefficient:['Το πεδίο «Φύλο για την εκτίμηση θερμίδων» έμεινε κενό. Συμπλήρωσέ το στο προφίλ για να δημιουργήσεις πλάνο με θερμίδες.','The “Sex for the calorie estimate” field is blank. Set it in your profile to build a plan with a calorie target.'],
 intake:['Η εκτίμηση πέφτει σε επίπεδο που απαιτεί επαγγελματική επίβλεψη.','The estimate falls into a range that requires specialist supervision.'],
};
function eligibility(d){
 const {e,p,plan}=d;
 if(e.reasons.length){
   const messages=e.reasons.map(code=>`<li>${esc(pair(reasons[code]))}</li>`).join('');
   const onlyEstimate=e.reasons.length===1&&e.reasons[0]==='coefficient';
   const canMaintain=p.goalMode!=='maintain'&&e.reasons.every(x=>['target','intake'].includes(x))&&estimate({...p,goalMode:'maintain'},state.today).start!==null;
   return note(`<strong>${onlyEstimate?tr('Λείπει ένα στοιχείο για το πλάνο','One detail is needed for your plan'):tr('Πλάνο μη διαθέσιμο','Personalized plan unavailable')}</strong><ul>${messages}</ul><div class="actions">${link(tr('Επεξεργασία προφίλ','Edit profile'),'profile')}${canMaintain?btn(tr('Επιλογή συντήρησης','Choose maintenance'),'maintain'):''}${onlyEstimate&&page()!=='meals'?link(tr('Δες τις συνταγές','Browse recipes'),'meals'):''}</div>`,true);
 }
 if(e.borderline)return note(`<strong>${tr('Ο στόχος χρειάζεται περισσότερο χρόνο.','Your goal needs more time.')}</strong><p>${tr(`Δοκίμασε τουλάχιστον ${e.minimumWeeks} εβδομάδες.`,`Try at least ${e.minimumWeeks} weeks.`)}</p><div class="actions">${btn(tr('Δοκίμασε μεγαλύτερη διάρκεια','Use a longer timeline'),'extend',`data-weeks="${e.minimumWeeks}"`)}${btn(tr('Επιλογή συντήρησης','Choose maintenance'),'maintain')}</div>`,true);
 if(!plan){
   const missing=slots.flatMap((slot,i)=>recipesForSlot(p,slot,d.book).length?[]:[names()[i]]);
   const message=missing.length?tr(`Δεν βρέθηκαν συμβατές συνταγές για ${missing.join(', ')} με τις τρέχουσες επιλογές σου. Μπορείς να αλλάξεις τον χρόνο προετοιμασίας ή να δεις τις διαθέσιμες συνταγές.`,`No matching recipes for ${missing.join(', ')}. You can adjust the prep time or browse the available recipes.`):
   tr('Οι διαθέσιμες μερίδες δεν καλύπτουν τον εκτιμώμενο στόχο θερμίδων. Μπορείς να δεις τις συνταγές μεμονωμένα.','Available portions do not cover your estimated calorie target. You can still browse individual recipes.');
   return note(`<p>${esc(message)}</p><div class="actions">${link(tr('Ρυθμίσεις πλάνου','Plan settings'),'profile')}${page()!=='meals'?link(tr('Συνταγές','Recipes'),'meals'):''}</div>`,true);
 }
 return '';
}
const chooser=()=>`<div class="day-picker" role="group" aria-label="${tr('Ημέρα πλάνου','Plan day')}">${days().map((d,i)=>`<button type="button" data-action="day" data-day="${i}" aria-pressed="${i===day}" aria-label="${dayNames()[i]}">${d}</button>`).join('')}</div>`;
function mealList(d, weekly=false){
 const selectedDay=weekly?day:todayIndex();
 if(!d.plan)return `<p class="muted">${tr('Τα γεύματα εμφανίζονται εδώ όταν υπάρχει διαθέσιμο πλάνο.','Meals appear here when a personalized plan is available.')}</p>${link(tr('Βιβλιοθήκη συνταγών','Recipe library'),'meals')}`;
 const selected=d.plan[selectedDay];
 const totals=weekly?dayNutrition(selected,d.book):null;
 return `${weekly?chooser():''}${totals?`<div class="checks meal-totals" aria-label="${tr('Σύνολο ημέρας','Daily totals')}">${totals.map((v,i)=>`<span class="pill">${nutrientsName()[i]} ${fmt(v,i?1:0)} ${i?'g':'kcal'}</span>`).join('')}</div>`:''}${selected.map((m,i)=>{
  const r=d.book.find(x=>x.id===m.id);
  const leftover=selectedDay>0&&d.plan[selectedDay-1][i].id===m.id&&d.p.batch&&[1,2].includes(i);
  const id=`data-slot="${i}" data-day-index="${selectedDay}"`;
  return `<article class="meal-row ${weekly?'':'today-meal'}"><div class="meal-icon">${icon(['sun','fork','moon','leaf'][i])}</div>
    <div><span class="meal-caption">${names()[i]}${leftover?tr(' · προετοιμασία από πριν',' · batch prep'):''}</span>
      <h3><button type="button" class="recipe-title" data-action="recipe" ${id}>${esc(pair(r.title))}</button></h3>
      ${weekly?`<p class="muted small">${r.time} ${tr('λεπτά','min')}${r.items.chickpeas?tr(' + μούλιασμα',' + soaking'):''}</p>`:''}
    </div>
    <div class="meal-meta">${weekly?`<small>${fmt(nutrients(m,d.book)[0])} kcal</small>`:''}
      ${btn(tr('Αλλαγή','Swap'),'swap',id+` aria-label="${esc(tr('Αλλαγή γεύματος','Swap meal')+' · '+names()[i])}"`,'compact')}
    </div></article>`;
 }).join('')}`;
}
function costPanel(d, showAmount=true){
 const {b,p,plan}=d;
 if(!plan)return `<p class="muted">${tr('Το κόστος εμφανίζεται όταν υπάρχει μενού.','Costs appear when a menu is available.')}</p>`;
 const budget=p.budget;
 const knownOver=budget!==null&&b.total>budget;
 const definitive=b.complete&&b.stale===0;
 const bar=budget>0?Math.min(100,b.total/budget*100):b.total>0?100:0;
 return `${showAmount?`<div class="cost-number">${priceTag(b)} ${budget!==null?`<span class="muted small">/ ${eur(budget)}</span>`:''}</div>`:
 budget!==null?`<p class="small muted">${tr('Προϋπολογισμός','Budget')} ${eur(budget)}</p>`:''}
 ${budget!==null?`<div class="cost-progress${knownOver?' over':''}" aria-hidden="true"><span style="width:${bar}%"></span></div>`:''}
 ${showAmount?`<p class="small muted">${b.complete?priceHint(b):tr('Μερικό σύνολο','Partial total')+' · '+priceHint(b)}</p>`:''}
 ${b.stale?`<p class="small muted">${tr('Περιλαμβάνει παλιές τιμές ή προσφορές προς έλεγχο.','Includes old prices or promotions that need checking.')}</p>`:''}
 ${budget!==null&&knownOver?`<p class="small">${tr(`Πάνω από το όριο κατά ${eur(b.total-budget)} με τις διαθέσιμες τιμές.`,`Over budget by ${eur(b.total-budget)} at the listed prices.`)}</p>`:
 budget!==null&&definitive?`<p class="small">${tr(`Απομένουν ${eur(budget-b.total)}.`,`${eur(budget-b.total)} left in the budget.`)}</p>`:''}`;
}
const todayIndex=()=>(new Date().getDay()+6)%7;
const dateLabel=()=>new Intl.DateTimeFormat(locale(),{weekday:'long',day:'numeric',month:'long'}).format(new Date());
function workoutContent(w,expanded=true){
 if(!w)return `<p class="muted">${tr('Με τα στοιχεία που δήλωσες, χρειάζεται επαγγελματική καθοδήγηση για προσωπικό πρόγραμμα άσκησης.','Your answers indicate that a personalized exercise schedule needs professional guidance.')}</p>`;
 if(w.type==='rest')return `<div class="exercise-box"><strong>${tr('Ημέρα ανάπαυσης','Rest day')}</strong></div>`;
 const strength=w.type==='strength';
 const cardio=cardioDetails[w.key];
 const title=strength?tr('Ενδυνάμωση','Strength workout'):pair(cardio.title);
 const estimate=w.calories?tr(`Εκτίμηση ${fmt(w.calories[0])}–${fmt(w.calories[1])} kcal`,`Estimated ${fmt(w.calories[0])}–${fmt(w.calories[1])} kcal`):
   tr('Δεν υπάρχει εκτίμηση θερμίδων','Calorie estimate unavailable');
 const overview=`<div class="exercise-box"><strong>${esc(title)}</strong>
   <div class="workout-metrics small"><span>${w.time} ${tr('λεπτά','min')}</span><span>${esc(estimate)}</span></div></div>`;
 if(!expanded)return overview;
 if(strength){
   const dose=tr(`${w.sets} σετ × ${w.reps} επαναλήψεις`,`${w.sets} ${w.sets===1?'set':'sets'} × ${w.reps} reps`);
   return `${overview}<p class="small muted">${tr(`Μοίρασε ${w.prep} λεπτά σε ήπια προθέρμανση και χαλάρωμα. Κάνε περίπου 1 λεπτό διάλειμμα ανάμεσα στα σετ.`,`Split ${w.prep} minutes between an easy warm-up and cool-down. Rest about 1 minute between sets.`)}</p>
     <ol class="workout-list">${w.moves.map(id=>{
       const m=moves[id];
       return `<li><strong>${esc(pair(m.title))}</strong><div class="small">${dose}</div><p>${esc(pair(m.guidance))}</p>
         ${m.alternative?`<p class="small muted">${tr('Εναλλακτική','Alternative')} · ${esc(pair(moves[m.alternative].title))}</p>`:''}</li>`;
     }).join('')}</ol>
     <p class="small muted">${tr('Ξεκίνα με αντίσταση που σου επιτρέπει να κινείσαι ελεγχόμενα. Αν νιώσεις πόνο, σταμάτησε την άσκηση.','Start with resistance you can move with control. Stop the exercise if it causes pain.')}</p>`;
 }
 const intensity=w.mode===0?tr('Ήπια ένταση','Easy effort'):w.key==='elliptical'||w.mode===2?tr('Μέτρια ένταση','Moderate effort'):tr('Ήπια έως μέτρια ένταση','Easy to moderate effort');
 const reference=w.pace?tr(`Ενδεικτική ταχύτητα ${w.pace.replaceAll('.',',')} km/h, εφόσον είναι άνετη.`,`Guide pace ${w.pace} km/h if comfortable.`):
   w.watts?tr(`Ενδεικτικά ${w.watts} W, αν τα δείχνει το ποδήλατο και ο ρυθμός είναι άνετος.`,`Guide effort ${w.watts} W if the bike shows watts and the pace feels comfortable.`):'';
 return `${overview}<p><strong>${intensity}</strong> · ${esc(pair(cardio.guidance))} ${esc(reference)}</p>
   ${w.alternative?`<p class="small muted">${tr('Εναλλακτική','Alternative')} · ${esc(pair(cardioDetails[w.alternative].title))}</p>`:''}`;
}
function dashboard(d){
 const {e,plan,workouts}=d;
 const demoView=!state.profile||state.isDemo;
 const today=todayIndex();
 const edit=link(demoView?tr('Φτιάξε το πλάνο σου','Create your plan'):tr('Στόχος','Edit goal'),'profile','primary','edit');
 const print=plan?btn(tr('Εκτύπωση','Print'),'print','','','print'):'';
 return `${title(tr('Το πλάνο σου','Your plan'),'',edit+print,dateLabel())}
 <p class="demo-label"><span class="pill">${demoView?tr('Δοκιμαστικό πλάνο','Demo plan'):tr('Προσωπικό πλάνο','Personal plan')}</span></p>
 ${eligibility(d)}
 <div class="dashboard-grid">
   <section class="card">${head(tr('Σημερινά γεύματα','Today’s meals'),'',link(tr('Εβδομάδα','Full week'),'meals','compact'))}${mealList(d)}</section>
   <div class="stack">
     <section class="card">${head(tr('Σημερινή άσκηση','Today’s activity'),'',link(tr('Πρόγραμμα','Schedule'),'activity','compact'))}${workoutContent(workouts[today],false)}</section>
     <section class="card">${head(tr('Αγορές εβδομάδας','Weekly groceries'),'',link(tr('Λίστα','List'),'grocery','compact'))}${costPanel(d)}</section>
   </div>
 </div>
 ${e.start!==null&&!e.borderline?`<section class="calorie-target">
   <div class="stat-icon">${icon('fire')}</div>
   <div><h2>${tr('Ημερήσιος στόχος θερμίδων','Daily calorie target')}</h2><p>${fmt(e.start)} kcal <span>· ${tr('Εκτίμηση','Estimate')}</span></p></div>
 </section>`:''}
 ${printable(d)}`;
}
const field=(label,control,help='')=>`<label class="field"><span>${esc(label)}</span>${control}${help?`<small>${esc(help)}</small>`:''}</label>`;
const input=(id,v,type='text',attrs='')=>`<input type="${type}" name="${id}" value="${esc(v)}" ${attrs}>`;
const num=(id,v,attrs='')=>input(id,v,'number',attrs);
const sel=(id,v,list,attrs='')=>`<select name="${id}" ${attrs}>${list.map(([id,label])=>`<option value="${esc(id)}" ${v===id?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
const check=(id,label,v,value='1')=>`<label class="check"><input type="checkbox" name="${id}" value="${value}" ${v?'checked':''}><span>${esc(label)}</span></label>`;
const allergens=()=>[
 ['dairy',tr('Γάλα','Milk')],['egg',tr('Αυγό','Egg')],['gluten',tr('Σιτηρά με γλουτένη','Gluten cereals')],
 ['nuts',tr('Ξηροί καρποί','Tree nuts')],['fish',tr('Ψάρι','Fish')],['sesame',tr('Σουσάμι','Sesame')],['legumes',tr('Όσπρια','Legumes')]
];
const limits=()=>[['none',tr('Καμία','None')],['low',tr('Προτιμώ ήπια κίνηση','Prefer low impact')],['review',tr('Πόνος ή περιορισμός','Pain or limited movement')]];
function profilePage(d){
 const p=state.profile??{...demo,age:'',height:'',weight:'',goal:'',coef:'',region:'',budget:null,activity:'seated',equipment:'none'};
 return `${title(tr('Προφίλ & στόχος','Profile & goal'),tr('Όσα χρειάζονται για να προσαρμοστεί το πλάνο σου.','Set your preferences and build your week.'),btn(tr('Φόρτωση δοκιμής','Load demo'),'demo'))}
 ${state.profile&&!state.isDemo&&d.e.mode==='loss'&&d.e.pace!==null?`<p class="muted">${tr(`Στόχος ${fmt(d.e.target,1)} kg σε ${fmt(d.e.weeks,1)} εβδομάδες`,`Goal ${fmt(d.e.target,1)} kg in ${fmt(d.e.weeks,1)} weeks`)} · ${fmt(d.e.pace,2)} kg/${tr('εβδομάδα','week')}</p>`:''}
 <form id="profile-form" novalidate><div class="page-grid">
 <section class="card">${head(tr('Τα στοιχεία σου','Your details'))}<div class="fields">
 ${field(tr('Ηλικία (έτη)','Age (years)'),num('age',p.age,'min="1" max="120"'))}
 ${field(tr('Ύψος (cm)','Height (cm)'),num('height',p.height,'step="any"'))}
 ${field(tr('Τρέχον βάρος (kg)','Current weight (kg)'),num('weight',p.weight,'step="any"'))}
 ${field(tr('Φύλο για την εκτίμηση θερμίδων','Sex for the calorie estimate'),sel('coef',p.coef,[['',tr('Χωρίς επιλογή','No selection')],['female',tr('Γυναίκα','Female')],['male',tr('Άνδρας','Male')]]),tr('Απαραίτητο για πλάνο με θερμίδες. Μπορείς να το αφήσεις κενό και να δεις τις συνταγές.','Needed for a plan with a calorie target. You can leave it blank and browse recipes.'))}
 ${field(tr('Πόλη ή περιοχή (προαιρετική)','City or region (optional)'),input('region',p.region,'text','maxlength="70" placeholder="Αττική"'))}
 ${field(tr('Συνήθης καθημερινή κίνηση','Usual daily activity'),sel('activity',p.activity,[['seated',tr('Κυρίως καθιστική','Mostly seated')],['light',tr('Λίγη καθημερινή κίνηση','Light daily movement')],['moderate',tr('Μέτρια καθημερινή κίνηση','Moderate daily activity')],['active',tr('Έντονη καθημερινή κίνηση','Very active')]]),tr('Σκέψου μια τυπική εβδομάδα, πριν προσθέσεις νέες προπονήσεις.','Think of a typical week before adding new workouts.'))}
 </div></section>
 <section class="card">${head(tr('Ο στόχος σου','Your goal'))}<div class="fields">
 ${field(tr('Τύπος στόχου','Goal type'),sel('goalMode',p.goalMode,[['lose',tr('Κιλά που θέλω να χάσω','Kilograms to lose')],['target',tr('Βάρος-στόχος','Target weight')],['maintain',tr('Συντήρηση','Maintenance')]]))}
 <div data-goal>${field(p.goalMode==='target'?tr('Βάρος-στόχος (kg)','Target weight (kg)'):tr('Κιλά προς απώλεια','Kilograms to lose'),num('goal',p.goal,'step="any"'))}</div>
 <div data-goal>${field(tr('Πώς ορίζεις τη διάρκεια;','How will you set the timeline?'),sel('timeMode',p.timeMode,[['weeks',tr('Αριθμός εβδομάδων','Number of weeks')],['date',tr('Ημερομηνία στόχου','Target date')]]))}</div>
 <div data-goal data-duration="weeks">${field(tr('Εβδομάδες','Weeks'),num('weeks',p.weeks,'step="any"'))}</div>
 <div data-goal data-duration="date">${field(tr('Ημερομηνία στόχου','Target date'),input('date',p.date,'date',`min="${localDate()}"`))}</div>
 </div><div class="field-note"><h3>${tr('Έλεγχος καταλληλότητας','Eligibility check')}</h3>
 ${check('pregnancy',tr('Εγκυμοσύνη ή θηλασμός','Pregnant or breastfeeding'),p.pregnancy)}
 ${check('ed',tr('Ιστορικό διατροφικής διαταραχής','History of an eating disorder'),p.ed)}
 ${check('medical',tr('Κατάσταση ή φάρμακο για το οποίο χρειάζομαι καθοδήγηση πριν αλλάξω διατροφή ή άσκηση','A condition or medication that requires guidance before changing diet or exercise'),p.medical)}
 </div></section>
 <section class="card">${head(tr('Διατροφή & αγορές','Food & groceries'))}<div class="fields">
 ${field(tr('Προτίμηση διατροφής','Eating preference'),sel('diet',p.diet,[['any',tr('Όλα τα γεύματα','All meals')],['veg',tr('Χορτοφαγικά','Vegetarian')]]))}
 ${field(tr('Προϋπολογισμός ανά εβδομάδα (€)','Weekly budget (€)'),num('budget',p.budget,'min="0" step="0.01"'))}
 ${field(tr('Ενεργός χρόνος μαγειρέματος (λεπτά)','Active prep time (minutes)'),num('cook',p.cook,'min="5" max="240"'),tr('Ο συνολικός χρόνος με αναμονή αναφέρεται στη συνταγή.','Recipes also show total time including unattended cooking.'))}
 </div><div class="field-note">${check('batch',tr('Προετοιμασία φαγητού για δύο ημέρες','Batch prep for two days'),p.batch)}<h3 class="field-note">${tr('Αλλεργιογόνα προς αποκλεισμό','Allergens to exclude')}</h3><div class="checks">${allergens().map(([code,label])=>check('allergens',label,p.allergens.includes(code),code)).join('')}</div>${check('otherAllergy',tr('Άλλη αλλεργία ή ανάγκη που δεν εμφανίζεται','Another allergy or requirement not listed'),p.otherAllergy)}
 <p class="small muted field-note">${tr('Έλεγξε τις ετικέτες για ίχνη και επιμόλυνση. Τα στοιχεία συνταγών αφορούν τα καταγεγραμμένα συστατικά.','Check package labels for traces and cross-contact. Recipe filters use listed ingredients.')}</p></div></section>
 <section class="card">${head(tr('Κίνηση & εξοπλισμός','Movement & equipment'))}<div class="fields">
 ${field(tr('Εμπειρία','Experience'),sel('level',p.level,[['beginner',tr('Αρχάριος','Beginner')],['some',tr('Κάποια εμπειρία','Some experience')],['regular',tr('Ασκούμαι τακτικά','Regularly active')]]))}
 ${field(tr('Πού γυμνάζεσαι;','Where do you train?'),sel('venue',p.venue??'home',[['home',tr('Σπίτι','Home')],['gym',tr('Γυμναστήριο','Gym')]]))}
 <div data-venue="home">${field(tr('Εξοπλισμός στο σπίτι','Home equipment'),sel('equipment',p.equipment,[['none',tr('Χωρίς εξοπλισμό','No equipment')],['band',tr('Λάστιχα αντίστασης','Resistance bands')],['weights',tr('Αλτήρες','Dumbbells')]]))}</div>
 <div data-venue="gym">${field(tr('Εξοπλισμός ενδυνάμωσης','Strength equipment'),sel('gymStrength',p.gymStrength??'none',[['none',tr('Χωρίς εξοπλισμό','No equipment')],['machines',tr('Μηχανήματα και τροχαλίες','Machines and cables')],['weights',tr('Αλτήρες','Dumbbells')]]))}</div>
 <fieldset class="field gym-cardio full" data-venue="gym">
   <legend>${tr('Διαθέσιμα για αερόβια','Available cardio equipment')}</legend>
   <div class="checks">${[
     ['treadmill',tr('Διάδρομος','Treadmill')],['bike',tr('Στατικό ποδήλατο','Stationary bike')],['elliptical',tr('Ελλειπτικό','Elliptical')]
   ].map(([id,label])=>check('gymCardio',label,p.gymCardio?.includes(id),id)).join('')}</div>
   <small>${tr('Χωρίς επιλογή, το πρόγραμμα προτείνει περπάτημα.','Leave these unchecked for walking.')}</small>
 </fieldset>
 ${field(tr('Λεπτά ανά προπόνηση','Minutes per session'),num('minutes',p.minutes,'min="5" max="120"'))}
 ${field(tr('Περιορισμός κίνησης','Movement limitation'),sel('limitation',p.limitation,limits()))}
 </div></section>
 </div><p id="form-error" role="alert" class="notice warn" tabindex="-1" hidden></p><div class="actions form-actions">
 <button class="button primary" type="submit">${icon('check')} ${tr('Δημιουργία πλάνου','Build my plan')}</button>
 ${btn(tr('Διαγραφή δεδομένων συσκευής','Delete device data'),'delete','','danger')}
 </div></form>`;
}
function mealPage(d){
 const library=d.book.filter(r=>!showOnlySafe||(!d.p.otherAllergy&&safeRecipe(r,d.p)));
 return `${title(tr('Πλάνο διατροφής','Meal plan'),tr('Γεύματα, μερίδες και διατροφική ανάλυση.','Meals, portions, and nutrition details.'),d.plan?btn(tr('Εκτύπωση','Print'),'print','','','print'):'')}${eligibility(d)}
 <div class="page-grid"><section class="card">${head(tr('Εβδομαδιαίο μενού','Weekly menu'),d.plan?dayNames()[day]:'')}${mealList(d,true)}${d.plan?`<p class="small muted field-note">${tr('Οι μερίδες είναι για ένα άτομο. Μαγείρεψε διπλή ποσότητα μόνο όταν το ίδιο γεύμα έχει προγραμματιστεί και την επόμενη ημέρα.','Portions are for one person. Cook tomorrow’s portion as well when the same meal is scheduled the next day.')}</p>`:''}</section>
 <section class="card">${head(tr('Βιβλιοθήκη συνταγών','Recipe library'),tr('Προβολή και αλλαγή συνταγών.','Reference portions and ingredient editing.'))}
 <div class="actions">${btn(showOnlySafe?tr('Όλες οι συνταγές','Show all for reference'):tr('Με βάση το προφίλ','Filter by profile'),'toggle-library','','compact')}</div>
 ${library.length?library.map(r=>`<article class="meal-row"><div class="meal-icon">${icon('fork')}</div><div><h3>${esc(pair(r.title))}</h3><p class="small muted">${r.time} ${tr('λεπτά','min')}${safeRecipe(r,d.p)?'':tr(' · εκτός προτιμήσεων ή αλλεργιών',' · outside preferences or allergy filters')}</p></div>${btn(tr('Προβολή','View'),'browse',`data-id="${r.id}"`,'compact')}</article>`).join(''):`<p class="small muted field-note">${tr('Δεν υπάρχουν συμβατές συνταγές με το ενεργό φίλτρο.','No matching recipes under the current filter.')}</p>`}</section></div>${printable(d)}`;
}
function groceryPage(d){
 const b=d.b;
 const needed=d.plan;
 const storeControl=sel('store',d.cfg.store,[['',tr('Διαθέσιμες τιμές','Suggested listing prices')],...b.stores.map(s=>[s,s])], 'id="store-select"');
 const actions=needed?btn(tr('Εξαγωγή CSV','Export CSV'),'export','','','download')+btn(tr('Εκτύπωση','Print'),'print','','','print'):'';
 const suggestion=needed?budgetSwap(d.plan,d.p,d.cfg):null;
 return `${title(tr('Λίστα αγορών','Grocery list'),tr('Ποσότητες, διαθέσιμα υλικά στο σπίτι και τιμές στην Ελλάδα.','Quantities, pantry stock, and grocery prices in Greece.'),actions)}
 ${needed?`<section id="checkout-summary" class="card stack" tabindex="-1">${head(tr('Κόστος εβδομάδας','Weekly cost'),d.p.region||tr('Ελλάδα · ηλεκτρονικές τιμές','Greece · online prices'))}
 <div class="list-pair">${stat(tr('Κόστος υλικών','Value of ingredients used'),b.ingredientKnown?eur(b.cost):'—',`${b.ingredientKnown}/${b.rows.length} ${tr('υλικά με τιμή','ingredients priced')}`,'fork')}${stat(b.complete?tr('Εκτίμηση στο ταμείο','Estimated checkout'):tr('Μερικό σύνολο','Partial checkout'),priceTag(b),priceHint(b),'bag')}</div>
 ${costPanel(d,false)}
 ${field(tr('Τιμές ανά κατάστημα','Price view'),storeControl)}
 <p class="small muted">${d.cfg.store?esc(d.cfg.store):tr('Οι τιμές μπορεί να προέρχονται από διαφορετικά καταστήματα.','Prices may come from different retailers.')}</p>
 ${suggestion?note(`<strong>${tr('Μια οικονομικότερη αλλαγή','A lower-cost swap')}</strong><p>${esc(dayNames()[suggestion.day])} · ${esc(pair(d.book.find(r=>r.id===suggestion.alternative.id).title))} · <strong>${tr(`${eur(-suggestion.delta)} λιγότερα`,`Save ${eur(-suggestion.delta)}`)}${suggestion.partial?tr(' στο μερικό σύνολο',' on the priced subtotal'):tr(' στο ταμείο',' at checkout')}</strong>. ${sign(suggestion.diff[0])}${fmt(suggestion.diff[0])} kcal, ${sign(suggestion.diff[1])}${fmt(suggestion.diff[1],1)} g ${tr('πρωτεΐνης','protein')}, ${sign(suggestion.diff[4])}${fmt(suggestion.diff[4],1)} g ${tr('ινών','fibre')}.</p>${btn(tr('Εφαρμογή αλλαγής','Apply swap'),'budget-swap','','compact')}`):''}
 <form id="pantry-form"><div class="grocery-list">${b.rows.map(rowMarkup).join('')}</div><div class="actions field-note"><button class="button primary" type="submit">${tr('Αποθήκευση αποθέματος','Save pantry')}</button></div></form></section>`:eligibility(d)}`
 +`<section class="card field-note">${head(tr('Τοπικές τιμές','Local prices'),tr('Αποθήκευσε ενημερωμένες τιμές για το δικό σου κατάστημα.','Save updated prices from your local retailer.'))}
 <div class="fields">${field(tr('Υλικό','Ingredient'),sel('price-food','lentils',Object.entries(foods).map(([id,f])=>[id,pair(f.name)]),'id="price-food"'))}<div class="actions">${btn(tr('Επεξεργασία τιμής','Edit price'),'price-current','','','edit')}</div></div>
 </section>${printable(d)}`;
}
function rowMarkup(r){
 const entry=r.entry, name=pair(foods[r.id].name), label=esc(name);
 const pack=entry?(entry.packLabel??`${fmt(entry.pack)} g`):'';
 const buy=r.need===0?tr('Δεν χρειάζεται','None needed'):entry?.loose?`${fmt(r.need)} g`:
 r.count!==null?`${r.count} × ${esc(pack)}`:`${fmt(r.need)} g`;
 const pantryLabel=tr('Στο σπίτι (g)','Pantry (g)');
 return `<article class="grocery-row" aria-label="${label}">
   <div class="grocery-product">
     <label class="check"><input type="checkbox" data-check="${r.id}" ${state.checked.includes(r.id)?'checked':''}><strong>${label}</strong></label>
     ${entry?`<div class="grocery-source small muted">
       <p>${esc(entry.store)}${entry.region?' · '+esc(entry.region):''} · ${eur(entry.price)} / ${esc(pack)} · ${eur(entry.price/entry.pack*1000)}/kg</p>
       ${entry.product?`<p>${esc(entry.product)}${entry.approximate?' · '+tr('κατά προσέγγιση βάρος','approximate weight'):''}</p>`:''}
       <p>${printDate(entry.date)}${entry.promo?' · '+tr('Προσφορά','Promotion'):''}${r.oldPrice?' · '+tr('Παλιά τιμή','Old price'):''}${r.unconfirmedPromo?' · '+tr('Ανεπιβεβαίωτη προσφορά','Unconfirmed promotion'):''}${entry.url?' · '+source(entry.url,tr('Πηγή','Source')):` · ${tr('Τοπική καταχώριση','Local entry')}`}</p>
     </div>`:`<p class="small muted">${tr('Λείπει η τιμή','Price missing')}</p>`}
     ${btn(tr('Αλλαγή τιμής','Edit price'),'price',`data-id="${r.id}"`,'compact')}
   </div>
   <div class="grocery-quantities">
     <div><span class="field-label">${tr('Χρειάζεσαι','Required')}</span><strong>${fmt(r.required)} g</strong></div>
     <label class="field"><span>${pantryLabel}</span><input aria-label="${pantryLabel} · ${label}" type="number" min="0" max="100000" step="1" value="${r.available||''}" placeholder="0" name="pantry-${r.id}" data-pantry="${r.id}"></label>
     <div><span class="field-label">${tr('Για αγορά','To buy')}</span><span>${buy}</span><strong>${r.cash===null?'—':eur(r.cash)}</strong></div>
     <div><span class="field-label">${tr('Περισσεύουν','Left over')}</span><strong>${fmt(r.left)} g</strong></div>
   </div>
 </article>`;
}
function activityPage(d){
 const venue=d.p.venue==='gym'?tr('Γυμναστήριο','Gym'):tr('Σπίτι','Home');
 return `${title(tr('Πλάνο άσκησης','Activity schedule'),venue,link(tr('Ρυθμίσεις άσκησης','Edit activity settings'),'profile','','edit'))}
 ${d.workouts.some(Boolean)?`<p class="muted small">${tr('Οι θερμίδες είναι εκτιμήσεις για όλη την προπόνηση, μαζί με τα διαλείμματα.','Calories are estimated for the full workout, including breaks.')}</p>
 <div class="page-grid">${d.workouts.map((w,i)=>`<section class="card">${head(dayNames()[i])}${workoutContent(w)}</section>`).join('')}</div>`:
 `<section class="card">${workoutContent(null)}</section>`}${printable(d)}`;
}
function progressPage(){
 const t=weightTrend(state.weights), sorted=Object.entries(state.weights).sort(([a],[b])=>b.localeCompare(a));
 const points=t.filter(x=>x.count>=2);
 const labels=points.map(x=>x.mean), lo=Math.min(...labels)-.3, hi=Math.max(...labels)+.3;
 return `${title(tr('Πρόοδος','Progress'),tr('Προαιρετικές καταγραφές βάρους στη συσκευή σου.','Optional weight check-ins kept on this device.'))}
 <div class="page-grid"><section class="card">${head(tr('Καταγραφή βάρους','Weight check-in'))}<form id="weight-form"><div class="fields">
 ${field(tr('Ημερομηνία','Date'),input('date',localDate(),'date',`required max="${localDate()}"`))}
 ${field(tr('Βάρος (kg)','Weight (kg)'),num('weight','','required min="30" max="350" step="0.1"'))}</div>
 <div class="actions form-actions"><button class="button primary" type="submit">${tr('Αποθήκευση','Save check-in')}</button></div></form>
 ${sorted.map(([date,w])=>`<div class="meal-row"><strong>${printDate(date)}</strong><span>${fmt(w,1)} kg</span>${btn(tr('Αφαίρεση','Remove'),'remove-weight',`data-id="${date}"`,'compact')}</div>`).join('')}</section>
 <section class="card">${head(tr('Εβδομαδιαίοι μέσοι όροι','Weekly averages'))}<p class="small muted">${tr('Προβάλλονται εβδομάδες με τουλάχιστον δύο καταγραφές. Καθημερινές διακυμάνσεις είναι αναμενόμενες.','Weeks need at least two check-ins. Daily weight fluctuations are expected.')}</p>
 ${points.length?`<div class="progress-points">${points.map(x=>`<div class="progress-line"><span>${printDate(x.date)}</span><div aria-hidden="true"><span style="width:${24+(x.mean-lo)/(hi-lo)*76}%"></span></div><strong>${fmt(x.mean,1)} kg</strong></div>`).join('')}</div>`:`<p>${tr('Πρόσθεσε δύο καταγραφές στην ίδια εβδομάδα για να αρχίσεις.','Add two check-ins within the same week to get started.')}</p>`}</section></div>`;
}
function printable(d,preview=false){
 if(!d.plan)return '';
 const plan=d.plan.map((meals,i)=>`<section><h2>${dayNames()[i]} · ${esc(nSummary(dayNutrition(meals,d.book)))}</h2><ul>${meals.map((m,j)=>`<li><strong>${names()[j]} — ${esc(pair(d.book.find(x=>x.id===m.id).title))}</strong> (${fmt(nutrients(m,d.book)[0])} kcal). ${ingredients(m,d.book).map(([id,g])=>esc(pair(foods[id].name))+' '+g+' g').join(', ')}</li>`).join('')}</ul>${workoutContent(d.workouts[i])}</section>`).join('');
 return `<article class="print-only${preview?' print-preview':''}"><h1>${tr('Πλάνο Υγείας · Εβδομαδιαίο πλάνο','Πλάνο Υγείας · Weekly plan')}</h1><p>${!state.profile||state.isDemo?tr('Δοκιμαστικό πλάνο','Demo plan'):tr('Προσωπικό πλάνο','Personal plan')}</p>${plan}<section><h2>${tr('Λίστα αγορών','Shopping list')} · ${priceTag(d.b)} (${priceHint(d.b)})</h2><ul>${d.b.rows.map(r=>`<li>${esc(pair(foods[r.id].name))} · ${r.count>0?`${r.count} × ${esc(r.entry.packLabel??fmt(r.entry.pack)+' g')}`:`${fmt(r.need)} g`} ${tr('για αγορά','to buy')} · ${r.cash===null?'—':eur(r.cash)}${r.stale?' *':''}</li>`).join('')}</ul>${d.b.stale?`<p>* ${tr('Παλιά ή μη επιβεβαιωμένη τιμή','Stale or unconfirmed price')}</p>`:''}</section></article>`;
}
function printPage(d){
 return `${title(tr('Προεπισκόπηση εκτύπωσης','Print preview'),'',link(tr('Επιστροφή','Back'),printFrom)+
 (d.plan?btn(tr('Εκτύπωση','Print'),'print-now','','primary','print'):''))}
 ${d.plan?printable(d,true):eligibility(d)}`;
}
function render(focus=false){
 const current=page(),d=data();
 document.documentElement.lang=lang?'en':'el';
 qs('.brand small').textContent=tr('Διατροφή & κίνηση','Food & movement');
 qs('.profile-icon').setAttribute('aria-label',tr('Προφίλ','Profile'));
 qs('.sidebar').setAttribute('aria-label',tr('Κεντρική πλοήγηση','Main navigation'));
 qs('#navigation').innerHTML=pageMenu().map(([id,label,i])=>`<a href="#${id}" class="nav-item" ${id===current?'aria-current="page"':''}>${icon(i)}<span>${label}</span></a>`).join('');
 qs('#side-note').innerHTML=`<strong>${icon('lock')} ${tr('Στη συσκευή σου','On your device')}</strong>${tr('Οι καταχωρίσεις μένουν στον browser σου.','Your entries stay in your browser.')}`;
 qs('#breadcrumb').innerHTML=`<span class="crumb-brand">Πλάνο Υγείας <span aria-hidden="true">/</span></span><strong>${pageMenu().find(([id])=>id===current)?.[1]??tr('Εκτύπωση','Print')}</strong>`;
 qs('#language').innerHTML=icon('globe')+tr('EN','ΕΛ');
 qs('#language').setAttribute('aria-label',tr('Switch to English','Αλλαγή στα Ελληνικά'));
 qs('.skip-link').textContent=tr('Μετάβαση στο περιεχόμενο','Skip to content');
 showStorageWarning();
 qs('#footer').textContent=tr('Οι καταχωρίσεις μένουν στη συσκευή σου.','Your entries stay on this device.');
 qs('#main').innerHTML=({dashboard,profile:profilePage,meals:mealPage,grocery:groceryPage,activity:activityPage,progress:progressPage,print:printPage})[current](d);
 document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
 if(current==='profile'){updateGoalFields();updateVenueFields();}
 if(focus){window.scrollTo(0,0);qs('#main').focus({preventScroll:true});}
}
function updateGoalFields(){
 const form=qs('#profile-form');
 if(!form)return;
 const mode=form.elements.goalMode.value, duration=form.elements.timeMode.value;
 for(const node of form.querySelectorAll('[data-goal]')) node.hidden=mode==='maintain'||(node.dataset.duration&&node.dataset.duration!==duration);
 const label=form.elements.goal.closest('label').querySelector('span');
 label.textContent=mode==='target'?tr('Βάρος-στόχος (kg)','Target weight (kg)'):tr('Κιλά προς απώλεια','Kilograms to lose');
}
function updateVenueFields(){
 const form=qs('#profile-form');
 for(const node of form.querySelectorAll('[data-venue]'))node.hidden=node.dataset.venue!==form.elements.venue.value;
}
const dialog=qs('#dialog');
function openDialog(titleText,body){
 dialog.scrollTop=0;
 dialog.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${esc(titleText)}</h2>${btn(tr('Κλείσιμο','Close'),'close','','compact')}</div>${body}`;
 if(!dialog.open) dialog.showModal();
 dialog.querySelector('[data-action="close"]').focus({preventScroll:true});
}
function recipeDialog(entry,d,allowEdit=true){
 const r=d.book.find(x=>x.id===entry.id), n=nutrients(entry,d.book);
 const safe=safeRecipe(r,d.p)&&!d.p.otherAllergy;
 openDialog(pair(r.title),`<p class="muted">${tr('Μία μερίδα','One portion')} · ${r.time} ${tr('λεπτά συνολικά','min total')} · ${r.active} ${tr('λεπτά ενεργής προετοιμασίας','min active prep')}</p>
 ${safe?'':textNotice(tr('Η συνταγή εμφανίζεται για αναφορά. Έλεγξε τους αποκλεισμούς του προφίλ σου.','This recipe is shown for reference. Check your profile exclusions.'),true)}
 <div class="checks">${n.map((v,i)=>`<span class="pill">${nutrientsName()[i]} ${fmt(v, i?1:0)} ${i?'g':'kcal'}</span>`).join('')}</div>
 <div class="table-wrap"><table><thead><tr><th>${tr('Υλικό','Ingredient')}</th><th>${tr('Βρώσιμη ποσότητα','Edible amount')}</th></tr></thead><tbody>${ingredients(entry,d.book).map(([id,g])=>`<tr><td>${source(foods[id].url,pair(foods[id].name))}<br><span class="small muted">${esc(pair(foods[id].state))}</span></td><td>${g} g</td></tr>`).join('')}</tbody></table></div>
 <h3 class="field-note">${tr('Προετοιμασία','Preparation')}</h3><p>${esc(pair(r.steps))}</p>
 ${r.items.lemon?`<p class="small muted">${tr('Το λεμόνι μετριέται χωρίς φλούδα ή κουκούτσια. Λιώσε τη σάρκα για το ντρέσινγκ.','Weigh lemon flesh without peel or seeds. Mash the flesh into the dressing.')}</p>`:''}
 ${allowEdit?btn(tr('Επεξεργασία συνταγής','Edit recipe'),'edit-recipe',`data-id="${r.id}"`,'','edit'):''}`);
}
function editRecipe(id,d){
 const r=d.book.find(x=>x.id===id);
 openDialog(tr('Επεξεργασία συνταγής','Edit recipe'),`<form id="recipe-form" data-id="${r.id}"><p class="small muted">${tr('Επεξεργάσου τα γραμμάρια των υπαρχόντων υλικών. Το πλάνο ξαναϋπολογίζεται μετά την αποθήκευση.','Edit the gram weights of existing ingredients. The weekly plan recalculates after saving.')}</p>
 <div class="fields">${Object.entries(r.items).map(([food,g])=>field(pair(foods[food].name)+' (g)',num(food,g,'required min="1" max="1200" step="1"'))).join('')}</div>
 <div class="actions form-actions"><button type="submit" class="button primary">${tr('Αποθήκευση','Save')}</button>${btn(tr('Επαναφορά αρχικής','Reset to original'),'reset-recipe',`data-id="${id}"`)}</div></form>`);
}
function swapDialog(i,selectedDay,d){
 const alternatives=optionsFor(d.plan,selectedDay,i,d.p,d.book);
 const old=d.plan[selectedDay][i], oldN=nutrients(old,d.book);
 openDialog(tr('Αλλαγή γεύματος','Swap meal'),alternatives.length?alternatives.map(alt=>{
  const r=d.book.find(x=>x.id===alt.id), n=nutrients(alt,d.book);
  const newBasket=basket(d.plan.with(selectedDay,d.plan[selectedDay].with(i,alt)),d.cfg);
  const delta=newBasket.total-d.b.total;
  return `<div class="meal-row"><div class="meal-icon">${icon('fork')}</div><div><h3>${esc(pair(r.title))}</h3>
   <span class="small muted">${nSummary(n)} · ${sign(n[0]-oldN[0])}${fmt(n[0]-oldN[0])} kcal${d.b.complete&&newBasket.complete&&(!d.cfg.store||newBasket.stores.includes(d.cfg.store))?` · ${tr('ταμείο','checkout')} ${sign(delta)}${eur(delta)}`:''}</span></div>
   ${btn(tr('Επιλογή','Choose'),'apply-swap',`data-id="${alt.id}" data-slot="${i}" data-day-index="${selectedDay}"`,'compact')}</div>`;
 }).join(''):textNotice(tr('Δεν υπάρχει άλλη συμβατή συνταγή για αυτό το γεύμα.','There is no other matching recipe for this meal.')));
}
function priceDialog(id){
 const current=Object.hasOwn(state.prices,id)?state.prices[id]:prices[id]?.[0];
 openDialog(pair(foods[id].name),`<form id="price-form" data-id="${id}"><div class="fields">
 ${field(tr('Τιμή (€)','Price (€)'),num('price',current?.price,'required min="0" max="1000" step="0.01"'))}
 ${field(tr('Ποσότητα όπως πωλείται (g)','As-sold weight (g)'),num('pack',current?.pack??1000,'required min="1" max="50000" step="1"'))}
 ${field(tr('Κατάστημα','Retailer'),input('store',current?.store,'text','required maxlength="80"'))}
 ${field(tr('Περιοχή (προαιρετική)','Region (optional)'),input('region',current?.region,'text','maxlength="70"'))}
 ${field(tr('Ημερομηνία ελέγχου','Date checked'),input('date',current?.date??localDate(),'date',`required max="${localDate()}"`))}
 ${field(tr('Πηγή (προαιρετική)','Source URL (optional)'),input('url',current?.url,'url','maxlength="400"'))}
 ${field(tr('Βρώσιμο ποσοστό (%)','Edible percentage (%)'),num('yield',100*(current?.yield??foods[id].yield??1),'required min="1" max="100" step="0.1"'))}
 ${field(tr('Λήξη προσφοράς (προαιρετική)','Promotion expires (optional)'),input('until',current?.until,'date'))}
 </div><div class="checks">${check('loose',tr('Χύμα / με το κιλό','Sold loose / by weight'),current?.loose)}${check('promo',tr('Προσφορά','Promotion'),current?.promo)}</div>
 <p class="notice warn" id="price-error" role="alert" tabindex="-1" hidden></p><div class="actions form-actions">
 <button class="button primary" type="submit">${tr('Αποθήκευση τιμής','Save price')}</button>
 ${btn(tr('Χωρίς διαθέσιμη τιμή','Mark price unavailable'),'price-missing',`data-id="${id}"`)}
 ${btn(tr('Τιμή καταλόγου','Restore snapshot price'),'reset-price',`data-id="${id}"`)}
 </div></form>`);
}
function saveProfile(p,isDemo=false){
 state.profile=p;
 state.isDemo=isDemo;
 state.today=localDate();
 state.plan=null;
 state.store='';
 state.checked=[];
 day=todayIndex();
 showOnlySafe=true;
 save();
 go('dashboard');
}
function getProfile(form){
 const data=new FormData(form);
 const string=k=>String(data.get(k)??'').trim();
 const number=k=>string(k)?Number(string(k)):NaN;
 return {...demo,...Object.fromEntries(['goalMode','timeMode','date','coef','region','activity','diet','level','venue','equipment','gymStrength','limitation'].map(k=>[k,string(k)])),
 ...Object.fromEntries(['age','height','weight','goal','weeks','cook','minutes'].map(k=>[k,number(k)])),
 budget:string('budget')?number('budget'):null,
 ...Object.fromEntries(['pregnancy','ed','medical','otherAllergy','batch'].map(k=>[k,data.has(k)])),
 gymCardio:data.getAll('gymCardio'),
 allergens:data.getAll('allergens')};
}
function applyPlan(plan,focusSelector){
 const before=new Map(data().b.rows.map(row=>[row.id,row.need]));
 state.plan=plan;
 const after=data().b.rows;
 state.checked=state.checked.filter(id=>after.some(row=>row.id===id&&row.need===before.get(id)));
 save();
 if(dialog.open)dialog.close();
 render();
 (qs(focusSelector)??qs('#main')).focus();
 toast(tr('Το πλάνο ενημερώθηκε.','Plan updated.'));
}
function setPrice(id,value){
 if(value===undefined) delete state.prices[id];
 else state.prices[id]=value;
 save();
 dialog.close();
 render();
 (qs(`[data-action="price"][data-id="${id}"]`)??qs('[data-action="price-current"]')).focus();
 toast(tr('Η τιμή ενημερώθηκε.','Price updated.'));
}
function exportGrocery(d){
 const row=values=>values.map(v=>{
  const string=String(v);
  const guarded=/^[\t\r\n]|^\s*[=+@\-＝＋＠－]/u.test(string)?"'"+string:string;
  return '"'+guarded.replaceAll('"','""')+'"';
 }).join(';');
 const lines=[row(tr(['Υλικό','Απαιτείται (g)','Στο σπίτι (g)','Απομένει για αγορά (g)','Συσκευασίες','Εκτίμηση (€)','Κατάστημα','Έλεγχος','Κατάσταση','Πηγή'],['Ingredient','Required (g)','Pantry (g)','Net to buy (g)','Packs','Estimate (€)','Retailer','Date checked','Status','Source'])),
 ...d.b.rows.map(r=>row([pair(foods[r.id].name),r.required,r.available,r.need,r.count??'',r.cash??'',r.entry?.store??'',r.entry?.date??'',r.stale?tr('Παλιά / μη επιβεβαιωμένη','Stale / unconfirmed'):r.entry?'':tr('Μη διαθέσιμη','Unavailable'),r.entry?.url??'']))];
 const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');
 a.href=url;
 a.download='plano-ygeias-groceries.csv';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function deleteDeviceData(){
 try { localStorage.removeItem(storageKey); }
 catch {
  storageWarning='delete';
  showStorageWarning();
  qs('#delete-error').textContent=storageMessage();
  return;
 }
 resetDeviceView();
 toast(tr('Τα δεδομένα διαγράφηκαν.','Your data was deleted.'));
}
function resetDeviceView(){
 state=emptyState();
 lastPlan=lastPlanKey=undefined;
 lang=0;
 day=todayIndex();
 showOnlySafe=true;
 printFrom='dashboard';
 storageWarning='';
 if(dialog.open) dialog.close();
 go('dashboard');
}
const actions={
 day:el=>{day=Number(el.dataset.day);render();qs(`[data-day="${day}"]`)?.focus();},
 close:()=>dialog.close(),
 recipe:(el,d)=>recipeDialog(d.plan[Number(el.dataset.dayIndex)][Number(el.dataset.slot)],d),
 browse:(el,d)=>recipeDialog({id:el.dataset.id,scale:1},d),
 'toggle-library':()=>{showOnlySafe=!showOnlySafe;render();},
 'edit-recipe':(el,d)=>editRecipe(el.dataset.id,d),
 'reset-recipe':el=>{delete state.edits[el.dataset.id];state.plan=null;state.store='';state.checked=[];save();dialog.close();render();},
 swap:(el,d)=>swapDialog(Number(el.dataset.slot),Number(el.dataset.dayIndex),d),
 'apply-swap':(el,d)=>{
  const i=Number(el.dataset.slot), selectedDay=Number(el.dataset.dayIndex);
  const candidate=optionsFor(d.plan,selectedDay,i,d.p,d.book).find(r=>r.id===el.dataset.id);
  if(candidate)applyPlan(d.plan.with(selectedDay,d.plan[selectedDay].with(i,candidate)),`[data-action="swap"][data-slot="${i}"]`);
 },
 'budget-swap':(_el,d)=>{const candidate=budgetSwap(d.plan,d.p,d.cfg);if(candidate)applyPlan(candidate.next,'#checkout-summary');},
 price:el=>priceDialog(el.dataset.id),
 'price-current':()=>priceDialog(qs('#price-food').value),
 'price-missing':el=>setPrice(el.dataset.id,null),
 'reset-price':el=>setPrice(el.dataset.id,undefined),
 extend:el=>saveProfile({...profile(),weeks:Number(el.dataset.weeks),timeMode:'weeks'},state.isDemo),
 maintain:()=>saveProfile({...profile(),goalMode:'maintain'},state.isDemo),
 demo:()=>saveProfile({...demo},true),
 print:()=>{printFrom=page();go('print');},
 'print-now':()=>window.print(),
 export:(_el,d)=>exportGrocery(d),
 'remove-weight':el=>{delete state.weights[el.dataset.id];save();render();},
 delete:()=>openDialog(tr('Διαγραφή δεδομένων','Delete data'),`<p>${tr('Θα διαγραφούν το προφίλ, οι καταγραφές, οι τιμές και οι αλλαγές σε αυτή τη συσκευή.','This removes your profile, check-ins, prices and edits from this device.')}</p><p id="delete-error" role="alert"></p>${btn(tr('Διαγραφή','Delete'),'confirm-delete','','danger')}`),
 'confirm-delete':deleteDeviceData,
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');
 if(e.target.closest('.skip-link')){
  e.preventDefault();
  qs('#main').focus();
 }else if(el){
  const name=el.dataset.action;
  if(Object.hasOwn(actions,name)) actions[name](el,data());
 }else if(e.target.closest('#language')){
   lang=1-lang;
   state.lang=lang;
   save();
   render();
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.name==='goalMode'||el.name==='timeMode')updateGoalFields();
 if(el.name==='venue')updateVenueFields();
 if(el.closest('#profile-form'))el.removeAttribute('aria-invalid');
 if(el.id==='store-select'){state.store=el.value;save();render();qs('#store-select').focus();}
 if(el.dataset.check){
  state.checked=state.checked.filter(id=>id!==el.dataset.check);
  if(el.checked)state.checked.push(el.dataset.check);
  save();
 }
});
document.addEventListener('submit',event=>{
 event.preventDefault();
 const form=event.target, fields=new FormData(form);
 if(form.id==='profile-form'){
  const p=getProfile(form), errors=validate(p);
  form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  if(errors.length){
    const names=errors.map(id=>form.elements[id].closest('label')?.querySelector('span')?.textContent??id);
    const box=qs('#form-error');
    box.hidden=false;
    box.textContent=tr('Έλεγξε τις τιμές και συμπλήρωσε τα πεδία ', 'Check the values and complete the fields ')+names.join(', ')+'.';
    errors.forEach(id=>form.elements[id].setAttribute('aria-invalid','true'));
    box.focus();
    return;
  }
  saveProfile(p);
 }
 if(form.id==='pantry-form'){
  for(const [field,value] of fields) if(field.startsWith('pantry-')&&Object.hasOwn(foods,field.slice(7))) state.pantry[field.slice(7)]=Number(value)||0;
  save();render();qs('#pantry-form button[type=submit]').focus();toast(tr('Το απόθεμα ενημερώθηκε.','Pantry updated.'));
 }
 if(form.id==='weight-form'){
  const date=String(fields.get('date')), weight=Number(fields.get('weight'));
  if(!Number.isFinite(dayNumber(date))||date>localDate()||!Number.isFinite(weight)||weight<30||weight>350)return;
  state.weights[date]=weight;
  save();render();qs('#weight-form [name=weight]').focus();toast(tr('Η μέτρηση αποθηκεύτηκε.','Check-in saved.'));
 }
 if(form.id==='recipe-form'){
  const id=form.dataset.id;
  state.edits[id]={items:Object.fromEntries([...fields].map(([food,value])=>[food,Number(value)]))};
  state.plan=null;
  state.store='';
  state.checked=[];
  save();dialog.close();render();toast(tr('Η συνταγή ενημερώθηκε.','Recipe updated.'));
 }
 if(form.id==='price-form'){
  const value=k=>String(fields.get(k)??'').trim();
  const entry=priceOverride({price:Number(value('price')),pack:Number(value('pack')),date:value('date'),until:value('until'),
    store:value('store'),region:value('region'),url:value('url'),loose:fields.has('loose'),promo:fields.has('promo'),yield:Number(value('yield'))/100});
  if(!entry){
    const box=qs('#price-error');
    box.textContent=tr('Έλεγξε την τιμή, την ποσότητα, την ημερομηνία και τον προαιρετικό σύνδεσμο HTTP ή HTTPS.','Check the price, quantity, date and optional HTTP or HTTPS link.');
    box.hidden=false;
    box.focus();
    return;
  }
  setPrice(form.dataset.id,entry);
 }
});
day=todayIndex();
window.addEventListener('storage',event=>{
 if(event.storageArea===localStorage&&(event.key===storageKey||event.key===null)&&event.newValue===null) resetDeviceView();
});
window.addEventListener('hashchange',()=>render(true));
render();
