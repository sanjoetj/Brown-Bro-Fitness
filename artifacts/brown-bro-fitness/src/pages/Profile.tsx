import { useEffect, useState } from 'react';
import { Check, Copy, LogOut, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useLocation } from 'wouter';
import { Brody } from '../components/Brody';
import { useFitness } from '../hooks/use-fitness';
import { EQUIPMENT, EXPERIENCES, GOALS, type Equipment, type Experience, type Goal, type Preferences } from '../lib/fitness';

export default function Profile() {
  const {account,preferences,setPreferences,reset,logout,rotateCode} = useFitness();
  const [,navigate] = useLocation();
  const [form,setForm] = useState<Preferences>(preferences!);
  const [confirm,setConfirm] = useState(false);
  const [saved,setSaved] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [freshCode,setFreshCode] = useState('');
  const [copyStatus,setCopyStatus] = useState('');
  useEffect(()=>{ if(!saved)return;const timer=window.setTimeout(()=>setSaved(false),2800);return ()=>window.clearTimeout(timer); },[saved]);
  const update = <K extends keyof Preferences>(key:K,value:Preferences[K])=>setForm(old=>({...old,[key]:value}));
  const save = async (e:React.FormEvent) => {
    e.preventDefault();setBusy(true);setError('');
    try { await setPreferences({...form,name:form.name.trim()||'friend'});setSaved(true); }
    catch (failure) { setError(failure instanceof Error?failure.message:'Could not save your changes.'); }
    finally { setBusy(false); }
  };
  const resetAll = async () => {
    setBusy(true);setError('');
    try { await reset();setConfirm(false);navigate('/'); }
    catch (failure) { setError(failure instanceof Error?failure.message:'Could not reset your workouts.'); }
    finally { setBusy(false); }
  };
  const signOut = async () => {
    setBusy(true);setError('');
    try { await logout();navigate('/account'); }
    catch (failure) { setError(failure instanceof Error?failure.message:'Could not sign out.'); }
    finally { setBusy(false); }
  };
  const renewCode = async () => {
    setBusy(true);setError('');setCopyStatus('');
    try { const result = await rotateCode();setFreshCode(result.code); }
    catch (failure) { setError(failure instanceof Error?failure.message:'Could not create a new code.'); }
    finally { setBusy(false); }
  };
  const copyCode = async () => {
    try { await navigator.clipboard.writeText(freshCode);setCopyStatus('Copied. Keep it somewhere safe.'); }
    catch { setCopyStatus('Copy is unavailable. Select the code and copy it manually.'); }
  };
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">YOUR CORNER</span><h1>Make it yours.</h1><p>Plans change. Life changes. Your training can change with you.</p></div>
    <div className="profile-grid"><form className="card profile-form" onSubmit={save}><div style={{display:'flex',alignItems:'center',gap:9}}><SlidersHorizontal size={21} color="#b6552d"/><h3 style={{margin:0}}>Training preferences</h3></div>
      <label className="field-label" htmlFor="profile-name">YOUR NAME</label><input id="profile-name" className="field" value={form.name} onChange={e=>update('name',e.target.value)} maxLength={30} data-testid="input-profile-name"/>
      <span className="field-label">YOUR GOAL</span><div className="pref-pills">{(Object.keys(GOALS) as Goal[]).map(key=><button type="button" className={`pref-pill ${form.goal===key?'selected':''}`} onClick={()=>update('goal',key)} key={key} data-testid={`button-profile-goal-${key}`}>{GOALS[key]}</button>)}</div>
      <span className="field-label">EXPERIENCE</span><div className="pref-pills">{(Object.keys(EXPERIENCES) as Experience[]).map(key=><button type="button" className={`pref-pill ${form.experience===key?'selected':''}`} onClick={()=>update('experience',key)} key={key} data-testid={`button-profile-experience-${key}`}>{EXPERIENCES[key]}</button>)}</div>
      <span className="field-label">EQUIPMENT</span><div className="pref-pills">{(Object.keys(EQUIPMENT) as Equipment[]).map(key=><button type="button" className={`pref-pill ${form.equipment===key?'selected':''}`} onClick={()=>update('equipment',key)} key={key} data-testid={`button-profile-equipment-${key}`}>{EQUIPMENT[key]}</button>)}</div>
      <span className="field-label">DAYS PER WEEK</span><div className="pref-pills">{[2,3,4,5,6].map(n=><button type="button" className={`pref-pill ${form.days===n?'selected':''}`} onClick={()=>update('days',n)} key={n} data-testid={`button-profile-days-${n}`}>{n} days</button>)}</div>
      <span className="field-label">WORKOUT LENGTH</span><div className="pref-pills">{[20,30,45,60].map(n=><button type="button" className={`pref-pill ${form.length===n?'selected':''}`} onClick={()=>update('length',n)} key={n} data-testid={`button-profile-length-${n}`}>{n} min</button>)}</div>
      <button className="button rust" type="submit" disabled={busy} data-testid="button-save-profile">{busy?'Saving…':'Save changes'} <Check size={17}/></button>{saved&&<span style={{marginLeft:12,fontSize:13,fontWeight:700,color:'var(--rust)'}} role="status" data-testid="status-profile-saved">Saved. Your plan is updated.</span>}
      {error&&!confirm&&<p role="alert" style={{color:'var(--rust)',fontSize:13,marginTop:12}}>{error}</p>}
    </form><aside><div className="coach-card" style={{minHeight:250}}><span className="eyebrow">FROM BRODY</span><p>Your plan should fit your life. Not the other way around.</p><Brody className="mini-brody" pose="wave"/></div>
      <div className="card danger-card"><span className="eyebrow">YOUR ACCOUNT</span><h3 style={{margin:'10px 0'}}>Your member code</h3><p>Signed in as <strong>{account?.email}</strong>. You need your email and code to sign in on another device.</p>
        {!account?.emailVerified&&<div style={{padding:'12px 0 18px'}}><p>Your email is not verified yet. Verify it now so you can recover your code if you lose it.</p><button className="button outline small" type="button" onClick={()=>navigate('/verify')} data-testid="button-verify-email">Verify email</button></div>}
        {account?.emailVerified&&<p style={{fontSize:13}}>Email verified. If you lose your code, you can request a replacement from the sign-in page.</p>}
        <button type="button" className="button outline small" onClick={()=>void renewCode()} disabled={busy} data-testid="button-rotate-code"><RotateCcw size={15}/> Generate a new code</button>
        {freshCode&&<div style={{marginTop:14,padding:12,background:'var(--paper)',borderRadius:12}}><span className="eyebrow">NEW CODE — SHOWN ONCE</span><p style={{fontWeight:800,overflowWrap:'anywhere',userSelect:'all',margin:'8px 0'}} data-testid="text-new-code">{freshCode}</p><p style={{fontSize:12}}>Your previous code no longer works. Save this before leaving.</p><button className="button outline small" type="button" onClick={()=>void copyCode()} data-testid="button-copy-new-code"><Copy size={14}/> Copy code</button>{copyStatus&&<p role="status" style={{fontSize:12,margin:'8px 0 0'}}>{copyStatus}</p>}</div>}
        <button type="button" className="button outline small" style={{marginTop:14}} onClick={()=>void signOut()} disabled={busy||!!freshCode} data-testid="button-sign-out"><LogOut size={15}/> Sign out</button>
        {freshCode&&<button type="button" className="text-link" style={{marginTop:12,display:'block'}} onClick={()=>setFreshCode('')} data-testid="button-code-saved">I've saved my new code</button>}
      </div>
      <div className="card danger-card"><span className="eyebrow">START FRESH</span><h3 style={{margin:'10px 0'}}>Need a clean slate?</h3><p>Resetting removes your preferences, workout history and current session from your account on every device. This can't be undone.</p><button type="button" className="button outline small" onClick={()=>setConfirm(true)} disabled={busy} data-testid="button-reset-account"><RotateCcw size={15}/> Reset my journey</button></div></aside></div>
    {confirm&&<div className="overlay" role="dialog" aria-modal="true" aria-label="Reset your journey"><div className="modal"><Brody className="mini-brody" pose="rest"/><span className="eyebrow">ONE LAST CHECK</span><h2>Start over?</h2><p>This clears your plan, progress and history from your account on every device. You can always build a new plan with Brody.</p>{error&&<p role="alert" style={{color:'var(--rust)'}}>{error}</p>}<div className="modal-actions"><button className="button outline" onClick={()=>setConfirm(false)} disabled={busy} data-testid="button-cancel-reset">Keep my progress</button><button className="button rust" onClick={()=>void resetAll()} disabled={busy} data-testid="button-confirm-reset">{busy?'Resetting…':'Yes, reset everything'}</button></div></div></div>}
  </div>;
}