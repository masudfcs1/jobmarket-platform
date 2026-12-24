'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SAMPLE_QUIZ_QUESTIONS } from '@/data/landing-data';
import { useApp } from '@/lib/auth-context';

export function DailyQuizPreview() {
  const { lang } = useApp();
  const isBn = lang === 'bn';

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const question = SAMPLE_QUIZ_QUESTIONS[index];
  const selectedKey = answers[question.id];
  const isAnswered = Boolean(selectedKey);
  const isCorrect = selectedKey === question.correctKey;

  const totalCorrect = SAMPLE_QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctKey).length;
  const totalWrong = SAMPLE_QUIZ_QUESTIONS.filter(
    (q) => answers[q.id] && answers[q.id] !== q.correctKey,
  ).length;
  const score = Math.max(0, totalCorrect - totalWrong * 0.5);

  const handleSelect = (key: string) => {
    if (isAnswered) return;
    setAnswers((prev) => ({ ...prev, [question.id]: key }));
  };

  const handleReset = () => {
    setAnswers({});
    setIndex(0);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isBn ? question.categoryBn : question.categoryEn}
          </span>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            {question.examTag}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {isBn ? 'স্কোর' : 'Score'}: <span className="text-teal-600">{score.toFixed(2)}</span> / {SAMPLE_QUIZ_QUESTIONS.length}
          </span>
          <span className="text-rose-600">-0.50 {isBn ? 'নেগেটিভ' : 'neg'}</span>
        </div>
      </div>

      {/* Question Switcher Pills */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {SAMPLE_QUIZ_QUESTIONS.map((q, idx) => {
            const ans = answers[q.id];
            const pillStyle =
              idx === index
                ? 'bg-teal-600 text-white ring-2 ring-teal-500/30'
                : ans === q.correctKey
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : ans
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300';
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setIndex(idx)}
                className={`h-8 w-8 rounded-lg text-xs font-extrabold transition ${pillStyle}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {Object.keys(answers).length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-teal-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isBn ? 'রিসেট' : 'Reset'}
          </button>
        )}
      </div>

      {/* Question Stem */}
      <h3 className="mt-5 text-lg font-extrabold leading-snug text-slate-900 sm:text-xl dark:text-white">
        {index + 1}. {isBn ? question.stemBn : question.stemEn}
      </h3>

      {/* Options */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {question.options.map((opt) => {
          const isChosen = selectedKey === opt.key;
          const isRight = opt.key === question.correctKey;

          let stateClass =
            'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-teal-500';
          if (isAnswered) {
            if (isRight) {
              stateClass =
                'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
            } else if (isChosen) {
              stateClass =
                'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
            } else {
              stateClass =
                'border-slate-200 bg-white opacity-60 dark:border-slate-800 dark:bg-slate-900';
            }
          }

          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleSelect(opt.key)}
              disabled={isAnswered}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition ${stateClass}`}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-black text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
                  {opt.key}
                </span>
                <span>{isBn ? opt.bn : opt.en}</span>
              </span>
              {isAnswered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
              {isAnswered && isChosen && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
            </button>
          );
        })}
      </div>

      {/* Instant Explanation */}
      {isAnswered && (
        <div
          className={`mt-5 rounded-2xl border p-4 text-sm ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
          }`}
        >
          <div className="mb-1 flex items-center gap-2 font-extrabold">
            <Lightbulb className="h-4 w-4" />
            {isCorrect
              ? isBn
                ? 'সঠিক উত্তর! (+1.00)'
                : 'Correct Answer! (+1.00)'
              : isBn
                ? `ভুল উত্তর (-0.50) — সঠিক উত্তর: ${question.correctKey}`
                : `Incorrect (-0.50) — Correct answer: ${question.correctKey}`}
          </div>
          <p className="text-xs leading-relaxed opacity-90 sm:text-sm">
            {isBn ? question.explanationBn : question.explanationEn}
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          {isAnswered
            ? isBn
              ? 'আরও ৩০,০০০+ ব্যাখ্যাসহ প্রশ্ন অনুশীলন করতে MCQ ব্যাংকে যান।'
              : 'Explore thousands more explained MCQs in the full Question Bank.'
            : isBn
              ? 'তাৎক্ষণিক ব্যাখ্যা দেখতে যেকোনো অপশনে ক্লিক করুন।'
              : 'Click any option for instant feedback & bilingual explanation.'}
        </span>

        <div className="flex items-center gap-2">
          {index < SAMPLE_QUIZ_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => setIndex((i) => i + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {isBn ? 'পরবর্তী প্রশ্ন' : 'Next Question'} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              href="/mcq"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-700"
            >
              {isBn ? 'সম্পূর্ণ MCQ ব্যাংক খুলুন' : 'Open Full MCQ Bank'} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
