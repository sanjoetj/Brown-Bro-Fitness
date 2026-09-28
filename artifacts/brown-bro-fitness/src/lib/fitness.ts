export type Goal = 'strength' | 'energy' | 'endurance' | 'balanced';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type Equipment = 'bodyweight' | 'dumbbells' | 'gym';
export type Preferences = { name: string; goal: Goal; experience: Experience; equipment: Equipment; days: number; length: number };
export type Exercise = { name: string; reps: string; description: string; cue: string; sets: number; rest: number };
export type Workout = { title: string; focus: string; duration: number; exercises: Exercise[]; day: number };
export type Completion = { id: string; date: string; day: number; title: string; duration: number; sets: number };
export type Session = { key: string; exercise: number; completedSets: string[]; startedAt: number; revision?: number };
export type FitnessData = { preferences: Preferences | null; history: Completion[]; session: Session | null };

export const DEFAULT_PREFERENCES: Preferences = { name: '', goal: 'strength', experience: 'beginner', equipment: 'bodyweight', days: 3, length: 30 };
export const WEEKDAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const GOALS: Record<Goal,string> = { strength:'Get stronger', energy:'Feel more energized', endurance:'Build endurance', balanced:'A bit of everything' };
export const EXPERIENCES: Record<Experience,string> = { beginner:'Just getting started', intermediate:'Finding my rhythm', advanced:'Been at it a while' };
export const EQUIPMENT: Record<Equipment,string> = { bodyweight:'Just me', dumbbells:'Dumbbells', gym:'Full gym' };
export const DAY_OPTIONS: Record<number,number[]> = { 2:[0,3], 3:[0,2,4], 4:[0,1,3,5], 5:[0,1,2,4,5], 6:[0,1,2,3,4,5] };
export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const dayIndex = (date = new Date()) => (date.getDay()+6)%7;
export const dateForDay = (day:number) => { const d = new Date(); d.setDate(d.getDate() + day - dayIndex()); return d; };

type Entry = [string,string,string,string];
const MOVES: Record<Equipment, Record<string,Entry[]>> = {
  bodyweight: {
    lower:[['Bodyweight squats','Sit back and down, then stand tall.','Press through your whole foot.','10–12 reps'],['Reverse lunges','Step one foot back and lower with control.','Keep your chest proud.','8 each side'],['Glute bridges','Lift your hips from the floor and squeeze.','Pause at the top.','12–15 reps'],['Calf raises','Rise onto your toes, then lower slowly.','Find your balance first.','15 reps']],
    upper:[['Incline push-ups','Place hands on a sturdy surface and press away.','Keep your body in one line.','8–10 reps'],['Superman lifts','Lift arms and legs gently while lying face down.','Reach long, not high.','10 reps'],['Plank shoulder taps','From a plank, tap each opposite shoulder.','Keep hips as still as you can.','10 each side'],['Tricep dips','Use a stable chair and bend your elbows gently.','Keep shoulders relaxed.','8–10 reps']],
    cardio:[['March to high knees','Drive each knee upward at your own pace.','Swing your arms naturally.','40 sec'],['Step jacks','Step side to side while raising your arms.','Stay light on your feet.','40 sec'],['Mountain climbers','Bring knees toward your chest from a plank.','Move at a pace you own.','30 sec'],['Skater steps','Step side to side and reach across your body.','Soft knees, smooth rhythm.','40 sec']],
    core:[['Dead bugs','Extend opposite arm and leg while on your back.','Keep your lower back grounded.','8 each side'],['Forearm plank','Hold a strong line from shoulders to heels.','Breathe the whole time.','30 sec'],['Bird dogs','Extend opposite arm and leg on all fours.','Reach long and move slowly.','8 each side'],['Side plank','Hold your body in a straight side line.','Push the floor away.','20 sec each']],
  },
  dumbbells: {
    lower:[['Goblet squats','Hold one dumbbell at your chest and squat.','Drive through your heels.','10–12 reps'],['Dumbbell reverse lunges','Step back into a lunge holding weights by your sides.','Keep the front knee steady.','8 each side'],['Romanian deadlifts','Hinge at your hips with dumbbells close to legs.','Feel your hamstrings stretch.','10 reps'],['Weighted calf raises','Hold weights at your sides and rise onto your toes.','Lower slowly.','15 reps']],
    upper:[['Dumbbell floor press','Press weights up while lying on the floor.','Keep elbows at a comfortable angle.','10 reps'],['Bent-over rows','Hinge forward and pull weights toward your ribs.','Squeeze shoulder blades together.','10 reps'],['Shoulder press','Press dumbbells overhead from shoulder height.','Keep your ribs down.','8–10 reps'],['Hammer curls','Curl weights with palms facing inward.','Keep elbows close.','12 reps']],
    cardio:[['Dumbbell march','March in place holding light dumbbells.','Stand tall and breathe.','40 sec'],['Squat to press','Squat, stand, and press weights overhead.','Use your legs to start the lift.','10 reps'],['Alternating step-back','Step back and return while holding dumbbells.','Control each step.','40 sec'],['Farmer carry','Walk steadily with weights at your sides.','Shoulders back, chest open.','45 sec']],
    core:[['Weighted dead bugs','Hold one dumbbell above your chest as legs extend.','Keep your back on the floor.','8 each side'],['Dumbbell twists','Rotate gently side to side while seated.','Move from your torso.','12 each side'],['Plank dumbbell drag','Drag a dumbbell under your chest in a plank.','Keep your hips square.','8 each side'],['Suitcase hold','Stand tall with a weight in one hand.','Do not lean to either side.','30 sec each']],
  },
  gym: {
    lower:[['Leg press','Press the platform away with controlled tempo.','Keep feet flat throughout.','10–12 reps'],['Barbell squats','Squat with the bar balanced across your upper back.','Brace before each rep.','8 reps'],['Romanian deadlifts','Hinge at the hips with the bar close to your legs.','Keep your spine long.','10 reps'],['Seated calf raises','Raise your heels under the machine pad.','Pause at the top.','15 reps']],
    upper:[['Chest press','Push the handles forward and return slowly.','Keep shoulder blades tucked.','10 reps'],['Lat pulldowns','Pull the bar toward your upper chest.','Lead with your elbows.','10 reps'],['Seated cable rows','Pull the handle toward your waist.','Stay tall through your chest.','10 reps'],['Dumbbell shoulder press','Press weights overhead with control.','Keep your ribs stacked.','8–10 reps']],
    cardio:[['Treadmill intervals','Alternate a brisk walk and an easy walk.','Choose your own brisk pace.','3 min'],['Rower','Drive with legs, then pull with arms.','Smooth strokes beat fast strokes.','2 min'],['Bike intervals','Alternate steady and quicker pedaling.','Keep shoulders relaxed.','3 min'],['Farmer carry','Walk with challenging weights at your sides.','Stand tall.','45 sec']],
    core:[['Cable crunches','Curl your ribs toward your hips against resistance.','Let your abs do the work.','12 reps'],['Hanging knee raises','Draw knees toward your chest while hanging.','Avoid swinging.','10 reps'],['Pallof press','Press a cable handle away without twisting.','Resist the rotation.','10 each side'],['Forearm plank','Hold a straight line from shoulders to heels.','Keep breathing.','40 sec']],
  },
};
const FOCUSES = [
  { title:'Full-body foundations', focus:'Your whole body, one confident step at a time.', groups:['lower','upper','core','cardio'] },
  { title:'Upper-body power', focus:'A little strength from the shoulders down.', groups:['upper','upper','core','cardio'] },
  { title:'Leg day, your way', focus:'Build a solid base without rushing a thing.', groups:['lower','lower','core','cardio'] },
  { title:'Move & recharge', focus:'Get your heart going and leave feeling lighter.', groups:['cardio','cardio','core','lower'] },
  { title:'Full-body flow', focus:'Put it together. You are stronger than last week.', groups:['upper','lower','cardio','core'] },
  { title:'Strong finish', focus:'Show up, put in the work, feel the difference.', groups:['lower','upper','core','cardio'] },
];
export function getPlan(p:Preferences): (Workout|null)[] {
  const active = DAY_OPTIONS[p.days] || DAY_OPTIONS[3];
  return WEEKDAYS.map((_,day) => {
    const slot = active.indexOf(day);
    if(slot < 0) return null;
    const template = FOCUSES[slot];
    const count = p.length <= 20 ? 3 : p.length >= 60 ? 6 : p.length >= 45 ? 5 : 4;
    const goalGroups = p.goal === 'energy' ? ['cardio','upper','lower','core','cardio','lower'] :
      p.goal === 'endurance' ? ['cardio','lower','cardio','core','upper','cardio'] :
      p.goal === 'balanced' ? [template.groups[0],template.groups[1],template.groups[2],template.groups[3],'upper','lower'] :
      [template.groups[0],template.groups[1],template.groups[2],template.groups[3],'lower','upper'];
    const groups = goalGroups.slice(0,count);
    const sets = p.experience === 'beginner' ? 2 : p.experience === 'intermediate' ? 3 : 4;
    const exercises = groups.map((group,i) => {
      const variation = (slot + i) % 4;
      const [name,description,cue,reps] = MOVES[p.equipment][group][variation];
      return { name,description,cue,reps,sets,rest:p.experience === 'advanced' ? 60 : 45 };
    });
    const title = p.goal==='energy' ? ['Morning momentum','Feel-good fuel','Energy builder','Move & recharge','Momentum maker','Finish on a high'][slot] :
      p.goal==='endurance' ? ['Find your pace','Keep it moving','Go a little longer','Rhythm & recovery','Steady strides','Strong finish'][slot] : template.title;
    const focus = p.goal==='energy' ? 'A bright mix of movement to put some good energy back in your day.' :
      p.goal==='endurance' ? 'Find your rhythm and build stamina, one round at a time.' : template.focus;
    return { title, focus, duration:p.length, exercises, day };
  });
}
export function getStats(history:Completion[], days:number) {
  const unique = [...new Set(history.map(h => h.date))].sort().reverse();
  const today = new Date(); today.setHours(0,0,0,0);
  let streak = 0;
  const cursor = new Date(today);
  if (!unique.includes(localDate(cursor))) cursor.setDate(cursor.getDate()-1);
  while(unique.includes(localDate(cursor))) { streak++; cursor.setDate(cursor.getDate()-1); }
  const monday = new Date(today); monday.setDate(today.getDate()-dayIndex(today));
  const thisWeek = history.filter(h => new Date(`${h.date}T12:00:00`) >= monday).length;
  return { streak, total:history.length, thisWeek, consistency:Math.min(100,Math.round(thisWeek/days*100)) };
}