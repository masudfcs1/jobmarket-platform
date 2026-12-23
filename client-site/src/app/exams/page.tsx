'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Clock, PlusCircle, Radio, Sparkles } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';

interface ExamItem {
  id: string;
  slug: string;
  titleEn: string;
  titleBn?: string;
  description?: string;
  examType: string;
  examGroup: string;
  status: string;
  durationMinutes: number;
  negativeMarkPerWrong: number;
  isPremium: boolean;
  _count: { questions: number; attempts: number };
}

export default function ExamsPage() {
  const { user } = useApp();
  const router = useRouter();
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [mockForm, setMockForm] = useState({
    categorySlug: '',
    examGroup: 'BCS',
    questionCount: 10,
    durationMinutes: 15,
    negativeMarkPerWrong: 0.25,
  });

  useEffect(() => {
    const qs = statusFilter ? `?status=${statusFilter}` : '';
    apiFetch<ExamItem[]>(`/exams${qs}`).then((r) => setExams(r.data)).catch(() => {});
  }, [statusFilter]);

  const handleCreateCustomMock = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    const res = await apiFetch<ExamItem>('/exams/custom-mock', {
      method: 'POST',
      body: JSON.stringify({
        categorySlug: mockForm.categorySlug || undefined,
        examGroup: mockForm.examGroup,
        questionCount: Number(mockForm.questionCount),
        durationMinutes: Number(mockForm.durationMinutes),
        negativeMarkPerWrong: Number(mockForm.negativeMarkPerWrong),
      }),
    });
    router.push(`/exams/${res.data.id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">Real-Time Exam Engine</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">Live Exams & Model Tests</h1>
          <p className="mt-1 text-sm text-slate-500">Randomized questions & options, countdown timer, auto-save & instant server-side ranking.</p>
        </div>
        <button
          onClick={() => setShowCustom((s) => !s)}
          className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-600 dark:bg-teal-600"
        >
          <PlusCircle className="h-4 w-4" /> Build Custom Mock Test
        </button>
      </div>

      {showCustom && (
        <form onSubmit={handleCreateCustomMock} className="mb-8 rounded-3xl border border-teal-200 bg-teal-50/50 p-6 dark:border-teal-900 dark:bg-teal-950/30">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-teal-900 dark:text-teal-200">
            <Sparkles className="h-5 w-5" /> Custom Mock Test Generator
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select value={mockForm.examGroup} onChange={(e) => setMockForm({ ...mockForm, examGroup: e.target.value })} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
              {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'GOVT_JOBS', 'BAR_COUNCIL', 'BJS'].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <input type="number" min={5} max={100} value={mockForm.questionCount} onChange={(e) => setMockForm({ ...mockForm, questionCount: Number(e.target.value) })} placeholder="Questions" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
            <input type="number" min={5} max={180} value={mockForm.durationMinutes} onChange={(e) => setMockForm({ ...mockForm, durationMinutes: Number(e.target.value) })} placeholder="Minutes" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
            <button type="submit" className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700">
              Start Custom Test →
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {['', 'LIVE', 'SCHEDULED', 'COMPLETED'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              statusFilter === s
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {s || 'ALL EXAMS'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {exams.map((exam) => (
          <div key={exam.id} className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${exam.status === 'LIVE' ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20' : exam.status === 'SCHEDULED' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                  {exam.status === 'LIVE' && <Radio className="h-3 w-3 animate-pulse" />}
                  {exam.status}
                </span>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700">{exam.examGroup}</span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">{exam.examType}</span>
                {exam.isPremium && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">PRO</span>}
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{exam.titleEn}</h2>
              {exam.titleBn && <p className="text-sm text-slate-500">{exam.titleBn}</p>}
              {exam.description && <p className="mt-2 text-xs text-slate-500">{exam.description}</p>}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex gap-4 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {exam.durationMinutes} min</span>
                <span>{exam._count.questions} MCQs</span>
                <span className="text-rose-600">-{exam.negativeMarkPerWrong} neg</span>
                <span>{exam._count.attempts} joined</span>
              </div>
              <Link
                href={`/exams/${exam.id}`}
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
              >
                {exam.status === 'LIVE' ? 'Start Exam Now →' : 'Open Exam Room'}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
