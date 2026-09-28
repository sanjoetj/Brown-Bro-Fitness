import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useLocation } from 'wouter';
import { Brody } from '../components/Brody';
import { useFitness } from '../hooks/use-fitness';
import { DEFAULT_PREFERENCES, EQUIPMENT, EXPERIENCES, GOALS, type Equipment, type Experience, type Goal, type Preferences } from '../lib/fitness';

const steps = [
  {eyebrow:'01 / THE WHY',title:'What brings you here?',description:'There is no wrong answer. We will build around what matters to you.'},
  {eyebrow:'02 / YOUR START',title:'Where are you starting?',description:'No judgment here. Just the right starting line for you.'},
  {eyebrow:'03 / YOUR SETUP',title:'What do you have handy?',description:'A good workout meets you wherever you are.'},
  {eyebrow:'04 / YOUR WEEK',title:'How often can you show up?',description:'Choose something that fits real life. You can always change it.'},
  {eyebrow:'05 / YOUR TIME',title:'Make it yours.',description:'One last thing, then your plan is ready to roll.'},
];
export default function Onboarding() {
  const [,navigate] = useLocation();
  const {setPreferences} = useFitness();
  const [step,setStep] = useState(0);
  const [form,setForm] = useState<Preferences>(DEFAULT_PREFERENCES);
  const update = <K extends keyof Preferences>(key:K,value:Preferences[K]) => setForm(old=>({...old,[key]:value}));
  const next = () => { if(step<4) setStep(step+1); else {setPreferences({...form,name:form.name.trim() || 'friend'}); navigate('/today');} };
  const current = steps[step];
  return <div className="onboard-wrap">
    <section className="onboard-art">
      <div className="brand"><span className="brand-mark"><span style={{fontSize:25}}>B</span></span><span>BROWN BRO<small>FITNESS CLUB</small></span></div>
      <h1>Strong starts <em>here.</em></h1><p>Meet Brody. Your workout buddy, hype man, and reminder that you belong here.</p>
      <Brody className="onboard-mascot" pose="wave"/>
    </section>
    <section className="onboard-form-wrap"><div className="onboard-form animate-in" key={step}>
      <div className="step-track" aria-label={`Step ${step+1} of 5`}>{steps.map((_,i)=><span key={i} className={i<=step?'done':''}/>)}</div>
      <span className="eyebrow">{current.eyebrow}</span><h2>{current.title}</h2><p className="description">{current.description}</p>
      {step===0&&<div className="choice-grid">{(Object.keys(GOALS) as Goal[]).map((key)=><button key={key} type="button" className={`choice ${form.goal===key?'selected':''}`} onClick={()=>update('goal',key)} data-testid={`button-goal-${key}`}><strong>{GOALS[key]}</strong><small>{({strength:'Feel capable in your body',energy:'More good days, more often',endurance:'Go longer, feel better',balanced:'A little of everything'})[key]}</small></button>)}</div>}
      {step===1&&<div className="choice-grid">{(Object.keys(EXPERIENCES) as Experience[]).map((key)=><button key={key} type="button" className={`choice ${form.experience===key?'selected':''}`} onClick={()=>update('experience',key)} data-testid={`button-experience-${key}`}><strong>{EXPERIENCES[key]}</strong><small>{({beginner:'We will take it one step at a time',intermediate:'Let us build on that momentum',advanced:'Ready for a fresh challenge'})[key]}</small></button>)}</div>}
      {step===2&&<div className="choice-grid">{(Object.keys(EQUIPMENT) as Equipment[]).map((key)=><button key={key} type="button" className={`choice ${form.equipment===key?'selected':''}`} onClick={()=>update('equipment',key)} data-testid={`button-equipment-${key}`}><strong>{EQUIPMENT[key]}</strong><small>{({bodyweight:'No equipment needed',dumbbells:'A pair of weights is plenty',gym:'Machines and weights available'})[key]}</small></button>)}</div>}
      {step===3&&<div className="choice-grid">{[2,3,4,5,6].map(n=><button key={n} type="button" className={`choice ${form.days===n?'selected':''}`} onClick={()=>update('days',n)} data-testid={`button-days-${n}`}><strong>{n} days a week</strong><small>{n<=3?'Room to build a rhythm':n===4?'A steady groove':'You are making moves'}</small></button>)}</div>}
      {step===4&&<><div className="choice-grid">{[20,30,45,60].map(n=><button key={n} type="button" className={`choice ${form.length===n?'selected':''}`} onClick={()=>update('length',n)} data-testid={`button-length-${n}`}><strong>{n} minutes</strong><small>{n===20?'Quick and focused':n===30?'Just the sweet spot':n===45?'A little extra time':'The full session'}</small></button>)}</div><label className="field-label" htmlFor="name">What should Brody call you?</label><input id="name" className="field" value={form.name} onChange={e=>update('name',e.target.value)} placeholder="Your first name" maxLength={30} data-testid="input-name"/></>}
      <div className="step-actions">{step>0?<button className="button outline" onClick={()=>setStep(step-1)} data-testid="button-back"><ArrowLeft size={17}/> Back</button>:<span/>}<button className="button rust" onClick={next} data-testid="button-next">{step===4?<>Build my plan <Check size={18}/></>:<>Keep going <ArrowRight size={18}/></>}</button></div>
    </div></section>
  </div>;
}