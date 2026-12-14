import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  ImagePlus,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { DoubtAttachment, SubjectId } from '@shared/types';
import { SUBJECT_CATALOG, SUBJECT_LIST } from '@shared/constants/subjects';
import { useStudyData } from '@/context/StudyDataContext';
import { detectSubjectFromText } from '@/services/mockAiService';
import { MockModeBanner } from '@/components/MockModeBanner';
import { SubjectPill } from '@/components/SubjectPill';
import './DoubtSolverPage.css';

const SAMPLE_PROMPTS: { subject: SubjectId; label: string; text: string }[] = [
  {
    subject: 'mathematics',
    label: 'Integral of x·e^(2x)',
    text: 'How do I evaluate the integral of x * e^(2x) dx step by step?',
  },
  {
    subject: 'physics',
    label: 'Projectile range angle',
    text: 'Why is horizontal projectile range maximized at a 45° launch angle on flat ground?',
  },
  {
    subject: 'chemistry',
    label: 'CH₄ hybridization',
    text: 'How do we determine sp3 hybridization and bond angle for methane (CH4)?',
  },
  {
    subject: 'computer-science',
    label: 'Binary search Big-O',
    text: 'How does binary search achieve O(log n) time complexity and avoid midpoint overflow?',
  },
  {
    subject: 'machine-learning',
    label: 'Gradient descent & overfitting',
    text: 'How does gradient descent work and how do I diagnose overfitting from training vs validation loss?',
  },
  {
    subject: 'biology',
    label: 'Cellular respiration ATP',
    text: 'Where do glycolysis, the Krebs cycle, and oxidative phosphorylation happen inside the cell?',
  },
];

export function DoubtSolverPage() {
  const { threads, submitNewDoubt, sendFollowUpDoubt, deleteDoubtThread } = useStudyData();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(threads[0]?.id ?? null);
  const [subject, setSubject] = useState<SubjectId>(threads[0]?.subject ?? 'mathematics');
  const [autoDetectSubject, setAutoDetectSubject] = useState(true);
  const [question, setQuestion] = useState('');
  const [attachment, setAttachment] = useState<DoubtAttachment | undefined>(undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSolving, setIsSolving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeThread = threads.find((t) => t.id === selectedThreadId) ?? null;

  useEffect(() => {
    if (!selectedThreadId && threads.length > 0 && !question) {
      setSelectedThreadId(threads[0].id);
      setSubject(threads[0].subject);
    }
  }, [threads, selectedThreadId, question]);

  const liveDetection = useMemo(
    () => detectSubjectFromText(question, activeThread ? activeThread.subject : subject),
    [question, activeThread, subject]
  );

  const processFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload an image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be 5 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          name: file.name,
          sizeBytes: file.size,
          previewUrl: reader.result,
          mimeType: file.type,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleStartNewThread = () => {
    setSelectedThreadId(null);
    setQuestion('');
    setAttachment(undefined);
    setUploadError(null);
  };

  const handleDeleteThread = async (threadId: string) => {
    try {
      await deleteDoubtThread(threadId);
      if (selectedThreadId === threadId) {
        const remaining = threads.filter((t) => t.id !== threadId);
        setSelectedThreadId(remaining[0]?.id ?? null);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to delete thread.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() && !attachment) {
      setUploadError('Enter a question or attach a problem image before submitting.');
      return;
    }

    setUploadError(null);
    setIsSolving(true);

    const cleanQuestion = question.trim() || 'Uploaded an image problem for walkthrough.';

    try {
      if (activeThread) {
        await sendFollowUpDoubt(activeThread.id, {
          subject: activeThread.subject,
          question: cleanQuestion,
          attachment,
          autoDetectSubject,
        });
      } else {
        const { thread } = await submitNewDoubt({
          subject,
          question: cleanQuestion,
          attachment,
          autoDetectSubject,
        });
        setSubject(thread.subject);
        setSelectedThreadId(thread.id);
      }

      setQuestion('');
      setAttachment(undefined);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to solve doubt right now.');
    } finally {
      setIsSolving(false);
    }
  };

  return (
    <div className="animate-in" style={{ display: 'grid', gap: '18px' }}>
      <MockModeBanner featureName="AI Doubt Solver, subject detection & image preview" />

      <div className="doubt-layout">
        {/* Saved Doubt Threads */}
        <aside className="surface-card doubt-threads-panel" aria-label="Doubt history">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '15px' }}>Doubt Threads ({threads.length})</h2>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleStartNewThread}
            >
              <MessageSquarePlus size={14} /> New
            </button>
          </div>

          {threads.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--color-slate-500)', padding: '10px 4px' }}>
              No saved threads yet. Ask a question to create your first walkthrough.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '8px' }}>
              {threads.map((thread) => (
                <div key={thread.id} className="doubt-thread-row">
                  <button
                    type="button"
                    className={`doubt-thread-btn ${selectedThreadId === thread.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedThreadId(thread.id);
                      setSubject(thread.subject);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <SubjectPill subject={thread.subject} compact />
                      <span style={{ fontSize: '11px', color: 'var(--color-slate-400)' }}>
                        {thread.updatedAt}
                      </span>
                    </div>
                    <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--color-navy-900)' }}>
                      {thread.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="doubt-thread-delete"
                    onClick={() => void handleDeleteThread(thread.id)}
                    aria-label={`Delete thread ${thread.title}`}
                    title="Delete thread"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Active Conversation & Input */}
        <section className="surface-card doubt-chat-panel">
          <div className="doubt-chat-header">
            <div>
              <h2 style={{ fontSize: '16px' }}>
                {activeThread ? activeThread.title : 'New Doubt Session'}
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--color-slate-500)' }}>
                {activeThread
                  ? 'Continue asking follow-up questions or start a new topic thread.'
                  : 'Select a subject (or keep Auto-detect on) and enter a question or upload a snapshot.'}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <SubjectPill subject={activeThread ? activeThread.subject : subject} />
              {activeThread && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleStartNewThread}
                >
                  + New Topic
                </button>
              )}
            </div>
          </div>

          <div className="doubt-messages">
            {!activeThread ? (
              <div
                style={{
                  margin: 'auto',
                  textAlign: 'center',
                  maxWidth: '520px',
                  padding: '24px 12px',
                  display: 'grid',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    margin: '0 auto',
                    borderRadius: '14px',
                    background: 'var(--gradient-brand-soft)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--color-blue-600)',
                  }}
                >
                  <Sparkles size={22} />
                </div>
                <h3 style={{ fontSize: '18px' }}>Ask Any Study Question</h3>
                <p style={{ fontSize: '13.5px', color: 'var(--color-slate-600)' }}>
                  Each subject uses a tailored walkthrough format—symbolic proofs, SI checks, reaction mechanisms, complexity &amp; code, ML loss/bias diagnostics, or biological pathways.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setSubject(sample.subject);
                        setQuestion(sample.text);
                      }}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeThread.messages.map((msg) =>
                msg.role === 'student' ? (
                  <div key={msg.id} className="doubt-bubble-student">
                    {msg.attachment && (
                      <div
                        style={{
                          borderRadius: '10px',
                          overflow: 'hidden',
                          border: '1px solid rgba(255,255,255,0.2)',
                          background: 'rgba(255,255,255,0.06)',
                        }}
                      >
                        <img
                          src={msg.attachment.previewUrl}
                          alt={msg.attachment.name}
                          style={{ maxHeight: '190px', width: '100%', objectFit: 'cover' }}
                        />
                        <div style={{ padding: '6px 10px', fontSize: '11.5px', color: '#CBD5E1' }}>
                          {msg.attachment.name}
                        </div>
                      </div>
                    )}
                    <p style={{ fontSize: '14px' }}>{msg.content}</p>
                    <span style={{ fontSize: '11px', color: '#94A3B8', justifySelf: 'end' }}>
                      {msg.createdAt}
                    </span>
                  </div>
                ) : (
                  <div key={msg.id} className="doubt-bubble-ai">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span className="badge badge-blue">
                          <Sparkles size={12} /> {msg.confidenceLabel ?? 'Tutor Walkthrough'}
                        </span>
                        {msg.responseFormatLabel && (
                          <span className="badge badge-violet">{msg.responseFormatLabel}</span>
                        )}
                      </div>
                      <span style={{ fontSize: '11.5px', color: 'var(--color-slate-400)' }}>
                        {msg.createdAt}
                      </span>
                    </div>

                    <p style={{ fontSize: '14px', color: 'var(--color-slate-700)' }}>{msg.content}</p>

                    {msg.steps && msg.steps.length > 0 && (
                      <div style={{ display: 'grid', gap: '10px' }}>
                        {msg.steps.map((step) => (
                          <div key={step.title} className="doubt-step-card">
                            <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--color-navy-900)' }}>
                              {step.title}
                            </div>
                            <p style={{ fontSize: '13.5px', color: 'var(--color-slate-600)', marginTop: '4px' }}>
                              {step.explanation}
                            </p>
                            {step.formula && <div className="doubt-formula-box">{step.formula}</div>}
                            {step.codeSnippet && (
                              <pre className="doubt-code-box">
                                <code>{step.codeSnippet}</code>
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.keyTakeaway && (
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: '10px',
                          background: 'var(--color-violet-50)',
                          border: '1px solid rgba(124, 58, 237, 0.18)',
                          fontSize: '13px',
                          color: '#4C1D95',
                        }}
                      >
                        <strong>Key Takeaway:</strong> {msg.keyTakeaway}
                      </div>
                    )}
                  </div>
                )
              )
            )}
          </div>

          <form onSubmit={handleSubmit} className="doubt-composer">
            {/* Image Upload Dropzone */}
            <div
              className={`upload-dropzone ${isDragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {attachment ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  <img
                    src={attachment.previewUrl}
                    alt="Uploaded problem preview"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '8px',
                      objectFit: 'cover',
                      border: '1px solid var(--color-slate-200)',
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--color-navy-900)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {attachment.name}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--color-slate-500)' }}>
                      {(attachment.sizeBytes / 1024).toFixed(1)} KB • Ready for preview
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setAttachment(undefined)}
                    aria-label="Remove uploaded image"
                  >
                    <Trash2 size={15} color="#E11D48" />
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--color-slate-600)' }}>
                    <ImagePlus size={18} color="#2563EB" />
                    <span>
                      Drag &amp; drop a problem image (PNG, JPG, WEBP up to 5 MB) or browse
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload Image
                  </button>
                </>
              )}
            </div>

            {uploadError && <span className="field-error">{uploadError}</span>}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', color: 'var(--color-slate-600)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoDetectSubject}
                  onChange={(e) => setAutoDetectSubject(e.target.checked)}
                />
                Auto-detect subject from question text
              </label>

              {liveDetection.confidence !== 'fallback' &&
                liveDetection.subject !== (activeThread ? activeThread.subject : subject) && (
                  <button
                    type="button"
                    className="badge badge-violet"
                    style={{ border: 'none', cursor: 'pointer' }}
                    onClick={() => {
                      if (activeThread) handleStartNewThread();
                      setSubject(liveDetection.subject);
                    }}
                  >
                    Detected: {SUBJECT_CATALOG[liveDetection.subject].name} (click to switch)
                  </button>
                )}
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              {!activeThread && (
                <div style={{ minWidth: '175px' }}>
                  <label htmlFor="doubt-subject" className="field-label" style={{ display: 'block', marginBottom: '4px' }}>
                    Subject
                  </label>
                  <select
                    id="doubt-subject"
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
              )}

              <div style={{ flex: 1, minWidth: '220px' }}>
                <label htmlFor="doubt-question" className="field-label" style={{ display: 'block', marginBottom: '4px' }}>
                  Your Question
                </label>
                <textarea
                  id="doubt-question"
                  rows={2}
                  className="field-textarea"
                  placeholder="Type your equation, code/ML question, reaction, or upload a snapshot…"
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    if (uploadError) setUploadError(null);
                  }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isSolving}
              >
                <Send size={16} />
                {isSolving ? 'Generating…' : 'Solve Doubt'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
