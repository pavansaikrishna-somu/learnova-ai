import { useState, type FormEvent } from 'react';
import { CheckCircle2, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function ProfilePage() {
  const { user, isDemoMode, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [gradeOrProgram, setGradeOrProgram] = useState(user?.gradeOrProgram ?? 'Grade 12 • STEM Track');
  const [targetExam, setTargetExam] = useState(user?.targetExam ?? '');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user?.dailyGoalMinutes ?? 60);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    setErrorNotice(null);

    if (fullName.trim().length < 2) {
      setErrorNotice('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        gradeOrProgram: gradeOrProgram.trim(),
        targetExam: targetExam.trim() || 'Academic Excellence 2027',
        dailyGoalMinutes: Number(dailyGoalMinutes),
      });
      setSavedNotice('Profile settings saved to the backend.');
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-in" style={{ display: 'grid', gap: '20px', maxWidth: '760px' }}>
      <section className="surface-card" style={{ padding: '24px', display: 'grid', gap: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '14px',
                background: 'var(--gradient-brand)',
                color: '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: '18px',
              }}
            >
              {user?.avatarInitials ?? 'LN'}
            </div>
            <div>
              <h2 style={{ fontSize: '20px' }}>{user?.fullName}</h2>
              <p style={{ fontSize: '13.5px', color: 'var(--color-slate-500)' }}>{user?.email}</p>
            </div>
          </div>

          <span className={`badge ${isDemoMode ? 'badge-violet' : 'badge-emerald'}`}>
            <ShieldCheck size={13} />
            {isDemoMode ? 'Seeded Demo Account (JWT)' : 'Authenticated Student'}
          </span>
        </div>

        {savedNotice && (
          <div
            role="status"
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'var(--color-emerald-50)',
              color: 'var(--color-emerald-600)',
              fontSize: '13.5px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={16} /> {savedNotice}
          </div>
        )}

        {errorNotice && (
          <div
            role="alert"
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'var(--color-rose-50)',
              color: 'var(--color-rose-600)',
              fontSize: '13.5px',
              fontWeight: 600,
            }}
          >
            {errorNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
          <div className="field-group">
            <label htmlFor="prof-name" className="field-label">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              className="field-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="auth-two-col">
            <div className="field-group">
              <label htmlFor="prof-track" className="field-label">
                Grade / Program
              </label>
              <select
                id="prof-track"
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
            </div>

            <div className="field-group">
              <label htmlFor="prof-goal-min" className="field-label">
                Daily Study Goal (minutes)
              </label>
              <input
                id="prof-goal-min"
                type="number"
                min={10}
                max={720}
                className="field-input"
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="prof-exam" className="field-label">
              Target Exam / Milestone
            </label>
            <input
              id="prof-exam"
              type="text"
              className="field-input"
              value={targetExam}
              onChange={(e) => setTargetExam(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
              <UserIcon size={14} /> Persisted via PATCH /api/users/profile
            </span>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} /> {saving ? 'Saving…' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

