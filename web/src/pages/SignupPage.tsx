import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import './AuthPage.css';

interface SignupErrors {
  fullName?: string;
  email?: string;
  gradeOrProgram?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
  form?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function computePasswordScore(pw: string): number {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

export function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gradeOrProgram, setGradeOrProgram] = useState('Grade 12 • STEM Track');
  const [targetExam, setTargetExam] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const pwScore = useMemo(() => computePasswordScore(password), [password]);
  const strengthLabel =
    pwScore === 0
      ? 'Enter at least 8 characters'
      : pwScore <= 1
      ? 'Weak'
      : pwScore === 2
      ? 'Fair'
      : pwScore === 3
      ? 'Good'
      : 'Strong';

  const strengthColor =
    pwScore <= 1
      ? '#E11D48'
      : pwScore === 2
      ? '#D97706'
      : pwScore === 3
      ? '#2563EB'
      : '#059669';

  const validate = (): SignupErrors => {
    const next: SignupErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!gradeOrProgram.trim()) {
      next.gradeOrProgram = 'Please select your grade or academic track.';
    }
    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters long.';
    } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      next.password = 'Include at least one letter and one number.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      next.acceptedTerms = 'Please accept the study workspace terms to continue.';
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
      await signup({
        fullName,
        email,
        password,
        gradeOrProgram,
        targetExam,
      });
      navigate('/dashboard');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to create account right now. Please try again.';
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
          <span className="badge" style={{ background: 'rgba(124,58,237,0.25)', color: '#DDD6FE' }}>
            Start Studying Smarter
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '34px', marginTop: '14px' }}>
            Your personalized AI study hub in under a minute.
          </h1>
          <div style={{ display: 'grid', gap: '14px', marginTop: '24px' }}>
            {[
              'Step-by-step Doubt Solver with image snapshot preview',
              'Smart Notes & active recall flashcards from lecture text',
              'Adaptive Practice Quizzes with instant explanations',
              'Weekly mastery tracking & goal streaks',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#E2E8F0', fontSize: '14px' }}>
                <CheckCircle2 size={17} color="#34D399" style={{ flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-showcase-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#93C5FD', fontSize: '13px', fontWeight: 600 }}>
            <Sparkles size={15} />
            <span>Future-Ready Account Model</span>
          </div>
          <p style={{ fontSize: '13px', color: '#CBD5E1', marginTop: '6px' }}>
            Your student profile schema mirrors the MongoDB &amp; Expo mobile contract for seamless cross-platform sync in Phase 2.
          </p>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-form-card animate-in" style={{ maxWidth: '480px' }}>
          <div style={{ marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
            <span className="badge badge-violet">Create Account</span>
          </div>

          <h2 style={{ fontSize: '25px' }}>Create your Learnova account</h2>
          <p style={{ color: 'var(--color-slate-500)', fontSize: '14px', marginTop: '6px' }}>
            Personalize your study dashboard and track progress across subjects.
          </p>

          {errors.form && (
            <div
              role="alert"
              style={{
                marginTop: '14px',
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

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
            <div className="field-group">
              <label htmlFor="signup-name" className="field-label">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="e.g., Maya Lin"
                className={`field-input ${errors.fullName ? 'field-input-error' : ''}`}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                }}
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="field-group">
              <label htmlFor="signup-email" className="field-label">
                Student Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="maya.lin@university.edu"
                className={`field-input ${errors.email ? 'field-input-error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="auth-two-col">
              <div className="field-group">
                <label htmlFor="signup-track" className="field-label">
                  Grade / Program
                </label>
                <select
                  id="signup-track"
                  className="field-select"
                  value={gradeOrProgram}
                  onChange={(e) => setGradeOrProgram(e.target.value)}
                >
                  <option value="Grade 10 • High School">Grade 10 • High School</option>
                  <option value="Grade 11 • STEM Track">Grade 11 • STEM Track</option>
                  <option value="Grade 12 • STEM Track">Grade 12 • STEM Track</option>
                  <option value="Undergraduate • B.Tech / CS">Undergraduate • B.Tech / CS</option>
                  <option value="Undergraduate • Pre-Med">Undergraduate • Pre-Med</option>
                </select>
                {errors.gradeOrProgram && <span className="field-error">{errors.gradeOrProgram}</span>}
              </div>

              <div className="field-group">
                <label htmlFor="signup-goal" className="field-label">
                  Target Goal (Optional)
                </label>
                <input
                  id="signup-goal"
                  type="text"
                  placeholder="e.g., SAT, JEE, Finals"
                  className="field-input"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="signup-password" className="field-label">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 chars with a number"
                  className={`field-input ${errors.password ? 'field-input-error' : ''}`}
                  style={{ paddingRight: '40px' }}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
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
              <div className="strength-bars" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className="strength-bar"
                    style={{
                      backgroundColor: pwScore >= step ? strengthColor : undefined,
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--color-slate-500)' }}>Strength: {strengthLabel}</span>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="field-group">
              <label htmlFor="signup-confirm" className="field-label">
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                className={`field-input ${errors.confirmPassword ? 'field-input-error' : ''}`}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
              />
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>

            <div className="field-group">
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  fontSize: '13px',
                  color: 'var(--color-slate-600)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    if (errors.acceptedTerms) setErrors((p) => ({ ...p, acceptedTerms: undefined }));
                  }}
                  style={{ marginTop: '3px' }}
                />
                <span>
                  I agree to create a student account on the Learnova AI backend workspace.
                </span>
              </label>
              {errors.acceptedTerms && <span className="field-error">{errors.acceptedTerms}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <UserPlus size={16} />
              {submitting ? 'Creating account…' : 'Create Student Account'}
            </button>
          </form>

          <p
            style={{
              marginTop: '18px',
              textAlign: 'center',
              fontSize: '13.5px',
              color: 'var(--color-slate-600)',
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--color-blue-600)', fontWeight: 600 }}>
              Log in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

