'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShieldCheck, XCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { AttendanceCard, AttendanceCardData } from '@/components/AttendanceCard';

export default function VerifyAttendancePage() {
  const { code } = useParams<{ code: string }>();
  const [card, setCard] = useState<AttendanceCardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!code) return;
    apiFetch<AttendanceCardData>(`/attendance/verify/${code}`)
      .then((r) => setCard(r.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Verification failed'));
  }, [code]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="mb-8 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-teal-600" />
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          Digital Attendance Verification
        </h1>
        <p className="font-mono text-xs text-slate-500">Code: {code}</p>
      </div>

      {error ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
          <XCircle className="h-5 w-5" /> {error}
        </div>
      ) : card ? (
        <AttendanceCard card={card} />
      ) : (
        <p className="text-center text-sm text-slate-500">Verifying authenticity...</p>
      )}
    </div>
  );
}
