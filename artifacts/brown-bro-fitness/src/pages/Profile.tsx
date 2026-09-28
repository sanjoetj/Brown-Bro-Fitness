import { useEffect, useState } from 'react';
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useLocation } from 'wouter';
import { Brody } from '../components/Brody';
import { useFitness } from '../hooks/use-fitness';
import { EQUIPMENT, EXPERIENCES, GOALS, type Equipment, type Experience, type Goal, type Preferences } from '../lib/fitness';

export default function Profile() {
  const {preferences,setPreferences,reset} = useFitness();
  const [,navigate] = useLocation();
  const [form,setForm] = useState<Preferences>(preferences!);
  const [confirm,setConfirm] = useState(false);
  const [saved,setSaved] = useState(false);
  useEffect(()=>{ if(!saved)return;const timer=window.setTimeout(()=>setSaved(false),2800);return ()=>window.clearTimeout(timer); },[saved]);
  const update = <K extends keyof Preferences>(key:K,value:Preferences[K])=>setForm(old=>({...old,[key]:value}));
  const save = (e:React.FormEvent) => {e.preventDefault();setPreferences({...form,name:form.name.trim()||'friend'});setSaved(true);};
  const resetAll = () => {reset();navigate('/');};
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">YOUR CORNER</span><h1>Make it yours.</h1><p>Plans change. Life changes. Your training can change with you.</p></div>
    <div className="profile-grid"><form className="card profile-form" onSubmit={save}><div style={{display:'flex',alignItems:'center',gap:9}}><SlidersHorizontal size={21} color="#b6552d"/><h3 style={{margin:0}}>Training preferences</h3></div>
      <label className="field-label" htmlFor="profile-name">YOUR NAME</label><input id="profile-name" className="field" value={form.name} onChange={e=>update('name',e.target.value)} maxLength={30} data-testid="input-profile-name"/>
      <span className="field-label">YOUR GOAL</span><div className="pref-pills">{(Object.keys(GOALS) as Goal[]).map(key=><button type="button" className={`pref-pill ${form.goal===key?'selected':''}`} onClick={()=>update('goal',key)} key={key} data-testid={`button-profile-goal-${key}`}>{GOALS[key]}</button>)}</div>
      <span className="field-label">EXPERIENCE</span><div className="pref-pills">{(Object.keys(EXPERIENCES) as Experience[]).map(key=><button type="button" className={`pref-pill ${form.experience===key?'selected':''}`} onClick={()=>update('experience',key)} key={key} data-testid={`button-profile-experience-${key}`}>{EXPERIENCES[key]}</button>)}</div>
      <span className="field-label">EQUIPMENT</span><div className="pref-pills">{(Object.keys(EQUIPMENT) as Equipment[]).map(key=><button type="button" className={`pref-pill ${form.equipment===key?'selected':''}`} onClick={()=>update('equipment',key)} key={key} data-testid={`button-profile-equipment-${key}`}>{EQUIPMENT[key]}</button>)}</div>
      <span className="field-label">DAYS PER WEEK</span><div className="pref-pills">{[2,3,4,5,6].map(n=><button type="button" className={`pref-pill ${form.days===n?'selected':''}`} onClick={()=>update('days',n)} key={n} data-testid={`button-profile-days-${n}`}>{n} days</button>)}</div>
      <span className="field-label">WORKOUT LENGTH</span><div className="pref-pills">{[20,30,45,60].map(n=><button type="button" className={`pref-pill ${form.length===n?'selected':''}`} onClick={()=>update('length',n)} key={n} data-testid={`button-profile-length-${n}`}>{n} min</button>)}</div>
      <button className="button rust" type="submit" data-testid="button-save-profile">Save changes <Check size={17}/></button>{saved&&<span style={{marginLeft:12,fontSize:13,fontWeight:700,color:'var(--rust)'}} role="status" data-testid="status-profile-saved">Saved. Your plan is updated.</span>}
    </form><aside><div className="coach-card" style={{minHeight:250}}><span className="eyebrow">FROM BRODY</span><p>Your plan should fit your life. Not the other way around.</p><Brody className="mini-brody" pose="wave"/></div><div className="card danger-card"><span className="eyebrow">START FRESH</span><h3 style={{margin:'10px 0'}}>Need a clean slate?</h3><p>Resetting removes your preferences, workout history and current session from this device. This can't be undone.</p><button type="button" className="button outline small" onClick={()=>setConfirm(true)} data-testid="button-reset-account"><RotateCcw size={15}/> Reset my journey</button></div></aside></div>
    {confirm&&<div className="overlay" role="dialog" aria-modal="true" aria-label="Reset your journey"><div className="modal"><Brody className="mini-brody" pose="rest"/><span className="eyebrow">ONE LAST CHECK</span><h2>Start over?</h2><p>This clears your plan, progress and history from this device. You can always build a new plan with Brody.</p><div className="modal-actions"><button className="button outline" onClick={()=>setConfirm(false)} data-testid="button-cancel-reset">Keep my progress</button><button className="button rust" onClick={resetAll} data-testid="button-confirm-reset">Yes, reset everything</button></div></div></div>}
  </div>;
}