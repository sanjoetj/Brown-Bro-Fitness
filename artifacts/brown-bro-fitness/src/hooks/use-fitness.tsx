import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_PREFERENCES, type Completion, type FitnessData, type Preferences, type Session } from '../lib/fitness';

const LEGACY_STORAGE_KEY = 'brown-bro-fitness-v1';
const emptyState: FitnessData = { preferences: null, history: [], session: null };

export type FitnessAccount = { id: string; email: string; emailVerified: boolean; verificationRequired: boolean };
type Registration = FitnessAccount & { code: string; verificationEmailSent?: boolean };

type FitnessContextValue = FitnessData & {
  account: FitnessAccount | null;
  loading: boolean;
  loadError: string | null;
  legacyAvailable: boolean;
  retryLoad: () => Promise<void>;
  register: (email: string) => Promise<Registration>;
  login: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  rotateCode: () => Promise<Registration>;
  sendVerification: () => Promise<void>;
  confirmVerification: (token: string) => Promise<void>;
  requestRecovery: (email: string) => Promise<void>;
  recoverCode: (email: string, token: string) => Promise<Registration>;
  importLegacy: () => Promise<void>;
  setPreferences: (preferences: Preferences) => Promise<void>;
  saveSession: (session: Session | null) => Promise<void>;
  finishWorkout: (completion: Completion) => Promise<void>;
  reset: () => Promise<void>;
};

class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown, expectedMemberId?: string, expectedSessionRevision?: number): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (expectedMemberId) headers['X-BBF-Member-Id'] = expectedMemberId;
  if (expectedSessionRevision !== undefined) headers['X-BBF-Session-Revision'] = String(expectedSessionRevision);
  const response = await fetch(`/api/${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message = typeof payload?.error === 'string'
      ? payload.error
      : response.status === 401 ? 'Please sign in again.' : 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status, typeof payload?.code === 'string' ? payload.code : undefined);
  }
  return response.status === 204 || response.status === 202 ? undefined as T : response.json() as Promise<T>;
}

function readLegacy(): FitnessData | null {
  try {
    const stored = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<FitnessData>;
    if (!parsed || typeof parsed !== 'object') return null;
    const data: FitnessData = {
      preferences: parsed.preferences ? { ...DEFAULT_PREFERENCES, ...parsed.preferences } : null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      session: parsed.session || null,
    };
    return data.preferences || data.history.length || data.session ? data : null;
  } catch {
    return null;
  }
}

const FitnessContext = createContext<FitnessContextValue | null>(null);

export function FitnessProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<FitnessData>(emptyState);
  const [account, setAccount] = useState<FitnessAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [legacyAvailable, setLegacyAvailable] = useState(() => !!readLegacy());
  const accountRef = useRef<FitnessAccount | null>(null);
  const dataRef = useRef<FitnessData>(emptyState);

  const commitAccount = useCallback((user: FitnessAccount | null, state: FitnessData) => {
    accountRef.current = user;
    dataRef.current = state;
    setAccount(user);
    setData(state);
  }, []);
  const commitState = (state: FitnessData) => {
    dataRef.current = state;
    setData(state);
  };
  const loadCurrent = useCallback(async () => {
    try {
      const user = await request<FitnessAccount>('auth/me');
      if (user.verificationRequired && !user.emailVerified) {
        commitAccount(user, emptyState);
        return;
      }
      const state = await request<FitnessData>('fitness/state');
      const confirmed = await request<FitnessAccount>('auth/me');
      if (confirmed.id !== user.id) throw new ApiError('Your account changed while loading. Try again.', 409, 'ACCOUNT_CHANGED');
      commitAccount(user, state);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        commitAccount(null, emptyState);
      } else {
        throw error;
      }
    }
  }, [commitAccount]);
  const retryLoad = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try { await loadCurrent(); }
    catch (error) { setLoadError(error instanceof Error ? error.message : 'Could not load your account.'); }
    finally { setLoading(false); }
  }, [loadCurrent]);

  useEffect(() => { void retryLoad(); }, [retryLoad]);

  useEffect(() => {
    const checkAccountOnReturn = async () => {
      if (document.visibilityState !== 'visible' || !accountRef.current) return;
      try {
        const user = await request<FitnessAccount>('auth/me');
        if (user.id !== accountRef.current?.id) setLoadError('Your account changed in another tab. Continue to load the current account.');
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) commitAccount(null, emptyState);
      }
    };
    document.addEventListener('visibilitychange', checkAccountOnReturn);
    return () => document.removeEventListener('visibilitychange', checkAccountOnReturn);
  }, [commitAccount]);

  async function authenticatedRequest<T>(path: string, method: string, body?: unknown, sessionRevision?: number): Promise<T> {
    const memberId = accountRef.current?.id;
    if (!memberId) throw new Error('Please sign in before saving.');
    try {
      const result = await request<T>(path, method, body, memberId, sessionRevision);
      if (accountRef.current?.id !== memberId) {
        throw new ApiError('Your account changed before the save finished.', 409, 'ACCOUNT_CHANGED');
      }
      return result;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.code === 'ACCOUNT_CHANGED' || error.code === 'SESSION_CHANGED')) {
        try { await loadCurrent(); }
        catch { setLoadError('Could not refresh your account. Try again.'); }
        if (error.code === 'ACCOUNT_CHANGED') setLoadError('Your account changed in another tab. Continue to load the current account.');
      }
      throw error;
    }
  }

  const register = async (email: string): Promise<Registration> => {
    const result = await request<Registration>('auth/register', 'POST', { email });
    commitAccount(result, emptyState);
    return result;
  };

  const login = async (email: string, code: string) => {
    const user = await request<FitnessAccount>('auth/login', 'POST', { email, code });
    if (user.verificationRequired && !user.emailVerified) {
      commitAccount(user, emptyState);
      return;
    }
    const state = await request<FitnessData>('fitness/state');
    const confirmed = await request<FitnessAccount>('auth/me');
    if (confirmed.id !== user.id) throw new ApiError('Your account changed while signing in. Try again.', 409, 'ACCOUNT_CHANGED');
    commitAccount(user, state);
  };

  const logout = async () => {
    await authenticatedRequest<void>('auth/logout', 'POST');
    commitAccount(null, emptyState);
  };

  const rotateCode = () => authenticatedRequest<Registration>('auth/rotate-code', 'POST');
  const sendVerification = () => authenticatedRequest<void>('auth/verification/send', 'POST');
  const confirmVerification = async (token: string) => {
    await authenticatedRequest<FitnessAccount>('auth/verification/confirm', 'POST', { token });
    await loadCurrent();
  };
  const requestRecovery = (email: string) => request<void>('auth/recovery/request', 'POST', { email });
  const recoverCode = async (email: string, token: string): Promise<Registration> => {
    const result = await request<Registration>('auth/recovery/confirm', 'POST', { email, token });
    const state = await request<FitnessData>('fitness/state');
    const confirmed = await request<FitnessAccount>('auth/me');
    if (confirmed.id !== result.id) throw new ApiError('Your account changed while signing in. Try again.', 409, 'ACCOUNT_CHANGED');
    commitAccount(confirmed, state);
    return result;
  };

  const importLegacy = async () => {
    const legacy = readLegacy();
    if (!legacy) throw new Error('No saved workouts were found on this device.');
    const state = await authenticatedRequest<FitnessData>('fitness/import', 'POST', legacy);
    commitState(state);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    setLegacyAvailable(false);
  };

  const setPreferences = async (preferences: Preferences) => {
    const state = await authenticatedRequest<FitnessData>('fitness/preferences', 'PUT', preferences);
    commitState(state);
  };

  const saveSession = async (session: Session | null) => {
    const state = session
      ? await authenticatedRequest<FitnessData>('fitness/session', 'PUT', session)
      : await authenticatedRequest<FitnessData>('fitness/session', 'DELETE', undefined, dataRef.current.session?.revision);
    commitState(state);
  };

  const finishWorkout = async (completion: Completion) => {
    const state = await authenticatedRequest<FitnessData>('fitness/complete', 'POST', completion, dataRef.current.session?.revision);
    commitState(state);
  };

  const reset = async () => {
    const state = await authenticatedRequest<FitnessData>('fitness/state', 'DELETE');
    commitState(state);
  };

  return (
    <FitnessContext.Provider value={{
      ...data, account, loading, loadError, legacyAvailable, retryLoad,
      register, login, logout, rotateCode, sendVerification, confirmVerification, requestRecovery, recoverCode, importLegacy,
      setPreferences, saveSession, finishWorkout, reset,
    }}>
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness() {
  const context = useContext(FitnessContext);
  if (!context) throw new Error('useFitness must be used within FitnessProvider');
  return context;
}