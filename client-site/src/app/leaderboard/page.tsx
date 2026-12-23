'use client';

import { useEffect, useState } from 'react';
import { Award, Medal, Trophy } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface LeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  studentCode?: string | null;
  targetExam?: string | null;
  totalScore: number;
  accuracy: number;
  examsAttended: number;
  avgTimeSeconds: number;
  badges: string[];
}

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [period, setPeriod] = useState('overall');
  const [group, setGroup] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams({ period });
    if (group) qs.set('examGroup', group);
    apiFetch<LeaderboardRow[]>(`/leaderboard?${qs.toString()}`).then((r) => setRows(r.data)).catch(() => {});
  }, [period, group]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 inline-flex rounded-2xl bg-amber-100 p-3 text-amber-600">
          <Trophy className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">National Leaderboard</h1>
        <p className="mt-1 text-sm text-slate-500">Fair tie-breaking: Total Score → Accuracy % → Completion Speed.</p>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {['daily', 'weekly', 'monthly', 'overall'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`rounded-xl px-4 py-2 text-xs font-bold uppercase ${period === p ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'}`}
          >
            {p}
          </button>
        ))}
        <select value={group} onChange={(e) => setGroup(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
          <option value="">All Exam Groups</option>
          {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'BAR_COUNCIL', 'BJS'].map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {/* Top 3 Podium */}
      {rows.length >= 3 && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {rows.slice(0, 3).map((r) => (
            <div key={r.userId} className={`rounded-3xl border p-6 text-center ${r.rank === 1 ? 'border-amber-400 bg-gradient-to-b from-amber-50 to-white dark:from-amber-950/40 dark:to-slate-900' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
              <Medal className={`mx-auto h-8 w-8 ${r.rank === 1 ? 'text-amber-500' : r.rank === 2 ? 'text-slate-400' : 'text-orange-600'}`} />
              <p className="mt-2 text-xs font-black uppercase text-slate-500">Rank #{r.rank}</p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{r.name}</h3>
              <p className="text-xs text-slate-500">{r.targetExam || r.studentCode}</p>
              <p className="mt-3 text-3xl font-black text-teal-600">{r.totalScore}</p>
              <p className="text-xs font-semibold text-slate-500">{r.accuracy}% accuracy · {r.examsAttended} exams</p>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-5 py-3">Rank</th>
              <th className="px-5 py-3">Candidate</th>
              <th className="px-5 py-3">Score</th>
              <th className="px-5 py-3">Accuracy</th>
              <th className="px-5 py-3">Exams</th>
              <th className="px-5 py-3">Badges</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.userId}>
                <td className="px-5 py-4 font-black text-teal-600">#{r.rank}</td>
                <td className="px-5 py-4">
                  <p className="font-bold text-slate-900 dark:text-white">{r.name}</p>
                  <p className="text-xs text-slate-500">{r.studentCode}</p>
                </td>
                <td className="px-5 py-4 font-extrabold">{r.totalScore}</td>
                <td className="px-5 py-4">{r.accuracy}%</td>
                <td className="px-5 py-4">{r.examsAttended}</td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {r.badges.map((b) => (
                      <span key={b} className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                        <Award className="h-3 w-3" /> {b}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
