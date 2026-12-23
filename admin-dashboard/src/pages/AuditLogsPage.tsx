import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';

interface AuditRow {
  id: string;
  action: string;
  resource: string;
  status: string;
  ipAddress?: string;
  createdAt: string;
  actor?: { name: string; email: string } | null;
}

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);

  useEffect(() => {
    apiRequest<AuditRow[]>('/audit-logs?limit=50').then((r) => setLogs(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">System Audit Logs</h1>
        <p className="text-sm text-slate-500">Immutable trail of authentication, RBAC, question, exam & payment operations.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-mono text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold">{l.actor?.name ?? 'System'}</td>
                <td className="px-4 py-3 font-mono text-teal-600">{l.action}</td>
                <td className="px-4 py-3">{l.resource}</td>
                <td className="px-4 py-3"><Badge tone={l.status === 'SUCCESS' ? 'emerald' : 'rose'}>{l.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
