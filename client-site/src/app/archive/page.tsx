'use client';

import { useEffect, useState } from 'react';
import { Archive, BarChart3, Clock, Repeat2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch } from '@/lib/api';

interface ArchivePaper {
  id: string;
  slug: string;
  titleEn: string;
  titleBn?: string;
  examGroup: string;
  year: number;
  durationMinutes: number;
  totalMarks: number;
  totalQuestions: number;
  negativeMark: number;
  isPremium: boolean;
}

interface ArchiveAnalytics {
  yearDistribution: { year: number; count: number }[];
  examDistribution: { examGroup: string; count: number }[];
  mostRepeatedQuestions: { id: string; stemBn?: string; stemEn: string; appearanceCount: number; examGroup?: string; year?: number; source?: string }[];
}

export default function ArchivePage() {
  const [papers, setPapers] = useState<ArchivePaper[]>([]);
  const [analytics, setAnalytics] = useState<ArchiveAnalytics | null>(null);
  const [year, setYear] = useState('');
  const [group, setGroup] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams();
    if (year) qs.set('year', year);
    if (group) qs.set('examGroup', group);
    apiFetch<ArchivePaper[]>(`/archive/papers?${qs.toString()}`).then((r) => setPapers(r.data)).catch(() => {});
  }, [year, group]);

  useEffect(() => {
    apiFetch<ArchiveAnalytics>('/archive/analytics').then((r) => setAnalytics(r.data)).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Verified Question Archive</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
          Previous Question Archive (2017–2026)
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Original question papers, verified answers, frequency distribution & repeated question analytics across BCS, Bank, Primary, NTRCA, Bar Council & BJS.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button onClick={() => setYear('')} className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${!year ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700'}`}>All Years</button>
        {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map((y) => (
          <button key={y} onClick={() => setYear(String(y))} className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${year === String(y) ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700'}`}>{y}</button>
        ))}
        <select value={group} onChange={(e) => setGroup(e.target.value)} className="ml-auto rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
          <option value="">All Exam Groups</option>
          {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'GOVT_JOBS', 'BAR_COUNCIL', 'BJS', 'RAILWAY'].map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {/* Archive Papers Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {papers.map((p) => (
          <div key={p.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex gap-1.5">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">{p.year}</span>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700">{p.examGroup}</span>
              </div>
              {p.isPremium && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">PRO</span>}
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{p.titleEn}</h3>
            {p.titleBn && <p className="text-xs text-slate-500">{p.titleBn}</p>}
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1"><Archive className="h-3.5 w-3.5" /> {p.totalMarks} marks</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {p.durationMinutes}m</span>
              <span className="text-rose-600">-{p.negativeMark} neg</span>
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Section */}
      {analytics && (
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <BarChart3 className="h-5 w-5 text-teal-600" /> Year-wise Question Distribution
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.yearDistribution}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Repeat2 className="h-5 w-5 text-purple-600" /> Most Repeated Questions
            </h2>
            <div className="space-y-3">
              {analytics.mostRepeatedQuestions.slice(0, 6).map((q) => (
                <div key={q.id} className="flex items-start justify-between gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.stemBn || q.stemEn}</p>
                    <p className="text-xs text-slate-500">{q.source} · {q.examGroup}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                    {q.appearanceCount}×
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
