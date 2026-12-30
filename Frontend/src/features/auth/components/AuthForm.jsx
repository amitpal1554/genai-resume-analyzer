import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { googleLoginUrl } from '../services/auth.api.js';
import { useAuth } from '../hooks/useAuth.js';
import '../auth.form.scss';

function getErrorMessage(error, fallback) {
  const status = error.response?.status;
  const message = error.response?.data?.message;

  if (status >= 400 && status < 500 && typeof message === 'string' && message.trim()) {
    return message;
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'The request timed out. Please try again.';
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Could not reach the server. Please try again.';
  }

  return fallback;
}

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { handleLogin, handleRegister, loading } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [query] = useSearchParams();
  const oauthErrors = {
    setup: 'This sign-in option is not configured yet. Please use email.',
    expired: 'Your sign-in session expired. Please try again.',
    cancelled: 'Sign-in cancelled. You can try again.',
    email: 'Please verify your primary email with this provider first.',
    existing: 'This email already has an account. Use your original sign-in method.',
    failed: 'Could not complete sign-in. Please try again.',
  };
  const reason = query.get('oauth');
  const [errorMessage, setErrorMessage] = useState(Object.hasOwn(oauthErrors, reason) ? oauthErrors[reason] : '');

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || loading) return;

    const fields = new FormData(event.currentTarget);
    const email = fields.get('email');
    const password = fields.get('password');
    setErrorMessage('');
    setPending(true);

    try {
      if (isRegister) {
        await handleRegister(fields.get('username'), email, password);
      } else {
        await handleLogin(email, password);
      }
      navigate('/dashboard');
    } catch (error) {
      if (isRegister && ['ECONNABORTED', 'ETIMEDOUT'].includes(error.code)) {
        setErrorMessage('Registration took too long. Try signing in first to check whether your account was created.');
        return;
      }
      setErrorMessage(getErrorMessage(
        error,
        isRegister ? 'Could not create your account. Please try again.' : 'Could not log in. Please try again.',
      ));
    } finally {
      setPending(false);
    }
  }

  const action = isRegister ? 'Create account' : 'Sign in';
  const pendingLabel = isRegister ? 'Creating your account…' : 'Signing in…';

  return (
    <section className="auth-card" aria-labelledby="auth-heading">
      <div className="auth-card-inner">
        <div className="auth-intro">
          <h2 id="auth-heading">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p>{isRegister ? 'Save your reports and practice for interviews.' : state?.passwordReset ? 'Password updated. Sign in with your new password.' : 'Sign in to your career workspace.'}</p>
        </div>
        {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
        <form onSubmit={handleSubmit} aria-busy={pending}>
          {isRegister && (
            <div className="input-group">
              <label htmlFor="username">Username</label>
              <div className="auth-field">
                <UserRound size={18} aria-hidden="true" />
                <input id="username" name="username" type="text" autoComplete="username" placeholder="Your username" required readOnly={pending} />
              </div>
            </div>
          )}
          <div className="input-group">
            <label htmlFor="email">Email address</label>
            <div className="auth-field">
              <Mail size={18} aria-hidden="true" />
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required readOnly={pending} />
            </div>
          </div>
          <div className="input-group">
            <div className="auth-label-row">
              <label htmlFor="password">Password</label>
              {!isRegister && <Link to="/forgot-password">Forgot password?</Link>}
            </div>
            <div className="auth-field">
              <LockKeyhole size={18} aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'Choose a password' : 'Enter your password'}
                required
                readOnly={pending}
              />
              <button
                className="auth-password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-controls="password"
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
          <button className="landing-button auth-submit" type="submit" disabled={pending || loading}>
            {pending ? pendingLabel : action}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
        <div className="auth-divider">or</div>
        <div className="social-login">
          <a href={googleLoginUrl}>
            <FcGoogle size={21} aria-hidden="true" /> Continue with Google
          </a>
        </div>
        <span className="auth-status" role="status">
          {pending ? pendingLabel : loading ? 'Checking your session…' : ''}
        </span>
        <p className="auth-switch">
          {isRegister ? 'Already have an account? ' : 'New to GenAI? '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </section>
  );
}
