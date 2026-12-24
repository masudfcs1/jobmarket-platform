'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, ShieldAlert, Target } from 'lucide-react';
import { SYLLABUS_TRACKS } from '@/data/landing-data';
import { useApp } from '@/lib/auth-context';

export function SyllabusExplorer() {
  const { lang } = useApp();
  const isBn = lang === 'bn';
  const [activeId, setActiveId] = useState(SYLLABUS_TRACKS[0].id);

  const track = SYLLABUS_TRACKS.find((t) => t.id === activeId) ?? SYLLABUS_TRACKS[0];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      {/* Track Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
        <div className="flex flex-wrap gap-2">
          {SYLLABUS_TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                t.id === activeId
                  ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {isBn ? t.labelBn : t.labelEn}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Target className="h-3.5 w-3.5" /> {track.totalMarks} {isBn ? 'নম্বর' : 'Marks'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Clock className="h-3.5 w-3.5" /> {isBn ? track.durationBn : track.durationEn}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <ShieldAlert className="h-3.5 w-3.5" /> {track.negativeMark} {isBn ? 'নেগেটিভ' : 'Neg'}
          </span>
        </div>
      </div>

      {/* Subject Mark Distribution Bars */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {track.subjects.map((sub) => {
          const percent = Math.round((sub.marks / track.totalMarks) * 100);
          return (
            <Link
              key={sub.nameEn}
              href={`/categories/${sub.slug}`}
              className="group rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-teal-400 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">
                  {isBn ? sub.nameBn : sub.nameEn}
                </h4>
                <span className="shrink-0 text-xs font-black text-slate-700 dark:text-slate-200">
                  {sub.marks} {isBn ? 'নম্বর' : 'marks'} ({percent}%)
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(percent * 2.5, 14)}%`, backgroundColor: sub.color }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">{sub.topics}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
