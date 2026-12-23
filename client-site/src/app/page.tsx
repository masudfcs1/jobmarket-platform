'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Archive,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Radio,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';
import { AttendanceCard } from '@/components/AttendanceCard';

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
  slug: string;
  titleEn: string;
  titleBn?: string;
  subtitleEn?: string;
  bodyEn?: string;
}

const EXAM_TRACKS = [
  { name: 'BCS', bn: 'বিসিএস', desc: 'Prelim & Model Tests', color: 'from-teal-500 to-emerald-600' },
  { name: 'Bank Jobs', bn: 'ব্যাংক নিয়োগ', desc: 'BB AD & Combined Banks', color: 'from-blue-500 to-indigo-600' },
  { name: 'Primary Teacher', bn: 'প্রাথমিক শিক্ষক', desc: 'DPE Revision & Archive', color: 'from-amber-500 to-orange-600' },
  { name: 'NTRCA', bn: 'এনটিআরসিএ', desc: 'School & College Reg.', color: 'from-purple-500 to-violet-600' },
  { name: '9th–20th Grade', bn: '৯ম–২০তম গ্রেড', desc: 'Ministry & Directorate', color: 'from-rose-500 to-pink-600' },
  { name: 'Bar Council', bn: 'বার কাউন্সিল', desc: 'Enrolment MCQ & Law', color: 'from-red-600 to-rose-700' },
  { name: 'BJS', bn: 'জুডিশিয়াল সার্ভিস', desc: 'Assistant Judge Exam', color: 'from-cyan-600 to-teal-700' },
  { name: 'Railway & Police', bn: 'রেলওয়ে ও পুলিশ', desc: 'SI & Recruitment Tests', color: 'from-slate-600 to-slate-800' },
];

export default function LandingPage() {
  const { lang } = useApp();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [liveExams, setLiveExams] = useState<ExamItem[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [faqs, setFaqs] = useState<CmsItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    apiFetch<PublicStats>('/analytics/public-stats').then((r) => setStats(r.data)).catch(() => {});
    apiFetch<CategoryItem[]>('/taxonomy/categories').then((r) => setCategories(r.data)).catch(() => {});
    apiFetch<ExamItem[]>('/exams').then((r) => setLiveExams(r.data.slice(0, 4))).catch(() => {});
    apiFetch<PlanItem[]>('/payments/plans').then((r) => setPlans(r.data.slice(0, 3))).catch(() => {});
    apiFetch<CmsItem[]>('/cms?type=FAQ').then((r) => setFaqs(r.data)).catch(() => {});
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* Announcement Strip */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-700 to-teal-800 px-4 py-2 text-center text-xs font-semibold text-white">
        <span className="inline-flex items-center gap-2">
          <Radio className="h-3.5 w-3.5 animate-pulse text-amber-300" />
          {lang === 'bn'
            ? '৪৭তম বিসিএস গ্র্যান্ড মডেল টেস্ট চলছে — নেগেটিভ মার্কিং ০.৫০ ও ভেরিফাইড অ্যাটেইনডেন্স কার্ড!'
            : '47th BCS Grand Model Test & Daily Live Sprints are active now — Earn Verified Digital Attendance Cards!'}
          <Link href="/exams" className="underline hover:text-amber-200">Join Now →</Link>
        </span>
      </div>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-white via-teal-50/40 to-slate-50 py-16 lg:py-24 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {lang === 'bn'
                ? 'বাংলাদেশের #১ প্রতিযোগিতামূলক পরীক্ষার প্ল্যাটফর্ম'
                : "Bangladesh's Complete Competitive Exam Ecosystem"}
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              {lang === 'bn' ? (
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
              {lang === 'bn'
                ? 'রিয়েল-টাইম লাইভ পরীক্ষা, ২০১৭–২০২৬ ভেরিফাইড প্রশ্ন আর্কাইভ, ১৪টি ক্যাটাগরিভিত্তিক টপিক ব্যাংক, AI লার্নিং অ্যাসিস্ট্যান্ট এবং ডিজিটাল অ্যাটেইনডেন্স কার্ড।'
                : 'Real-time live exams with negative marking, 2017–2026 verified previous question archives, 14 hierarchical MCQ categories, AI-assisted bilingual explanations, and verifiable digital attendance cards.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/exams"
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition hover:-translate-y-0.5 hover:bg-teal-700"
              >
                <Radio className="h-4 w-4" />
                {lang === 'bn' ? 'লাইভ পরীক্ষায় অংশ নিন' : 'Enter Live Exam Hall'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/archive"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <Archive className="h-4 w-4 text-teal-600" />
                {lang === 'bn' ? '২০১৭–২০২৬ আর্কাইভ' : 'Explore 2017–2026 Archive'}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Server-side validation</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Negative marking</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Bilingual (বাংলা + EN)</span>
            </div>
          </motion.div>

          {/* Animated Hero Card Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-5"
          >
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
          </motion.div>
        </div>

        {/* Live Platform Stats Strip */}
        <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
            {[
              { label: 'Verified MCQs', value: stats?.totalQuestions ?? 20, suffix: '+', icon: BookOpen },
              { label: 'Archive Papers', value: stats?.totalArchivePapers ?? 13, suffix: ' (2017–26)', icon: Archive },
              { label: 'Live & Model Exams', value: stats?.totalExams ?? 5, suffix: '+', icon: Radio },
              { label: 'Active Learners', value: stats?.totalStudents ?? 10, suffix: '+', icon: Users },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3"
              >
                <div className="rounded-2xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xl font-black text-slate-900 dark:text-white">{s.value}{s.suffix}</p>
                  <p className="text-xs font-medium text-slate-500">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Exam Tracks */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Major Competitive Exams</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {lang === 'bn' ? 'সকল সরকারি ও প্রতিযোগিতামূলক পরীক্ষার প্রস্তুতি' : 'Every Exam Track in One Platform'}
            </h2>
          </div>
          <Link href="/exams" className="text-sm font-bold text-teal-600 hover:underline">Browse all exams →</Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_TRACKS.map((track, idx) => (
            <motion.div
              key={track.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.04 }}
            >
              <Link
                href="/exams"
                className="group block h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${track.color} text-sm font-black text-white shadow-sm`}>
                  {track.name.slice(0, 2).toUpperCase()}
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">
                  {lang === 'bn' ? track.bn : track.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{track.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live & Upcoming Exams */}
      {liveExams.length > 0 && (
        <section className="bg-slate-100/70 py-16 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-rose-600">Real-Time Exam Hall</p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                  Live & Upcoming Examinations
                </h2>
              </div>
              <Link href="/exams" className="text-sm font-bold text-teal-600 hover:underline">View full schedule →</Link>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {liveExams.map((exam) => (
                <div
                  key={exam.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="mb-3 flex flex-wrap gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${exam.status === 'LIVE' ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20' : 'bg-blue-50 text-blue-700'}`}>
                        {exam.status === 'LIVE' && <Radio className="h-3 w-3 animate-pulse" />}
                        {exam.status}
                      </span>
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">{exam.examGroup}</span>
                      {exam.isPremium && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">PRO</span>}
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{exam.titleEn}</h3>
                    {exam.titleBn && <p className="mt-0.5 text-sm text-slate-500">{exam.titleBn}</p>}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {exam.durationMinutes} min</span>
                      <span>{exam._count.questions} MCQs</span>
                      <span className="text-rose-600">-{exam.negativeMarkPerWrong} neg</span>
                    </div>
                    <Link
                      href={`/exams/${exam.id}`}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
                    >
                      {exam.status === 'LIVE' ? 'Start Live Exam →' : 'View Details'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 14 MCQ Categories Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Hierarchical Library</p>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              14 Core Subject Categories
            </h2>
          </div>
          <Link href="/categories" className="text-sm font-bold text-teal-600 hover:underline">Explore all topics →</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 h-2 w-12 rounded-full" style={{ backgroundColor: cat.color || '#0d9488' }} />
              <h3 className="font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">
                {lang === 'bn' ? cat.nameBn : cat.nameEn}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {cat.questionCount} MCQs · {cat.topicCount} Topics
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature Highlights (AI Tutor, Ranking, Integrity) */}
      <section className="bg-slate-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-400">Why Top Candidates Choose Live MCQ</p>
            <h2 className="mt-2 text-3xl font-extrabold">Built for Accuracy, Speed & Exam Integrity</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { icon: Brain, title: 'Bilingual AI Learning Tutor', desc: 'Get instant Bengali & English hints, flashcards, 7-day study plans & concept breakdowns—always clearly labeled when AI-drafted.' },
              { icon: Trophy, title: 'Fair Live Leaderboard', desc: 'Daily, weekly, monthly & exam-wise rankings with strict tie-breaking rules on score, accuracy, and completion speed.' },
              { icon: ShieldCheck, title: 'Tamper-Evident Verification', desc: 'Every live submission generates a digital attendance code anyone can verify publicly—ideal for disciplined preparation.' },
            ].map((f) => (
              <div key={f.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <div className="mb-4 inline-flex rounded-2xl bg-teal-500/20 p-3 text-teal-300">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      {plans.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Simple Transparent Pricing</p>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              Flexible Plans with bKash, Nagad & SSLCommerz
            </h2>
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
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{plan.nameEn}</h3>
                  <p className="text-xs text-slate-500">{plan.nameBn}</p>
                  <p className="mt-4 text-4xl font-black text-slate-900 dark:text-white">
                    ৳{plan.priceBdt}
                    <span className="text-sm font-medium text-slate-500"> / {plan.durationDays >= 365 ? 'year' : plan.durationDays === 30 ? 'month' : 'pack'}</span>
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
                      : 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-white'
                  }`}
                >
                  Choose {plan.nameEn}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ Accordion */}
      {faqs.length > 0 && (
        <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
          <h2 className="mb-6 text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={faq.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-slate-900 dark:text-white"
                >
                  {lang === 'bn' && faq.titleBn ? faq.titleBn : faq.titleEn}
                  <ChevronDown className={`h-4 w-4 transition ${openFaq === idx ? 'rotate-180 text-teal-600' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {faq.bodyEn}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
