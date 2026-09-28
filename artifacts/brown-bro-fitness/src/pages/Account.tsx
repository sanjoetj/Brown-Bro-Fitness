import { useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'wouter';
import { AlertCircle, ArrowRight, Check, Clipboard, Dumbbell, Eye, EyeOff, LockKeyhole, RotateCcw } from 'lucide-react';
import { Brody } from '../components/Brody';
import './Account.css';

export type AccountPageProps = {
  account: { id: string; email: string } | null;
  legacyAvailable: boolean;
  register: (email: string) => Promise<{ id: string; email: string; code: string }>;
  login: (email: string, code: string) => Promise<void>;
  importLegacy: () => Promise<void>;
};

type IssuedMember = { id: string; email: string; code: string };
type Mode = 'register' | 'login';
type ImportState = 'idle' | 'importing' | 'imported' | 'failed';

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

export default function AccountPage({ account, legacyAvailable, register, login, importLegacy }: AccountPageProps) {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<Mode>('register');
  const [email, setEmail] = useState('');
  const [memberCode, setMemberCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [wantsImport, setWantsImport] = useState(false);
  const [issued, setIssued] = useState<IssuedMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [importState, setImportState] = useState<ImportState>('idle');
  const codeRef = useRef<HTMLSpanElement>(null);

  function switchMode(next: Mode) {
    setMode(next);
    setError('');
    setCopyFeedback('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError('Add your email address to keep going.');
      return;
    }
    if (mode === 'login' && !memberCode.trim()) {
      setError('Enter your member code to sign in.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        await login(normalizedEmail, memberCode.trim());
        navigate('/');
      } else {
        const newMember = await register(normalizedEmail);
        // Hold the one-time code on this screen even if importing workouts fails.
        setIssued(newMember);
        setImportState(wantsImport && legacyAvailable ? 'importing' : 'idle');
        if (wantsImport && legacyAvailable) {
          try {
            await importLegacy();
            setImportState('imported');
          } catch (importError) {
            setImportState('failed');
            setError(errorMessage(importError, "Your account was created, but we couldn't bring over your workouts. Your code is safe here; try again."));
          }
        }
      }
    } catch (requestError) {
      setError(errorMessage(requestError, mode === 'login' ? 'We could not sign you in. Check your details and try again.' : 'We could not create your account. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function retryImport() {
    if (busy || !issued) return;
    setBusy(true);
    setError('');
    setImportState('importing');
    try {
      await importLegacy();
      setImportState('imported');
    } catch (importError) {
      setImportState('failed');
      setError(errorMessage(importError, "Your workouts still couldn't be imported. Your new member code is safe here; you can retry."));
    } finally {
      setBusy(false);
    }
  }

  async function copyCode() {
    if (!issued) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(issued.code);
      setCopyFeedback('Copied. Keep it somewhere safe.');
    } catch {
      const selection = window.getSelection();
      if (selection && codeRef.current) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setCopyFeedback('Copy unavailable. Your code is selected so you can copy it manually.');
    }
  }

  const isSignedIn = !!account && !issued;

  return (
    <main className="account-page">
      <section className="account-story" aria-label="About Brown Bro Fitness">
        <div className="account-brand">
          <span className="account-brand-mark"><Dumbbell size={23} strokeWidth={2.7} aria-hidden="true" /></span>
          <span className="account-brand-name">brown bro<small>FITNESS</small></span>
        </div>
        <div className="account-story-content">
          <span className="account-kicker">YOUR ROUTINE, YOUR PACE</span>
          <h1>Show up.<br />Feel <em>good.</em><br />Repeat.</h1>
          <p>A little structure, a lot of encouragement. Make a plan that fits your life and keep your wins in one place.</p>
        </div>
        <div className="account-brody-stage" aria-hidden="true">
          <span className="account-speech">You got this.</span>
          <Brody className="account-brody" pose="wave" />
        </div>
        <div className="account-story-footer"><span>ONE GOOD DAY AT A TIME.</span><span>COACHED BY BRODY / BUILT FOR YOU</span></div>
      </section>

      <section className="account-panel" aria-label="Member access">
        <div className="account-content">
          {issued ? (
            <>
              <span className="account-eyebrow">WELCOME TO THE CREW / 01</span>
              <h2>You're in.<br />Keep this close.</h2>
              <p className="account-lede">Your account is ready for <strong>{issued.email}</strong>. This is your reusable member code for signing in next time.</p>
              <div className="account-code-card">
                <span className="account-label" id="account-issued-code-label">Your member code</span>
                <div className="account-code-row">
                  <span className="account-issued-code" ref={codeRef} role="text" aria-labelledby="account-issued-code-label" data-testid="text-issued-code">{issued.code}</span>
                  <button className="account-secondary" type="button" onClick={copyCode} data-testid="button-copy-code"><Clipboard size={16} aria-hidden="true" /> Copy</button>
                </div>
                {copyFeedback && <p className="account-status" role="status" data-testid="status-copy">{copyFeedback}</p>}
              </div>
              <div className="account-warning"><LockKeyhole size={19} aria-hidden="true" /><span><strong>Save your code before continuing.</strong> It is only shown once. If you lose it, it cannot be recovered unless you are already signed in.</span></div>
              {importState === 'importing' && <p className="account-import-result" role="status" data-testid="status-import">Bringing over workouts from this device…</p>}
              {importState === 'imported' && <p className="account-import-result" role="status" data-testid="status-import"><Check size={16} aria-hidden="true" /> Workouts from this device are now in your account.</p>}
              {error && <div className="account-error" role="alert" data-testid="status-account-error"><AlertCircle size={17} aria-hidden="true" /><span>{error}</span></div>}
              {importState === 'failed' && <button className="account-secondary account-retry" type="button" onClick={retryImport} disabled={busy} data-testid="button-retry-import"><RotateCcw size={15} aria-hidden="true" /> {busy ? 'Trying again…' : 'Retry workout import'}</button>}
              <button className="account-button" type="button" onClick={() => navigate('/')} disabled={busy} data-testid="button-continue-after-register">I've saved my code <ArrowRight size={17} aria-hidden="true" /></button>
              <p className="account-fineprint">No password to remember. Just your email and this code whenever you come back.</p>
            </>
          ) : isSignedIn ? (
            <>
              <span className="account-eyebrow">GOOD TO HAVE YOU BACK</span>
              <h2>Ready when<br />you are.</h2>
              <p className="account-lede">Your space is waiting. Pick up where you left off with Brody.</p>
              <div className="account-signed-card"><span className="account-signed-icon"><Check size={20} aria-hidden="true" /></span><span><small>Signed in as</small><strong data-testid="text-account-email">{account.email}</strong></span></div>
              <button className="account-button" type="button" onClick={() => navigate('/')} data-testid="button-continue-signed-in">Continue to your workouts <ArrowRight size={17} aria-hidden="true" /></button>
            </>
          ) : (
            <>
              <span className="account-eyebrow">COME ON IN / MEMBER ACCESS</span>
              <h2>{mode === 'register' ? <>Start your<br />good thing.</> : <>Welcome<br />back.</>}</h2>
              <p className="account-lede">{mode === 'register' ? 'Your plan, your progress, your kind of momentum. It all starts here.' : 'Your routine is right where you left it. Let’s get back to it.'}</p>
              <div className="account-tabs" role="tablist" aria-label="Account action">
                <button className="account-tab" type="button" role="tab" aria-selected={mode === 'register'} onClick={() => switchMode('register')} data-testid="button-show-register">Create account</button>
                <button className="account-tab" type="button" role="tab" aria-selected={mode === 'login'} onClick={() => switchMode('login')} data-testid="button-show-login">Sign in</button>
              </div>
              <form className="account-form" onSubmit={handleSubmit} aria-label={mode === 'register' ? 'Create account' : 'Sign in'}>
                <label className="account-label" htmlFor="account-email">Email address</label>
                <div className="account-input-wrap"><input className="account-input" id="account-email" type="email" name="email" autoComplete="email" inputMode="email" placeholder="you@example.com" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} data-testid="input-account-email" /></div>
                {mode === 'login' && <>
                  <label className="account-label" htmlFor="account-member-code">Member code</label>
                  <div className="account-input-wrap">
                    <input className="account-input account-input-code" id="account-member-code" type={showCode ? 'text' : 'password'} name="memberCode" autoComplete="off" placeholder="Enter your saved code" required value={memberCode} onChange={(event) => setMemberCode(event.target.value)} disabled={busy} data-testid="input-member-code" />
                    <button className="account-visibility" type="button" onClick={() => setShowCode((current) => !current)} aria-label={showCode ? 'Hide member code' : 'Show member code'} aria-pressed={showCode} data-testid="button-toggle-code-visibility">{showCode ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}</button>
                  </div>
                  <p className="account-hint">Use the code you saved when you created your account.</p>
                </>}
                {mode === 'register' && legacyAvailable && <label className="account-import"><input type="checkbox" checked={wantsImport} onChange={(event) => setWantsImport(event.target.checked)} disabled={busy} data-testid="checkbox-import-legacy" /><span><strong>Bring my workouts from this device</strong><small>Optional. We’ll add your existing workouts to your new account.</small></span></label>}
                {error && <div className="account-error" role="alert" data-testid="status-account-error"><AlertCircle size={17} aria-hidden="true" /><span>{error}</span></div>}
                <button className="account-button" type="submit" disabled={busy} data-testid="button-submit-account">
                  {busy ? (mode === 'register' ? 'Creating your account…' : 'Signing you in…') : (mode === 'register' ? 'Create my account' : 'Sign in')}
                  {!busy && <ArrowRight size={17} aria-hidden="true" />}
                </button>
                {busy && <p className="account-status" role="status" data-testid="status-account-loading">{mode === 'register' ? 'Getting your space ready. Keep this page open.' : 'Checking your member details…'}</p>}
              </form>
              <p className="account-fineprint">{mode === 'register' ? 'We’ll give you a member code on the next screen. Save it: you’ll need it to sign in again.' : 'No password here. Your email and saved member code are all you need.'}</p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}