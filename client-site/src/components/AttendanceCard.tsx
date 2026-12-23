'use client';

import Link from 'next/link';
import { BadgeCheck, Printer, Share2, ShieldCheck } from 'lucide-react';

export interface AttendanceCardData {
  id: string;
  verificationCode: string;
  status: string;
  examDate: string;
  submittedAt?: string | null;
  obtainedMarks: number;
  totalMarks: number;
  accuracy: number;
  rank?: number | null;
  user: { name: string; studentCode?: string | null };
  exam: { titleEn: string; titleBn?: string | null; examGroup: string };
}

export function AttendanceCard({ card }: { card: AttendanceCardData }) {
  const handleShare = async () => {
    const url = `${window.location.origin}/verify/${card.verificationCode}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      alert(`Verification link copied!\n${url}`);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-teal-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-6 text-white shadow-xl">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-teal-500/15 blur-2xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/20 text-lg font-black text-teal-300 ring-1 ring-teal-400/40">
            {card.user.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-teal-300">
              Official Digital Attendance Card
            </p>
            <h3 className="text-lg font-extrabold">{card.user.name}</h3>
            <p className="font-mono text-xs text-slate-300">ID: {card.user.studentCode || 'LM-CANDIDATE'}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
          <BadgeCheck className="h-3.5 w-3.5" /> {card.status}
        </span>
      </div>

      <div className="relative mt-4">
        <p className="text-xs text-teal-200/80">{card.exam.examGroup} · {new Date(card.examDate).toLocaleDateString()}</p>
        <p className="mt-0.5 text-base font-bold">{card.exam.titleEn}</p>
        {card.exam.titleBn && <p className="text-xs text-slate-400">{card.exam.titleBn}</p>}
      </div>

      <div className="relative mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-white/5 p-3.5 text-center ring-1 ring-white/10">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Marks</p>
          <p className="text-lg font-black text-teal-300">{card.obtainedMarks}/{card.totalMarks}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Accuracy</p>
          <p className="text-lg font-black text-white">{card.accuracy}%</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Rank</p>
          <p className="text-lg font-black text-amber-300">{card.rank ? `#${card.rank}` : '—'}</p>
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Digital Verification Code</p>
          <p className="font-mono text-xs font-bold text-teal-300">{card.verificationCode}</p>
        </div>
        <div className="no-print flex items-center gap-2">
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20">
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
          <button onClick={handleShare} className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20">
            <Share2 className="h-3.5 w-3.5" /> Share
          </button>
          <Link href={`/verify/${card.verificationCode}`} className="inline-flex items-center gap-1 rounded-xl bg-teal-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Verify
          </Link>
        </div>
      </div>
    </div>
  );
}
