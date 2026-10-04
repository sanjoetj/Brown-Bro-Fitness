import { useState } from 'react';
import { ArrowRight, Check, Clock3, Moon, MoveUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { SectionHeading } from '../components/Shell';
import { WorkoutVisualGuide } from '../components/WorkoutVisualGuide';
import { useFitness } from '../hooks/use-fitness';
import { dayIndex, dateForDay, getPlan, localDate, WEEKDAYS } from '../lib/fitness';

export default function Plan() {
  const {preferences,history} = useFitness();
  const plan = getPlan(preferences!);
  const [selected,setSelected] = useState(dayIndex());
  const workout = plan[selected];
  const completed = history.some(h=>h.date===localDate(dateForDay(selected))&&h.day===selected);
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">THE GAME PLAN</span><h1>Your week, your way.</h1><p>Built around your life, not the other way around. {preferences!.days} workout days, plenty of room to breathe.</p></div>
    <div className="day-cards">{plan.map((item,i)=><button key={i} onClick={()=>setSelected(i)} className={`day-card ${i===selected?'active':''} ${!item?'rest':''}`} data-testid={`button-select-day-${i}`}><div className="day-card-top"><span className="eyebrow" style={{color:i===selected?'#6c4a2b':undefined}}>{WEEKDAYS[i].slice(0,3).toUpperCase()} · {dateForDay(i).getDate()}</span>{history.some(h=>h.date===localDate(dateForDay(i))&&h.day===i)?<Check size={17}/>:item?<MoveUpRight size={17}/>:<Moon size={17}/>}</div><h3>{item?.title || 'Rest & reset'}</h3><p>{item?`${item.duration} min · ${item.exercises.length} moves`:'Recovery counts, too'}</p></button>)}</div>
    <SectionHeading title={`${WEEKDAYS[selected]}'s details`}/>
    <div className="card day-detail" data-testid="card-selected-day"><div className="day-detail-header"><div><span className="eyebrow">{workout?'WORKOUT DAY':'REST DAY'} {completed?'· COMPLETED':''}</span><h2 style={{margin:'8px 0'}}>{workout?.title || 'Take a breather.'}</h2><p style={{color:'var(--sub)',lineHeight:1.6,margin:0}}>{workout?.focus || 'A walk, a stretch, or absolutely nothing. Recovery helps you come back stronger.'}</p></div>{!workout&&<Moon size={28} color="#b6552d"/>}</div>
      {workout&&<><div style={{display:'flex',gap:18,margin:'20px 0 5px',fontSize:13,fontWeight:700,color:'var(--sub)'}}><span style={{display:'flex',gap:5,alignItems:'center'}}><Clock3 size={15}/>{workout.duration} minutes</span><span>{workout.exercises.length} exercises</span></div><div>{workout.exercises.map((move,i)=><div className="routine-row" key={i}><span className="exercise-number">{String(i+1).padStart(2,'0')}</span><div><strong>{move.name}</strong><small>{move.sets} sets · {move.reps}</small></div></div>)}</div><WorkoutVisualGuide key={selected} exercises={workout.exercises} equipment={preferences!.equipment} id="plan-visual-guide"/><Link href={`/today?day=${selected}`} className="button rust" style={{marginTop:23}} data-testid="link-open-day-workout">{completed?'View completed day':'Go to this workout'} <ArrowRight size={17}/></Link></>}
    </div>
    <p style={{color:'var(--sub)',fontSize:12,marginTop:20}}>Your plan updates when you change your preferences. <Link href="/profile" className="text-link" data-testid="link-adjust-plan">Adjust my plan <ArrowRight size={13}/></Link></p>
  </div>;
}