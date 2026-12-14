import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import './AuthPage.css';

interface LoginErrors {
  email?: string;
  password?: string;
  form?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const validate = (): LoginErrors => {
    const next: LoginErrors = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await login({ email, password, rememberMe });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in right now. Please try again.';
      setErrors({ form: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setErrors({});
    setSubmitting(true);
    try {
      await loginAsDemo();
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to connect to the authentication server.';
      setErrors({ form: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <aside className="auth-showcase">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <BrandLogo variant="light" to="/" />
          <Link to="/" className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}>
            <ArrowLeft size={14} /> Home
          </Link>
        </div>

        <div style={{ maxWidth: '460px' }}>
          <span className="badge" style={{ background: 'rgba(59,130,246,0.2)', color: '#93C5FD' }}>
            Welcome Back
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '34px', marginTop: '14px' }}>
            Pick up your study streak right where you left off.
          </h1>
          <p style={{ color: '#CBD5E1', marginTop: '14px', fontSize: '15px' }}>
            Access your saved doubt walkthroughs, generated Smart Notes, adaptive quizzes, and subject mastery insights.
          </p>

          <div className="auth-showcase-card" style={{ marginTop: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#A78BFA', fontSize: '13px', fontWeight: 600 }}>
              <Sparkles size={15} />
              <span>Phase 1 Auth Preview</span>
            </div>
            <p style={{ fontSize: '13.5px', color: '#E2E8F0', marginTop: '8px' }}>
              Authentication validates locally during Phase 1 and persists your session in the browser. JWT + Express login hooks are ready for Phase 2.
            </p>
          </div>
        </div>

        <div style={{ fontSize: '13px', color: '#94A3B8' }}>
          Learnova AI • Smart Education Platform
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-form-card animate-in">
          <div style={{ marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-slate-500)',
              }}
            >
              <ArrowLeft size={14} /> Back to home
            </Link>
            <span className="badge badge-blue">Student Sign In</span>
          </div>

          <h2 style={{ fontSize: '26px' }}>Log in to Learnova AI</h2>
          <p style={{ color: 'var(--color-slate-500)', fontSize: '14px', marginTop: '6px' }}>
            Enter your student credentials or launch the interactive demo account.
          </p>

          {errors.form && (
            <div
              role="alert"
              style={{
                marginTop: '16px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'var(--color-rose-50)',
                color: 'var(--color-rose-600)',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '16px', marginTop: '22px' }}>
            <div className="field-group">
              <label htmlFor="login-email" className="field-label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="aarav.mehta@learnova.edu"
                className={`field-input ${errors.email ? 'field-input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="login-password" className="field-label">
                  Password
                </label>
                <span style={{ fontSize: '12px', color: 'var(--color-slate-400)' }}>
                  Min. 6 characters
                </span>
              </div>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`field-input ${errors.password ? 'field-input-error' : ''}`}
                  style={{ paddingRight: '40px' }}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: 'var(--color-slate-600)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Keep me signed in on this browser
            </label>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Lock size={16} />
              {submitting ? 'Signing in…' : 'Sign In to Workspace'}
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: 'var(--color-slate-400)',
                fontSize: '12px',
              }}
            >
              <span style={{ flex: 1, height: '1px', background: 'var(--color-slate-200)' }} />
              <span>or</span>
              <span style={{ flex: 1, height: '1px', background: 'var(--color-slate-200)' }} />
            </div>

            <button
              type="button"
              onClick={() => void handleDemoLogin()}
              disabled={submitting}
              className="btn btn-secondary btn-lg"
            >
              <Sparkles size={16} color="#7C3AED" />
              Continue with Demo Student Account
            </button>
          </form>

          <p
            style={{
              marginTop: '22px',
              textAlign: 'center',
              fontSize: '13.5px',
              color: 'var(--color-slate-600)',
            }}
          >
            New to Learnova AI?{' '}
            <Link to="/signup" style={{ color: 'var(--color-blue-600)', fontWeight: 600 }}>
              Create a free account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

