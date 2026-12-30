import { useEffect, useState } from 'react';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { forgotPassword, googleRecoveryUrl, recoveryOptions, resetPassword } from '../services/auth.api';
import '../auth.form.scss';

function RecoveryCard({ title, description, error, children }) {
  return (
    <section className="auth-card" aria-labelledby="auth-heading">
      <div className="auth-card-inner">
        <div className="auth-intro">
          <h2 id="auth-heading">{title}</h2>
          <p>{description}</p>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {children}
        <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
      </div>
    </section>
  );
}

function Submit({ pending, children }) {
  return (
    <button type="submit" className="landing-button auth-submit" disabled={pending}>
      {pending ? 'Please wait…' : children}
      <ArrowRight size={18} aria-hidden="true" />
    </button>
  );
}

export function ForgotPassword() {
  const [query] = useSearchParams();
  const [options, setOptions] = useState(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(query.get('error') === 'google'
    ? 'No matching password account found. If you signed up with Google, use Continue with Google on the sign-in page.'
    : '');

  useEffect(() => {
    let active = true;
    recoveryOptions().then(data => { if (active) setOptions(data); })
      .catch(() => { if (active) setOptions({}); });
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError('');
    try {
      await forgotPassword(new FormData(event.currentTarget).get('email'));
      setSent(true);
    } catch {
      setError('Could not request a reset link. Please try again.');
    } finally {
      setPending(false);
    }
  }

  if (sent) return (
    <RecoveryCard title="Check your email" description="If your email has a password account, you’ll receive a link that expires in 15 minutes. Check your spam folder too.">
      <button type="button" className="auth-retry" onClick={() => setSent(false)}>Try another email</button>
    </RecoveryCard>
  );

  return (
    <RecoveryCard title="Forgot password?" error={error}
      description={options?.email ? 'Enter the email you used to sign up. We’ll send you a password reset link.' :
        options?.google ? 'Verify the Gmail or Google Workspace address you used to sign up, then choose a new password.' :
          options ? 'Password recovery is unavailable right now. Please try again later.' : 'Checking recovery options…'}>
      {options?.email && (
        <form onSubmit={submit} aria-busy={pending}>
          <div className="input-group">
            <label htmlFor="email">Email address</label>
            <div className="auth-field">
              <Mail size={18} aria-hidden="true" />
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required readOnly={pending} />
            </div>
          </div>
          <Submit pending={pending}>Send reset link</Submit>
        </form>
      )}
      {options?.google && (
        <>
          {options.email && <div className="auth-divider">or</div>}
          <div className="social-login">
            <a href={googleRecoveryUrl}><FcGoogle size={21} aria-hidden="true" /> Verify with Google</a>
          </div>
        </>
      )}
    </RecoveryCard>
  );
}

export function ResetPassword() {
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const valid = /^[\w-]{43}$/.test(token);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const password = fields.get('password');
    if (password !== fields.get('confirm')) return setError('Passwords do not match.');
    setPending(true);
    setError('');
    try {
      await resetPassword(token, password);
      navigate('/login', { replace: true, state: { passwordReset: true } });
    } catch (err) {
      setError(err.response?.status === 400 ? err.response.data.message : 'Could not update your password. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <RecoveryCard title="Reset password" error={error}
      description={valid ? 'Choose a new password with at least 8 characters.' : 'This reset link is incomplete or invalid.'}>
      {valid && (
        <form onSubmit={submit} aria-busy={pending}>
          {['password', 'confirm'].map(name => (
            <div className="input-group" key={name}>
              <label htmlFor={name}>{name === 'password' ? 'New password' : 'Confirm new password'}</label>
              <div className="auth-field">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id={name} name={name} type="password" autoComplete="new-password" minLength={8} required readOnly={pending} />
              </div>
            </div>
          ))}
          <Submit pending={pending}>Reset password</Submit>
        </form>
      )}
      {(!valid || error) && <p className="auth-switch"><Link to="/forgot-password">Start again</Link></p>}
    </RecoveryCard>
  );
}
