import { useState, type FormEvent } from 'react';
import { Award, Clock, PlusCircle, TrendingDown, TrendingUp } from 'lucide-react';
import type { SubjectId } from '@shared/types';
import { SUBJECT_CATALOG, SUBJECT_LIST } from '@shared/constants/subjects';
import { useStudyData } from '@/context/StudyDataContext';
import { MockModeBanner } from '@/components/MockModeBanner';
import { SubjectPill } from '@/components/SubjectPill';
import './ProgressPage.css';

function formatTimeSpent(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function ProgressPage() {
  const { progress, logStudySession } = useStudyData();
  const [logSubject, setLogSubject] = useState<SubjectId>('mathematics');
  const [logMinutes, setLogMinutes] = useState(30);
  const [logging, setLogging] = useState(false);
  const [logMsg, setLogMsg] = useState<string | null>(null);

  const maxMinutes = Math.max(
    120,
    ...progress.weeklyActivity.map((d) => d.minutesStudied)
  );

  const handleLogStudy = async (e: FormEvent) => {
    e.preventDefault();
    setLogMsg(null);
    setLogging(true);
    try {
      await logStudySession(logSubject, Number(logMinutes));
      setLogMsg(`Logged ${logMinutes} min in ${SUBJECT_CATALOG[logSubject].name} (+10 XP).`);
    } catch (err) {
      setLogMsg(err instanceof Error ? err.message : 'Unable to log study session.');
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="animate-in" style={{ display: 'grid', gap: '20px' }}>
      <MockModeBanner featureName="Progress analytics & mastery tracking" />

      {/* Log Study Session Bar */}
      <form
        onSubmit={(e) => void handleLogStudy(e)}
        className="surface-card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
          <div className="field-group" style={{ minWidth: '180px' }}>
            <label htmlFor="log-subject" className="field-label">
              Log Study Subject
            </label>
            <select
              id="log-subject"
              className="field-select"
              value={logSubject}
              onChange={(e) => setLogSubject(e.target.value as SubjectId)}
            >
              {SUBJECT_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group" style={{ width: '140px' }}>
            <label htmlFor="log-minutes" className="field-label">
              Minutes
            </label>
            <input
              id="log-minutes"
              type="number"
              min={5}
              max={600}
              className="field-input"
              value={logMinutes}
              onChange={(e) => setLogMinutes(Number(e.target.value))}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {logMsg && (
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-emerald-600)' }}>
              {logMsg}
            </span>
          )}
          <button type="submit" className="btn btn-primary" disabled={logging}>
            <PlusCircle size={15} /> {logging ? 'Logging…' : 'Log Study Session'}
          </button>
        </div>
      </form>

      {/* Top Grid: Weekly Study Minutes + Milestones */}
      <section className="progress-top-grid">
        <div className="surface-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ fontSize: '18px' }}>Weekly Study Consistency</h2>
              <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', marginTop: '2px' }}>
                Daily minutes studied compared to your 90-minute goal
              </p>
            </div>
            <span className="badge badge-blue">
              <Clock size={13} /> {progress.weeklyStudyHours} hrs total
            </span>
          </div>

          <div className="weekly-chart-bars" role="img" aria-label="Weekly study minutes bar chart">
            {progress.weeklyActivity.map((point) => {
              const heightPct = Math.max(8, Math.round((point.minutesStudied / maxMinutes) * 100));
              const metTarget = point.minutesStudied >= point.targetMinutes;
              return (
                <div key={point.day} className="weekly-bar-col">
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: metTarget ? 'var(--color-blue-600)' : 'var(--color-slate-500)' }}>
                    {point.minutesStudied}m
                  </span>
                  <div className="weekly-bar-track" title={`${point.day}: ${point.minutesStudied} min (${point.quizzesCompleted} quizzes)`}>
                    <div
                      className="weekly-bar-fill"
                      style={{
                        height: `${heightPct}%`,
                        background: metTarget
                          ? 'var(--gradient-brand)'
                          : 'linear-gradient(180deg, #94A3B8 0%, #64748B 100%)',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-slate-600)' }}>
                    {point.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card" style={{ padding: '22px', display: 'grid', gap: '14px', alignContent: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '18px' }}>Study Milestones</h2>
            <Award size={19} color="#7C3AED" />
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {progress.milestones.map((ms) => (
              <div
                key={ms.id}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: ms.earned ? 'var(--color-emerald-50)' : 'var(--color-slate-50)',
                  border: `1px solid ${ms.earned ? 'rgba(16,185,129,0.28)' : 'var(--color-slate-200)'}`,
                  display: 'grid',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--color-navy-900)' }}>
                    {ms.title}
                  </span>
                  <span className={`badge ${ms.earned ? 'badge-emerald' : 'badge-violet'}`}>
                    {ms.badgeLabel}
                  </span>
                </div>
                <p style={{ fontSize: '12.5px', color: 'var(--color-slate-600)' }}>
                  {ms.description}
                </p>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${ms.progressPercent}%`,
                      backgroundColor: ms.earned ? '#059669' : '#7C3AED',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subject Mastery Grid */}
      <section className="surface-card" style={{ padding: '22px' }}>
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px' }}>Subject-by-Subject Mastery</h2>
          <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', marginTop: '2px' }}>
            Topic completion, weekly time allocation, and next recommended focus area
          </p>
        </div>

        <div className="subject-cards-grid">
          {progress.subjectProgress.map((sp) => {
            const info = SUBJECT_CATALOG[sp.subject];
            const positive = sp.trendDelta >= 0;
            return (
              <article
                key={sp.subject}
                style={{
                  padding: '18px',
                  borderRadius: '14px',
                  border: '1px solid var(--color-slate-200)',
                  background: 'var(--color-slate-50)',
                  display: 'grid',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <SubjectPill subject={sp.subject} />
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: positive ? 'var(--color-emerald-600)' : 'var(--color-rose-600)',
                    }}
                  >
                    {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {positive ? `+${sp.trendDelta}%` : `${sp.trendDelta}%`}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800 }}>
                    {sp.masteryPercent}%
                  </span>
                  <span style={{ fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
                    {sp.completedTopics}/{sp.totalTopics} topics • {sp.weeklyHours}h/wk
                  </span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${sp.masteryPercent}%`, backgroundColor: info.accentColor }}
                  />
                </div>

                <div style={{ fontSize: '12.5px', color: 'var(--color-slate-600)' }}>
                  Next up: <strong>{sp.nextRecommendedTopic}</strong>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent Quiz Attempts */}
      <section className="surface-card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <h2 style={{ fontSize: '18px' }}>Recent Quiz Attempts</h2>
          <span className="badge badge-emerald">Avg Accuracy: {progress.averageQuizAccuracy}%</span>
        </div>

        <div className="attempts-table-wrap">
          <table className="attempts-table">
            <thead>
              <tr>
                <th>Quiz Title</th>
                <th>Subject</th>
                <th>Score</th>
                <th>Accuracy</th>
                <th>Time</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {progress.recentAttempts.map((att) => (
                <tr key={att.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>{att.quizTitle}</td>
                  <td>
                    <SubjectPill subject={att.subject} compact />
                  </td>
                  <td>
                    {att.score} / {att.total}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        att.accuracyPercent >= 80
                          ? 'badge-emerald'
                          : att.accuracyPercent >= 60
                          ? 'badge-blue'
                          : 'badge-amber'
                      }`}
                    >
                      {att.accuracyPercent}%
                    </span>
                  </td>
                  <td style={{ color: 'var(--color-slate-500)' }}>{formatTimeSpent(att.timeSpentSeconds)}</td>
                  <td style={{ color: 'var(--color-slate-500)' }}>{att.completedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="attempts-mobile-list">
          {progress.recentAttempts.map((att) => (
            <div
              key={`${att.id}_mobile`}
              style={{
                padding: '14px',
                borderRadius: '12px',
                border: '1px solid var(--color-slate-200)',
                background: 'var(--color-slate-50)',
                display: 'grid',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <SubjectPill subject={att.subject} compact />
                <span
                  className={`badge ${
                    att.accuracyPercent >= 80
                      ? 'badge-emerald'
                      : att.accuracyPercent >= 60
                      ? 'badge-blue'
                      : 'badge-amber'
                  }`}
                >
                  {att.accuracyPercent}%
                </span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-navy-900)' }}>
                {att.quizTitle}
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--color-slate-500)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Score: {att.score}/{att.total} • {formatTimeSpent(att.timeSpentSeconds)}</span>
                <span>{att.completedAt}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

