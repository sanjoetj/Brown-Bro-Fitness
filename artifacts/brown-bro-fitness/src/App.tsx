import { useEffect, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { FitnessProvider, useFitness } from './hooks/use-fitness';
import { Shell } from './components/Shell';
import AccountPage from './pages/Account';
import Onboarding from './pages/Onboarding';
import Today from './pages/Today';
import Plan from './pages/Plan';
import Progress from './pages/Progress';
import Profile from './pages/Profile';
import VerifyEmail from './pages/VerifyEmail';

function Home() {
  const {account,preferences} = useFitness();
  const [,navigate] = useLocation();
  useEffect(()=>{
    if(!account) navigate('/account');
    else if(account.verificationRequired && !account.emailVerified) navigate('/verify');
    else if(preferences) navigate('/today');
  },[account,preferences,navigate]);
  return account && (!account.verificationRequired || account.emailVerified) && !preferences ? <Onboarding/> : null;
}
function Protected({children}:{children:ReactNode}) {
  const {account,preferences} = useFitness();
  const [,navigate] = useLocation();
  useEffect(()=>{
    if(!account) navigate('/account');
    else if(account.verificationRequired && !account.emailVerified) navigate('/verify');
    else if(!preferences) navigate('/');
  },[account,preferences,navigate]);
  return account && preferences ? <Shell>{children}</Shell> : null;
}
function AccountRoute() {
  const {account,legacyAvailable,register,login,requestRecovery,recoverCode,importLegacy} = useFitness();
  return <AccountPage account={account} legacyAvailable={legacyAvailable} register={register} login={login} requestRecovery={requestRecovery} recoverCode={recoverCode} importLegacy={importLegacy}/>;
}
function VerificationRoute() {
  const {account} = useFitness();
  const [,navigate] = useLocation();
  useEffect(()=>{if(!account)navigate('/account');else if(account.emailVerified)navigate('/');},[account,navigate]);
  return account && !account.emailVerified ? <VerifyEmail/> : null;
}
function NotFound() {
  const {account,preferences} = useFitness();
  return <div className="onboard-wrap" style={{gridTemplateColumns:'1fr',minHeight:'100dvh'}}><div style={{margin:'auto',padding:30,textAlign:'center'}}><span className="eyebrow">WRONG TURN, GOOD COMPANY</span><h1 style={{marginTop:15}}>This page took a rest day.</h1><p style={{color:'var(--sub)',marginBottom:25}}>No worries. Let's get you back on track.</p><Link href={!account?'/account':preferences?'/today':'/'} className="button rust" data-testid="link-back-home"><ArrowLeft size={17}/> Back to the good stuff</Link></div></div>;
}
function Routes() {
  const {loading,loadError,retryLoad} = useFitness();
  if(loading) return <div className="onboard-wrap" style={{display:'grid',placeItems:'center',minHeight:'100dvh'}} role="status"><p>Getting your space ready…</p></div>;
  if(loadError) return <div className="onboard-wrap" style={{display:'grid',placeItems:'center',minHeight:'100dvh'}}><div className="card" style={{maxWidth:440,margin:20,textAlign:'center'}}><h2>We couldn't load your account.</h2><p>{loadError}</p><button className="button rust" onClick={()=>void retryLoad()}>Try again</button></div></div>;
  return <Switch>
    <Route path="/" component={Home}/>
    <Route path="/account" component={AccountRoute}/>
    <Route path="/verify" component={VerificationRoute}/>
    <Route path="/today">{<Protected><Today/></Protected>}</Route>
    <Route path="/plan">{<Protected><Plan/></Protected>}</Route>
    <Route path="/progress">{<Protected><Progress/></Protected>}</Route>
    <Route path="/profile">{<Protected><Profile/></Protected>}</Route>
    <Route component={NotFound}/>
  </Switch>;
}
function App() {
  return <FitnessProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/,'')}><Routes/></WouterRouter></FitnessProvider>;
}
export default App;