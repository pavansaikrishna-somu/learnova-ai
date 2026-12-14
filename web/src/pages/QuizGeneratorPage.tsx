import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { QuizDifficulty, QuizSession, SubjectId } from '@shared/types';
import { SUBJECT_CATALOG, SUBJECT_LIST } from '@shared/constants/subjects';
import { useStudyData } from '@/context/StudyDataContext';
import { detectSubjectFromText } from '@/services/mockAiService';
import { MockModeBanner } from '@/components/MockModeBanner';
import { SubjectPill } from '@/components/SubjectPill';
import './QuizGeneratorPage.css';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function QuizGeneratorPage() {
  const { sampleQuiz, generateQuiz, submitQuizAttempt } = useStudyData();

  const [subject, setSubject] = useState<SubjectId>('mathematics');
  const [topic, setTopic] = useState('Derivatives & Rate of Change');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('intermediate');
  const [questionCount, setQuestionCount] = useState(4);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [quiz, setQuiz] = useState<QuizSession>(sampleQuiz);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [lastElapsedSeconds, setLastElapsedSeconds] = useState(0);

  const quizStartRef = useRef<number>(Date.now());

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIndex + 1) / quiz.questions.length) * 100);

  const liveDetection = useMemo(
    () => detectSubjectFromText(topic, subject),
    [topic, subject]
  );

  const handleGenerateQuiz = async (e: FormEvent) => {
    e.preventDefault();
    setQuizError(null);
    setIsGenerating(true);
    try {
      const generated = await generateQuiz({
        subject,
        topic: topic.trim() || 'Core Practice',
        difficulty,
        questionCount,
      });
      setQuiz(generated);
      setSubject(generated.subject);
      setCurrentIndex(0);
      setAnswers({});
      setIsSubmitted(false);
      quizStartRef.current = Date.now();
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Unable to generate quiz.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitQuiz = async () => {
    setQuizError(null);
    setIsSubmitting(true);
    const elapsedSeconds = Math.max(
      12,
      Math.round((Date.now() - quizStartRef.current) / 1000)
    );
    setLastElapsedSeconds(elapsedSeconds);

    try {
      await submitQuizAttempt(quiz.id, answers, elapsedSeconds);
      setIsSubmitted(true);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Unable to grade and save quiz.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsSubmitted(false);
    quizStartRef.current = Date.now();
  };

  const scoreCount = quiz.questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const accuracy = Math.round((scoreCount / quiz.questions.length) * 100);

  return (
    <div className="animate-in" style={{ display: 'grid', gap: '18px' }}>
      <MockModeBanner featureName="AI Quiz Generator & adaptive grading" />

      {/* Generator Bar */}
      <form onSubmit={handleGenerateQuiz} className="surface-card quiz-config-bar">
        <div className="field-group">
          <label htmlFor="quiz-subject" className="field-label">
            Subject
          </label>
          <select
            id="quiz-subject"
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
            <label htmlFor="quiz-topic" className="field-label">
              Topic Focus
            </label>
            {liveDetection.confidence === 'high' && liveDetection.subject !== subject && (
              <button
                type="button"
                className="badge badge-violet"
                style={{ border: 'none', cursor: 'pointer', fontSize: '11px', padding: '2px 7px' }}
                onClick={() => setSubject(liveDetection.subject)}
              >
                Use {SUBJECT_CATALOG[liveDetection.subject].shortName}
              </button>
            )}
          </div>
          <input
            id="quiz-topic"
            type="text"
            className="field-input"
            placeholder="e.g., Gradient Descent, Electrostatics, Mitosis"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="quiz-difficulty" className="field-label">
            Difficulty
          </label>
          <select
            id="quiz-difficulty"
            className="field-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
          >
            <option value="foundation">Foundation</option>
            <option value="intermediate">Intermediate</option>
            <option value="exam-ready">Exam-Ready</option>
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="quiz-count" className="field-label">
            Questions
          </label>
          <select
            id="quiz-count"
            className="field-select"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
          >
            <option value={3}>3 Qs</option>
            <option value={4}>4 Qs</option>
            <option value={5}>5 Qs</option>
            <option value={6}>6 Qs</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary" style={{ height: '42px' }} disabled={isGenerating}>
          <Sparkles size={15} />
          {isGenerating ? 'Building…' : 'Generate Quiz'}
        </button>
      </form>

      {quizError && (
        <div
          role="alert"
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            background: 'var(--color-rose-50)',
            color: 'var(--color-rose-600)',
            fontSize: '13.5px',
            fontWeight: 500,
          }}
        >
          {quizError}
        </div>
      )}

      {/* Active Quiz OR Results */}
      {!isSubmitted ? (
        <section className="surface-card" style={{ padding: '26px', display: 'grid', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'grid', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <SubjectPill subject={quiz.subject} />
                <span className="badge badge-navy" style={{ textTransform: 'capitalize' }}>
                  {quiz.difficulty.replace('-', ' ')}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-slate-500)' }}>
                  ~{quiz.estimatedMinutes} min • {answeredCount}/{quiz.questions.length} answered
                </span>
              </div>
              <h2 style={{ fontSize: '20px' }}>{quiz.title}</h2>
            </div>

            <span style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--color-blue-600)' }}>
              Question {currentIndex + 1} of {quiz.questions.length}
            </span>
          </div>

          <div className="progress-track" aria-label="Quiz progress">
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%`, background: 'var(--gradient-brand)' }}
            />
          </div>

          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-violet">{currentQuestion.topicTag}</span>
            </div>
            <h3 style={{ fontSize: '18px', lineHeight: 1.4 }}>{currentQuestion.prompt}</h3>

            <div style={{ display: 'grid', gap: '10px', marginTop: '4px' }}>
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={`${currentQuestion.id}_opt_${idx}`}
                    type="button"
                    className={`quiz-option-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(currentQuestion.id, idx)}
                  >
                    <span className="quiz-option-key">{OPTION_LETTERS[idx]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid var(--color-slate-200)' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={16} /> Previous
            </button>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {quiz.questions.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Jump to question ${idx + 1}`}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '8px',
                      border:
                        idx === currentIndex
                          ? '2px solid var(--color-blue-600)'
                          : '1px solid var(--color-slate-200)',
                      background: answered ? 'var(--color-blue-50)' : 'var(--color-white)',
                      color: answered ? 'var(--color-blue-600)' : 'var(--color-slate-600)',
                      fontWeight: 700,
                      fontSize: '12px',
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {currentIndex < quiz.questions.length - 1 ? (
              <button
                type="button"
                className="btn btn-navy"
                onClick={() => setCurrentIndex((i) => Math.min(quiz.questions.length - 1, i + 1))}
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={isSubmitting}
                onClick={() => void handleSubmitQuiz()}
              >
                {isSubmitting ? 'Grading…' : 'Submit & Grade Quiz'}
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="surface-card" style={{ padding: '26px', display: 'grid', gap: '20px' }}>
          <div
            style={{
              padding: '22px',
              borderRadius: '16px',
              background: 'var(--gradient-navy-hero)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '14px',
                  background: 'rgba(16, 185, 129, 0.2)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#34D399',
                  flexShrink: 0,
                }}
              >
                <Award size={28} />
              </div>
              <div>
                <div style={{ fontSize: '13px', color: '#93C5FD', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span>Quiz Graded &amp; Saved to Progress</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#CBD5E1' }}>
                    <Clock size={13} /> {formatDuration(lastElapsedSeconds)}
                  </span>
                </div>
                <h2 style={{ color: '#FFFFFF', fontSize: '24px', marginTop: '2px' }}>
                  {scoreCount} / {quiz.questions.length} Correct ({accuracy}%)
                </h2>
              </div>
            </div>

            <button type="button" className="btn btn-secondary" onClick={handleRetake}>
              <RotateCcw size={15} /> Retake Quiz
            </button>
          </div>

          <div style={{ display: 'grid', gap: '14px' }}>
            <h3 style={{ fontSize: '17px' }}>Detailed Answer Breakdown</h3>
            {quiz.questions.map((q, idx) => {
              const userChoice = answers[q.id];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div
                  key={q.id}
                  style={{
                    padding: '18px',
                    borderRadius: '14px',
                    border: `1px solid ${isCorrect ? 'rgba(16,185,129,0.35)' : 'rgba(225,29,72,0.3)'}`,
                    background: isCorrect ? 'var(--color-emerald-50)' : 'var(--color-rose-50)',
                    display: 'grid',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--color-navy-900)' }}>
                      Question {idx + 1} • {q.topicTag}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: isCorrect ? 'var(--color-emerald-600)' : 'var(--color-rose-600)',
                      }}
                    >
                      {isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      {isCorrect ? 'Correct' : userChoice === undefined ? 'Skipped' : 'Incorrect'}
                    </span>
                  </div>

                  <p style={{ fontWeight: 600, fontSize: '14.5px', color: 'var(--color-navy-900)' }}>
                    {q.prompt}
                  </p>

                  <div style={{ fontSize: '13px', color: 'var(--color-slate-700)' }}>
                    <strong>Correct answer:</strong> {q.options[q.correctIndex]}
                    {!isCorrect && userChoice !== undefined && (
                      <>
                        {' '}
                        • <strong>Your answer:</strong> {q.options[userChoice]}
                      </>
                    )}
                  </div>

                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.75)',
                      fontSize: '13px',
                      color: 'var(--color-slate-700)',
                    }}
                  >
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
