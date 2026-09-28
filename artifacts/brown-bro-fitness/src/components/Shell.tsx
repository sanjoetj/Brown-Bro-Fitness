import { ArrowUpRight, CalendarDays, ChartNoAxesColumnIncreasing, House, UserRound, Zap } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Brody } from './Brody';
import { useFitness } from '../hooks/use-fitness';

const links = [
  {href:'/today',label:'Today',icon:House},
  {href:'/plan',label:'My plan',icon:CalendarDays},
  {href:'/progress',label:'Progress',icon:ChartNoAxesColumnIncreasing},
  {href:'/profile',label:'Profile',icon:UserRound},
];
export function Shell({children}:{children:React.ReactNode}) {
  const [location] = useLocation();
  const {preferences} = useFitness();
  const date = new Intl.DateTimeFormat('en-US',{weekday:'long',month:'short',day:'numeric'}).format(new Date());
  return <div className="app-shell">
    <aside className="side-nav">
      <Link href="/today" className="brand" data-testid="link-brand"><span className="brand-mark"><Zap size={24} fill="currentColor"/></span><span>BROWN BRO<small>FITNESS CLUB</small></span></Link>
      <nav className="side-links" aria-label="Main navigation">{links.map(({href,label,icon:Icon})=><Link key={href} href={href} className={`nav-link ${location.split('?')[0]===href?'active':''}`} data-testid={`link-${href.slice(1)}`}><Icon size={19} strokeWidth={2.2}/>{label}</Link>)}</nav>
      <div className="side-note"><Brody className="mini-brody" pose="cheer"/><p>Good things happen when you show up. I'm glad you're here.</p><span className="eyebrow" style={{color:'#f1be63'}}>— BRODY</span></div>
    </aside>
    <main className="main"><div className="content"><header className="topbar"><span className="eyebrow" data-testid="text-current-date">{date.toUpperCase()}</span><div className="top-right"><span>Hey, {preferences?.name || 'friend'}</span><Link href="/profile" className="top-avatar" aria-label="Your profile" data-testid="link-avatar">{(preferences?.name || 'B').slice(0,1).toUpperCase()}</Link></div></header>{children}</div></main>
    <nav className="mobile-nav" aria-label="Mobile navigation">{links.map(({href,label,icon:Icon})=><Link key={href} href={href} className={`nav-link ${location.split('?')[0]===href?'active':''}`} data-testid={`link-mobile-${href.slice(1)}`}><Icon size={20} strokeWidth={2.2}/>{label}</Link>)}</nav>
  </div>;
}
export function SectionHeading({title,href,label}:{title:string;href?:string;label?:string}) {
  return <div className="section-heading"><h2>{title}</h2>{href&&label&&<Link href={href} className="text-link" data-testid={`link-${href.slice(1)}-section`}>{label}<ArrowUpRight size={16}/></Link>}</div>;
}