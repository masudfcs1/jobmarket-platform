import { useEffect, useState } from 'react';
import { BadgeCheck, Download, XCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';

interface AttendanceRow {
  id: string;
  verificationCode: string;
  status: string;
  obtainedMarks: number;
  totalMarks: number;
  accuracy: number;
  rank?: number;
  examDate: string;
  user: { name: string; email: string; studentCode?: string };
  exam: { titleEn: string; examGroup: string };
}

export function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [search, setSearch] = useState('');

  const load = () => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    apiRequest<AttendanceRow[]>(`/attendance${qs}`).then((r) => setRecords(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [search]);

  const updateStatus = async (id: string, status: 'VERIFIED' | 'DISQUALIFIED') => {
    await apiRequest(`/attendance/${id}/verify`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  const exportCsv = () => {
    const header = 'VerificationCode,Student,StudentID,Exam,Score,Total,Accuracy,Rank,Status\n';
    const rows = records.map((r) =>
      `${r.verificationCode},"${r.user.name}",${r.user.studentCode ?? ''},"${r.exam.titleEn}",${r.obtainedMarks},${r.totalMarks},${r.accuracy},${r.rank ?? ''},${r.status}`,
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `live-mcq-attendance-${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Attendance Card Verification</h1>
          <p className="text-sm text-slate-500">Verify exam participation records, disqualify violations & export CSV reports.</p>
        </div>
        <button onClick={exportCsv} className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white dark:bg-teal-600">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by verification code, student name, or email..."
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
      />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Verification ID</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Exam</th>
              <th className="px-4 py-3">Score / Rank</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {records.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-mono text-xs font-bold text-teal-600">{r.verificationCode}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{r.user.name}</p>
                  <p className="text-xs text-slate-500">{r.user.studentCode ?? r.user.email}</p>
                </td>
                <td className="px-4 py-3 text-xs">{r.exam.titleEn}</td>
                <td className="px-4 py-3 text-xs font-semibold">
                  {r.obtainedMarks}/{r.totalMarks} ({r.accuracy}%) {r.rank ? `· #${r.rank}` : ''}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={r.status === 'VERIFIED' ? 'emerald' : r.status === 'DISQUALIFIED' ? 'rose' : 'amber'}>
                    {r.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => updateStatus(r.id, 'VERIFIED')} className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700" title="Verify"><BadgeCheck className="h-4 w-4" /></button>
                    <button onClick={() => updateStatus(r.id, 'DISQUALIFIED')} className="rounded-lg bg-rose-50 p-1.5 text-rose-700" title="Disqualify"><XCircle className="h-4 w-4" /></button>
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
