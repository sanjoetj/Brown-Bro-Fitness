import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Pause, Play, RotateCcw, Sparkles, Timer, X } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Brody } from '../components/Brody';
import { BrodyHero } from '../components/BrodyHero';
import { ExerciseGuide } from '../components/ExerciseGuide';
import { WorkoutVisualGuide } from '../components/WorkoutVisualGuide';
import { SectionHeading } from '../components/Shell';
import { useFitness } from '../hooks/use-fitness';
import { dayIndex, dateForDay, getPlan, getStats, localDate, WEEKDAYS, type Session, type Workout } from '../lib/fitness';

function RestDay({name}:{name:string}) {
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">YOUR SPACE / TODAY</span><h1>Hey, {name}.</h1><p>Even the strongest routines make room to breathe.</p></div>
    <section className="hero"><div className="hero-copy"><span className="eyebrow">A NOTE FROM BRODY</span><h2>Rest is part<br/>of the plan.</h2><p>Take a walk, stretch out, or put your feet up. Showing up again starts with recovering today.</p><Link href="/plan" className="button light" data-testid="link-view-plan">See your week <ArrowRight size={17}/></Link></div><BrodyHero className="hero-mascot"/></section>
    <SectionHeading title="Your week" href="/plan" label="Full plan"/>
  </div>;
}
function FinishedToday({workout}:{workout:Workout}) {
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">SESSION COMPLETE</span><h1>That was all you.</h1><p>One more day of showing yourself what you can do.</p></div><section className="hero"><div className="hero-copy"><span className="eyebrow">BRODY SAYS</span><h2>Look at you<br/>showing up.</h2><p>{workout.title} is in the books. Enjoy that feeling—you earned every bit of it.</p><Link href="/progress" className="button light" data-testid="link-progress-after-workout">See your progress <ArrowRight size={17}/></Link></div><BrodyHero className="hero-mascot"/></section></div>;
}
export default function Today() {
  const [location] = useLocation();
  const {preferences,history,session,saveSession,finishWorkout} = useFitness();
  const [started,setStarted] = useState(false);
  const [showFinish,setShowFinish] = useState(false);
  const [seconds,setSeconds] = useState(45);
  const [running,setRunning] = useState(false);
  const [toast,setToast] = useState('');
  const [saving,setSaving] = useState(false);
  const savingRef = useRef(false);
  const today = dayIndex();
  const queryDay = new URLSearchParams(location.split('?')[1] || window.location.search).get('day');
  const parsedDay = queryDay !== null ? Number(queryDay) : today;
  const selectedDay = Number.isInteger(parsedDay) && parsedDay>=0 && parsedDay<=6 ? parsedDay : today;
  const plan = getPlan(preferences!);
  const workout = plan[selectedDay];
  const date = localDate(dateForDay(selectedDay));
  const key = `${date}-${selectedDay}`;
  const currentSession = session?.key===key ? session : null;
  const completed = history.some(h=>h.id===key);
  const stats = getStats(history,preferences!.days);
  useEffect(()=>{ setStarted(false); setRunning(false); setSeconds(45); },[key]);
  useEffect(()=>{ if(!running) return; const interval = window.setInterval(()=>setSeconds(s=>{if(s<=1){setRunning(false);return 0;} return s-1;}),1000); return ()=>window.clearInterval(interval); },[running]);
  useEffect(()=>{ if(!toast) return; const timeout = window.setTimeout(()=>setToast(''),2800); return ()=>window.clearTimeout(timeout); },[toast]);
  const performSave = async (operation:()=>Promise<void>):Promise<boolean> => {
    if(savingRef.current) return false;
    savingRef.current=true;setSaving(true);
    try { await operation();return true; }
    catch (failure) { setToast(failure instanceof Error?failure.message:'Could not save your workout. Please try again.');return false; }
    finally { savingRef.current=false;setSaving(false); }
  };
  const start = async () => {
    if(!workout) return;
    if(!currentSession && !await performSave(()=>saveSession({key,exercise:0,completedSets:[],startedAt:Date.now(),revision:session?.revision}))) return;
    setStarted(true);
  };
  const patch = (changes:Partial<Session>) => saveSession({...currentSession!,...changes});
  const markSet = async (index:number) => {
    if(!currentSession || !workout) return;
    const id = `${currentSession.exercise}-${index}`;
    const checked = currentSession.completedSets.includes(id);
    const saved = await performSave(()=>patch({completedSets:checked?currentSession.completedSets.filter(s=>s!==id):[...currentSession.completedSets,id]}));
    if(!saved) return;
    if(!checked){setSeconds(workout.exercises[currentSession.exercise].rest);setRunning(true);setToast('Set done. Take your breather.');}
  };
  const changeExercise = async (delta:number) => {
    if(!currentSession || !workout) return;
    if(await performSave(()=>patch({exercise:Math.max(0,Math.min(workout.exercises.length-1,currentSession.exercise+delta))}))) {setRunning(false);setSeconds(45);}
  };
  const leaveSession = () => { setStarted(false); setRunning(false); };
  const finish = async () => {
    if(!workout || !currentSession) return;
    if(!await performSave(()=>finishWorkout({id:key,date,day:selectedDay,title:workout.title,duration:workout.duration,sets:currentSession.completedSets.length}))) return;
    setShowFinish(false);setStarted(false);setRunning(false);
  };
  const allSets = workout ? workout.exercises.reduce((sum,e)=>sum+e.sets,0) : 0;
  if(!workout) return <><RestDay name={preferences!.name}/><div className="week-strip">{plan.map((item,i)=><Link key={i} href={`/plan`} className={`week-day ${i===today?'today':''} ${!item?'rest':''}`} data-testid={`link-week-day-${i}`}><span>{WEEKDAYS[i].slice(0,3).toUpperCase()}</span><strong>{dateForDay(i).getDate()}</strong><div className="week-dot"/></Link>)}</div></>;
  if(completed) return <FinishedToday workout={workout}/>;
  if(started && currentSession) {
    const exercise = workout.exercises[currentSession.exercise];
    const done = Array.from({length:exercise.sets},(_,i)=>currentSession.completedSets.includes(`${currentSession.exercise}-${i}`)).filter(Boolean).length;
    return <div className="animate-in guided-session-page">
      <div className="page-intro"><span className="eyebrow">YOUR GUIDED SESSION / {WEEKDAYS[selectedDay].toUpperCase()}</span><h1>You've got this.</h1><p>One move at a time. Brody's right here with you.</p></div>
      <div className="page-grid"><section className="card session-card">
        <div className="session-top"><span className="eyebrow">MOVE {currentSession.exercise+1} OF {workout.exercises.length}</span><span className="eyebrow">{currentSession.completedSets.length} / {allSets} SETS</span><button className="session-exit" onClick={leaveSession} disabled={saving} data-testid="button-leave-session"><X size={15}/> Save & exit</button></div>
        <div className="progress-line"><span style={{width:`${currentSession.completedSets.length/allSets*100}%`}}/></div>
        <h2 data-testid="text-current-exercise">{exercise.name}</h2><p className="session-desc">{exercise.description}</p>
        <ExerciseGuide name={exercise.name} equipment={preferences!.equipment}/>
        <div className="session-target-row"><div><span className="eyebrow">YOUR TARGET</span><h3 style={{margin:'4px 0 0'}}>{exercise.sets} sets · {exercise.reps}</h3></div><div className="mobile-rest"><span className="eyebrow">REST</span><strong>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</strong><button onClick={()=>{if(seconds===0)setSeconds(exercise.rest);setRunning(!running)}} aria-label={running?'Pause rest timer':'Start rest timer'} data-testid="button-toggle-mobile-timer">{running?<Pause size={15}/>:<Play size={15}/>}</button><button onClick={()=>{setRunning(false);setSeconds(exercise.rest)}} aria-label="Reset rest timer" data-testid="button-reset-mobile-timer"><RotateCcw size={14}/></button></div></div>
        <p className="session-desc session-cue">Brody's tip: {exercise.cue}</p>
        <div className="set-list">{Array.from({length:exercise.sets},(_,i)=><button key={i} className={`set-button ${currentSession.completedSets.includes(`${currentSession.exercise}-${i}`)?'checked':''}`} onClick={()=>void markSet(i)} disabled={saving} data-testid={`button-set-${i+1}`}>{currentSession.completedSets.includes(`${currentSession.exercise}-${i}`)&&<Check size={16} strokeWidth={3}/>}Set {i+1}</button>)}</div>
        <p className="session-set-hint">{done===exercise.sets?'Nice work. You can move on when ready.':'Tap a set when you finish it.'}</p>
        <div className="session-controls"><button className="button outline" onClick={()=>void changeExercise(-1)} disabled={saving||currentSession.exercise===0} data-testid="button-previous-exercise"><ArrowLeft size={17}/> Previous</button>{currentSession.exercise===workout.exercises.length-1?<button className="button rust" onClick={()=>setShowFinish(true)} disabled={saving} data-testid="button-finish-workout">Finish workout <Check size={17}/></button>:<button className="button rust" onClick={()=>void changeExercise(1)} disabled={saving} data-testid="button-next-exercise">Next move <ArrowRight size={17}/></button>}</div>
      </section><aside className="aside-stack">
        <div className="card aside-card"><span className="eyebrow">REST TIMER</span><div className="timer-digits" data-testid="text-rest-timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</div><div className="timer-actions"><button className="button small" onClick={()=>{if(seconds===0)setSeconds(exercise.rest);setRunning(!running)}} data-testid="button-toggle-timer">{running?<><Pause size={15}/> Pause</>:<><Play size={15}/> {seconds===0?'Restart':'Start'}</>}</button><button className="icon-button" onClick={()=>{setRunning(false);setSeconds(exercise.rest)}} aria-label="Reset timer" data-testid="button-reset-timer"><RotateCcw size={17}/></button></div><p style={{fontSize:12,color:'var(--sub)',margin:'14px 0 0'}}>Rest is part of the work, too.</p></div>
        <div className="card aside-card"><span className="eyebrow">UP NEXT</span><h3 style={{marginTop:8}}>Today's moves</h3>{workout.exercises.map((move,i)=><div key={i} className={`queue-row ${i===currentSession.exercise?'active':''}`}><span>{String(i+1).padStart(2,'0')}</span>{move.name}{i<currentSession.exercise&&<Check size={14} style={{marginLeft:'auto'}}/>}</div>)}</div>
      </aside></div>
      {showFinish&&<div className="overlay" role="dialog" aria-modal="true" aria-label="Finish workout"><div className="modal"><Brody className="mini-brody" pose="cheer"/><span className="eyebrow">LOOK AT YOU GO</span><h2>That's a wrap!</h2><p>You completed {currentSession.completedSets.length} of {allSets} sets. Every bit of effort counts. Ready to log this one?</p><div className="modal-actions"><button className="button outline" onClick={()=>setShowFinish(false)} disabled={saving} data-testid="button-keep-going">Keep going</button><button className="button rust" onClick={()=>void finish()} disabled={saving} data-testid="button-confirm-finish">{saving?'Saving…':'Log workout'} <Check size={17}/></button></div></div></div>}
      {toast&&<div className="toast" role="status" data-testid="status-workout">{toast}</div>}
    </div>;
  }
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">YOUR SPACE / {selectedDay===today?'TODAY':WEEKDAYS[selectedDay].toUpperCase()}</span><h1>{selectedDay===today?`Let's go, ${preferences!.name}.`:`${WEEKDAYS[selectedDay]} looks good.`}</h1><p>Your plan is ready. No pressure to be perfect—just show up as you are.</p></div>
    <section className="hero"><div className="hero-copy"><span className="eyebrow">{selectedDay===today?"TODAY'S WORKOUT":`${WEEKDAYS[selectedDay].toUpperCase()} WORKOUT`}</span><h2>{workout.title}.</h2><p>{workout.focus} {workout.duration} minutes, all yours.</p><button className="button light" onClick={()=>void start()} disabled={saving} data-testid="button-start-workout">{saving?'Saving…':currentSession?'Pick up where I left off':'Start workout'} <ArrowRight size={18}/></button><a className="hero-guide-link" href="#visual-guide" data-testid="link-visual-guide">See the visual guide <ArrowRight size={15}/></a></div><BrodyHero className="hero-mascot"/></section>
    <WorkoutVisualGuide key={selectedDay} exercises={workout.exercises} equipment={preferences!.equipment} id="visual-guide"/>
    <SectionHeading title="The week ahead" href="/plan" label="See full plan"/><div className="week-strip">{plan.map((item,i)=><Link key={i} href="/plan" className={`week-day ${i===today?'today':''} ${!item?'rest':''}`} data-testid={`link-week-day-${i}`}><span>{WEEKDAYS[i].slice(0,3).toUpperCase()}</span><strong>{dateForDay(i).getDate()}</strong><div className="week-dot"/></Link>)}</div>
    <div className="today-lower"><div><SectionHeading title="What we're doing"/><div className="card routine-preview">{workout.exercises.map((move,i)=><div className="routine-row" key={i}><span className="exercise-number">{String(i+1).padStart(2,'0')}</span><div><strong>{move.name}</strong><small>{move.sets} sets · {move.reps}</small></div><ArrowRight className="arrow" size={16}/></div>)}</div></div><div><SectionHeading title="A little reminder"/><div className="coach-card"><span className="eyebrow">FROM BRODY</span><p>{stats.streak>0?`${stats.streak} day streak. Keep showing up for you.`:'You do not need to be ready. You just need to begin.'}</p><Brody className="mini-brody" pose="cheer"/></div></div></div>
    <div style={{height:15}}/><div className="eyebrow" style={{display:'flex',alignItems:'center',gap:8,color:'var(--sub)'}}><Clock3 size={14}/> {workout.duration} MINUTES <Sparkles size={14}/> MADE FOR YOU <Timer size={14}/> YOUR PACE <CheckCircle2 size={14}/> NO PRESSURE</div>
    {toast&&<div className="toast" role="alert" data-testid="status-workout">{toast}</div>}
  </div>;
}