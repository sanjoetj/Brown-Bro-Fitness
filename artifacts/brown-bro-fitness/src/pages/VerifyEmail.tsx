import { useState, type FormEvent } from 'react';
import { useLocation } from 'wouter';
import { ArrowRight, Mail } from 'lucide-react';
import { useFitness } from '../hooks/use-fitness';
import './Account.css';

export default function VerifyEmail() {
  const { account, confirmVerification, sendVerification } = useFitness();
  const [, navigate] = useLocation();
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      await confirmVerification(token.trim());
      navigate('/');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not verify your email.');
    } finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); setError(''); setStatus('');
    try {
      await sendVerification();
      setStatus('If a message was sent recently, that code is still valid. Check your inbox and spam folder.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not send an email. Try again later.');
    } finally { setBusy(false); }
  }
  return <main className="account-page verify-page">
    <section className="account-panel" aria-label="Verify your email"><div className="account-content">
      <span className="account-eyebrow">ONE QUICK CHECK</span>
      <span className="account-brand-mark"><Mail size={22}/></span>
      <h2>Check your<br/>inbox.</h2>
      <p className="account-lede">Enter the code emailed to <strong>{account?.email}</strong> to verify your address. It expires in 15 minutes.</p>
      <form className="account-form" onSubmit={submit}>
        <label className="account-label" htmlFor="verification-token">Email verification code</label>
        <input id="verification-token" className="account-input" value={token} onChange={event=>setToken(event.target.value)} minLength={20} maxLength={128} required autoComplete="off" placeholder="Paste the code from your email" disabled={busy} data-testid="input-verification-code"/>
        {error&&<p role="alert" className="account-error">{error}</p>}
        {status&&<p role="status" className="account-status">{status}</p>}
        <button className="account-button" type="submit" disabled={busy} data-testid="button-confirm-verification">{busy?'Checking…':'Verify email'} <ArrowRight size={17}/></button>
      </form>
      <button className="account-secondary account-retry" type="button" onClick={()=>void resend()} disabled={busy} data-testid="button-resend-verification">Send another code</button>
      {!account?.verificationRequired&&<button className="text-link" type="button" onClick={()=>navigate('/profile')}>Back to profile</button>}
    </div></section>
  </main>;
}