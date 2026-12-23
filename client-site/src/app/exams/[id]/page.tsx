'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flag,
  Maximize2,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';

interface SessionQuestion {
  id: string;
  marks: number;
  stemEn: string;
  stemBn?: string;
  difficulty: string;
  options: { optionKey: string; textEn: string; textBn?: string }[];
}

interface SessionData {
  attempt: { id: string; examId: string; status: string; startedAt: string; totalQuestions: number; totalMarks: number };
  exam: { id: string; titleEn: string; titleBn?: string; durationMinutes: number; negativeMarkPerWrong: number; instructions?: string };
  savedAnswers: { questionId: string; selectedOptionKey: string | null; isMarkedForReview: boolean }[];
  questions: SessionQuestion[];
}

interface ResultData {
  id: string;
  obtainedMarks: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  accuracy: number;
  rank: number;
  percentile: number;
  timeSpentSeconds: number;
  attendanceRecord?: { verificationCode: string; status: string } | null;
  answers: { questionId: string; selectedOptionKey: string | null; isCorrect: boolean | null }[];
  exam: {
    titleEn: string;
    questions: {
      question: {
        id: string;
        stemEn: string;
        stemBn?: string;
        correctOptionKey: string;
        explanationEn?: string;
        explanationBn?: string;
        options: { optionKey: string; textEn: string; textBn?: string }[];
      };
    }[];
  };
}

export default function ExamRoomPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useApp();

  const [session, setSession] = useState<SessionData | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [review, setReview] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [tabWarnings, setTabWarnings] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (!id) return;

    apiFetch<SessionData>(`/exams/${id}/start`, { method: 'POST' })
      .then((res) => {
        const s = res.data;
        setSession(s);
        const initAns: Record<string, string> = {};
        const initRev: Record<string, boolean> = {};
        for (const a of s.savedAnswers) {
          if (a.selectedOptionKey) initAns[a.questionId] = a.selectedOptionKey;
          if (a.isMarkedForReview) initRev[a.questionId] = true;
        }
        setAnswers(initAns);
        setReview(initRev);
        const elapsed = Math.floor((Date.now() - new Date(s.attempt.startedAt).getTime()) / 1000);
        setSecondsLeft(Math.max(30, s.exam.durationMinutes * 60 - elapsed));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not start exam'));
  }, [id, user, authLoading, router]);

  const handleSubmit = useCallback(
    async (auto = false) => {
      if (!session || submitting) return;
      setSubmitting(true);
      try {
        await apiFetch(`/exams/attempts/${session.attempt.id}/submit`, {
          method: 'POST',
          body: JSON.stringify({ autoSubmitted: auto }),
        });
        const res = await apiFetch<ResultData>(`/exams/attempts/${session.attempt.id}/result`);
        setResult(res.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Submit failed');
      } finally {
        setSubmitting(false);
      }
    },
    [session, submitting],
  );

  // Live countdown timer
  useEffect(() => {
    if (!session || result) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [session, result, handleSubmit]);

  // Anti-cheat tab visibility warning
  useEffect(() => {
    if (!session || result) return;
    const onVis = () => {
      if (document.hidden) {
        setTabWarnings((w) => w + 1);
        apiFetch(`/exams/attempts/${session.attempt.id}/tab-switch`, { method: 'POST' }).catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [session, result]);

  const selectOption = (qId: string, optionKey: string) => {
    if (!session) return;
    setAnswers((p) => ({ ...p, [qId]: optionKey }));
    apiFetch(`/exams/attempts/${session.attempt.id}/answer`, {
      method: 'PATCH',
      body: JSON.stringify({
        questionId: qId,
        selectedOptionKey: optionKey,
        isMarkedForReview: !!review[qId],
      }),
    }).catch(() => {});
  };

  const toggleReview = (qId: string) => {
    if (!session) return;
    const next = !review[qId];
    setReview((p) => ({ ...p, [qId]: next }));
    apiFetch(`/exams/attempts/${session.attempt.id}/answer`, {
      method: 'PATCH',
      body: JSON.stringify({
        questionId: qId,
        selectedOptionKey: answers[qId] ?? null,
        isMarkedForReview: next,
      }),
    }).catch(() => {});
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="rounded-2xl bg-rose-50 p-6 text-sm font-semibold text-rose-700">{error}</p>
        <Link href="/exams" className="mt-4 inline-block text-sm font-bold text-teal-600 underline">Back to Exams</Link>
      </div>
    );
  }

  // Result View
  if (result) {
    const ansMap = new Map(result.answers.map((a) => [a.questionId, a.selectedOptionKey]));
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-teal-500/30 bg-gradient-to-br from-slate-900 to-teal-950 p-8 text-white shadow-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Server-Validated Result</p>
          <h1 className="mt-1 text-3xl font-extrabold">{result.exam.titleEn}</h1>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div className="rounded-2xl bg-white/10 p-4 text-center"><p className="text-xs text-slate-300">Obtained Marks</p><p className="text-2xl font-black text-teal-300">{result.obtainedMarks}/{result.totalMarks}</p></div>
            <div className="rounded-2xl bg-white/10 p-4 text-center"><p className="text-xs text-slate-300">Correct</p><p className="text-2xl font-black text-emerald-400">{result.correctCount}</p></div>
            <div className="rounded-2xl bg-white/10 p-4 text-center"><p className="text-xs text-slate-300">Wrong</p><p className="text-2xl font-black text-rose-400">{result.wrongCount}</p></div>
            <div className="rounded-2xl bg-white/10 p-4 text-center"><p className="text-xs text-slate-300">Accuracy</p><p className="text-2xl font-black">{result.accuracy}%</p></div>
            <div className="rounded-2xl bg-white/10 p-4 text-center"><p className="text-xs text-slate-300">Rank</p><p className="text-2xl font-black text-amber-300">#{result.rank}</p></div>
          </div>
          {result.attendanceRecord && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/10 px-5 py-3 text-sm">
              <span className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                Attendance Card Issued: <code className="font-mono text-teal-300">{result.attendanceRecord.verificationCode}</code>
              </span>
              <Link href="/dashboard" className="rounded-xl bg-teal-500 px-4 py-1.5 text-xs font-bold text-slate-950">View Attendance Card →</Link>
            </div>
          )}
        </div>

        <h2 className="mb-4 mt-10 text-xl font-extrabold text-slate-900 dark:text-white">Detailed Solutions</h2>
        <div className="space-y-4">
          {result.exam.questions.map((eq, idx) => {
            const q = eq.question;
            const userKey = ansMap.get(q.id);
            const isCorrect = userKey === q.correctOptionKey;
            return (
              <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Question {idx + 1}</span>
                  {userKey ? (
                    isCorrect ? <span className="flex items-center gap-1 text-xs font-bold text-emerald-600"><CheckCircle2 className="h-4 w-4" /> Correct</span> : <span className="flex items-center gap-1 text-xs font-bold text-rose-600"><XCircle className="h-4 w-4" /> Wrong (You chose {userKey})</span>
                  ) : <span className="text-xs font-bold text-slate-400">Unanswered</span>}
                </div>
                <p className="font-bold text-slate-900 dark:text-white">{q.stemBn || q.stemEn}</p>
                <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">Correct Answer: {q.correctOptionKey}</p>
                {(q.explanationBn || q.explanationEn) && (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{q.explanationBn || q.explanationEn}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (!session) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">Preparing secure exam session...</div>;
  }

  const currentQ = session.questions[currentIdx];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Sticky Exam Bar */}
      <div className="sticky top-16 z-30 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-md backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div>
          <h1 className="text-base font-extrabold text-slate-900 dark:text-white">{session.exam.titleEn}</h1>
          <p className="text-xs text-slate-500">Negative Marking: -{session.exam.negativeMarkPerWrong} · Answered {Object.keys(answers).length}/{session.questions.length}</p>
        </div>
        <div className="flex items-center gap-3">
          {tabWarnings > 0 && (
            <span className="flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" /> Tab Switch: {tabWarnings}
            </span>
          )}
          <div className={`flex items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-sm font-black ${secondsLeft < 120 ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-900 text-white dark:bg-teal-600'}`}>
            <Clock className="h-4 w-4" /> {formatTime(secondsLeft)}
          </div>
          <button onClick={() => document.documentElement.requestFullscreen?.()} className="hidden rounded-xl border border-slate-200 p-2 sm:inline-flex dark:border-slate-700" title="Fullscreen">
            <Maximize2 className="h-4 w-4" />
          </button>
          <button onClick={() => handleSubmit(false)} disabled={submitting} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
            <Send className="h-3.5 w-3.5" /> {submitting ? 'Grading...' : 'Submit Exam'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Question Card */}
        <div className="lg:col-span-8">
          {currentQ && (
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                  Question {currentIdx + 1} of {session.questions.length}
                </span>
                <button
                  onClick={() => toggleReview(currentQ.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    review[currentQ.id] ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" /> {review[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}
                </button>
              </div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">{currentQ.stemBn || currentQ.stemEn}</h2>
              {currentQ.stemBn && <p className="mt-1 text-sm text-slate-500">{currentQ.stemEn}</p>}

              <div className="mt-6 space-y-3">
                {currentQ.options.map((opt) => {
                  const chosen = answers[currentQ.id] === opt.optionKey;
                  return (
                    <button
                      key={opt.optionKey}
                      onClick={() => selectOption(currentQ.id, opt.optionKey)}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                        chosen
                          ? 'border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-500/20 dark:bg-teal-950/50 dark:text-teal-200'
                          : 'border-slate-200 hover:border-teal-400 dark:border-slate-700'
                      }`}
                    >
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${chosen ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                        {opt.optionKey}
                      </span>
                      <span>{opt.textBn || opt.textEn}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => i - 1)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold disabled:opacity-40 dark:border-slate-700"
                >
                  ← Previous
                </button>
                <button
                  disabled={currentIdx === session.questions.length - 1}
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40 dark:bg-teal-600"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Question Navigation Matrix */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Question Navigation</h3>
            <div className="grid grid-cols-5 gap-2">
              {session.questions.map((q, i) => {
                const isAns = !!answers[q.id];
                const isRev = !!review[q.id];
                let style = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
                if (isRev) style = 'bg-amber-400 text-slate-950';
                else if (isAns) style = 'bg-teal-600 text-white';
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(i)}
                    className={`rounded-xl py-2.5 text-xs font-bold transition ${style} ${currentIdx === i ? 'ring-2 ring-slate-900 dark:ring-white' : ''}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-[11px] font-semibold text-slate-500">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-teal-600" /> Answered</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Review</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-slate-200" /> Unanswered</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
