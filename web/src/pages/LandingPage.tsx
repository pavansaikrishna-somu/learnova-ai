import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  FileText,
  Layers,
  LineChart,
  MessageSquareQuote,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PublicNavbar } from '@/components/PublicNavbar';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { SUBJECT_LIST } from '@shared/constants/subjects';
import './LandingPage.css';

type PreviewTab = 'doubt' | 'notes' | 'quiz';

export function LandingPage() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('doubt');
  const [previewChoice, setPreviewChoice] = useState<number | null>(2);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);
  const { loginAsDemo, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleExploreDemo = async () => {
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }
    setDemoError(null);
    setDemoLoading(true);
    try {
      await loginAsDemo();
      navigate('/dashboard');
    } catch (err) {
      setDemoError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicNavbar />

      <main style={{ flex: 1 }}>
        {/* HERO */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="animate-in">
              <div className="hero-eyebrow">
                <Sparkles size={14} color="#A78BFA" />
                <span>Smart Study Workspace • Phase 1 Web Preview</span>
              </div>

              <h1 className="hero-title">
                Master Every Subject with{' '}
                <span className="hero-title-accent">Clarity &amp; Momentum</span>
              </h1>

              <p className="hero-subtitle">
                Learnova AI brings step-by-step doubt resolution, structured smart notes, adaptive practice quizzes, and mastery analytics into one calm, distraction-free student workspace.
              </p>

              <div className="hero-cta-row">
                <Link to="/signup" className="btn btn-primary btn-lg">
                  Create Free Student Account <ArrowRight size={17} />
                </Link>
                <button
                  type="button"
                  onClick={() => void handleExploreDemo()}
                  disabled={demoLoading}
                  className="btn btn-lg hero-secondary-btn"
                >
                  {demoLoading ? 'Signing in…' : 'Explore Live Workspace'}
                </button>
              </div>
              {demoError && (
                <p style={{ marginTop: '10px', fontSize: '13px', color: '#FCA5A5' }}>
                  {demoError}
                </p>
              )}

              <div className="hero-trust-row">
                <div>
                  <div className="hero-stat-value">4 Core Tools</div>
                  <div className="hero-stat-label">Doubts, Notes, Quizzes &amp; Analytics</div>
                </div>
                <div>
                  <div className="hero-stat-value">Web + Android</div>
                  <div className="hero-stat-label">Shared API-ready architecture</div>
                </div>
                <div>
                  <div className="hero-stat-value">Mock Preview</div>
                  <div className="hero-stat-label">Transparent simulated AI outputs</div>
                </div>
              </div>
            </div>

            {/* Interactive Preview Widget */}
            <div className="hero-preview-card animate-in" aria-label="Interactive product preview">
              <div className="preview-header">
                <div className="preview-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="badge" style={{ background: 'rgba(59,130,246,0.18)', color: '#93C5FD' }}>
                  Learnova Workspace Preview
                </span>
              </div>

              <div className="preview-tabs" role="tablist" aria-label="Feature preview switcher">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'doubt'}
                  className={`preview-tab ${activeTab === 'doubt' ? 'active' : ''}`}
                  onClick={() => setActiveTab('doubt')}
                >
                  Doubt Solver
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'notes'}
                  className={`preview-tab ${activeTab === 'notes' ? 'active' : ''}`}
                  onClick={() => setActiveTab('notes')}
                >
                  Smart Notes
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'quiz'}
                  className={`preview-tab ${activeTab === 'quiz' ? 'active' : ''}`}
                  onClick={() => setActiveTab('quiz')}
                >
                  Adaptive Quiz
                </button>
              </div>

              {activeTab === 'doubt' && (
                <div className="preview-body">
                  <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '6px' }}>
                    Mathematics • Calculus
                  </div>
                  <div style={{ fontWeight: 600, color: '#F8FAFC', fontSize: '14px' }}>
                    "How do I integrate x · e^(2x) dx cleanly?"
                  </div>
                  <div
                    style={{
                      marginTop: '12px',
                      padding: '12px',
                      borderRadius: '10px',
                      background: 'rgba(37, 99, 235, 0.14)',
                      border: '1px solid rgba(96, 165, 250, 0.25)',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#93C5FD' }}>
                      Step 1 • LIATE Priority
                    </div>
                    <div style={{ fontSize: '13px', color: '#E2E8F0', marginTop: '4px' }}>
                      Pick u = x (Algebraic) and dv = e^(2x) dx (Exponential).
                    </div>
                    <div
                      style={{
                        marginTop: '8px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        color: '#DDD6FE',
                      }}
                    >
                      ∫ x·e^(2x) dx = (1/4)e^(2x)(2x − 1) + C
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="preview-body">
                  <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '6px' }}>
                    Computer Science • Structured Summary
                  </div>
                  <div style={{ fontWeight: 600, color: '#F8FAFC', fontSize: '14px' }}>
                    Dynamic Programming: Memoization vs Tabulation
                  </div>
                  <ul
                    style={{
                      margin: '12px 0 0',
                      paddingLeft: '18px',
                      color: '#CBD5E1',
                      fontSize: '13px',
                      display: 'grid',
                      gap: '6px',
                    }}
                  >
                    <li>Requires Optimal Substructure &amp; Overlapping Subproblems</li>
                    <li>Memoization caches top-down recursion; Tabulation builds bottom-up</li>
                    <li>Includes 2 auto-formatted active recall flashcards</li>
                  </ul>
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className="preview-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                      Mathematics • Interactive Sample
                    </span>
                    <span className="badge" style={{ background: 'rgba(16,185,129,0.16)', color: '#6EE7B7' }}>
                      {previewChoice === 2 ? 'Correct!' : previewChoice !== null ? 'Try again' : 'Tap an option'}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, color: '#F8FAFC', fontSize: '14px', marginTop: '8px' }}>
                    What is lim (x → 0) [sin(5x) / x]?
                  </div>
                  <div className="preview-quiz-options">
                    {['0', '1', '5', '1/5'].map((opt, i) => {
                      const picked = previewChoice === i;
                      const isRight = i === 2;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setPreviewChoice(i)}
                          style={{
                            textAlign: 'left',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontWeight: 600,
                            background:
                              picked && isRight
                                ? 'rgba(16, 185, 129, 0.22)'
                                : picked
                                ? 'rgba(225, 29, 72, 0.22)'
                                : 'rgba(255,255,255,0.05)',
                            border:
                              picked && isRight
                                ? '1px solid rgba(52, 211, 153, 0.55)'
                                : picked
                                ? '1px solid rgba(251, 113, 133, 0.55)'
                                : '1px solid rgba(255,255,255,0.08)',
                            color: picked && isRight ? '#A7F3D0' : '#CBD5E1',
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div
                style={{
                  marginTop: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: '#94A3B8',
                }}
              >
                <span>Weekly Mastery Trend: +6%</span>
                <button
                  type="button"
                  onClick={handleExploreDemo}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#93C5FD',
                    fontWeight: 600,
                    padding: 0,
                  }}
                >
                  Try in Dashboard →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="landing-section">
          <div className="container">
            <div className="section-header">
              <span className="badge badge-blue">Core Capabilities</span>
              <h2>Four Focused Tools Designed Around How Students Actually Learn</h2>
              <p>
                No cluttered feeds or noisy sidebars. Every workflow turns raw questions and messy lecture notes into lasting comprehension across core STEM, Machine Learning, and Humanities tracks.
              </p>
              <div className="subject-marquee-strip" aria-label="Supported subjects">
                {SUBJECT_LIST.map((s) => (
                  <span
                    key={s.id}
                    className="badge"
                    style={{ backgroundColor: s.softBg, color: s.accentColor }}
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="features-grid">
              <article className="surface-card surface-card-interactive feature-card">
                <div
                  className="feature-icon-wrap"
                  style={{ background: 'var(--color-blue-50)', color: 'var(--color-blue-600)' }}
                >
                  <MessageSquareQuote size={22} />
                </div>
                <h3>AI Doubt Solver with Image Upload</h3>
                <p style={{ color: 'var(--color-slate-600)', fontSize: '14.5px' }}>
                  Type a tough problem or attach a textbook snapshot. View clear step-by-step derivations, formulas, and key takeaways organized by subject.
                </p>
                <Link
                  to="/doubt-solver"
                  style={{
                    marginTop: 'auto',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--color-blue-600)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  Open Doubt Solver <ArrowRight size={15} />
                </Link>
              </article>

              <article className="surface-card surface-card-interactive feature-card">
                <div
                  className="feature-icon-wrap"
                  style={{ background: 'var(--color-violet-50)', color: 'var(--color-violet-600)' }}
                >
                  <FileText size={22} />
                </div>
                <h3>Smart Notes &amp; Flashcard Generator</h3>
                <p style={{ color: 'var(--color-slate-600)', fontSize: '14.5px' }}>
                  Paste lecture transcripts or chapter excerpts and choose Structured, Cornell, Cheat-Sheet, or Flashcard formats for fast exam revision.
                </p>
                <Link
                  to="/smart-notes"
                  style={{
                    marginTop: 'auto',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--color-violet-600)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  Open Smart Notes <ArrowRight size={15} />
                </Link>
              </article>

              <article className="surface-card surface-card-interactive feature-card">
                <div
                  className="feature-icon-wrap"
                  style={{ background: 'var(--color-emerald-50)', color: 'var(--color-emerald-600)' }}
                >
                  <BookOpenCheck size={22} />
                </div>
                <h3>AI Quiz Generator &amp; Instant Review</h3>
                <p style={{ color: 'var(--color-slate-600)', fontSize: '14.5px' }}>
                  Generate targeted practice quizzes by subject, topic, and difficulty tier—then review detailed explanations for every question.
                </p>
                <Link
                  to="/quiz-generator"
                  style={{
                    marginTop: 'auto',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--color-emerald-600)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  Launch Quiz Studio <ArrowRight size={15} />
                </Link>
              </article>

              <article className="surface-card surface-card-interactive feature-card">
                <div
                  className="feature-icon-wrap"
                  style={{ background: 'var(--color-amber-50)', color: 'var(--color-amber-600)' }}
                >
                  <LineChart size={22} />
                </div>
                <h3>Student Progress &amp; Mastery Tracker</h3>
                <p style={{ color: 'var(--color-slate-600)', fontSize: '14.5px' }}>
                  Visualize weekly study hours against daily targets, monitor subject mastery percentages, and unlock study milestones.
                </p>
                <Link
                  to="/progress"
                  style={{
                    marginTop: 'auto',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--color-amber-600)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  View Progress Analytics <ArrowRight size={15} />
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* BENEFITS */}
        <section id="benefits" className="benefits-band">
          <div className="container">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="badge" style={{ background: 'rgba(124,58,237,0.2)', color: '#DDD6FE' }}>
                Why Learnova AI
              </span>
              <h2 style={{ color: '#FFFFFF' }}>Built for Deep Understanding, Not Shortcuts</h2>
              <p style={{ color: '#94A3B8' }}>
                Designed with educators and engineering rigor so every study session compounds into measurable confidence.
              </p>
            </div>

            <div className="benefits-grid">
              <div className="benefit-card">
                <BrainCircuit size={24} color="#60A5FA" />
                <h3 style={{ color: '#FFFFFF', marginTop: '14px', fontSize: '18px' }}>
                  Step-by-Step Reasoning
                </h3>
                <p style={{ color: '#CBD5E1', marginTop: '8px', fontSize: '14px' }}>
                  Breaks problems into numbered logical stages and governing formulas rather than dumping bare final answers.
                </p>
              </div>

              <div className="benefit-card">
                <Zap size={24} color="#A78BFA" />
                <h3 style={{ color: '#FFFFFF', marginTop: '14px', fontSize: '18px' }}>
                  Active Recall Workflow
                </h3>
                <p style={{ color: '#CBD5E1', marginTop: '8px', fontSize: '14px' }}>
                  Notes automatically pair concise summaries with flip-ready flashcards and targeted self-testing quizzes.
                </p>
              </div>

              <div className="benefit-card">
                <CheckCircle2 size={24} color="#34D399" />
                <h3 style={{ color: '#FFFFFF', marginTop: '14px', fontSize: '18px' }}>
                  Focused Study Habits
                </h3>
                <p style={{ color: '#CBD5E1', marginTop: '8px', fontSize: '14px' }}>
                  Daily minute targets, streak counters, and per-subject mastery gaps show you exactly what to review next.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PLATFORM ARCHITECTURE */}
        <section id="architecture" className="landing-section-alt">
          <div className="container">
            <div className="section-header">
              <span className="badge badge-violet">Multi-Platform Architecture</span>
              <h2>Engineered for Seamless Web &amp; Android Expansion</h2>
              <p>
                Phase 1 delivers the complete responsive web experience with clean service boundaries and shared TypeScript contracts ready for the backend and mobile phases.
              </p>
            </div>

            <div className="architecture-grid">
              <div className="surface-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Layers size={20} color="#2563EB" />
                  <span className="badge badge-emerald">Phase 1 • Active</span>
                </div>
                <h3 style={{ marginTop: '14px', fontSize: '18px' }}>Web App (React + Vite + TS)</h3>
                <p style={{ marginTop: '8px', fontSize: '14px', color: 'var(--color-slate-600)' }}>
                  Responsive SaaS workspace with modular pages, form validation, and simulated AI service adapters.
                </p>
              </div>

              <div className="surface-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ShieldCheck size={20} color="#7C3AED" />
                  <span className="badge badge-blue">Phase 2 • Next</span>
                </div>
                <h3 style={{ marginTop: '14px', fontSize: '18px' }}>Shared Backend (Node + MongoDB)</h3>
                <p style={{ marginTop: '8px', fontSize: '14px', color: 'var(--color-slate-600)' }}>
                  Express REST API with JWT authentication, MongoDB schemas, and secure server-side AI inference.
                </p>
              </div>

              <div className="surface-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Smartphone size={20} color="#059669" />
                  <span className="badge badge-navy">Phase 3 • Planned</span>
                </div>
                <h3 style={{ marginTop: '14px', fontSize: '18px' }}>Android App (React Native + Expo)</h3>
                <p style={{ marginTop: '8px', fontSize: '14px', color: 'var(--color-slate-600)' }}>
                  Reuses the shared domain models in <code>/shared</code> and connects to the same Express API.
                </p>
              </div>
            </div>

            <div className="cta-banner" style={{ marginTop: '56px' }}>
              <div>
                <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.4rem, 2.5vw, 1.9rem)' }}>
                  Ready to explore the Learnova AI student workspace?
                </h2>
                <p style={{ color: '#DBEAFE', marginTop: '6px', fontSize: '15px' }}>
                  Sign up in seconds or jump right into the pre-populated demo student dashboard.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleExploreDemo}
                  className="btn btn-lg"
                  style={{ background: '#FFFFFF', color: '#0A1128' }}
                >
                  Open Demo Dashboard
                </button>
                <Link
                  to="/signup"
                  className="btn btn-lg"
                  style={{
                    background: 'rgba(10, 17, 40, 0.3)',
                    color: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.3)',
                  }}
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

