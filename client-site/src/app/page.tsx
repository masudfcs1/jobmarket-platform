'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BadgeCheck,
  BookmarkCheck,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Flame,
  GraduationCap,
  Layers,
  Newspaper,
  Quote,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';
import { AttendanceCard } from '@/components/AttendanceCard';
import { DailyQuizPreview } from '@/components/landing/DailyQuizPreview';
import { SyllabusExplorer } from '@/components/landing/SyllabusExplorer';
import {
  ARCHIVE_YEAR_HIGHLIGHTS,
  CURRENT_AFFAIRS_HIGHLIGHTS,
  EXAM_TRACKS,
  FALLBACK_CATEGORIES,
  FALLBACK_EXAMS,
  FALLBACK_FAQS,
  FALLBACK_PLANS,
  SAMPLE_LEADERBOARD,
  TESTIMONIALS,
} from '@/data/landing-data';

interface PublicStats {
  totalQuestions: number;
  totalExams: number;
  totalStudents: number;
  totalArchivePapers: number;
  totalCategories: number;
}

interface CategoryItem {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string;
  description?: string;
  color?: string;
  questionCount: number;
  topicCount: number;
  hotTopics?: string[];
}

interface ExamItem {
  id: string;
  slug: string;
  titleEn: string;
  titleBn?: string;
  examGroup: string;
  examType: string;
  status: string;
  durationMinutes: number;
  negativeMarkPerWrong: number;
  isPremium: boolean;
  _count: { questions: number; attempts: number };
}

interface PlanItem {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  description?: string;
  priceBdt: number;
  durationDays: number;
  features: string[];
  isPopular: boolean;
}

interface CmsItem {
  id: string;
  slug?: string;
  titleEn: string;
  titleBn?: string;
  subtitleEn?: string;
  bodyEn?: string;
  bodyBn?: string;
}

export default function LandingPage() {
  const { lang } = useApp();
  const isBn = lang === 'bn';

  const [stats, setStats] = useState<PublicStats | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [showAllCats, setShowAllCats] = useState(false);
  const [liveExams, setLiveExams] = useState<ExamItem[]>(FALLBACK_EXAMS);
  const [plans, setPlans] = useState<PlanItem[]>(FALLBACK_PLANS);
  const [faqs, setFaqs] = useState<CmsItem[]>(FALLBACK_FAQS);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    apiFetch<PublicStats>('/analytics/public-stats')
      .then((r) => {
        if (r.data) setStats(r.data);
      })
      .catch(() => {});

    apiFetch<CategoryItem[]>('/taxonomy/categories')
      .then((r) => {
        if (Array.isArray(r.data) && r.data.length > 0) setCategories(r.data);
      })
      .catch(() => {});

    apiFetch<ExamItem[]>('/exams')
      .then((r) => {
        if (Array.isArray(r.data) && r.data.length > 0) setLiveExams(r.data.slice(0, 4));
      })
      .catch(() => {});

    apiFetch<PlanItem[]>('/payments/plans')
      .then((r) => {
        if (Array.isArray(r.data) && r.data.length > 0) setPlans(r.data.slice(0, 3));
      })
      .catch(() => {});

    apiFetch<CmsItem[]>('/cms?type=FAQ')
      .then((r) => {
        if (Array.isArray(r.data) && r.data.length > 0) setFaqs(r.data);
      })
      .catch(() => {});
  }, []);

  const visibleCategories = showAllCats ? categories : categories.slice(0, 8);

  return (
    <div className="overflow-x-hidden">
      {/* 1. Live Announcement Strip */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-700 to-teal-800 px-4 py-2 text-center text-xs font-semibold text-white">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <Radio className="h-3.5 w-3.5 animate-pulse text-amber-300" />
          {isBn
            ? '৪৭তম বিসিএস গ্র্যান্ড মডেল টেস্ট চলছে — নেগেটিভ মার্কিং ০.৫০ ও ভেরিফাইড অ্যাটেইনডেন্স কার্ড!'
            : '47th BCS Grand Model Test & Daily Live Sprints are active now — Earn Verified Digital Attendance Cards!'}
          <Link href="/exams" className="font-bold underline hover:text-amber-200">
            {isBn ? 'এখনই যোগ দিন →' : 'Join Now →'}
          </Link>
        </span>
      </div>

      {/* 2. Hero Section */}
      <section className="relative bg-gradient-to-b from-white via-teal-50/40 to-slate-50 py-14 lg:py-20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-teal-400/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {isBn
                ? 'বাংলাদেশের #১ প্রতিযোগিতামূলক পরীক্ষার প্ল্যাটফর্ম'
                : "Bangladesh's Complete Competitive Exam Ecosystem"}
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              {isBn ? (
                <>
                  লাইভ এমসিকিউ — <span className="text-teal-600">বিসিএস, ব্যাংক ও সরকারি চাকরির</span> সেরা প্রস্তুতি
                </>
              ) : (
                <>
                  Master Bangladesh’s <span className="text-teal-600">Competitive Exams</span> Live.
                </>
              )}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {isBn
                ? 'রিয়েল-টাইম লাইভ পরীক্ষা, ২০১৭–২০২৬ ভেরিফাইড প্রশ্ন আর্কাইভ, ১৪টি ক্যাটাগরিভিত্তিক টপিক ব্যাংক, AI লার্নিং অ্যাসিস্ট্যান্ট এবং ডিজিটাল অ্যাটেইনডেন্স কার্ড।'
                : 'Real-time live exams with negative marking, 2017–2026 verified previous question archives, 14 hierarchical MCQ categories, AI-assisted bilingual explanations, and verifiable digital attendance cards.'}
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/exams"
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 hover:bg-teal-700"
              >
                <Radio className="h-4 w-4" />
                {isBn ? 'লাইভ পরীক্ষায় অংশ নিন' : 'Enter Live Exam Hall'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/archive"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <Archive className="h-4 w-4 text-teal-600" />
                {isBn ? '২০১৭–২০২৬ আর্কাইভ' : 'Explore 2017–2026 Archive'}
              </Link>
              <a
                href="#daily-quiz"
                className="inline-flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/80 px-5 py-3.5 text-sm font-bold text-teal-800 transition hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
              >
                <Flame className="h-4 w-4 text-amber-500" />
                {isBn ? 'ফ্রি কুইজ খেলুন' : 'Try Live Quiz'}
              </a>
            </div>

            {/* Trust Pills */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {isBn ? 'সার্ভার-সাইড ভ্যালিডেশন' : 'Server-side scoring validation'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {isBn ? 'নেগেটিভ মার্কিং (-০.৫০ / -০.২৫)' : 'Negative marking (-0.50 / -0.25)'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {isBn ? 'দ্বিভাষিক (বাংলা + EN)' : 'Bilingual (বাংলা + EN)'}
              </span>
            </div>
          </div>

          {/* Hero Digital Attendance Card Preview */}
          <div className="lg:col-span-5">
            <AttendanceCard
              card={{
                id: 'preview',
                verificationCode: 'LMQ-2026-VER-1001',
                status: 'VERIFIED',
                examDate: new Date().toISOString(),
                obtainedMarks: 17.5,
                totalMarks: 20,
                accuracy: 94.7,
                rank: 1,
                user: { name: 'Tanvir Hossain', studentCode: 'LM-2026-1001' },
                exam: {
                  titleEn: '47th BCS Preliminary Live Sprint',
                  titleBn: '৪৭তম বিসিএস প্রিলিমিনারি লাইভ পরীক্ষা',
                  examGroup: 'BCS',
                },
              }}
            />
          </div>
        </div>

        {/* 3. Live Platform Stats Strip */}
        <div className="relative mx-auto mt-14 max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
            {[
              {
                label: isBn ? 'ভেরিফাইড MCQ' : 'Verified MCQs',
                value: stats?.totalQuestions ? stats.totalQuestions.toLocaleString() : '34,000',
                suffix: '+',
                icon: BookOpen,
              },
              {
                label: isBn ? 'আর্কাইভ প্রশ্নপত্র' : 'Archive Papers',
                value: stats?.totalArchivePapers ? stats.totalArchivePapers.toLocaleString() : '232',
                suffix: ' (2017–26)',
                icon: Archive,
              },
              {
                label: isBn ? 'লাইভ ও মডেল টেস্ট' : 'Live & Model Exams',
                value: stats?.totalExams ? stats.totalExams.toLocaleString() : '480',
                suffix: '+',
                icon: Radio,
              },
              {
                label: isBn ? 'সক্রিয় পরীক্ষার্থী' : 'Active Learners',
                value: stats?.totalStudents ? stats.totalStudents.toLocaleString() : '18,500',
                suffix: '+',
                icon: Users,
              },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3.5">
                <div className="rounded-2xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
                    {s.value}
                    <span className="text-sm font-bold text-teal-600">{s.suffix}</span>
                  </p>
                  <p className="text-xs font-medium text-slate-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Supported Exam Tracks */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
              {isBn ? 'প্রধান প্রতিযোগিতামূলক পরীক্ষা' : 'Major Competitive Exams'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {isBn ? 'সকল সরকারি ও প্রতিযোগিতামূলক পরীক্ষার প্রস্তুতি' : 'Every Exam Track in One Platform'}
            </h2>
          </div>
          <Link href="/exams" className="text-sm font-bold text-teal-600 hover:underline">
            {isBn ? 'সকল পরীক্ষা দেখুন →' : 'Browse all exams →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_TRACKS.map((track) => (
            <Link
              key={track.name}
              href={track.href}
              className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${track.color} text-sm font-black text-white shadow-sm`}
                  >
                    {track.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {track.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">
                  {isBn ? track.bn : track.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {isBn ? track.descBn : track.descEn}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-bold dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">{track.marks}</span>
                <span className="text-rose-600">{track.negMark} neg</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. How It Works — 4-Step Preparation Roadmap */}
      <section className="bg-white py-16 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
              {isBn ? 'প্রস্তুতির রোডম্যাপ' : 'Structured Roadmap'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              {isBn ? 'মাত্র ৪ ধাপে আপনার কাঙ্ক্ষিত সাফল্য' : 'From Practice to Merit List in 4 Steps'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: Target,
                titleEn: 'Pick Your Exam Track',
                titleBn: 'লক্ষ্য নির্ধারণ করুন',
                descEn: 'Choose BCS, Bank AD, Primary Teacher, NTRCA, Bar Council or Ministry tracks.',
                descBn: 'বিসিএস, ব্যাংক এডি, প্রাথমিক শিক্ষক, এনটিআরসিএ বা মন্ত্রণালয় ট্র্যাক নির্বাচন করুন।',
              },
              {
                step: '02',
                icon: Radio,
                titleEn: 'Attend Daily Live Exams',
                titleBn: 'লাইভ পরীক্ষায় অংশ নিন',
                descEn: 'Compete under real countdown timers with negative marking and randomized sets.',
                descBn: 'কাউন্টডাউন টাইমার ও নেগেটিভ মার্কিংসহ আসল পরীক্ষার পরিবেশে অংশ নিন।',
              },
              {
                step: '03',
                icon: Brain,
                titleEn: 'Review With AI Tutor',
                titleBn: 'AI টিউটরের সাথে রিভিউ',
                descEn: 'Analyze wrong answers, unlock bilingual explanations & bookmark weak topics.',
                descBn: 'ভুল উত্তর বিশ্লেষণ করুন, বাংলা-ইংরেজি ব্যাখ্যা পড়ুন ও বুকমার্ক করুন।',
              },
              {
                step: '04',
                icon: ShieldCheck,
                titleEn: 'Earn Attendance Card',
                titleBn: 'ভেরিফাইড কার্ড অর্জন',
                descEn: 'Get a tamper-evident digital attendance card and track rank on the live board.',
                descBn: 'ইউনিক কোডসহ ডিজিটাল অ্যাটেইনডেন্স কার্ড ও লাইভ র‍্যাংক ট্র্যাক করুন।',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-teal-400 hover:bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="absolute right-5 top-5 text-3xl font-black text-slate-200 dark:text-slate-800">
                  {item.step}
                </span>
                <div className="mb-4 inline-flex rounded-2xl bg-teal-600/10 p-3 text-teal-600 dark:bg-teal-950/70 dark:text-teal-400">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isBn ? item.titleBn : item.titleEn}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {isBn ? item.descBn : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Interactive Syllabus & Mark Distribution Explorer */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
              {isBn ? 'নম্বর বণ্টন ও সিলেবাস' : 'Interactive Syllabus Guide'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              {isBn ? 'বিষয়ভিত্তিক নম্বর বণ্টন ও গুরুত্বপূর্ণ টপিক' : 'Exam Syllabus & Mark Distribution'}
            </h2>
          </div>
          <Link href="/categories" className="text-sm font-bold text-teal-600 hover:underline">
            {isBn ? 'সব টপিক দেখুন →' : 'Open full topic library →'}
          </Link>
        </div>
        <SyllabusExplorer />
      </section>

      {/* 7. Live & Upcoming Exams */}
      <section className="bg-slate-100/70 py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                {isBn ? 'রিয়েল-টাইম এক্সাম হল' : 'Real-Time Exam Hall'}
              </p>
              <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                {isBn ? 'চলমান ও আসন্ন লাইভ পরীক্ষাসমূহ' : 'Live & Upcoming Examinations'}
              </h2>
            </div>
            <Link href="/exams" className="text-sm font-bold text-teal-600 hover:underline">
              {isBn ? 'সম্পূর্ণ রুটিন দেখুন →' : 'View full schedule →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {liveExams.map((exam) => (
              <div
                key={exam.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        exam.status === 'LIVE'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                      }`}
                    >
                      {exam.status === 'LIVE' && <Radio className="h-3 w-3 animate-pulse" />}
                      {exam.status}
                    </span>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                      {exam.examGroup}
                    </span>
                    {exam.isPremium && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        PRO
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {isBn && exam.titleBn ? exam.titleBn : exam.titleEn}
                  </h3>
                  {!isBn && exam.titleBn && <p className="mt-0.5 text-sm text-slate-500">{exam.titleBn}</p>}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {exam.durationMinutes} min
                    </span>
                    <span>{exam._count.questions} MCQs</span>
                    <span className="text-rose-600">-{exam.negativeMarkPerWrong} neg</span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {exam._count.attempts.toLocaleString()}
                    </span>
                  </div>
                  <Link
                    href="/exams"
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    {exam.status === 'LIVE'
                      ? isBn
                        ? 'শুরু করুন →'
                        : 'Start Live Exam →'
                      : isBn
                        ? 'বিস্তারিত'
                        : 'View Details'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Interactive Daily MCQ Quiz Preview */}
      <section id="daily-quiz" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
            {isBn ? 'লাইভ ডেমো অনুশীলন' : 'Interactive Practice Preview'}
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            {isBn ? 'এখনই একটি লাইভ MCQ দিয়ে নিজেকে যাচাই করুন' : 'Test Yourself With a Live MCQ Now'}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isBn
              ? 'লগইন ছাড়াই তাৎক্ষণিক নেগেটিভ মার্কিং ও ব্যাখ্যাসহ ৩টি গুরুত্বপূর্ণ প্রশ্ন অনুশীলন করুন।'
              : 'No login required — try 3 real exam-style questions with live negative-marking scoring.'}
          </p>
        </div>
        <DailyQuizPreview />
      </section>

      {/* 9. 2017–2026 Question Archive Timeline */}
      <section className="bg-gradient-to-br from-teal-900 via-slate-900 to-slate-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/40 bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-300">
                <Archive className="h-3.5 w-3.5" />
                {isBn ? 'ভেরিফাইড আর্কাইভ' : 'Verified Archive'}
              </div>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight">
                {isBn
                  ? '২০১৭–২০২৬ বিগত ১০ বছরের প্রশ্ন ব্যাংক ও রিপিটেড প্রশ্ন ট্র্যাকার'
                  : '2017–2026 Previous Question Archive & Repeat Tracker'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {isBn
                  ? 'বিসিএস, ব্যাংক, প্রাথমিক, এনটিআরসিএ ও বার কাউন্সিলের বিগত প্রশ্নপত্র সাল অনুযায়ী সাজানো। কোন প্রশ্ন কতবার এসেছে তা সহজেই দেখুন।'
                  : 'Browse ten years of solved papers across BCS, Bank, Primary, NTRCA & Bar Council — complete with repeated-question badges and appearance counts.'}
              </p>
              <Link
                href="/archive"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-teal-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400"
              >
                {isBn ? 'সম্পূর্ণ আর্কাইভ দেখুন' : 'Browse Full Archive'} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:col-span-7">
              {ARCHIVE_YEAR_HIGHLIGHTS.map((item) => (
                <Link
                  key={item.year}
                  href="/archive"
                  className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:-translate-y-0.5 hover:border-teal-400 hover:bg-teal-500/10"
                >
                  <p className="text-2xl font-black text-white group-hover:text-teal-300">{item.year}</p>
                  <p className="mt-1 text-xs font-semibold text-teal-400">{item.papers} papers</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{item.label}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. All 14 Core Subject Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
              {isBn ? 'হায়ারার্কিক্যাল লাইব্রেরি' : 'Hierarchical Library'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              {isBn ? '১৪টি মূল বিষয়ভিত্তিক ক্যাটাগরি' : '14 Core Subject Categories'}
            </h2>
          </div>
          <Link href="/categories" className="text-sm font-bold text-teal-600 hover:underline">
            {isBn ? 'সব টপিক এক্সপ্লোর করুন →' : 'Explore all topics →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCategories.map((cat) => {
            const fallbackMeta = FALLBACK_CATEGORIES.find((f) => f.slug === cat.slug);
            const hotTopics = cat.hotTopics ?? fallbackMeta?.hotTopics ?? [];
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div
                    className="mb-3 h-2 w-12 rounded-full"
                    style={{ backgroundColor: cat.color || '#0d9488' }}
                  />
                  <h3 className="font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">
                    {isBn ? cat.nameBn : cat.nameEn}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {cat.questionCount.toLocaleString()} MCQs · {cat.topicCount} Topics
                  </p>
                </div>
                {hotTopics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {hotTopics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {categories.length > 8 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShowAllCats((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-teal-500 hover:text-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Layers className="h-4 w-4" />
              {showAllCats
                ? isBn
                  ? 'কম দেখান'
                  : 'Show Fewer Categories'
                : isBn
                  ? `আরও ${categories.length - 8}টি ক্যাটাগরি দেখুন`
                  : `View All ${categories.length} Categories`}
            </button>
          </div>
        )}
      </section>

      {/* 11. Platform Feature Bento Grid */}
      <section className="bg-slate-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-400">
              {isBn ? 'কেন শীর্ষ প্রার্থীরা লাইভ এমসিকিউ বেছে নেন' : 'Why Top Candidates Choose Live MCQ'}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold">
              {isBn ? 'নির্ভুলতা, গতি ও স্বচ্ছতার জন্য নির্মিত' : 'Built for Accuracy, Speed & Exam Integrity'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Brain,
                titleEn: 'Bilingual AI Learning Tutor',
                titleBn: 'দ্বিভাষিক AI লার্নিং টিউটর',
                descEn: 'Instant Bangla & English hints, flashcards, 7-day study plans & concept breakdowns—clearly labeled.',
                descBn: 'বাংলা ও ইংরেজিতে তাৎক্ষণিক ব্যাখ্যা, ফ্ল্যাশকার্ড, ৭ দিনের স্টাডি প্ল্যান ও কনসেপ্ট বিশ্লেষণ।',
              },
              {
                icon: Trophy,
                titleEn: 'Fair Live Leaderboard',
                titleBn: 'নিরপেক্ষ লাইভ লিডারবোর্ড',
                descEn: 'Daily, weekly, monthly & exam-wise rankings with strict tie-breaking on score, accuracy & speed.',
                descBn: 'স্কোর, নির্ভুলতা ও সময়ের ভিত্তিতে দৈনিক, সাপ্তাহিক ও মাসিক র‍্যাংকিং তালিকা।',
              },
              {
                icon: ShieldCheck,
                titleEn: 'Tamper-Evident Verification',
                titleBn: 'ভেরিফাইড অ্যাটেইনডেন্স কার্ড',
                descEn: 'Every live submission generates a public verification code to validate authenticity anytime.',
                descBn: 'প্রতিটি লাইভ পরীক্ষা শেষে পাবলিক ভেরিফিকেশন কোডসহ ডিজিটাল কার্ড তৈরি হয়।',
              },
              {
                icon: RotateCcw,
                titleEn: 'Wrong-Answer Review Mode',
                titleBn: 'ভুল প্রশ্নের রিভিউ মোড',
                descEn: 'Automatically collects every missed MCQ so you can re-practice weak areas before exam day.',
                descBn: 'আপনার সকল ভুল উত্তর স্বয়ংক্রিয়ভাবে সংরক্ষণ করে দুর্বল জায়গাগুলো দ্রুত শক্তিশালী করুন।',
              },
              {
                icon: BookmarkCheck,
                titleEn: 'Smart Bookmark Collections',
                titleBn: 'স্মার্ট বুকমার্ক কালেকশন',
                descEn: 'Organize tricky grammar rules, constitution articles & math formulas into custom folders.',
                descBn: 'জটিল ব্যাকরণ, সংবিধানের অনুচ্ছেদ ও গণিতের সূত্র কাস্টম ফোল্ডারে সাজিয়ে রাখুন।',
              },
              {
                icon: TrendingUp,
                titleEn: 'Daily Goals & Weak-Topic Stats',
                titleBn: 'দৈনিক লক্ষ্য ও অ্যানালিটিক্স',
                descEn: 'Track daily practice streaks, category-wise accuracy graphs & readiness percentages.',
                descBn: 'প্রতিদিনের প্র্যাকটিস স্ট্রিক, বিষয়ভিত্তিক সঠিকতা ও প্রস্তুতির অগ্রগতি ট্র্যাক করুন।',
              },
            ].map((f) => (
              <div
                key={f.titleEn}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-teal-500/50 hover:bg-white/10"
              >
                <div className="mb-4 inline-flex rounded-2xl bg-teal-500/20 p-3 text-teal-300">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold">{isBn ? f.titleBn : f.titleEn}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {isBn ? f.descBn : f.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Leaderboard Snapshot & Current Affairs Spotlight */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Top Performers */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                  {isBn ? 'শীর্ষ মেধা তালিকা' : 'Merit List Snapshot'}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {isBn ? 'চলমান সপ্তাহের লিডারবোর্ড' : 'This Week’s Top Performers'}
                </h3>
              </div>
              <Link href="/leaderboard" className="text-xs font-bold text-teal-600 hover:underline">
                {isBn ? 'পূর্ণ তালিকা →' : 'Full Board →'}
              </Link>
            </div>

            <div className="space-y-2.5">
              {SAMPLE_LEADERBOARD.map((row) => (
                <div
                  key={row.rank}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                        row.rank === 1
                          ? 'bg-amber-400 text-slate-950'
                          : row.rank === 2
                            ? 'bg-slate-300 text-slate-900'
                            : row.rank === 3
                              ? 'bg-orange-300 text-slate-900'
                              : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      #{row.rank}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{row.name}</p>
                      <p className="text-[11px] font-medium text-slate-500">{row.target}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-teal-600">{row.score}</p>
                    <p className="text-[11px] font-semibold text-slate-500">{row.accuracy} accuracy</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Current Affairs 2025-26 */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                  {isBn ? 'সাম্প্রতিক আপডেট' : 'Exam Radar 2025–26'}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {isBn ? 'সাম্প্রতিক বিষয়াবলি ও হাই-ইয়িল্ড নোট' : 'Current Affairs & Hot Notes'}
                </h3>
              </div>
              <Link href="/categories/current-affairs" className="text-xs font-bold text-teal-600 hover:underline">
                {isBn ? 'আরও পড়ুন →' : 'Read More →'}
              </Link>
            </div>

            <div className="space-y-3">
              {CURRENT_AFFAIRS_HIGHLIGHTS.map((item) => (
                <Link
                  key={item.titleEn}
                  href="/categories/current-affairs"
                  className="group block rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-teal-400 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <Newspaper className="h-3.5 w-3.5 text-teal-600" />
                    <span className="text-teal-700 dark:text-teal-400">
                      {isBn ? item.tagBn : item.tagEn}
                    </span>
                    <span className="text-slate-400">· {item.date}</span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">
                    {isBn ? item.titleBn : item.titleEn}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? item.descBn : item.descEn}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. Candidate Success Stories */}
      <section className="bg-teal-50/60 py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
              {isBn ? 'সফল পরীক্ষার্থীদের অভিজ্ঞতা' : 'Success Stories'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              {isBn ? 'যারা নিয়মিত প্রস্তুতিতে সফল হয়েছেন' : 'Trusted by Recommended Candidates'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <Quote className="mb-3 h-7 w-7 text-teal-500/40" />
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    “{isBn ? t.quoteBn : t.quoteEn}”
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-600/10 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">
                      {isBn ? t.roleBn : t.roleEn} · {t.city}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. Pricing Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
            {isBn ? 'সাশ্রয়ী ও স্বচ্ছ প্যাকেজ' : 'Simple Transparent Pricing'}
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            {isBn
              ? 'বিকাশ, নগদ ও SSLCommerz দিয়ে সহজ পেমেন্ট'
              : 'Flexible Plans with bKash, Nagad & SSLCommerz'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {isBn ? 'কুপন কোড LIVE2026 ব্যবহারে ২০% ছাড়!' : 'Use coupon code LIVE2026 on checkout for 20% off!'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-7 ${
                plan.isPopular
                  ? 'border-teal-500 bg-white shadow-xl shadow-teal-600/10 dark:bg-slate-900'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              {plan.isPopular && (
                <span className="absolute -top-3 left-6 rounded-full bg-teal-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  {isBn ? 'সবচেয়ে জনপ্রিয়' : 'Most Popular'}
                </span>
              )}
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {isBn ? plan.nameBn : plan.nameEn}
                </h3>
                <p className="text-xs text-slate-500">{isBn ? plan.nameEn : plan.nameBn}</p>
                <p className="mt-4 text-4xl font-black text-slate-900 dark:text-white">
                  ৳{plan.priceBdt}
                  <span className="text-sm font-medium text-slate-500">
                    {' '}
                    / {plan.durationDays >= 365 ? (isBn ? 'বছর' : 'year') : plan.durationDays === 30 ? (isBn ? 'মাস' : 'month') : 'pack'}
                  </span>
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {(Array.isArray(plan.features) ? plan.features : []).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/pricing"
                className={`mt-8 block rounded-2xl py-3 text-center text-sm font-bold transition ${
                  plan.isPopular
                    ? 'bg-teal-600 text-white hover:bg-teal-700'
                    : 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700'
                }`}
              >
                {isBn ? `${plan.nameBn} বেছে নিন` : `Choose ${plan.nameEn}`}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 15. Bilingual FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <h2 className="mb-6 text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          {isBn ? 'সাধারণ জিজ্ঞাসাসমূহ (FAQ)' : 'Frequently Asked Questions'}
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={faq.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-bold text-slate-900 dark:text-white"
              >
                {isBn && faq.titleBn ? faq.titleBn : faq.titleEn}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition ${openFaq === idx ? 'rotate-180 text-teal-600' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {isBn && faq.bodyBn ? faq.bodyBn : faq.bodyEn}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 16. Final High-Converting CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 px-6 py-12 text-center text-white shadow-2xl shadow-teal-600/20 sm:px-12 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {isBn
              ? 'আজই আপনার সরকারি চাকরির প্রস্তুতি শুরু করুন'
              : 'Ready to Top Your Next Competitive Exam?'}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-teal-50 sm:text-base">
            {isBn
              ? 'ফ্রি অ্যাকাউন্ট তৈরি করুন অথবা ডেমো প্রোফাইল দিয়ে সাথে সাথে লাইভ পরীক্ষা ও ড্যাশবোর্ড ঘুরে দেখুন।'
              : 'Create a free student account or sign in instantly with our demo profiles for BCS, Bank, Primary & NTRCA.'}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-extrabold text-teal-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50"
            >
              {isBn ? 'ফ্রি অ্যাকাউন্ট খুলুন' : 'Start Free Today'} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
            >
              {isBn ? 'ডেমো অ্যাকাউন্টে লগইন' : 'Explore Demo Accounts'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
