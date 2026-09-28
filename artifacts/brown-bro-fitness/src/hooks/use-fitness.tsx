import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_PREFERENCES, type Completion, type FitnessData, type Preferences, type Session } from '../lib/fitness';

const STORAGE_KEY = 'brown-bro-fitness-v1';
const initial:FitnessData = { preferences:null, history:[], session:null };
type FitnessContextValue = FitnessData & {
  setPreferences:(preferences:Preferences)=>void;
  saveSession:(session:Session|null)=>void;
  finishWorkout:(completion:Completion)=>void;
  reset:()=>void;
};
const FitnessContext = createContext<FitnessContextValue | null>(null);
function read():FitnessData {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if(!value) return initial;
    const parsed = JSON.parse(value) as FitnessData;
    return { preferences:parsed.preferences ? {...DEFAULT_PREFERENCES,...parsed.preferences} : null, history:Array.isArray(parsed.history) ? parsed.history : [], session:parsed.session || null };
  } catch { return initial; }
}
export function FitnessProvider({children}:{children:ReactNode}) {
  const [data,setData] = useState<FitnessData>(read);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); } catch { /* Storage unavailable: app still works in memory. */ } },[data]);
  const setPreferences = (preferences:Preferences) => setData(old => ({...old,preferences,session:null}));
  const saveSession = (session:Session|null) => setData(old => ({...old,session}));
  const finishWorkout = (completion:Completion) => setData(old => ({...old,session:null,history:old.history.some(h => h.id === completion.id) ? old.history : [completion,...old.history]}));
  const reset = () => setData(initial);
  return <FitnessContext.Provider value={{...data,setPreferences,saveSession,finishWorkout,reset}}>{children}</FitnessContext.Provider>;
}
export function useFitness() {
  const context = useContext(FitnessContext);
  if(!context) throw new Error('useFitness must be used within FitnessProvider');
  return context;
}