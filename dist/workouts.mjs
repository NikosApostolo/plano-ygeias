const move = (el,en,helpEl,helpEn,alternative) => ({
 title:[el,en], guidance:[helpEl,helpEn], alternative
});

export const moves = {
 legPress:move('Πιέσεις ποδιών','Leg press','Κράτα τη μέση στο κάθισμα και λύγισε τα γόνατα όσο σου είναι άνετο.','Keep your back on the pad and bend your knees through a comfortable range.','squat'),
 chestPress:move('Πιέσεις στήθους στο μηχάνημα','Machine chest press','Ρύθμισε τις λαβές στο ύψος του στήθους και επέστρεφε αργά.','Adjust the handles to chest height and return slowly.','wallPush'),
 cableRow:move('Κωπηλατική σε τροχαλία','Seated cable row','Τράβηξε τη λαβή προς τα πλευρά, με τον κορμό σταθερό.','Pull the handle toward your ribs with a steady torso.','wRaise'),
 pulldown:move('Έλξεις τροχαλίας στο στήθος','Lat pulldown','Τράβηξε τη μπάρα προς το πάνω μέρος του στήθους και ανέβασε αργά.','Pull the bar toward your upper chest and release slowly.','cableRow'),
 legCurl:move('Κάμψεις μηριαίων στο μηχάνημα','Machine leg curl','Ρύθμισε το μαξιλάρι σύμφωνα με το μηχάνημα και κινήσου ελεγχόμενα.','Adjust the pad to fit the machine and move with control.','bridge'),
 squat:move('Καθίσματα με το βάρος του σώματος','Bodyweight squats','Λύγισε ισχία και γόνατα όσο σου είναι άνετο, με τα πέλματα στο πάτωμα.','Bend your hips and knees through a comfortable range with feet flat.','bridge'),
 bridge:move('Γέφυρες γλουτών','Glute bridges','Ξάπλωσε με λυγισμένα γόνατα. Σήκωσε τη λεκάνη και κατέβασε αργά.','Lie with knees bent. Lift your hips, then lower slowly.'),
 wallPush:move('Κάμψεις στον τοίχο','Wall push-ups','Βάλε τις παλάμες στον τοίχο στο ύψος του στήθους. Λύγισε τους αγκώνες και σπρώξε πίσω.','Place your hands on the wall at chest height. Bend your elbows and push back.'),
 inclinePush:move('Κάμψεις σε υπερυψωμένη επιφάνεια','Incline push-ups','Στηρίξου σε σταθερό πάγκο ή άλλη ακίνητη επιφάνεια και κράτα τον κορμό σε ευθεία.','Use a stable counter or another fixed surface and keep your body in a straight line.','wallPush'),
 wRaise:move('Ανοίγματα χεριών σε σχήμα W','Standing W raises','Λύγισε τους αγκώνες και φέρε ήρεμα τις ωμοπλάτες προς τα πίσω.','Bend your elbows and gently draw your shoulder blades back.'),
 deadBug:move('Εναλλάξ εκτάσεις χεριού και ποδιού','Dead bug','Ξάπλωσε ανάσκελα και κατέβασε αργά αντίθετο χέρι και πόδι, χωρίς να σηκώσεις τη μέση.','Lie on your back and slowly lower the opposite arm and leg while keeping your lower back steady.'),
 bandRow:move('Κωπηλατική με λάστιχο','Resistance-band row','Χρησιμοποίησε ασφαλές σημείο στήριξης σύμφωνα με τις οδηγίες του λάστιχου. Τράβηξε προς τα πλευρά.','Use a secure anchor rated for the band, then pull toward your ribs.','wRaise'),
 bandPull:move('Ανοίγματα με λάστιχο','Band pull-aparts','Κράτα το λάστιχο μπροστά στο στήθος και άνοιξε τα χέρια αργά.','Hold the band in front of your chest and move your hands apart slowly.','wRaise'),
 dbSquat:move('Καθίσματα με αλτήρα μπροστά','Goblet squats','Κράτα έναν αλτήρα κοντά στο στήθος σε άνετο βάθος.','Hold one dumbbell close to your chest and squat to a comfortable depth.','squat'),
 dbPress:move('Πιέσεις στήθους με αλτήρες στο πάτωμα','Dumbbell floor press','Στο πάτωμα, κατέβασε τους αγκώνες ελεγχόμενα μέχρι να ακουμπήσουν απαλά.','On the floor, lower your upper arms until they touch down gently.','wallPush'),
 dbRow:move('Κωπηλατική με αλτήρες','Dumbbell rows','Γείρε ελαφρά από τα ισχία και τράβηξε τους αλτήρες προς τα πλευρά.','Hinge slightly at the hips and pull the dumbbells toward your ribs.','wRaise'),
 dbHinge:move('Ρουμανικές άρσεις με αλτήρες','Dumbbell Romanian deadlift','Κράτα τα γόνατα ελαφρά λυγισμένα και στείλε τα ισχία πίσω.','Keep your knees slightly bent and push your hips back.','bridge')
};

const plans = {
 machines:[['legPress','chestPress','cableRow','legCurl'],['legPress','chestPress','pulldown','legCurl']],
 weights:[['dbSquat','dbPress','dbRow','bridge'],['dbHinge','dbPress','dbRow','deadBug']],
 band:[['squat','inclinePush','bandRow','bridge'],['bridge','inclinePush','bandPull','deadBug']],
 none:[['squat','inclinePush','wRaise','bridge'],['bridge','inclinePush','wRaise','deadBug']]
};

export const cardioDetails = {
 walk:{title:['Περπάτημα','Walking'], guidance:['Περπάτησε σε επίπεδο χώρο, μέσα ή έξω, σε ρυθμό που σου επιτρέπει να μιλάς.','Walk on level ground indoors or outdoors at a pace that lets you talk.']},
 treadmill:{title:['Περπάτημα στον διάδρομο','Treadmill walking'],guidance:['Περπάτησε χωρίς κλίση. Ξεκίνα αργά και κράτα άνετο ρυθμό.','Walk at zero incline. Start slowly and keep a comfortable pace.']},
 bike:{title:['Στατικό ποδήλατο','Stationary cycling'],guidance:['Ρύθμισε το κάθισμα και κάνε πετάλι χωρίς απότομες αλλαγές αντίστασης.','Adjust the seat and pedal without sudden resistance changes.']},
 elliptical:{title:['Ελλειπτικό','Elliptical'],guidance:['Κράτα μικρή αντίσταση και σταθερό ρυθμό. Στηρίξου στις σταθερές λαβές αν χρειάζεται.','Use a low resistance and an even rhythm. Use the stationary handles if needed.']}
};

const adultCardio = {
 walk:[[2.3,2.8],[2.8,3],[3,3.8]], // 17151, 17152, 17170, 17190
 treadmill:[[2.8,3],[3,3.5],[3.5,3.8]], // 17346, 17349, 17352, 17355
 bike:[[3.5,4],[3.5,4],[4,5]], // 01210, 01214, 01216
 elliptical:[[5,5],[5,5],[5,5]] // 02048; moderate, no light adult entry
};
const olderCardio = {
 walk:[[3,4],[3.8,4.5],[4.5,5.3]], // 1715160, 1715260, 1715360, 1717060, 1719060
 bike:[null,[4.3,4.3],[4.3,4.5]], // 0101160, 0101760
 elliptical:[[3,3]] // 0204760; light
};
const strengthMet = {
 body:[2.8,3.8], // 02024, 02022
 loaded:[3,3.5], // 02056, 02054 (light resistance proxies)
 bodyOlder:[2.3,3.5], // 0205360, 0202260
 loadedOlder:[2.3,4.3] // 0205360, 0205460
};

export function workoutCalories({age,weight},segments){
 if(!Number.isFinite(age)||age<19||!Number.isFinite(weight)||weight<=0||!segments.length||
    segments.some(s=>!Number.isFinite(s.minutes)||s.minutes<=0||s.met?.length!==2||
      s.met.some(v=>!Number.isFinite(v)||v<=0)))return null;
 const oxygen=age>=60?2.7:3.5;
 const totals=[0,1].map(i=>segments.reduce((n,s)=>n+s.minutes*s.met[i],0)*oxygen*weight/200);
 const low=Math.floor(totals[0]/10)*10;
 return [low,Math.max(low+10,Math.ceil(totals[1]/10)*10)];
}

function strengthSession(p,gear,session,cap){
 const older=p.age>=60;
 const preferred=p.level==='regular'?3:2;
 const prep=cap<12?2:4;
 const available=plans[gear][session];
 const elapsed=(count,sets)=>prep+count*(sets*.75+sets-1)+(count-1)*.5;
 const sets=elapsed(2,preferred)<=cap?preferred:elapsed(2,2)<=cap?2:1;
 const count=available.filter((_,i)=>elapsed(i+1,sets)<=cap).length;
 const time=Math.ceil(elapsed(count,sets));
 const active=count*sets*.75;
 const pauses=time-prep-active;
 const exertion=gear==='none'||gear==='band'?(older?strengthMet.bodyOlder:strengthMet.body):
   older?strengthMet.loadedOlder:strengthMet.loaded;
 const segments=[{minutes:active,met:exertion},{minutes:prep,met:older?[3,3]:[2.3,2.3]}];
 if(pauses>0)segments.push({minutes:pauses,met:older?[1.5,1.5]:[1.3,1.3]});
 return {type:'strength',time,moves:available.slice(0,count),sets,reps:p.level==='beginner'?'6–8':'8–12',
   prep,calories:workoutCalories(p,segments)};
}

function cardioSession(p,key,mode,cap,alternatives){
 const time=key==='elliptical'&&p.level==='beginner'?Math.min(cap,15):cap;
 const older=p.age>=60;
 const effort=older&&key==='elliptical'?0:mode;
 const table=older?olderCardio:adultCardio;
 const met=table[key]?.[effort];
 const pace=key==='treadmill'&&!older?['1.9–3.9','3.2–4.7','4.0–5.5'][effort]:null;
 const watts=key==='bike'&&met?(older?(effort===1?'30–50':'30–89'):effort===2?'50–60':'25–50'):null;
 return {type:'cardio',key,time,mode:effort,pace,watts,alternative:alternatives.find(x=>x!==key),
   calories:workoutCalories(p,[{minutes:time,met}])};
}

export function exercise(p,e){
 if(p.age<20||p.age>65||p.pregnancy||p.medical||p.ed||e.bmi<18.5||p.limitation==='review')return Array(7).fill(null);
 const gym=p.venue==='gym';
 const requested=Number.isFinite(p.minutes)&&p.minutes>=5?p.minutes:5;
 const low=p.limitation==='low';
 const cap=Math.floor(Math.min(requested,low?15:p.level==='regular'?40:p.level==='some'?30:20));
 const mode=low?0:p.level==='beginner'?1:2;
 const equipment=['treadmill','bike','elliptical'].filter(key=>p.gymCardio?.includes(key)&&(!low||key!=='elliptical'));
 const cardio=gym&&equipment.length?equipment:['walk'];
 const alternatives=[...cardio,'walk'];
 const cardioAt=i=>cardioSession(p,cardio[i%cardio.length],mode,cap,alternatives);
 const selected=gym?p.gymStrength:p.equipment;
 const gear=Object.hasOwn(plans,selected)?selected:'none';
 const rest={type:'rest'};
 return [cardioAt(0),low?rest:strengthSession(p,gear,0,cap),rest,
   cardioAt(1),low?rest:strengthSession(p,gear,1,cap),rest,cardioAt(2)];
}
