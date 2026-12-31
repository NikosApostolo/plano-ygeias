// Optional sample week. Activity is never added to the food energy estimate.
export const defaults = {place:'off',gear:'none',level:'new',duration:'15',limited:false};

export function preferences(input) {
  const valid = (key, options) => options.includes(input[key]) ? input[key] : defaults[key];
  return {
    place:valid('place',['home','gym','off']),
    gear:valid('gear',['none','bands','weights']),
    level:valid('level',['new','regular']),
    duration:valid('duration',['15','25','35']),
    limited:input.limited !== false && input.limited !== undefined,
  };
}

const routines = {
  gym:['Πιέσεις ποδιών, πιέσεις στήθους, κωπηλατική σε τροχαλία','Leg press, chest press, seated cable row'],
  none:['Καθίσματα μικρού εύρους, κάμψεις στον τοίχο, άρσεις γάμπας','Shallow squats, wall push-ups, calf raises'],
  bands:['Καθίσματα, κωπηλατική με λάστιχο, κάμψεις στον τοίχο','Squats, resistance band rows, wall push-ups'],
  weights:['Καθίσματα, κωπηλατική με αλτήρες, κάμψεις στον τοίχο','Squats, dumbbell rows, wall push-ups'],
};

export function movementWeek(profile, eligibility, english) {
  const p = preferences(profile);
  if (p.place === 'off' || p.limited || eligibility.reasons.length || eligibility.borderline) return [];
  const lang = english ? 1 : 0;
  const minutes = Number(p.duration);
  const routine = routines[p.place === 'gym' ? 'gym' : p.gear][lang];
  const rounds = p.level === 'regular' && minutes >= 25 ? 2 : 1;
  const cardio = p.place === 'gym' ? ['Στατικό ποδήλατο','Stationary bike'] : ['Περπάτημα','Walking'];
  const rest = ['Ξεκούραση','Rest'][lang];
  const easy = ['σε άνετο ρυθμό','at a comfortable pace'][lang];
  const strength = routine + ' · ' + rounds + [' σετ των 8 επαναλήψεων',' set'+(rounds===1?'':'s')+' of 8 reps'][lang];
  const aerobic = cardio[lang] + ' ' + easy;
  return [strength,aerobic,rest,strength,rest,aerobic,rest];
}
