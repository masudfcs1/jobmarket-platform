'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  Flame,
  Radio,
  Target,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';
import { AttendanceCard, AttendanceCardData } from '@/components/AttendanceCard';

interface DashboardData {
  user: { name: string; email: string; studentCode?: string; profile?: { targetExam?: string }; subscriptions: { plan: { nameEn: string }; expiresAt: string }[] };
  overview: {
    totalQuestionsPracticed: number;
    totalExamsAttended: number;
    averageAccuracy: number;
    currentStreak: number;
    longestStreak: number;
    dailyTargetQuestions: number;
    bookmarksCount: number;
    overallRank: number;
  };
  liveExams: { id: string; titleEn: string; durationMinutes: number; examGroup: string }[];
  performanceTrend: { exam: string; marks: number; accuracy: number }[];
  subjectPerformance: { subject: string; accuracy: number; total: number }[];
  weakTopics: { subject: string; accuracy: number }[];
}

interface AttendanceResponse {
  summary: { totalAttended: number; totalMissed: number; attendancePercentage: number; averageScore: number; bestScore: number; currentStreak: number };
  records: AttendanceCardData[];
}

export default function DashboardPage() {
  const { user, loading } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<'overview' | 'attendance' | 'bookmarks' | 'notifications'>('overview');
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [att, setAtt] = useState<AttendanceResponse | null>(null);
  const [bookmarks, setBookmarks] = useState<{ id: string; question: { id: string; stemEn: string; stemBn?: string; correctOptionKey: string } }[]>([]);
  const [notifs, setNotifs] = useState<{ id: string; title: string; message: string; isRead: boolean; createdAt: string }[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    apiFetch<DashboardData>('/analytics/me').then((r) => setDash(r.data)).catch(() => {});
    apiFetch<AttendanceResponse>('/attendance/me').then((r) => setAtt(r.data)).catch(() => {});
    apiFetch<typeof bookmarks>('/practice/bookmarks').then((r) => setBookmarks(r.data)).catch(() => {});
    apiFetch<typeof notifs>('/notifications?limit=20').then((r) => setNotifs(r.data)).catch(() => {});
  }, [user, loading, router]);

  if (!dash) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">Loading student dashboard...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-slate-900 to-teal-950 p-7 text-white shadow-lg">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
            Student ID: {dash.user?.studentCode || 'LM-CANDIDATE'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome back, {dash.user?.name}</h1>
          <p className="mt-1 text-sm text-slate-300">
            Target: {dash.user?.profile?.targetExam || 'BCS & Govt Job Exams'}
            {dash.user?.subscriptions?.[0] && ` · Plan: ${dash.user.subscriptions[0].plan.nameEn}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/10 px-4 py-2.5 text-center">
            <p className="flex items-center justify-center gap-1 text-xl font-black text-amber-300">
              <Flame className="h-5 w-5" /> {dash.overview.currentStreak}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-300">Day Streak</p>
          </div>
          <Link href="/exams" className="rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400">
            Join Live Exam →
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { k: 'overview', label: 'Overview & Analytics' },
          { k: 'attendance', label: `Attendance Cards (${att?.records.length ?? 0})` },
          { k: 'bookmarks', label: `Bookmarks (${bookmarks.length})` },
          { k: 'notifications', label: `Notifications (${notifs.length})` },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k as typeof tab)}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
              tab === t.k ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Target className="h-5 w-5 text-teal-600" />
              <p className="mt-2 text-2xl font-black">{dash.overview.totalQuestionsPracticed}</p>
              <p className="text-xs text-slate-500">Questions Practiced</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Radio className="h-5 w-5 text-rose-600" />
              <p className="mt-2 text-2xl font-black">{dash.overview.totalExamsAttended}</p>
              <p className="text-xs text-slate-500">Exams Attended</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 text-2xl font-black">{dash.overview.averageAccuracy}%</p>
              <p className="text-xs text-slate-500">Average Accuracy</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Trophy className="h-5 w-5 text-amber-500" />
              <p className="mt-2 text-2xl font-black">#{dash.overview.overallRank}</p>
              <p className="text-xs text-slate-500">Best Live Rank</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-base font-bold">Exam Performance Trend</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dash.performanceTrend.length ? dash.performanceTrend : [{ exam: 'Sample', marks: 17.5 }]}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="exam" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="marks" fill="#0d9488" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-base font-bold">Active Live Exams Now</h2>
              <div className="space-y-3">
                {dash.liveExams.map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                    <div>
                      <p className="text-sm font-bold">{e.titleEn}</p>
                      <p className="text-xs text-slate-500">{e.examGroup} · {e.durationMinutes} min</p>
                    </div>
                    <Link href={`/exams/${e.id}`} className="rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white">Start →</Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'attendance' && att && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs text-slate-500">Attendance %</p><p className="text-2xl font-black text-teal-600">{att.summary.attendancePercentage}%</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs text-slate-500">Total Attended</p><p className="text-2xl font-black">{att.summary.totalAttended}</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs text-slate-500">Average Score</p><p className="text-2xl font-black">{att.summary.averageScore}</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs text-slate-500">Best Score</p><p className="text-2xl font-black text-emerald-600">{att.summary.bestScore}</p></div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {att.records.map((card) => (
              <AttendanceCard key={card.id} card={card} />
            ))}
          </div>
        </div>
      )}

      {tab === 'bookmarks' && (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No bookmarks saved yet. Visit the <Link href="/mcq" className="text-teal-600 underline">MCQ Library</Link> to save questions!
            </div>
          ) : (
            bookmarks.map((b) => (
              <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start gap-2">
                  <Bookmark className="mt-1 h-4 w-4 text-teal-600" />
                  <div>
                    <p className="font-bold">{b.question.stemBn || b.question.stemEn}</p>
                    <p className="mt-1 text-xs text-emerald-600 font-semibold">Correct: {b.question.correctOptionKey}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          {notifs.map((n) => (
            <div key={n.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Bell className="mt-0.5 h-5 w-5 text-teal-600" />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                <p className="text-sm text-slate-500">{n.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
