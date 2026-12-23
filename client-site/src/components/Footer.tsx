import Link from 'next/link';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-slate-950 text-slate-300 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 font-black text-white">
                LM
              </div>
              <span className="text-xl font-extrabold text-white">
                Live <span className="text-teal-400">MCQ</span> Bangladesh
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Bangladesh’s trusted competitive examination ecosystem for BCS, Bank, Primary Teacher,
              NTRCA, 9th–20th Grade Govt Jobs, Bar Council, BJS, Railway & University Admission.
            </p>
            <div className="mt-6 space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-400" /> Dhanmondi 27, Dhaka 1209, Bangladesh</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-teal-400" /> support@livemcq.bd</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-teal-400" /> +880 1700-000000</p>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">Exam Tracks</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/exams" className="hover:text-teal-400">BCS Preliminary</Link></li>
              <li><Link href="/exams" className="hover:text-teal-400">Bank Recruitment</Link></li>
              <li><Link href="/exams" className="hover:text-teal-400">Primary Teacher</Link></li>
              <li><Link href="/exams" className="hover:text-teal-400">NTRCA & Govt Jobs</Link></li>
              <li><Link href="/exams" className="hover:text-teal-400">Bar Council & BJS</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/archive" className="hover:text-teal-400">2017–2026 Archive</Link></li>
              <li><Link href="/categories" className="hover:text-teal-400">14 MCQ Categories</Link></li>
              <li><Link href="/mcq" className="hover:text-teal-400">Question Bank</Link></li>
              <li><Link href="/leaderboard" className="hover:text-teal-400">Live Leaderboard</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-teal-400">AI Learning Tutor</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">Trust & Payments</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/pricing" className="hover:text-teal-400">Subscription Plans</Link></li>
              <li><Link href="/dashboard" className="hover:text-teal-400">Attendance Cards</Link></li>
              <li><Link href="/verify/LMQ-2026-VER-1001" className="hover:text-teal-400">Verify Attendance ID</Link></li>
              <li><a href="http://localhost:5173" target="_blank" rel="noreferrer" className="hover:text-teal-400">Admin Console ↗</a></li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className="rounded-md bg-pink-600/20 px-2 py-1 text-pink-300 ring-1 ring-pink-500/30">bKash</span>
              <span className="rounded-md bg-orange-600/20 px-2 py-1 text-orange-300 ring-1 ring-orange-500/30">Nagad</span>
              <span className="rounded-md bg-blue-600/20 px-2 py-1 text-blue-300 ring-1 ring-blue-500/30">SSLCommerz</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Live MCQ Bangladesh. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-teal-500" />
            Server-side scoring validation & tamper-evident digital attendance.
          </p>
        </div>
      </div>
    </footer>
  );
}
