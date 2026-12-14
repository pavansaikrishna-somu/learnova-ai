import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  FileText,
  LineChart,
  MessageSquareQuote,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { SUBJECT_CATALOG } from '@shared/constants/subjects';
import { useAuth } from '@/context/AuthContext';
import { useStudyData } from '@/context/StudyDataContext';
import { MockModeBanner } from '@/components/MockModeBanner';
import { SubjectPill } from '@/components/SubjectPill';
import './DashboardPage.css';

export function DashboardPage() {
  const { user, isDemoMode } = useAuth();
  const { progress, activities, syncError, refreshAll } = useStudyData();
  const firstName = (user?.fullName ?? 'Student').split(' ')[0];
  const dailyGoal = user?.dailyGoalMinutes ?? 60;

  const todayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const todayMinutes =
    progress.weeklyActivity.find((d) => d.day === todayShort)?.minutesStudied ??
    progress.weeklyActivity[0]?.minutesStudied ??
    0;
  const goalPct = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));

  const topGainingSubject = [...progress.subjectProgress].sort(
    (a, b) => b.trendDelta - a.trendDelta
  )[0];
  const topSubjectInfo = topGainingSubject
    ? SUBJECT_CATALOG[topGainingSubject.subject]
    : null;

  return (
    <div className="animate-in" style={{ display: 'grid', gap: '20px' }}>
      <MockModeBanner featureName="Dashboard analytics & study activity" />

      {syncError && (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            borderRadius: '12px',
            background: 'var(--color-rose-50)',
            color: 'var(--color-rose-600)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '13.5px',
          }}
        >
          <span>{syncError}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void refreshAll()}>
            Retry Sync
          </button>
        </div>
      )}

      {/* Welcome Hero */}
      <section className="dash-hero">
        <div>
          <span className="badge" style={{ background: 'rgba(59,130,246,0.2)', color: '#93C5FD' }}>
            {isDemoMode ? 'Demo Student Session' : user?.targetExam ?? 'Student Track'}
          </span>
          <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)', marginTop: '10px' }}>
            Welcome back, {firstName}. Ready for focused progress?
          </h2>
          <p style={{ color: '#CBD5E1', marginTop: '6px', fontSize: '14.5px', maxWidth: '580px' }}>
            You’ve completed <strong>{todayMinutes} min</strong> of your {dailyGoal}-minute daily goal ({goalPct}%) on {todayShort}.
            {topSubjectInfo && topGainingSubject && (
              <>
                {' '}Your strongest gain this week is in {topSubjectInfo.name} (
                {topGainingSubject.trendDelta >= 0 ? `+${topGainingSubject.trendDelta}%` : `${topGainingSubject.trendDelta}%`}).
              </>
            )}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/doubt-solver" className="btn btn-primary">
            <MessageSquareQuote size={16} /> Ask a Doubt
          </Link>
          <Link
            to="/quiz-generator"
            className="btn"
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: '#FFFFFF',
              borderColor: 'rgba(255,255,255,0.2)',
            }}
          >
            Start Quick Quiz
          </Link>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="dash-kpi-grid" aria-label="Study metrics">
        <div className="surface-card dash-kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-slate-500)' }}>
              Overall Mastery
            </span>
            <Target size={18} color="#2563EB" />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800 }}>
            {progress.overallMastery}%
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--color-emerald-600)', fontWeight: 600 }}>
            +4% vs last week
          </span>
        </div>

        <div className="surface-card dash-kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-slate-500)' }}>
              Weekly Study Time
            </span>
            <Clock size={18} color="#7C3AED" />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800 }}>
            {progress.weeklyStudyHours} hrs
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
            Across 7 active days
          </span>
        </div>

        <div className="surface-card dash-kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-slate-500)' }}>
              Quiz Accuracy
            </span>
            <TrendingUp size={18} color="#059669" />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800 }}>
            {progress.averageQuizAccuracy}%
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
            {progress.recentAttempts.length} recent quizzes graded
          </span>
        </div>

        <div className="surface-card dash-kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-slate-500)' }}>
              Doubts &amp; Notes
            </span>
            <Sparkles size={18} color="#D97706" />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800 }}>
            {progress.doubtsResolved + progress.notesGenerated}
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
            {progress.doubtsResolved} doubts • {progress.notesGenerated} notes
          </span>
        </div>
      </section>

      {/* Main Split Grid */}
      <section className="dash-main-grid">
        {/* Left Column: Quick Launch + Subject Mastery */}
        <div style={{ display: 'grid', gap: '20px', alignContent: 'start' }}>
          <div className="surface-card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '17px' }}>Jump Into a Study Tool</h3>
              <span className="badge badge-navy">4 Workspaces</span>
            </div>

            <div className="quick-tools-grid">
              <Link to="/doubt-solver" className="surface-card surface-card-interactive quick-tool-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <MessageSquareQuote size={20} color="#2563EB" />
                  <ArrowRight size={15} color="#94A3B8" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-navy-900)' }}>
                    AI Doubt Solver
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', marginTop: '3px' }}>
                    Step-by-step explanations &amp; image upload UI
                  </p>
                </div>
              </Link>

              <Link to="/smart-notes" className="surface-card surface-card-interactive quick-tool-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <FileText size={20} color="#7C3AED" />
                  <ArrowRight size={15} color="#94A3B8" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-navy-900)' }}>
                    Smart Notes
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', marginTop: '3px' }}>
                    Turn lectures into structured notes &amp; flashcards
                  </p>
                </div>
              </Link>

              <Link to="/quiz-generator" className="surface-card surface-card-interactive quick-tool-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <BookOpenCheck size={20} color="#059669" />
                  <ArrowRight size={15} color="#94A3B8" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-navy-900)' }}>
                    AI Quiz Generator
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', marginTop: '3px' }}>
                    Build custom difficulty quizzes on any topic
                  </p>
                </div>
              </Link>

              <Link to="/progress" className="surface-card surface-card-interactive quick-tool-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <LineChart size={20} color="#D97706" />
                  <ArrowRight size={15} color="#94A3B8" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-navy-900)' }}>
                    Progress Analytics
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', marginTop: '3px' }}>
                    Inspect weekly hours &amp; topic mastery
                  </p>
                </div>
              </Link>
            </div>
          </div>

          <div className="surface-card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '17px' }}>Subject Mastery &amp; Next Focus</h3>
              <Link to="/progress" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-blue-600)' }}>
                Full Report →
              </Link>
            </div>

            <div style={{ display: 'grid', gap: '16px' }}>
              {progress.subjectProgress.map((sp) => {
                const info = SUBJECT_CATALOG[sp.subject];
                return (
                  <div key={sp.subject} style={{ display: 'grid', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{info.name}</span>
                        <span style={{ fontSize: '12px', color: 'var(--color-slate-500)' }}>
                          ({sp.completedTopics}/{sp.totalTopics} topics)
                        </span>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '13.5px', color: info.accentColor }}>
                        {sp.masteryPercent}%
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${sp.masteryPercent}%`, backgroundColor: info.accentColor }}
                      />
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-slate-500)' }}>
                      Recommended next: <strong>{sp.nextRecommendedTopic}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity + Daily Goal */}
        <div style={{ display: 'grid', gap: '20px', alignContent: 'start' }}>
          <div className="surface-card" style={{ padding: '22px' }}>
            <h3 style={{ fontSize: '17px', marginBottom: '14px' }}>Recent Study Activity</h3>
            {activities.length === 0 ? (
              <p style={{ fontSize: '13.5px', color: 'var(--color-slate-500)' }}>
                No activity recorded yet. Ask a doubt, generate Smart Notes, or complete a quiz to build your streak!
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {activities.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: 'var(--color-slate-50)',
                    border: '1px solid var(--color-slate-200)',
                    display: 'grid',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <SubjectPill subject={item.subject} compact />
                    <span style={{ fontSize: '11.5px', color: 'var(--color-slate-400)' }}>
                      {item.timestampLabel}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--color-navy-900)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
                    {item.subtitle}
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

