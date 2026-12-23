'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Bookmark, CheckCircle2, Flag, Search, Sparkles, XCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';

interface QuestionCard {
  id: string;
  stemEn: string;
  stemBn?: string;
  correctOptionKey: string;
  explanationEn?: string;
  explanationBn?: string;
  difficulty: string;
  examGroup?: string;
  year?: number;
  source?: string;
  isRepeated: boolean;
  appearanceCount: number;
  category: { slug: string; nameEn: string; nameBn: string };
  topic?: { slug: string; nameEn: string; nameBn: string } | null;
  options: { optionKey: string; textEn: string; textBn?: string }[];
}

function McqLibraryInner() {
  const params = useSearchParams();
  const { user } = useApp();
  const [questions, setQuestions] = useState<QuestionCard[]>([]);
  const [search, setSearch] = useState('');
  const [examGroup, setExamGroup] = useState('');
  const [year, setYear] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [repeatedOnly, setRepeatedOnly] = useState(false);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams({ limit: '50' });
    const catSlug = params.get('categorySlug');
    const topicSlug = params.get('topicSlug');
    if (catSlug) qs.set('categorySlug', catSlug);
    if (topicSlug) qs.set('topicSlug', topicSlug);
    if (search) qs.set('search', search);
    if (examGroup) qs.set('examGroup', examGroup);
    if (year) qs.set('year', year);
    if (difficulty) qs.set('difficulty', difficulty);
    if (repeatedOnly) qs.set('isRepeated', 'true');
    apiFetch<QuestionCard[]>(`/questions?${qs.toString()}`).then((r) => setQuestions(r.data)).catch(() => {});
  }, [params, search, examGroup, year, difficulty, repeatedOnly]);

  const handleAnswer = async (q: QuestionCard, key: string) => {
    if (selected[q.id]) return;
    setSelected((prev) => ({ ...prev, [q.id]: key }));
    setRevealed((prev) => ({ ...prev, [q.id]: true }));
    if (user) {
      apiFetch('/practice/attempt', {
        method: 'POST',
        body: JSON.stringify({ questionId: q.id, selectedOptionKey: key, mode: 'TOPIC' }),
      }).catch(() => {});
    }
  };

  const handleBookmark = async (qId: string) => {
    if (!user) {
      setToast('Please sign in to bookmark questions.');
      return;
    }
    await apiFetch('/practice/bookmarks', {
      method: 'POST',
      body: JSON.stringify({ questionId: qId }),
    });
    setToast('✅ Question saved to your bookmarks!');
    setTimeout(() => setToast(''), 2500);
  };

  const handleReport = async (qId: string) => {
    if (!user) {
      setToast('Please sign in to report an issue.');
      return;
    }
    await apiFetch(`/questions/${qId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason: 'Answer/Explanation review requested' }),
    });
    setToast('🚩 Report sent to our Question Verifier team.');
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Interactive Practice</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">MCQ Card Library</h1>
        <p className="mt-1 text-sm text-slate-500">Click any option for instant grading, bilingual explanations & streak tracking.</p>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Filter Bar */}
      <div className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search question or source..." className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-800" />
        </div>
        <select value={examGroup} onChange={(e) => setExamGroup(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
          <option value="">All Exams</option>
          {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'GOVT_JOBS', 'BAR_COUNCIL', 'BJS', 'RAILWAY'].map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
          <option value="">All Years</option>
          {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
          <option value="">All Levels</option>
          {['EASY', 'MEDIUM', 'HARD'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 lg:col-span-5 dark:text-slate-300">
          <input type="checkbox" checked={repeatedOnly} onChange={(e) => setRepeatedOnly(e.target.checked)} />
          Show frequently repeated questions only
        </label>
      </div>

      {/* Cards */}
      <div className="space-y-5">
        {questions.map((q, idx) => {
          const picked = selected[q.id];
          const showExp = revealed[q.id];
          return (
            <div key={q.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-white dark:bg-teal-600">#{idx + 1}</span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">{q.category.nameEn}</span>
                  {q.examGroup && <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">{q.examGroup} {q.year}</span>}
                  <span className={`rounded-full px-2.5 py-0.5 ${q.difficulty === 'EASY' ? 'bg-emerald-50 text-emerald-700' : q.difficulty === 'HARD' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{q.difficulty}</span>
                  {q.isRepeated && <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-purple-700">Repeated {q.appearanceCount}×</span>}
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => handleBookmark(q.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-600" title="Bookmark"><Bookmark className="h-4 w-4" /></button>
                  <button onClick={() => handleReport(q.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Report Question"><Flag className="h-4 w-4" /></button>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                {q.stemBn || q.stemEn}
              </h3>
              {q.stemBn && <p className="mt-0.5 text-sm text-slate-500">{q.stemEn}</p>}
              {q.source && <p className="mt-1 text-xs font-medium text-slate-400">Source: {q.source}</p>}

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isPicked = picked === opt.optionKey;
                  const isCorrect = opt.optionKey === q.correctOptionKey;
                  let cls = 'border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 dark:border-slate-700 dark:hover:bg-slate-800';
                  if (showExp) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200';
                    else if (isPicked) cls = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
                  }
                  return (
                    <button
                      key={opt.optionKey}
                      onClick={() => handleAnswer(q, opt.optionKey)}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${cls}`}
                    >
                      <span>
                        <strong className="mr-2 font-black text-teal-600">{opt.optionKey}.</strong>
                        {opt.textBn || opt.textEn}
                      </span>
                      {showExp && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                      {showExp && isPicked && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => setRevealed((p) => ({ ...p, [q.id]: !p[q.id] }))}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" /> {showExp ? 'Hide Explanation' : 'Show Answer & Explanation'}
                </button>
              </div>

              {showExp && (
                <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300">Correct Answer: {q.correctOptionKey}</p>
                  {q.explanationBn && <p className="mt-1 text-slate-700 dark:text-slate-300">{q.explanationBn}</p>}
                  {q.explanationEn && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{q.explanationEn}</p>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function McqLibraryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500">Loading MCQ Library...</div>}>
      <McqLibraryInner />
    </Suspense>
  );
}
