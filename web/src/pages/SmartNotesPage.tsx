import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Copy,
  FileText,
  RotateCw,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import type { NoteFormat, SubjectId } from '@shared/types';
import { SUBJECT_CATALOG, SUBJECT_LIST } from '@shared/constants/subjects';
import { useStudyData } from '@/context/StudyDataContext';
import { detectSubjectFromText } from '@/services/mockAiService';
import { MockModeBanner } from '@/components/MockModeBanner';
import { SubjectPill } from '@/components/SubjectPill';
import './SmartNotesPage.css';

const SAMPLE_LECTURES: { label: string; title: string; subject: SubjectId; text: string }[] = [
  {
    label: 'Physics sample',
    title: 'First Law of Thermodynamics',
    subject: 'physics',
    text: 'Thermodynamics First Law states that energy cannot be created or destroyed, only transformed. The change in internal energy ΔU equals heat added Q minus work done by the system W. In an isothermal ideal gas expansion, temperature stays constant so ΔU = 0 and Q = W. In an adiabatic process, no heat enters or leaves (Q = 0), so internal energy drops when the gas expands.',
  },
  {
    label: 'ML sample',
    title: 'Regularization & Cross-Entropy Loss',
    subject: 'machine-learning',
    text: 'Cross-entropy loss measures how closely softmax predicted probabilities match true class labels. L2 regularization adds a weight decay penalty to prevent large coefficients and reduce overfitting. Validation loss divergence from training loss signals high variance.',
  },
];

export function SmartNotesPage() {
  const { notes, createSmartNote, deleteSmartNote, toggleStarNote } = useStudyData();
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!selectedId && notes.length > 0) {
      setSelectedId(notes[0].id);
    }
  }, [notes, selectedId]);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [format, setFormat] = useState<NoteFormat>('structured');
  const [focusLevel, setFocusLevel] = useState<'concise' | 'balanced' | 'deep-dive'>('balanced');
  const [sourceText, setSourceText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const filteredNotes = notes.filter((n) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.keywords.some((k) => k.toLowerCase().includes(q)) ||
      SUBJECT_CATALOG[n.subject].name.toLowerCase().includes(q)
    );
  });

  const activeNote =
    filteredNotes.length === 0
      ? null
      : filteredNotes.find((n) => n.id === selectedId) ?? filteredNotes[0];

  const liveDetection = useMemo(
    () => detectSubjectFromText(`${title} ${sourceText}`, subject),
    [title, sourceText, subject]
  );

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 && sourceText.trim().length < 20) {
      setFormError('Please provide a note title or paste at least a short paragraph of study text.');
      return;
    }

    setFormError(null);
    setIsGenerating(true);
    try {
      const created = await createSmartNote({
        title: title.trim() || 'Synthesized Study Notes',
        subject,
        format,
        focusLevel,
        sourceText: sourceText.trim() || `Core revision notes for ${title.trim()}.`,
      });
      setSubject(created.subject);
      setSelectedId(created.id);
      setSearchQuery('');
      setFlippedCards({});
      setTitle('');
      setSourceText('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to generate smart note.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyNote = async () => {
    if (!activeNote) return;
    setCopyStatus(null);
    const text = [
      `# ${activeNote.title}`,
      activeNote.summary,
      ...activeNote.sections.map(
        (sec) => `\n## ${sec.heading}\n${sec.bullets.map((b) => `- ${b}`).join('\n')}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(activeNote.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopyStatus('Clipboard access is blocked in this browser context.');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await deleteSmartNote(noteId);
      if (selectedId === noteId) {
        const next = notes.filter((n) => n.id !== noteId);
        setSelectedId(next[0]?.id ?? '');
      }
    } catch (err) {
      setCopyStatus(err instanceof Error ? err.message : 'Unable to delete note.');
    }
  };

  return (
    <div className="animate-in" style={{ display: 'grid', gap: '18px' }}>
      <MockModeBanner featureName="Smart Notes & flashcard synthesis" />

      <div className="notes-layout">
        {/* Left: Generator Form */}
        <section className="surface-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h2 style={{ fontSize: '17px' }}>Generate Smart Notes</h2>
            <FileText size={18} color="#7C3AED" />
          </div>

          <form onSubmit={handleGenerate} style={{ display: 'grid', gap: '14px' }}>
            <div className="field-group">
              <label htmlFor="note-title" className="field-label">
                Topic / Note Title
              </label>
              <input
                id="note-title"
                type="text"
                className="field-input"
                placeholder="e.g., First Law of Thermodynamics"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>

            <div className="notes-two-col">
              <div className="field-group">
                <label htmlFor="note-subject" className="field-label">
                  Subject
                </label>
                <select
                  id="note-subject"
                  className="field-select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectId)}
                >
                  {SUBJECT_LIST.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="note-format" className="field-label">
                  Note Format
                </label>
                <select
                  id="note-format"
                  className="field-select"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as NoteFormat)}
                >
                  <option value="structured">Structured Summary</option>
                  <option value="cornell">Cornell Notes</option>
                  <option value="cheat-sheet">Exam Cheat-Sheet</option>
                  <option value="flashcards">Flashcard Focus</option>
                </select>
              </div>
            </div>

            {liveDetection.confidence === 'high' && liveDetection.subject !== subject && (
              <button
                type="button"
                className="badge badge-violet"
                style={{ border: 'none', justifySelf: 'start', cursor: 'pointer' }}
                onClick={() => setSubject(liveDetection.subject)}
              >
                Auto-detected {SUBJECT_CATALOG[liveDetection.subject].name} (click to apply)
              </button>
            )}

            <div className="field-group">
              <span className="field-label">Depth Level</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {(['concise', 'balanced', 'deep-dive'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setFocusLevel(lvl)}
                    className={`btn btn-sm ${focusLevel === lvl ? 'btn-navy' : 'btn-secondary'}`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {lvl.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <label htmlFor="note-source" className="field-label">
                  Lecture Notes or Chapter Text
                </label>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {SAMPLE_LECTURES.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ fontSize: '11.5px', color: 'var(--color-blue-600)', padding: '4px 8px' }}
                      onClick={() => {
                        setTitle(sample.title);
                        setSubject(sample.subject);
                        setSourceText(sample.text);
                        setFormError(null);
                      }}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="note-source"
                rows={6}
                className="field-textarea"
                placeholder="Paste raw lecture notes, textbook excerpts, or key formulas here…"
                value={sourceText}
                onChange={(e) => {
                  setSourceText(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>

            {formError && <span className="field-error">{formError}</span>}

            <button type="submit" className="btn btn-primary btn-lg" disabled={isGenerating}>
              <Sparkles size={16} />
              {isGenerating ? 'Synthesizing Notes…' : 'Generate Smart Notes'}
            </button>
          </form>
        </section>

        {/* Right: Library & Active Note Viewer */}
        <section className="notes-viewer-split">
          {/* Library Strip */}
          <div className="surface-card" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '16px' }}>Saved Note Decks ({filteredNotes.length})</h2>
              <div style={{ position: 'relative', minWidth: '210px', flex: '0 1 250px' }}>
                <Search
                  size={15}
                  color="#94A3B8"
                  style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="search"
                  className="field-input"
                  style={{ paddingLeft: '32px', paddingTop: '7px', paddingBottom: '7px' }}
                  placeholder="Filter by topic or tag…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Filter saved notes"
                />
              </div>
            </div>

            {filteredNotes.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  textAlign: 'center',
                  borderRadius: '12px',
                  background: 'var(--color-slate-50)',
                  border: '1px dashed var(--color-slate-300)',
                  display: 'grid',
                  gap: '10px',
                  justifyItems: 'center',
                }}
              >
                <p style={{ fontSize: '13.5px', color: 'var(--color-slate-600)' }}>
                  No saved note decks match "{searchQuery}".
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSearchQuery('')}
                >
                  Clear filter
                </button>
              </div>
            ) : (
              <div className="notes-deck-strip">
                {filteredNotes.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    className={`note-deck-card ${activeNote?.id === note.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedId(note.id);
                      setFlippedCards({});
                      setCopyStatus(null);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <SubjectPill subject={note.subject} compact />
                      {note.isStarred && <Star size={14} fill="#F59E0B" color="#F59E0B" />}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--color-navy-900)' }}>
                      {note.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--color-slate-500)' }}>
                      {note.format} • {note.readingTimeMinutes} min read
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Note Details */}
          {activeNote && (
            <article className="surface-card" style={{ padding: '24px', display: 'grid', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <SubjectPill subject={activeNote.subject} />
                    <span className="badge badge-navy" style={{ textTransform: 'capitalize' }}>
                      {activeNote.format.replace('-', ' ')}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--color-slate-500)' }}>
                      <Clock size={13} /> {activeNote.readingTimeMinutes} min read
                    </span>
                  </div>
                  <h3 style={{ fontSize: '21px' }}>{activeNote.title}</h3>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => void toggleStarNote(activeNote.id)}
                    aria-label="Toggle favorite note"
                  >
                    <Star
                      size={14}
                      fill={activeNote.isStarred ? '#F59E0B' : 'none'}
                      color={activeNote.isStarred ? '#F59E0B' : '#64748B'}
                    />
                    {activeNote.isStarred ? 'Starred' : 'Star'}
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyNote}>
                    {copiedId === activeNote.id ? (
                      <>
                        <Check size={14} color="#059669" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copy Notes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void handleDeleteNote(activeNote.id)}
                    aria-label={`Delete ${activeNote.title}`}
                    title="Delete note deck"
                  >
                    <Trash2 size={14} color="#E11D48" />
                  </button>
                </div>
              </div>

              {copyStatus && <span className="field-error">{copyStatus}</span>}

              <p style={{ color: 'var(--color-slate-600)', fontSize: '14.5px' }}>
                {activeNote.summary}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {activeNote.keywords.map((kw, kwIdx) => (
                  <span key={`${activeNote.id}_kw_${kwIdx}`} className="badge badge-blue">
                    #{kw}
                  </span>
                ))}
              </div>

              <div style={{ display: 'grid', gap: '14px' }}>
                {activeNote.sections.map((sec, secIdx) => (
                  <div
                    key={`${activeNote.id}_sec_${secIdx}`}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      background: 'var(--color-slate-50)',
                      border: '1px solid var(--color-slate-200)',
                    }}
                  >
                    <h4 style={{ fontSize: '15px', marginBottom: '8px' }}>{sec.heading}</h4>
                    <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '6px', color: 'var(--color-slate-700)', fontSize: '14px' }}>
                      {sec.bullets.map((b, bIdx) => (
                        <li key={`${activeNote.id}_sec_${secIdx}_b_${bIdx}`}>{b}</li>
                      ))}
                    </ul>
                    {sec.callout && (
                      <div
                        style={{
                          marginTop: '10px',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          background: 'var(--color-blue-50)',
                          color: '#1E40AF',
                          fontSize: '13px',
                          fontWeight: 500,
                        }}
                      >
                        {sec.callout}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Interactive Flashcards */}
              {activeNote.flashcards.length > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h4 style={{ fontSize: '15px' }}>Active Recall Flashcards ({activeNote.flashcards.length})</h4>
                    <span style={{ fontSize: '12px', color: 'var(--color-slate-500)' }}>
                      Click any card to flip
                    </span>
                  </div>
                  <div className="flashcard-grid">
                    {activeNote.flashcards.map((card, idx) => {
                      const flipped = Boolean(flippedCards[idx]);
                      return (
                        <button
                          key={`${activeNote.id}_fc_${idx}`}
                          type="button"
                          className={`flashcard-item ${flipped ? 'flipped' : ''}`}
                          onClick={() =>
                            setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 700, opacity: 0.75 }}>
                            <span>{flipped ? 'ANSWER' : 'PROMPT'}</span>
                            <RotateCw size={13} />
                          </div>
                          <div style={{ fontSize: '13.5px', fontWeight: 600 }}>
                            {flipped ? card.back : card.front}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          )}
        </section>
      </div>
    </div>
  );
}
