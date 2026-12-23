import { useEffect, useState } from 'react';
import {
  Activity,
  Archive,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Radio,
  Users,
  AlertTriangle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest } from '../lib/api';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';

interface AdminOverviewData {
  kpis: {
    totalUsers: number;
    activeUsers: number;
    totalQuestions: number;
    verifiedQuestions: number;
    pendingQuestions: number;
    totalExams: number;
    liveParticipants: number;
    completedAttempts: number;
    archivePapers: number;
    openReports: number;
    activeSubscriptions: number;
    totalRevenueBdt: number;
    paidTransactions: number;
  };
  questionsByCategory: { name: string; count: number; color: string }[];
  recentUsers: { id: string; name: string; email: string; studentCode: string | null; isActive: boolean; roles: string[] }[];
  recentPayments: { id: string; invoiceNumber: string; netAmountBdt: number; gateway: string; status: string; user: { name: string }; plan: { nameEn: string } }[];
}

export function OverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<AdminOverviewData>('/analytics/admin')
      .then((res) => setData(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load analytics'));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
        {error} — Ensure the NestJS backend is running at <code>http://localhost:5000</code> and PostgreSQL is seeded.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  const { kpis } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Platform Command Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Real-time metrics across users, question bank, live exams, archive papers & revenue.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={kpis.totalUsers} sublabel={`${kpis.activeUsers} active accounts`} icon={Users} tone="teal" />
        <StatCard label="Total Questions" value={kpis.totalQuestions} sublabel={`${kpis.verifiedQuestions} verified · ${kpis.pendingQuestions} pending`} icon={BookOpen} tone="blue" />
        <StatCard label="Live Participants" value={kpis.liveParticipants} sublabel={`${kpis.totalExams} total exams`} icon={Radio} tone="rose" />
        <StatCard label="Total Revenue" value={`৳${kpis.totalRevenueBdt.toLocaleString()}`} sublabel={`${kpis.activeSubscriptions} active subscriptions`} icon={CreditCard} tone="emerald" />
        <StatCard label="Completed Attempts" value={kpis.completedAttempts} sublabel="Server-side validated" icon={CheckCircle2} tone="indigo" />
        <StatCard label="Archive Papers" value={kpis.archivePapers} sublabel="2017–2026 coverage" icon={Archive} tone="teal" />
        <StatCard label="Open Reports" value={kpis.openReports} sublabel="Flagged MCQs pending" icon={AlertTriangle} tone="amber" />
        <StatCard label="Paid Invoices" value={kpis.paidTransactions} sublabel="bKash / Nagad / SSLCommerz" icon={Activity} tone="emerald" />
      </div>

      {/* Category Distribution Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          Question Bank Distribution by Category
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.questionsByCategory.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {data.questionsByCategory.slice(0, 10).map((entry, idx) => (
                  <Cell key={idx} fill={entry.color || '#0d9488'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Users & Recent Payments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">Recent Accounts</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.email} {u.studentCode ? `· ${u.studentCode}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="blue">{u.roles[0] ?? 'STUDENT'}</Badge>
                  <Badge tone={u.isActive ? 'emerald' : 'rose'}>{u.isActive ? 'Active' : 'Suspended'}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">Recent Transactions</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentPayments.length === 0 ? (
              <p className="py-4 text-sm text-slate-500">No transactions yet.</p>
            ) : (
              data.recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.user.name}</p>
                    <p className="text-xs text-slate-500">{p.invoiceNumber} · {p.plan.nameEn} · {p.gateway}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">৳{p.netAmountBdt}</p>
                    <Badge tone={p.status === 'PAID' ? 'emerald' : 'amber'}>{p.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
