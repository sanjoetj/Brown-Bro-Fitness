import { ArrowRight, CalendarCheck2, Check, Flame, TrendingUp } from 'lucide-react';
import { Link } from 'wouter';
import { Brody } from '../components/Brody';
import { SectionHeading } from '../components/Shell';
import { useFitness } from '../hooks/use-fitness';
import { getStats, localDate } from '../lib/fitness';

export default function Progress() {
  const {preferences,history} = useFitness();
  const stats = getStats(history,preferences!.days);
  const recent = [...history].sort((a,b)=>b.date.localeCompare(a.date));
  return <div className="animate-in"><div className="page-intro"><span className="eyebrow">THE RECEIPTS</span><h1>Look how far<br/>you've come.</h1><p>Every session counts. Not just the big ones.</p></div>
    <div className="metric-grid"><div className="card metric highlight"><Flame size={23}/><div><strong data-testid="text-streak">{stats.streak}</strong><br/><span>day streak</span></div></div><div className="card metric"><CalendarCheck2 size={23} color="#b6552d"/><div><strong data-testid="text-completed">{stats.total}</strong><br/><span>workouts done</span></div></div><div className="card metric"><TrendingUp size={23} color="#b6552d"/><div><strong data-testid="text-consistency">{stats.consistency}%</strong><br/><span>of this week's goal</span></div></div></div>
    <div className="coach-card" style={{marginTop:18,minHeight:175}}><span className="eyebrow">BRODY'S TWO CENTS</span><p style={{maxWidth:500}}>{stats.total===0?'The first rep is showing up. The rest follows.':stats.thisWeek>=preferences!.days?'You did what you said you would do this week. That matters.':`${stats.thisWeek} of ${preferences!.days} planned workouts this week. Keep your own pace.`}</p><Brody className="mini-brody" pose="cheer"/></div>
    <SectionHeading title="Recent sessions" href="/today" label="Go to today"/>
    {recent.length===0?<div className="empty"><Brody className="mini-brody" pose="wave" style={{width:110,height:110}}/><h3>Fresh start, full potential.</h3><p>Your workouts will live here once you finish your first session. Brody's ready when you are.</p><Link href="/today" className="button rust" data-testid="link-first-workout">Start your first workout <ArrowRight size={17}/></Link></div>:<div className="history-list">{recent.map((entry)=><div className="card history-row" key={entry.id} data-testid={`row-workout-${entry.id}`}><span className="exercise-number" style={{background:'var(--gold)',color:'var(--ink)'}}><Check size={18}/></span><div><strong>{entry.title}</strong><small>{new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).format(new Date(`${entry.date}T12:00:00`))}{entry.date===localDate()?' · Today':''}</small></div><span className="history-end">{entry.duration} min</span></div>)}</div>}
  </div>;
}