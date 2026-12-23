'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DEMO_ACCOUNTS, type DemoAccount, type DemoAccountGroup } from '@live-mcq/shared-types';
import { useApp } from '@/lib/auth-context';

const ACCENT_STYLES: Record<DemoAccount['accentColor'], { badge: string; ring: string; avatar: string }> = {
  teal: {
    badge: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70',
    ring: 'hover:border-teal-400 dark:hover:border-teal-600',
    avatar: 'bg-teal-100 text-teal-700 dark:bg-teal-900/60 dark:text-teal-300',
  },
  blue: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70',
    ring: 'hover:border-blue-400 dark:hover:border-blue-600',
    avatar: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
  },
  violet: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70',
    ring: 'hover:border-violet-400 dark:hover:border-violet-600',
    avatar: 'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
    ring: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    avatar: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    ring: 'hover:border-amber-400 dark:hover:border-amber-600',
    avatar: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300',
  },
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    ring: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    avatar: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    ring: 'hover:border-rose-400 dark:hover:border-rose-600',
    avatar: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300',
  },
};

function getInitials(name: string) {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export default function LoginPage() {
  const { login, lang } = useApp();
  const router = useRouter();
  const isBn = lang === 'bn';

  const [email, setEmail] = useState('student@livemcq.bd');
  const [password, setPassword] = useState('Student@123456!');
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState<DemoAccountGroup>('STUDENT');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const visibleAccounts = DEMO_ACCOUNTS.filter((a) => a.group === tab);

  const performLogin = async (targetEmail: string, targetPassword: string, demoId?: string) => {
    setError('');
    setSubmitting(true);
    setActiveDemoId(demoId ?? null);
    try {
      await login(targetEmail.trim(), targetPassword);
      router.push('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setError(
        msg.toLowerCase().includes('failed to fetch')
          ? isBn
            ? 'API সার্ভারের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে backend-nestjs (port 5001) এবং PostgreSQL চালু আছে কিনা দেখুন।'
            : 'Cannot reach the API server. Make sure backend-nestjs (port 5001) and PostgreSQL are running.'
          : msg,
      );
    } finally {
      setSubmitting(false);
      setActiveDemoId(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleDemoLogin = async (account: DemoAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    await performLogin(account.email, account.password, account.id);
  };

  const handleCopy = (account: DemoAccount, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(`${account.email}\n${account.password}`);
    setCopiedEmail(account.email);
    setTimeout(() => setCopiedEmail(null), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        {/* Left: Sign In Form */}
        <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              {isBn ? 'লাইভ এমসিকিউ বাংলাদেশ' : 'Live MCQ Bangladesh'}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {isBn ? 'আবারও স্বাগতম' : 'Welcome Back'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {isBn
                ? 'লাইভ পরীক্ষা, উপস্থিতি কার্ড ও অ্যানালিটিক্স দেখতে সাইন ইন করুন।'
                : 'Sign in to access live exams, attendance cards & analytics.'}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
                >
                  {isBn ? 'ইমেইল ঠিকানা' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="student@livemcq.bd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
                >
                  {isBn ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && !activeDemoId ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isBn ? 'সাইন ইন হচ্ছে...' : 'Signing in...'}
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    {isBn ? 'সাইন ইন করুন' : 'Sign In'}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              {isBn ? 'নতুন ব্যবহারকারী?' : 'New here?'}{' '}
              <Link href="/register" className="font-bold text-teal-600 hover:underline dark:text-teal-400">
                {isBn ? 'ফ্রি অ্যাকাউন্ট খুলুন' : 'Create a free account'}
              </Link>
            </p>
            <a
              href="http://localhost:5173/login"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {isBn ? 'অ্যাডমিন কমান্ড সেন্টার খুলুন' : 'Open Admin Command Center'}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Right: Quick Demo Accounts for All Profiles */}
        <div className="border-t border-slate-200 bg-slate-50/90 p-7 sm:p-10 lg:col-span-7 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {isBn ? 'ডেমো অ্যাকাউন্ট দিয়ে দ্রুত লগইন' : 'Quick Demo Login'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'যেকোনো প্রোফাইলে ক্লিক করলেই অটো-ফিল হয়ে সাথে সাথে লগইন হবে।'
                  : 'Click any profile to auto-fill credentials and sign in instantly.'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setTab('STUDENT')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  tab === 'STUDENT'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                {isBn ? 'শিক্ষার্থী (৫)' : 'Students (5)'}
              </button>
              <button
                type="button"
                onClick={() => setTab('STAFF')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  tab === 'STAFF'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isBn ? 'স্টাফ ও অ্যাডমিন (৫)' : 'Staff & Admin (5)'}
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <span>
              {isBn ? 'ডিফল্ট পাসওয়ার্ড:' : 'Default password:'}{' '}
              <code className="font-mono font-bold text-slate-900 dark:text-white">
                {tab === 'STUDENT' ? 'Student@123456!' : 'Admin@123456!'}
              </code>
            </span>
            {tab === 'STAFF' && (
              <span className="hidden text-amber-600 sm:inline dark:text-amber-400">
                {isBn ? 'স্টাফ রোল পূর্ণ অ্যাডমিন প্যানেলেও কাজ করে' : 'Staff roles also unlock Admin Panel'}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {visibleAccounts.map((account) => {
              const style = ACCENT_STYLES[account.accentColor];
              const isSelected = email === account.email;
              const isLoading = submitting && activeDemoId === account.id;
              const isCopied = copiedEmail === account.email;

              return (
                <div
                  key={account.id}
                  onClick={() => !submitting && handleDemoLogin(account)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !submitting) {
                      e.preventDefault();
                      handleDemoLogin(account);
                    }
                  }}
                  className={`group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-white p-3.5 transition ${style.ring} ${
                    isSelected
                      ? 'border-teal-500 ring-1 ring-teal-500/30 dark:border-teal-500'
                      : 'border-slate-200 dark:border-slate-800'
                  } dark:bg-slate-900`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${style.avatar}`}
                    >
                      {getInitials(account.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {account.name}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                        >
                          {isBn ? account.badgeBn : account.badgeEn}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {isBn ? account.summaryBn : account.summaryEn}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400 dark:text-slate-500">
                        {account.email} · {account.studentCode}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleCopy(account, e)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      title={isBn ? 'ইমেইল ও পাসওয়ার্ড কপি করুন' : 'Copy email & password'}
                      aria-label={`Copy credentials for ${account.name}`}
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-teal-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-300">
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
