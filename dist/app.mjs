import { foods, nutritionSource, ingredientYieldSource } from './foods.mjs';
import { recipes } from './recipes.mjs';
import { prices } from './prices.mjs';
import { demo, slots, localDate, dayNumber, validate, estimate, makePlan, basket, ingredients, nutrients,
 dayNutrition, optionsFor, budgetSwap, exercise, weightTrend, safeRecipe } from './engine.mjs';

const key='plano-ygeias-v1';
const clean=()=>({lang:0,profile:null,plan:null,today:localDate(),pantry:{},prices:{},edits:{},weights:{},store:'',checked:[],isDemo:false});
let state=clean();
try { const saved=localStorage.getItem(key); if(saved) state={...state,...JSON.parse(saved)}; } catch {}
let lang=state.lang, day=0, banner='', showOnlySafe=true;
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
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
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
 ['dashboard',tr('Επισκόπηση','Overview'),'home'],['meals',tr('Διατροφή','Meal plan'),'fork'],
 ['grocery',tr('Λίστα αγορών','Groceries'),'bag'],['activity',tr('Άσκηση','Activity'),'walk'],
 ['progress',tr('Πρόοδος','Progress'),'trend'],['profile',tr('Προφίλ & στόχος','Profile & goal'),'user'],
 ['methods',tr('Πώς υπολογίζουμε','How it works'),'info']
];
const page=()=>pageMenu().some(([id])=>location.hash==='#'+id)?location.hash.slice(1):'dashboard';
const profile=()=>state.profile??demo;
const planBook=()=>recipes.map(r=>state.edits[r.id]?{...r,...state.edits[r.id]}:r);
let lastPlan, lastPlanKey;
const data=()=>{
 const p=profile(), e=estimate(p,state.today), book=planBook();
 const planKey=JSON.stringify([p,state.today,state.edits]);
 if(!state.plan&&planKey!==lastPlanKey){lastPlan=makePlan(p,e,book);lastPlanKey=planKey;}
 const plan=state.plan??lastPlan;
 const cfg={book,pantry:state.pantry,overrides:state.prices,region:p.region,store:state.store};
 const b=basket(plan,cfg);
 return {p,e,plan,b,book,cfg,workouts:exercise(p,e)};
};
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{banner=tr('Ο browser δεν επιτρέπει την αποθήκευση.','This browser is blocking local storage.');}};
let toastTimer;
function toast(message){clearTimeout(toastTimer);qs('#toast').textContent=message;toastTimer=setTimeout(()=>{qs('#toast').textContent='';},3600);}
const go=id=>page()===id?render(true):location.hash=id;
const btn=(text,action,identity='',cls='',symbol='')=>`<button class="button ${cls}" type="button" data-action="${action}" ${identity}>${symbol?icon(symbol):''}${esc(text)}</button>`;
const link=(text,href,cls='',symbol='')=>`<a class="button ${cls}" href="#${href}">${symbol?icon(symbol):''}${esc(text)}</a>`;
const source=(url,label)=>`<a class="source-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const note=(txt,warn=false)=>`<div class="notice${warn?' warn':''}">${txt}</div>`;
const textNotice=(txt,warn=false)=>note(esc(txt),warn);
const title=(name,sub='',actions='',eyebrow='')=>`<div class="intro"><div>${eyebrow?`<p class="eyebrow">${icon('calendar')} ${esc(eyebrow)}</p>`:''}<h1>${esc(name)}</h1>${sub?`<p class="muted">${esc(sub)}</p>`:''}</div>${actions?`<div class="actions">${actions}</div>`:''}</div>`;
const head=(name,sub='',actions='')=>`<div class="section-head"><div><h2>${esc(name)}</h2>${sub?`<p class="muted small">${esc(sub)}</p>`:''}</div>${actions}</div>`;
const stat=(label,value,sub,symbol)=>`<div class="stat"><div class="stat-icon">${icon(symbol)}</div><div><span class="label">${esc(label)}</span><strong>${esc(value)}</strong><p>${esc(sub)}</p></div></div>`;
const priceTag=(b)=>b.needed===0?eur(0):b.cashKnown===0?'—':eur(b.total);
const priceHint=(b)=>b.complete?tr('Εκτιμώμενο σύνολο','Estimated total'):tr(`Μερικό σύνολο · ${b.cashKnown}/${b.needed} είδη`,`Partial total · ${b.cashKnown}/${b.needed} items`);
const nSummary=n=>`${fmt(n[0])} kcal · ${fmt(n[1],1)} g ${tr('πρωτεΐνης','protein')} · ${fmt(n[4],1)} g ${tr('ινών','fibre')}`;

const reasons={
 age:['Το δοκιμαστικό εργαλείο δίνει εξατομικευμένα πλάνα μόνο στις ηλικίες 20–65.','This prototype personalizes plans only for ages 20–65.'],
 pregnancy:['Η εγκυμοσύνη και ο θηλασμός απαιτούν εξατομικευμένη φροντίδα.','Pregnancy and breastfeeding require individual care.'],
 ed:['Για ιστορικό διατροφικής διαταραχής προτίμησε υποστήριξη από κατάλληλο επαγγελματία.','For an eating-disorder history, seek support from a qualified professional.'],
 medical:['Η κατάσταση ή η αγωγή που δήλωσες χρειάζεται αξιολόγηση από επαγγελματία υγείας.','The condition or medication you reported needs review by a health professional.'],
 target:['Το βάρος-στόχος πέφτει κάτω από το όριο αναφοράς για χαμηλό ΔΜΣ ενηλίκων.','Your target is below the adult underweight BMI screening threshold.'],
 bmi:['Οι αυτόματοι στόχοι απώλειας ενεργοποιούνται από ΔΜΣ 25 και άνω. Όταν είναι κατάλληλο, μπορείς να επιλέξεις συντήρηση.','Automated weight-loss goals are available from BMI 25. A maintenance goal may be an option.'],
 allergy:['Η βιβλιοθήκη δεν μπορεί να ελέγξει την αλλεργία ή τη διατροφική ανάγκη που δήλωσες.','The recipe library cannot check the allergy or dietary requirement you reported.'],
 coefficient:['Χρειάζεται συντελεστής για την εκτίμηση θερμίδων. Μπορείς να περιηγηθείς στη βιβλιοθήκη χωρίς αυτόν.','A coefficient is needed for calorie estimates. You can browse the library without it.'],
 intake:['Η εκτίμηση πέφτει σε επίπεδο που απαιτεί επαγγελματική επίβλεψη.','The estimate falls into a range that requires specialist supervision.'],
};
function eligibility(d){
 const {e,p,plan}=d;
 if(e.reasons.length){
   const messages=e.reasons.map(code=>`<li>${esc(pair(reasons[code]))}</li>`).join('');
   return note(`<strong>${tr('Εξατομικευμένο πλάνο σε παύση','Personalized plan paused')}</strong><ul>${messages}</ul><div class="actions">${link(tr('Επεξεργασία προφίλ','Edit profile'),'profile')}${link(tr('Υπολογισμοί & πηγές','Methods & resources'),'methods')}${p.goalMode!=='maintain'&&e.reasons.every(x=>['target','bmi','intake'].includes(x))&&e.bmi>=18.5?btn(tr('Επιλογή συντήρησης','Choose maintenance'),'maintain'):''}</div>`,true);
 }
 if(e.borderline)return note(`<strong>${tr('Ο ζητούμενος ρυθμός είναι πολύ γρήγορος για αυτό το εργαλείο.','The requested pace is too fast for this tool.')}</strong><p>${tr(`Δοκίμασε τουλάχιστον ${e.minimumWeeks} εβδομάδες για να πέσεις κάτω από το όριο 0,9 kg ανά εβδομάδα. Η ημερομηνία επίτευξης παραμένει αβέβαιη.`,`Try at least ${e.minimumWeeks} weeks to meet the 0.9 kg/week limit. The actual completion date remains uncertain.`)}</p><div class="actions">${btn(tr('Χρήση μεγαλύτερης διάρκειας','Use a longer timeline'),'extend',`data-weeks="${e.minimumWeeks}"`)}${btn(tr('Επιλογή συντήρησης','Choose maintenance'),'maintain')}</div>`,true);
 if(!plan)return textNotice(tr('Οι επιλογές μαγειρέματος και διατροφής δεν αφήνουν πλήρες εβδομαδιαίο πλάνο στο διαθέσιμο μενού. Μπορείς να αλλάξεις τον χρόνο προετοιμασίας ή να περιηγηθείς στις διαθέσιμες συνταγές.','The cooking and food preferences leave no complete week in this recipe library. You can edit active cooking time or browse the available recipes.'),true);
 return '';
}
const chooser=()=>`<div class="day-picker" role="group" aria-label="${tr('Ημέρα πλάνου','Plan day')}">${days().map((d,i)=>`<button type="button" data-action="day" data-day="${i}" aria-pressed="${i===day}" aria-label="${dayNames()[i]}">${d}</button>`).join('')}</div>`;
function mealList(d,swaps=false){
 if(!d.plan)return `<p class="muted">${tr('Τα γεύματα εμφανίζονται εδώ όταν υπάρχει διαθέσιμο πλάνο.','Meals appear here when a personalized plan is available.')}</p>${link(tr('Βιβλιοθήκη συνταγών','Recipe library'),'meals')}`;
 const selected=d.plan[day], n=dayNutrition(selected,d.book);
 return `${chooser()}<div class="small muted">${n.map((v,i)=>`${nutrientsName()[i]} ${fmt(v,i?1:0)} ${i?'g':'kcal'}`).join(' · ')}</div>${selected.map((m,i)=>{
  const r=d.book.find(x=>x.id===m.id);
  const leftover=day>0&&d.plan[day-1][i].id===m.id&&d.p.batch&&[1,2].includes(i);
  return `<article class="meal-row"><div class="meal-icon">${icon(['sun','fork','moon','leaf'][i])}</div><div><span class="meal-caption">${names()[i]}${leftover?tr(' · από προετοιμασία',' · batch-prep option'):''}</span><h3>${esc(pair(r.title))}</h3><p class="muted small">${r.time} ${tr('λεπτά','min')}${r.items.chickpeas?tr(' + μούλιασμα',' + soaking'):''}</p></div><div class="meal-meta"><small>${fmt(nutrients(m,d.book)[0])} kcal</small>${btn(tr('Συνταγή','Recipe'),'recipe',`data-slot="${i}"`,'compact')}${swaps?btn(tr('Αλλαγή','Swap'),'swap',`data-slot="${i}"`,'compact'):''}</div></article>`;
 }).join('')}`;
}
function costPanel(d){
 const b=d.b,p=d.p;
 const budget=p.budget;
 if(!d.plan)return `<p class="muted">${tr('Η λίστα υπολογίζεται από τα γεύματα της εβδομάδας.','The list is calculated from the week’s meals.')}</p>`;
 const knownOver=budget!==null&&b.total>budget;
 const definitive=b.complete&&b.stale===0;
 const bar=budget!==null?(budget===0?(b.total>0?100:0):Math.min(100,b.total/budget*100)):0;
 return `<div class="cost-number">${priceTag(b)} ${budget!==null?`<span class="muted small">/ ${eur(budget)}</span>`:''}</div>
 ${budget!==null?`<div class="cost-progress${knownOver?' over':''}" aria-hidden="true"><span style="width:${bar}%"></span></div>`:''}
 <p class="small muted">${priceHint(b)}${b.stale?tr(` · ${b.stale} παλιές ή μη επιβεβαιωμένες τιμές`,` · ${b.stale} stale or unconfirmed prices`):''}</p>
 ${budget!==null?`<p class="small">${knownOver?tr(`Πάνω από τον προϋπολογισμό κατά ${eur(b.total-budget)} με τις διαθέσιμες τιμές.`,`Over budget by ${eur(b.total-budget)} at the listed prices.`):definitive?tr(`Περιθώριο ${eur(budget-b.total)}.`,`${eur(budget-b.total)} below budget.`):tr('Το τελικό ποσό μπορεί να διαφέρει.','The final spend may vary.')}</p>`:''}`;
}
const dateLabel=()=>new Intl.DateTimeFormat(locale(),{weekday:'long',day:'numeric',month:'long'}).format(new Date());
function workoutContent(w,expanded=true){
 if(!w)return `<p class="muted">${tr('Για εξατομικευμένη άσκηση χρειάζεται επαγγελματική καθοδήγηση με τα στοιχεία που δήλωσες.','Your answers indicate that personalized exercise needs professional guidance.')}</p>`;
 if(w.type==='rest')return `<div class="exercise-box"><strong>${tr('Ημέρα ανάπαυσης','Rest day')}</strong><br><span class="small">${tr('Προαιρετικά, ήπια κίνηση εφόσον σου είναι άνετη.','Optional gentle movement if it feels comfortable.')}</span></div>`;
 const strength=w.type==='strength';
 const label=strength?tr('Ενδυνάμωση στο σπίτι','Strength at home'):w.gentle?tr('Ήπια κίνηση','Gentle movement'):tr('Περπάτημα','Walking');
 const moves=w.gentle?tr(['Καθιστές εκτάσεις γονάτου','Πιέσεις σε τοίχο, αν είναι άνετες','Καθιστές κινήσεις ώμων'],['Seated knee extensions','Wall presses if comfortable','Seated shoulder movements']):tr(
 ['Κάθισμα και σήκωμα από καρέκλα','Πιέσεις σε τοίχο',w.equipment==='band'?'Κωπηλατική με λάστιχο':w.equipment==='weights'?'Κωπηλατική με ελαφρύ βάρος':'Κινήσεις χεριών σε σχήμα W'],
 ['Chair sit-to-stand','Wall push-ups',w.equipment==='band'?'Resistance-band rows':w.equipment==='weights'?'Light dumbbell rows':'Standing W raises']);
 const time=strength?tr(`Έως ${w.time} λεπτά μαζί με διαλείμματα`,`Up to ${w.time} minutes including rests`):tr(`${w.time} λεπτά`,`${w.time} minutes`);
 return `<div class="exercise-box"><strong>${esc(label)}</strong><br><span class="small">${esc(time)} · ${strength?tr('Ελεγχόμενες κινήσεις','Controlled effort'):tr('Ρυθμός με άνετη ομιλία','Pace that allows conversation')}</span></div>${expanded?(strength?`<ol class="workout-list">${moves.map(x=>`<li>${esc(x)} · ${w.sets} × ${w.reps}</li>`).join('')}</ol><p class="small muted">${tr('Ξεκίνα με λιγότερες επαναλήψεις ή στήριξη σε σταθερή καρέκλα. Κάνε παύση αν νιώσεις πόνο.','Start with fewer reps or use a stable chair for support. Stop if you feel pain.')}</p>`:`<p class="small muted">${w.gentle?tr('Δοκίμασε σύντομα διαστήματα σε επίπεδο χώρο ή καθιστή κίνηση.','Try short bouts on level ground or seated movement.'):tr('Μπορείς να χωρίσεις τον χρόνο σε μικρότερα διαστήματα ή να ξεκινήσεις με πιο αργό ρυθμό.','Split the time into shorter bouts or begin at a slower pace.')}</p>`):''}`;
}
function dashboard(d){
 const {p,e,plan,b,workouts}=d;
 return `${title(tr('Το πλάνο σου','Your plan'),tr('Διατροφή, κίνηση και αγορές για την εβδομάδα.','Meals, movement, and groceries for your week.'),link(tr('Επεξεργασία στόχου','Edit goal'),'profile','','edit')+(plan?btn(tr('Εκτύπωση','Print'),'print','','','print'):''),dateLabel())}
 <section class="hero"><div class="hero-text"><span class="pill">${icon(state.profile&&!state.isDemo?'leaf':'info')} ${state.profile&&!state.isDemo?tr('Το προφίλ σου','Your profile'):tr('Δοκιμαστικό προφίλ','Demo profile')}</span><h2>${tr('Η εβδομάδα σου, με σχέδιο.','A plan for your week.')}</h2><p>${tr('Μεσογειακά γεύματα, άσκηση στον ρυθμό σου και εκτίμηση για το καλάθι σου.','Mediterranean meals, workouts at your pace, and a grocery budget you can see.')}</p>${state.profile?link(tr('Δες το πλάνο γευμάτων','View meal plan'),'meals','accent','fork'):btn(tr('Δημιούργησε το πλάνο σου','Create your plan'),'new-profile','','accent','user')}</div></section>
 ${eligibility(d)}
 <section class="metrics" aria-label="${tr('Σύνοψη','Summary')}">
 ${stat(tr('Θερμίδες έναρξης','Starting intake'),e.start===null||e.borderline?'—':`${fmt(e.start)} kcal`,e.maintenance===null?tr('Απαιτείται εκτίμηση','Estimate unavailable'):tr(`Συντήρηση ~${fmt(e.maintenance)} kcal`,`Maintenance ~${fmt(e.maintenance)} kcal`),'fire')}
 ${stat(tr('Ζητούμενος ρυθμός','Requested pace'),e.mode==='maintain'?tr('Συντήρηση','Maintenance'):e.pace===null?'—':`${fmt(e.pace,2)} kg`,e.mode==='maintain'?tr('Σταθερό βάρος','Stable weight'):tr('ανά εβδομάδα · στόχος','per week · goal'),'target')}
 ${stat(tr('Κίνηση εβδομάδας','Weekly movement'),workouts.some(Boolean)?`${workouts.filter(w=>w&&w.type!=='rest').length} ${tr('ημέρες','days')}`:'—',tr('Περπάτημα & ενδυνάμωση','Walking and strength'),'walk')}
 ${stat(tr('Εκτίμηση ταμείου','Checkout estimate'),plan?priceTag(b):'—',plan?priceHint(b):tr('Με εβδομαδιαίο πλάνο','With a weekly plan'),'bag')}
 </section>
 ${state.profile&&e.mode==='loss'&&e.pace!==null?`<p class="small muted">${esc(tr(`Βάρος-στόχος ${fmt(e.target,1)} kg · ${fmt(e.weeks,1)} εβδομάδες · Η ημερομηνία επίτευξης δεν εκτιμάται.`,`Goal weight ${fmt(e.target,1)} kg · ${fmt(e.weeks,1)} weeks · Completion date unavailable.`))}</p>`:''}
 <div class="dashboard-grid"><section class="card">${head(tr('Γεύματα ημέρας','Daily meals'),dayNames()[day],link(tr('Μενού','Menu'),'meals','compact'))}${mealList(d)}</section>
 <div class="stack"><section class="card">${head(tr('Η κίνηση της ημέρας','Today’s movement'),dayNames()[day],link(tr('Πρόγραμμα','Schedule'),'activity','compact'))}${workoutContent(workouts[day],false)}</section>
 <section class="card">${head(tr('Προϋπολογισμός αγορών','Grocery budget'),p.region||tr('Ελλάδα','Greece'),link(tr('Λίστα','List'),'grocery','compact'))}${costPanel(d)}</section></div></div>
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
const limits=()=>[['none',tr('Καμία','None')],['low',tr('Προτιμώ ήπια κίνηση','Prefer low impact')],['review',tr('Χρειάζομαι προσαρμογή για πόνο ή περιορισμό','Pain or a limitation that needs adaptation')]];
function profilePage(){
 const p=state.profile??{...demo,age:'',height:'',weight:'',goal:'',coef:'',region:'',budget:null,activity:'seated',equipment:'none'};
 return `${title(tr('Προφίλ & στόχος','Profile & goal'),tr('Όσα χρειάζονται για να προσαρμοστεί το πλάνο σου.','Set your preferences and build your week.'),btn(tr('Φόρτωση δοκιμής','Load demo'),'demo'))}
 ${banner?textNotice(banner,true):''}
 <form id="profile-form" novalidate><div class="page-grid">
 <section class="card">${head(tr('Τα στοιχεία σου','Your details'))}<div class="fields">
 ${field(tr('Ηλικία (έτη)','Age (years)'),num('age',p.age,'min="1" max="120"'))}
 ${field(tr('Ύψος (cm)','Height (cm)'),num('height',p.height,'step="any"'))}
 ${field(tr('Τρέχον βάρος (kg)','Current weight (kg)'),num('weight',p.weight,'step="any"'))}
 ${field(tr('Συντελεστής εξίσωσης','Equation coefficient'),sel('coef',p.coef,[['',tr('Παράλειψη','Skip')],['female',tr('Γυναικείος','Female')],['male',tr('Ανδρικός','Male')]]),tr('Η εξίσωση Mifflin–St Jeor χρησιμοποιεί διαφορετική σταθερά. Μπορείς να παραλείψεις αυτό το πεδίο και να δεις γενικές συνταγές.','Mifflin–St Jeor uses a different constant. Skip this to browse general recipes without calorie estimates.'))}
 ${field(tr('Ταυτότητα φύλου (προαιρετική)','Gender identity (optional)'),input('gender',p.gender,'text','maxlength="60"'),tr('Χρησιμοποιείται μόνο ως προαιρετικό στοιχείο προφίλ.','Used only as an optional profile detail.'))}
 ${field(tr('Πόλη ή περιοχή (προαιρετική)','City or region (optional)'),input('region',p.region,'text','maxlength="70" placeholder="Αττική"'))}
 ${field(tr('Συνήθης καθημερινή κίνηση','Usual daily activity'),sel('activity',p.activity,[['seated',tr('Κυρίως καθιστική','Mostly seated')],['light',tr('Λίγη καθημερινή κίνηση','Light daily movement')],['moderate',tr('Μέτρια καθημερινή κίνηση','Moderate daily activity')],['active',tr('Σωματικά απαιτητική καθημερινότητα','Physically active routine')]]),tr('Σκέψου μια τυπική εβδομάδα, πριν προσθέσεις νέες προπονήσεις.','Think of a typical week before adding new workouts.'))}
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
 ${field(tr('Εξοπλισμός','Equipment'),sel('equipment',p.equipment,[['none',tr('Χωρίς εξοπλισμό','No equipment')],['band',tr('Λάστιχο αντίστασης','Resistance band')],['weights',tr('Ελαφριά βάρη','Light weights')]]))}
 ${field(tr('Διαθέσιμα λεπτά ανά συνεδρία','Minutes available per session'),num('minutes',p.minutes,'min="5" max="120"'))}
 ${field(tr('Περιορισμός κίνησης','Movement limitation'),sel('limitation',p.limitation,limits()))}
 </div></section>
 </div><p id="form-error" role="alert" class="notice warn" hidden></p><div class="actions form-actions">
 <button class="button primary" type="submit">${icon('check')} ${tr('Δημιουργία πλάνου','Build my plan')}</button>
 ${btn(tr('Διαγραφή δεδομένων συσκευής','Delete device data'),'delete','','danger')}
 </div></form>`;
}
function mealPage(d){
 const library=d.book.filter(r=>!showOnlySafe||(!d.p.otherAllergy&&safeRecipe(r,d.p)));
 return `${title(tr('Πλάνο διατροφής','Meal plan'),tr('Γεύματα, μερίδες και διατροφική ανάλυση.','Meals, portions, and nutrition details.'),d.plan?btn(tr('Εκτύπωση','Print'),'print','','','print'):'')}${eligibility(d)}
 <div class="page-grid"><section class="card">${head(tr('Εβδομαδιαίο μενού','Weekly menu'),d.plan?dayNames()[day]:'')}${mealList(d,true)}${d.plan?`<p class="small muted field-note">${tr('Οι μερίδες είναι για ένα άτομο. Μαγείρεψε διπλή ποσότητα μόνο όταν το ίδιο γεύμα έχει προγραμματιστεί και την επόμενη ημέρα.','Portions are for one person. Cook tomorrow’s portion as well when the same meal is scheduled the next day.')}</p>`:''}</section>
 <section class="card">${head(tr('Βιβλιοθήκη συνταγών','Recipe library'),tr('Μερίδες αναφοράς και επεξεργασία υλικών.','Reference portions and ingredient editing.'))}
 <div class="actions">${btn(showOnlySafe?tr('Προβολή όλων για αναφορά','Show all for reference'):tr('Φίλτρο του προφίλ','Filter by profile'),'toggle-library','','compact')}</div>
 ${library.length?library.map(r=>`<article class="meal-row"><div class="meal-icon">${icon('fork')}</div><div><h3>${esc(pair(r.title))}</h3><p class="small muted">${r.time} ${tr('λεπτά','min')}${safeRecipe(r,d.p)?'':tr(' · εκτός προτιμήσεων ή αλλεργιών',' · outside preferences or allergy filters')}</p></div>${btn(tr('Προβολή','View'),'browse',`data-id="${r.id}"`,'compact')}</article>`).join(''):`<p class="small muted field-note">${tr('Δεν υπάρχουν συμβατές συνταγές με το ενεργό φίλτρο.','No matching recipes under the current filter.')}</p>`}</section></div>${printable(d)}`;
}
function groceryPage(d){
 const b=d.b;
 const needed=d.plan;
 const storeControl=sel('store',state.store,[['',tr('Προτεινόμενες τιμές καταχωρίσεων','Suggested listing prices')],...b.stores.map(s=>[s,s])], 'id="store-select"');
 const actions=needed?btn(tr('Εξαγωγή CSV','Export CSV'),'export','','','download')+btn(tr('Εκτύπωση','Print'),'print','','','print'):'';
 const suggestion=needed?budgetSwap(d.plan,d.p,d.cfg):null;
 return `${title(tr('Λίστα αγορών','Grocery list'),tr('Ποσότητες, διαθέσιμα υλικά στο σπίτι και τιμές στην Ελλάδα.','Quantities, pantry stock, and grocery prices in Greece.'),actions)}
 ${needed?`<section class="card stack">${head(tr('Κόστος εβδομάδας','Weekly cost'),d.p.region||tr('Ελλάδα · ηλεκτρονικές τιμές','Greece · online prices'))}
 <div class="list-pair">${stat(tr('Αξία υλικών που θα χρησιμοποιήσεις','Value of ingredients used'),b.ingredientKnown?eur(b.cost):'—',`${b.ingredientKnown}/${b.rows.length} ${tr('υλικά με τιμή','ingredients priced')}`,'fork')}${stat(tr('Εκτίμηση ταμείου','Estimated checkout'),priceTag(b),priceHint(b),'bag')}</div>
 ${costPanel(d)}
 ${field(tr('Εμφάνιση τιμών','Price view'),storeControl)}
 <p class="small muted">${state.store?esc(state.store):tr('Η προεπιλογή μπορεί να συνδυάζει καταχωρίσεις από διαφορετικά καταστήματα. Τοποθεσία και διαθεσιμότητα ελέγχονται στο κατάστημα.','The default can combine listings from different retailers. Confirm local prices and availability with the retailer.')}</p>
 ${suggestion?note(`<strong>${tr('Μια οικονομικότερη αλλαγή','A lower-cost swap')}</strong><p>${esc(dayNames()[suggestion.day])} · ${esc(pair(d.book.find(r=>r.id===suggestion.alternative.id).title))} · ${tr('εκτίμηση','estimated')} ${eur(suggestion.delta)}${suggestion.partial?tr(' στο γνωστό υποσύνολο',' on the priced subtotal'):''}. ${sign(suggestion.diff[0])}${fmt(suggestion.diff[0])} kcal, ${sign(suggestion.diff[1])}${fmt(suggestion.diff[1],1)} g ${tr('πρωτεΐνης','protein')}, ${sign(suggestion.diff[4])}${fmt(suggestion.diff[4],1)} g ${tr('ινών','fibre')}.</p>${btn(tr('Εφαρμογή αλλαγής','Apply swap'),'budget-swap','','compact')}`):''}
 <form id="pantry-form"><div class="table-wrap"><table><thead><tr><th>${tr('Υλικό και τιμή','Ingredient and price')}</th><th>${tr('Σύνολο μικτό','Required as sold')}</th><th>${tr('Στο σπίτι (g)','Pantry (g)')}</th><th>${tr('Αγορά','Buy')}</th><th>${tr('Περίσσευμα','Left over')}</th></tr></thead><tbody>${b.rows.map(rowMarkup).join('')}</tbody></table></div><div class="actions field-note"><button class="button primary" type="submit">${tr('Ενημέρωση αποθέματος','Update pantry')}</button></div></form></section>`:eligibility(d)}`
 +`<section class="card field-note">${head(tr('Τοπικές τιμές','Local prices'),tr('Αποθήκευσε ενημερωμένες τιμές για το δικό σου κατάστημα.','Save updated prices from your local retailer.'))}
 <div class="fields">${field(tr('Υλικό','Ingredient'),sel('price-food','lentils',Object.entries(foods).map(([id,f])=>[id,pair(f.name)]),'id="price-food"'))}<div class="actions">${btn(tr('Επεξεργασία τιμής','Edit price'),'price-current','','','edit')}</div></div>
 </section>${printable(d)}`;
}
function rowMarkup(r){
 const entry=r.entry, label=esc(pair(foods[r.id].name));
 const pack=entry?(entry.packLabel??`${fmt(entry.pack)} g`):'';
 return `<tr><td><label class="check"><input type="checkbox" data-check="${r.id}" ${state.checked.includes(r.id)?'checked':''}><strong>${label}</strong></label>
 <div class="small muted">${entry?`${esc(entry.store)}${entry.region?' · '+esc(entry.region):''} · ${eur(entry.price)} / ${esc(pack)} · ${eur(entry.price/entry.pack*1000)}/kg<br>${esc(entry.product??'')} ${entry.approximate?' · '+tr('κατ’ εκτίμηση βάρος','approx. weight'):''}<br>${printDate(entry.date)} ${entry.promo?' · '+tr('Προσφορά','Promotion'):''} ${r.stale?' · '+tr('Παλιά ή μη επιβεβαιωμένη','Stale or unconfirmed'):''}${entry.url?' · '+source(entry.url,tr('Πηγή','Source')):''}`:tr('Δεν υπάρχει τιμή','Price unavailable')}</div>
 ${btn(tr('Τιμή','Price'),'price',`data-id="${r.id}"`,'compact')}</td>
 <td>${fmt(r.required)} g</td><td><label class="field"><input aria-label="${label}" type="number" min="0" max="100000" step="1" value="${r.available||''}" placeholder="0" name="pantry-${r.id}" data-pantry="${r.id}"></label></td>
 <td>${r.need===0?'—':entry?.loose?`${fmt(r.need)} g`:r.count!==null?`${r.count} × ${esc(pack)}`:`${fmt(r.need)} g`}<br><strong>${r.cash===null?'—':eur(r.cash)}</strong></td>
 <td>${fmt(r.left)} g</td></tr>`;
}
function activityPage(d){
 const sample={type:'strength',time:10,gentle:true,sets:1,reps:8,equipment:'none'};
 return `${title(tr('Πλάνο άσκησης','Activity schedule'),tr('Κίνηση με βάση τον διαθέσιμο χρόνο, την εμπειρία και τον εξοπλισμό σου.','Movement based on your time, experience, and equipment.'),link(tr('Ρυθμίσεις άσκησης','Edit activity settings'),'profile','','edit'))}
 ${textNotice(tr('Σταδιακός στόχος για υγιείς ενήλικες: 150 λεπτά μέτριας έντασης και τουλάχιστον 2 ημέρες μυϊκής ενδυνάμωσης την εβδομάδα. Ξεκίνα σε επίπεδο που σου είναι άνετο.','Long-term reference for healthy adults: 150 minutes of moderate activity and at least two days of muscle strengthening per week. Start at a comfortable level.'))}
 ${d.workouts.some(Boolean)?`<div class="page-grid">${d.workouts.map((w,i)=>`<section class="card">${head(dayNames()[i])}${workoutContent(w)}</section>`).join('')}</div>`:`<section class="card">${workoutContent(null)}<details><summary>${tr('Παράδειγμα για γενική ενημέρωση','General exercise example')}</summary>${workoutContent(sample)}</details></section>`}${printable(d)}`;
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
function methodsPage(d){
 const {e}=d;
 const cards=[
 [tr('Θερμίδες και ρυθμός','Calories and pace'),`<p>${tr('Ενέργεια σε ηρεμία = 10 × βάρος (kg) + 6,25 × ύψος (cm) − 5 × ηλικία + σταθερά. Η σταθερά είναι −161 ή +5. Για τη συντήρηση πολλαπλασιάζουμε επί 1,20, 1,375, 1,55 ή 1,725 ανάλογα με την καθημερινή δραστηριότητα. Οι συντελεστές δραστηριότητας είναι παραδοχές με σημαντική ατομική αβεβαιότητα.','Resting energy expenditure = 10 × weight (kg) + 6.25 × height (cm) − 5 × age + coefficient. The coefficient is −161 or +5. Maintenance uses a factor of 1.20, 1.375, 1.55, or 1.725 for usual activity. Activity factors are assumptions with substantial individual uncertainty.')}</p>
 <p>${tr('Η έναρξη για απώλεια χρησιμοποιεί έναν κανόνα του πρωτοτύπου: 12% κάτω από τη συντήρηση, με μέγιστη μείωση 500 kcal. Η συντήρηση δεν αφαιρεί θερμίδες. Στρογγυλοποιούμε ανά 25 kcal. Η άσκηση δεν αφαιρεί επιπλέον θερμίδες.','The prototype uses a 12% reduction from maintenance for weight loss, capped at 500 kcal. Maintenance uses no reduction. We round to 25 kcal. Workouts do not subtract extra calories.')}</p>
 <p>${tr('Ο ζητούμενος ρυθμός είναι η διαφορά βάρους διά τη διάρκεια. Χρησιμοποιούμε όριο 0,9 kg/εβδομάδα για να εντοπίζουμε βιαστικούς στόχους. Η εκτίμηση ημερομηνίας δεν είναι διαθέσιμη στο πρωτότυπο.','Requested pace is the weight difference divided by the time allowed. A 0.9 kg/week limit flags fast deadlines. Predicted completion dates are unavailable in this prototype.')}</p>
 <ul><li>${source('https://pubmed.ncbi.nlm.nih.gov/2305711/','Mifflin & St Jeor et al. (1990)')}</li><li>${source('https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner','NIDDK Body Weight Planner')}</li><li>${source('https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html','CDC · Losing Weight')}</li></ul>`],
 [tr('Ποιος μπορεί να χρησιμοποιήσει το πλάνο','Who can use the planner'),`<p>${tr('Το πρωτότυπο περιορίζει την εξατομίκευση σε ηλικίες 20–65. ΔΜΣ = kg / m². Ο ΔΜΣ βοηθά στον αρχικό έλεγχο. Κανόνας του πρωτοτύπου: δεν δημιουργούνται στόχοι απώλειας κάτω από τρέχοντα ΔΜΣ 25 ή τελικό ΔΜΣ 18,5 ούτε με ημερήσια εκτίμηση έως 1.200 kcal. Οι κανόνες χρειάζονται κλινικό έλεγχο πριν από δημόσια διάθεση.','The prototype limits personalization to ages 20–65. BMI = kg / m² and is used for screening. Prototype rules pause weight loss below current BMI 25 or target BMI 18.5, or when the estimate is 1,200 kcal/day or less. These rules need clinical review before public release.')}</p>
 <p>${tr('Για εξατομικευμένες συμβουλές σχετικά με ιατρική αγωγή, εγκυμοσύνη, θηλασμό ή διατροφικές διαταραχές, μίλησε με γιατρό ή διαιτολόγο.','For personalized advice about medications, pregnancy, breastfeeding, or eating disorders, speak with a doctor or registered dietitian.')}</p>
 <ul><li>${source('https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html','CDC · Adult BMI Categories')}</li><li>${source('https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet','NICE NG246 · Physical activity and diet')}</li></ul>`],
 [tr('Θρεπτικά στοιχεία και μερίδες','Nutrition and portions'),`<p>${tr('Πολλαπλασιάζουμε κάθε τιμή USDA ανά 100 g με τα γραμμάρια του βρώσιμου υλικού και διαιρούμε διά 100. Στους συνολικούς υδατάνθρακες USDA περιλαμβάνονται οι ίνες. Κάθε συνταγή έχει σύνδεσμο προς το ακριβές αναγνωριστικό τροφίμου. Οι μερίδες καλύπτουν το διαθέσιμο μενού και η μέτρηση δεν πιστοποιεί επάρκεια όλων των μικροθρεπτικών συστατικών.','Multiply each USDA value per 100 g by the edible grams and divide by 100. USDA total carbohydrate includes fibre. Each recipe links to the underlying food record. Portions reflect the available menu, and totals do not certify micronutrient adequacy.')}</p>
 <p>${tr('Για προετοιμασία δύο ημερών, ψύξε γρήγορα τις μερίδες και ακολούθησε τις οδηγίες αποθήκευσης. Για συσκευασμένα τρόφιμα έλεγξε την ετικέτα και τυχόν ίχνη αλλεργιογόνων.','For two-day meal prep, chill portions promptly and follow storage guidance. Check packaged-food labels for allergens and traces.')}</p>
 <ul><li>${source(nutritionSource,'USDA FoodData Central · SR Legacy')}</li><li>${source('https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/greece/en/',tr('Εθνικός Διατροφικός Οδηγός για Ενήλικες','Greek National Nutrition Guide for Adults'))}</li><li>${source('https://www.who.int/news-room/fact-sheets/detail/healthy-diet','WHO · Healthy diet')}</li><li>${source('https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts','FoodSafety.gov · Cold Food Storage')}</li></ul>`],
 [tr('Πηγές και κόστος αγορών','Grocery data and costs'),`<p>${tr('Χρησιμοποιούμε χειροκίνητα ελεγμένες ελληνικές καταχωρίσεις της 24/11/2026. Δεν επιβεβαιώθηκε τεκμηριωμένη δημόσια ροή τιμών με άδεια χρήσης. Οι δικές σου τιμές αποθηκεύονται στη συσκευή. Οι καταχωρίσεις άνω των 14 ημερών και οι μη επιβεβαιωμένες προσφορές επισημαίνονται.','The planner uses manually checked Greek retailer listings from 24 November 2026. A documented, permitted public price feed was not verified. Local overrides stay on this device. Listings older than 14 days and unconfirmed promotions are flagged.')}</p>
 <p>${tr('Το κόστος υλικών κατανέμεται αναλογικά στη μικτή ποσότητα πριν από την αφαίρεση αποθέματος. Για το ταμείο αφαιρούμε ό,τι υπάρχει στο σπίτι και στρογγυλοποιούμε προς τα πάνω στις διαθέσιμες συσκευασίες. Είδη με φλούδα, κέλυφος ή υγρό χρησιμοποιούν εκτίμηση απόδοσης.','Ingredient cost is proportional to the as-sold amount before deducting pantry stock. For checkout we deduct stock and round up to retail packs. Foods with peel, shell, or packing liquid use estimated edible yields.')}</p>
 <ul><li>${source('https://www.gov.gr/en/services/1002419/sugkrise-timon-katanalotikon-proionton-lianopoleton-posokanei','Gov.gr · PosoKanei')}</li><li>${source('https://ekatanalotis.gr/','e-Καταναλωτής')}</li><li>${source(ingredientYieldSource,'USDA · SR Legacy purchase yields')}</li></ul>`],
 [tr('Άσκηση','Physical activity'),`<p>${tr('Το πρόγραμμα χρησιμοποιεί τον διαθέσιμο χρόνο, την εμπειρία και τους δηλωμένους περιορισμούς. Ένας άνετος ρυθμός επιτρέπει συζήτηση. Αν έχεις πόνο ή χρειάζεσαι εξατομικευμένη προσαρμογή, ζήτησε επαγγελματική καθοδήγηση.','The schedule uses experience, available minutes, and reported limitations. A comfortable pace allows conversation. Seek professional guidance if you have pain or need an individual adaptation.')}</p><p>${source('https://www.cdc.gov/physical-activity-basics/guidelines/adults.html','CDC · Adult Activity')}</p>`],
 [tr('Δεδομένα στη συσκευή','Data on this device'),`<p>${tr('Προφίλ, τιμές, αλλαγές και μετρήσεις αποθηκεύονται στον browser. Η εφαρμογή δεν στέλνει τις καταχωρίσεις σε διακομιστή. Σε κοινόχρηστη συσκευή χρησιμοποίησε τη διαγραφή από το προφίλ.','The browser stores profiles, prices, edits, and check-ins. The app does not send the entries to a server. On a shared device, delete them from your profile.')}</p>${link(tr('Διαχείριση προφίλ','Manage profile'),'profile')}`],
 ];
 return `${title(tr('Πώς υπολογίζουμε','How we calculate this'),tr('Μέθοδος, πηγές και όρια των εκτιμήσεων.','Methods, sources, and limits of the estimates.'))}
 ${e.ree!==null?`<div class="list-pair field-note">${stat(tr('Ενέργεια σε ηρεμία','Resting energy'),fmt(e.ree)+' kcal',tr('Εκτίμηση ανά ημέρα','Daily estimate'),'fire')}${stat(tr('Συντήρηση','Maintenance'),fmt(e.maintenance)+' kcal',tr('Εκτίμηση ανά ημέρα','Daily estimate'),'target')}</div>`:''}
 <div class="page-grid field-note">${cards.map(([name,body])=>`<section class="card">${head(name)}${body}</section>`).join('')}</div>`;
}
function printable(d){
 if(!d.plan)return '';
 const plan=d.plan.map((meals,i)=>`<section><h2>${dayNames()[i]} · ${esc(nSummary(dayNutrition(meals,d.book)))}</h2><ul>${meals.map((m,j)=>`<li><strong>${names()[j]} — ${esc(pair(d.book.find(x=>x.id===m.id).title))}</strong> (${fmt(nutrients(m,d.book)[0])} kcal). ${ingredients(m,d.book).map(([id,g])=>esc(pair(foods[id].name))+' '+g+' g').join(', ')}</li>`).join('')}</ul>${workoutContent(d.workouts[i])}</section>`).join('');
 return `<article class="print-only"><h1>${tr('Πλάνο Υγείας · Εβδομαδιαίο πλάνο','Πλάνο Υγείας · Weekly plan')}</h1>${plan}<section><h2>${tr('Λίστα αγορών','Shopping list')} · ${priceTag(d.b)} (${priceHint(d.b)})</h2><ul>${d.b.rows.map(r=>`<li>${esc(pair(foods[r.id].name))} · ${fmt(r.need)} g ${tr('καθαρή ανάγκη αγοράς','net needed from shop')} · ${r.cash===null?'—':eur(r.cash)}${r.stale?' *':''}</li>`).join('')}</ul>${d.b.stale?`<p>* ${tr('Παλιά ή μη επιβεβαιωμένη τιμή','Stale or unconfirmed price')}</p>`:''}</section></article>`;
}
function render(focus=false){
 const current=page(),d=data();
 document.documentElement.lang=lang?'en':'el';
 qs('.brand small').textContent=tr('Διατροφή & κίνηση','Food & movement');
 qs('.profile-icon').setAttribute('aria-label',tr('Προφίλ','Profile'));
 qs('.sidebar').setAttribute('aria-label',tr('Κεντρική πλοήγηση','Main navigation'));
 qs('#navigation').innerHTML=pageMenu().map(([id,label,i])=>`<a href="#${id}" class="nav-item" ${id===current?'aria-current="page"':''}>${icon(i)}${label}</a>`).join('');
 qs('#side-note').innerHTML=`<strong>${icon('lock')} ${tr('Στη συσκευή σου','On your device')}</strong>${tr('Οι καταχωρίσεις μένουν στον browser σου.','Your entries stay in your browser.')}`;
 qs('#breadcrumb').innerHTML=`Πλάνο Υγείας <span>/</span><strong>${pageMenu().find(([id])=>id===current)[1]}</strong>`;
 qs('#language').innerHTML=icon('globe')+tr('EN','ΕΛ');
 qs('#language').setAttribute('aria-label',tr('Switch to English','Αλλαγή στα Ελληνικά'));
 qs('#footer').innerHTML=`${esc(tr('Πλάνο Υγείας · Ιδιωτικό πρωτότυπο','Πλάνο Υγείας · Private prototype'))} · <a href="#methods">${tr('Πηγές και υπολογισμοί','Sources and calculations')}</a>`;
 qs('#main').innerHTML=({dashboard,profile:profilePage,meals:mealPage,grocery:groceryPage,activity:activityPage,progress:progressPage,methods:methodsPage})[current](d);
 document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
 if(current==='profile') updateGoalFields();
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
const dialog=qs('#dialog');
function openDialog(titleText,body){
 dialog.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${esc(titleText)}</h2>${btn(tr('Κλείσιμο','Close'),'close','','compact')}</div>${body}`;
 if(!dialog.open) dialog.showModal();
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
function swapDialog(i,d){
 const alternatives=optionsFor(d.plan,day,i,d.p,d.book);
 const old=d.plan[day][i], oldN=nutrients(old,d.book);
 openDialog(tr('Αλλαγή γεύματος','Swap meal'),alternatives.length?alternatives.map(alt=>{
  const r=d.book.find(x=>x.id===alt.id), n=nutrients(alt,d.book);
  const newBasket=basket(d.plan.with(day,d.plan[day].with(i,alt)),d.cfg);
  const delta=newBasket.total-d.b.total;
  return `<div class="meal-row"><div class="meal-icon">${icon('fork')}</div><div><h3>${esc(pair(r.title))}</h3>
   <span class="small muted">${nSummary(n)} · ${sign(n[0]-oldN[0])}${fmt(n[0]-oldN[0])} kcal${d.b.complete&&newBasket.complete?` · ${tr('ταμείο','checkout')} ${sign(delta)}${eur(delta)}`:''}</span></div>
   ${btn(tr('Επιλογή','Choose'),'apply-swap',`data-id="${alt.id}" data-slot="${i}"`,'compact')}</div>`;
 }).join(''):textNotice(tr('Δεν υπάρχει άλλη συμβατή συνταγή για αυτό το γεύμα.','There is no other matching recipe for this meal.')));
}
function priceDialog(id){
 const current=Object.hasOwn(state.prices,id)?state.prices[id]:prices[id]?.[0];
 openDialog(pair(foods[id].name),`<form id="price-form" data-id="${id}"><div class="fields">
 ${field(tr('Τιμή (€)','Price (€)'),num('price',current?.price,'required min="0" max="1000" step="0.01"'))}
 ${field(tr('Ποσότητα όπως πωλείται (g)','As-sold weight (g)'),num('pack',current?.pack??1000,'required min="1" max="50000" step="1"'))}
 ${field(tr('Κατάστημα','Retailer'),input('store',current?.store,'text','required maxlength="80"'))}
 ${field(tr('Περιοχή (προαιρετική)','Region (optional)'),input('region',current?.region,'text','maxlength="70"'))}
 ${field(tr('Ημερομηνία ελέγχου','Date checked'),input('date',localDate(),'date',`required max="${localDate()}"`))}
 ${field(tr('Πηγή (προαιρετική)','Source URL (optional)'),input('url',current?.url,'url','maxlength="400"'))}
 ${field(tr('Βρώσιμο ποσοστό (%)','Edible percentage (%)'),num('yield',100*(current?.yield??foods[id].yield??1),'required min="1" max="100" step="0.1"'))}
 ${field(tr('Λήξη προσφοράς (προαιρετική)','Promotion expires (optional)'),input('until',current?.until,'date'))}
 </div><div class="checks">${check('loose',tr('Χύμα / με το κιλό','Sold loose / by weight'),current?.loose)}${check('promo',tr('Προσφορά','Promotion'),current?.promo)}</div>
 <p class="notice warn" id="price-error" role="alert" hidden></p><div class="actions form-actions">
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
 day=(new Date().getDay()+6)%7;
 banner='';
 showOnlySafe=true;
 save();
 go('dashboard');
}
function getProfile(form){
 const data=new FormData(form);
 const string=k=>String(data.get(k)??'').trim();
 const number=k=>string(k)?Number(string(k)):NaN;
 return {...demo,...Object.fromEntries(['goalMode','timeMode','date','coef','gender','region','activity','diet','level','equipment','limitation'].map(k=>[k,string(k)])),
 ...Object.fromEntries(['age','height','weight','goal','weeks','cook','minutes'].map(k=>[k,number(k)])),
 budget:string('budget')?number('budget'):null,
 ...Object.fromEntries(['pregnancy','ed','medical','otherAllergy','batch'].map(k=>[k,data.has(k)])),
 allergens:data.getAll('allergens')};
}
function applyPlan(plan){
 state.plan=plan;
 state.checked=[];
 state.store='';
 save();
 dialog.close();
 render();
 toast(tr('Το πλάνο ενημερώθηκε.','Plan updated.'));
}
function setPrice(id,value){
 if(value===undefined) delete state.prices[id];
 else state.prices[id]=value;
 state.store='';
 save();
 dialog.close();
 render();
 toast(tr('Η τιμή ενημερώθηκε.','Price updated.'));
}
function exportGrocery(d){
 const row=values=>values.map(v=>{
  const string=String(v);
  const guarded=/^[=+@\-\t\r]/.test(string)?"'"+string:string;
  return '"'+guarded.replaceAll('"','""')+'"';
 }).join(';');
 const lines=[row(tr(['Υλικό','Απαιτείται (g)','Στο σπίτι (g)','Απομένει για αγορά (g)','Συσκευασίες','Εκτίμηση (€)','Κατάστημα','Έλεγχος','Κατάσταση'],['Ingredient','Required (g)','Pantry (g)','Net to buy (g)','Packs','Estimate (€)','Retailer','Date checked','Status'])),
 ...d.b.rows.map(r=>row([pair(foods[r.id].name),r.required,r.available,r.need,r.count??'',r.cash??'',r.entry?.store??'',r.entry?.date??'',r.stale?tr('Παλιά / μη επιβεβαιωμένη','Stale / unconfirmed'):r.entry?'':tr('Μη διαθέσιμη','Unavailable')]))];
 const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');
 a.href=url;
 a.download='plano-ygeias-groceries.csv';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const actions={
 day:el=>{day=Number(el.dataset.day);render();qs(`[data-day="${day}"]`)?.focus();},
 close:()=>dialog.close(),
 recipe:(el,d)=>recipeDialog(d.plan[day][Number(el.dataset.slot)],d),
 browse:(el,d)=>recipeDialog({id:el.dataset.id,scale:1},d),
 'toggle-library':()=>{showOnlySafe=!showOnlySafe;render();},
 'edit-recipe':(el,d)=>editRecipe(el.dataset.id,d),
 'reset-recipe':el=>{delete state.edits[el.dataset.id];state.plan=null;state.store='';state.checked=[];save();dialog.close();render();},
 swap:(el,d)=>swapDialog(Number(el.dataset.slot),d),
 'apply-swap':(el,d)=>{
  const i=Number(el.dataset.slot), candidate=optionsFor(d.plan,day,i,d.p,d.book).find(r=>r.id===el.dataset.id);
  if(candidate)applyPlan(d.plan.with(day,d.plan[day].with(i,candidate)));
 },
 'budget-swap':(_el,d)=>{const candidate=budgetSwap(d.plan,d.p,d.cfg);if(candidate)applyPlan(candidate.next);},
 price:el=>priceDialog(el.dataset.id),
 'price-current':()=>priceDialog(qs('#price-food').value),
 'price-missing':el=>setPrice(el.dataset.id,null),
 'reset-price':el=>setPrice(el.dataset.id,undefined),
 extend:el=>saveProfile({...profile(),weeks:Number(el.dataset.weeks),timeMode:'weeks'}),
 maintain:()=>saveProfile({...profile(),goalMode:'maintain'}),
 demo:()=>saveProfile({...demo},true),
 'new-profile':()=>go('profile'),
 print:()=>window.print(),
 export:(_el,d)=>exportGrocery(d),
 'remove-weight':el=>{delete state.weights[el.dataset.id];save();render();},
 delete:()=>openDialog(tr('Διαγραφή δεδομένων','Delete data'),`<p>${tr('Θα διαγραφούν το προφίλ, οι καταγραφές, οι τιμές και οι αλλαγές σε αυτή τη συσκευή.','This removes your profile, check-ins, prices and edits from this device.')}</p>${btn(tr('Διαγραφή','Delete'),'confirm-delete','','danger')}`),
 'confirm-delete':()=>{try{localStorage.removeItem(key);}catch{}state=clean();lang=0;banner='';dialog.close();go('dashboard');toast(tr('Τα δεδομένα διαγράφηκαν.','Your data was deleted.'));},
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');
 if(el){
  const action=actions[el.dataset.action];
  if(action)action(el,data());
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
 if(el.id==='store-select'){state.store=el.value;save();render();}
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
  if(errors.length){
    const names=errors.map(id=>form.elements[id].closest('label')?.querySelector('span')?.textContent??id);
    const box=qs('#form-error');
    box.hidden=false;
    box.textContent=tr('Έλεγξε τις τιμές και συμπλήρωσε τα πεδία ', 'Check the values and complete the fields ')+names.join(', ')+'.';
    form.elements[errors[0]].focus();
    return;
  }
  saveProfile(p);
 }
 if(form.id==='pantry-form'){
  for(const [field,value] of fields) if(field.startsWith('pantry-')&&Object.hasOwn(foods,field.slice(7))) state.pantry[field.slice(7)]=Number(value)||0;
  save();render();toast(tr('Το απόθεμα ενημερώθηκε.','Pantry updated.'));
 }
 if(form.id==='weight-form'){
  const date=String(fields.get('date')), weight=Number(fields.get('weight'));
  if(!Number.isFinite(dayNumber(date))||date>localDate()||weight<30||weight>350)return;
  state.weights[date]=weight;
  save();render();toast(tr('Η μέτρηση αποθηκεύτηκε.','Check-in saved.'));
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
  const url=value('url');
  if(!value('store')||(url&&!/^https?:\/\//i.test(url))){
    const box=qs('#price-error');
    box.textContent=tr('Συμπλήρωσε όνομα καταστήματος και σύνδεσμο HTTP ή HTTPS, αν υπάρχει.','Enter a retailer name and an HTTP or HTTPS link if you supply one.');
    box.hidden=false;
    return;
  }
  setPrice(form.dataset.id,{price:Number(value('price')),pack:Number(value('pack')),date:value('date'),until:value('until'),
    store:value('store'),region:value('region'),url,loose:fields.has('loose'),promo:fields.has('promo'),yield:Number(value('yield'))/100});
 }
});
day=(new Date().getDay()+6)%7;
window.addEventListener('hashchange',()=>render(true));
render();
