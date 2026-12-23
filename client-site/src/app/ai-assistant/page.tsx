'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { AlertCircle, Brain, Send, Sparkles } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';

const MODES = [
  { key: 'EXPLAIN', label: 'Explain Concept' },
  { key: 'HINT', label: 'Hint (No Spoiler)' },
  { key: 'STUDY_PLAN', label: '7-Day Study Plan' },
  { key: 'FLASHCARDS', label: 'Flashcards' },
  { key: 'GENERATE_QUESTIONS', label: 'Draft Practice MCQs' },
  { key: 'PERFORMANCE_ANALYSIS', label: 'Performance Tips' },
];

export default function AiAssistantPage() {
  const { user } = useApp();
  const [mode, setMode] = useState('EXPLAIN');
  const [prompt, setPrompt] = useState('Explain Sandhi (সন্ধি) rules for BCS preliminary exam');
  const [response, setResponse] = useState<{ disclaimer: string; content: Record<string, unknown> } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ disclaimer: string; content: Record<string, unknown> }>('/ai/assist', {
        method: 'POST',
        body: JSON.stringify({ mode, prompt }),
      });
      setResponse(res.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 inline-flex rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 p-3 text-white shadow-lg">
          <Brain className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">AI Learning Assistant</h1>
        <p className="mt-1 text-sm text-slate-500">Bilingual (বাংলা + English) hints, flashcards, study plans & practice generators.</p>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Integrity Notice: AI-generated answers, hints, and practice MCQs are <strong>draft learning aids</strong> and are never presented as officially verified exam answers without human verifier review.
        </span>
      </div>

      {!user ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Sign in to use your personalized AI Learning Assistant.</p>
          <Link href="/login" className="rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-bold text-white">Sign In →</Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold ${mode === m.key ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <textarea
              rows={3}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask in Bengali or English..."
              className="w-full rounded-2xl border border-slate-300 p-4 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800"
            />
            <button type="submit" disabled={loading} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-60">
              <Send className="h-4 w-4" /> {loading ? 'Thinking...' : 'Generate AI Response'}
            </button>
          </form>

          {response && (
            <div className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm dark:border-indigo-900 dark:bg-slate-900">
              <div className="mb-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                  <Sparkles className="h-3 w-3" /> AI-Assisted · Unverified Draft
                </span>
              </div>
              <pre className="whitespace-pre-wrap break-words rounded-2xl bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {JSON.stringify(response.content, null, 2)}
              </pre>
              <p className="mt-3 text-[11px] text-slate-500">{response.disclaimer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
