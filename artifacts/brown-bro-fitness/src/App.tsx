import { useEffect, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { FitnessProvider, useFitness } from './hooks/use-fitness';
import { Shell } from './components/Shell';
import Onboarding from './pages/Onboarding';
import Today from './pages/Today';
import Plan from './pages/Plan';
import Progress from './pages/Progress';
import Profile from './pages/Profile';

function Home() {
  const {preferences} = useFitness();
  const [,navigate] = useLocation();
  useEffect(()=>{if(preferences)navigate('/today');},[preferences,navigate]);
  return preferences ? null : <Onboarding/>;
}
function Protected({children}:{children:ReactNode}) {
  const {preferences} = useFitness();
  const [,navigate] = useLocation();
  useEffect(()=>{if(!preferences)navigate('/');},[preferences,navigate]);
  return preferences ? <Shell>{children}</Shell> : null;
}
function NotFound() {
  const {preferences} = useFitness();
  return <div className="onboard-wrap" style={{gridTemplateColumns:'1fr',minHeight:'100dvh'}}><div style={{margin:'auto',padding:30,textAlign:'center'}}><span className="eyebrow">WRONG TURN, GOOD COMPANY</span><h1 style={{marginTop:15}}>This page took a rest day.</h1><p style={{color:'var(--sub)',marginBottom:25}}>No worries. Let's get you back on track.</p><Link href={preferences?'/today':'/'} className="button rust" data-testid="link-back-home"><ArrowLeft size={17}/> Back to the good stuff</Link></div></div>;
}
function Routes() {
  return <Switch>
    <Route path="/" component={Home}/>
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