import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileEdit,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { DEMO_ACCOUNTS, type DemoAccount, type PlatformRole } from '@live-mcq/shared-types';
import { useAuth } from '../lib/auth-context';

const STAFF_ACCOUNTS = DEMO_ACCOUNTS.filter((a) => a.group === 'STAFF');

const ROLE_ICONS: Partial<Record<PlatformRole, typeof Shield>> = {
  SUPER_ADMIN: Shield,
  QUESTION_EDITOR: FileEdit,
  QUESTION_VERIFIER: ShieldCheck,
  EXAM_MANAGER: CalendarCheck,
  MODERATOR: UserCheck,
};

const ACCENT_STYLES: Record<DemoAccount['accentColor'], { badge: string; ring: string; icon: string }> = {
  teal: {
    badge: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70',
    ring: 'hover:border-teal-400 dark:hover:border-teal-600',
    icon: 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300',
  },
  blue: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70',
    ring: 'hover:border-blue-400 dark:hover:border-blue-600',
    icon: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
  },
  violet: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70',
    ring: 'hover:border-violet-400 dark:hover:border-violet-600',
    icon: 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
    ring: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    icon: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    ring: 'hover:border-amber-400 dark:hover:border-amber-600',
    icon: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  },
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    ring: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    ring: 'hover:border-rose-400 dark:hover:border-rose-600',
    icon: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300',
  },
};

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@livemcq.bd');
  const [password, setPassword] = useState('Admin@123456!');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const performLogin = async (targetEmail: string, targetPassword: string, demoId?: string) => {
    setError('');
    setSubmitting(true);
    setActiveDemoId(demoId ?? null);
    try {
      await login(targetEmail.trim(), targetPassword);
      navigate('/');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setError(
        msg.toLowerCase().includes('failed to fetch')
          ? 'Cannot reach the API server. Make sure backend-nestjs and PostgreSQL are running on port 5001.'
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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-4 sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/95 shadow-2xl backdrop-blur-xl lg:grid-cols-12 dark:bg-slate-900/95">
        {/* Left column: Brand + Sign-in form */}
        <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 via-emerald-600 to-teal-800 shadow-lg shadow-teal-600/30">
                <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M11 10V8.5C11 7.12 12.12 6 13.5 6H18.5C19.88 6 21 7.12 21 8.5V10" stroke="white" strokeWidth="2.3" strokeLinecap="round" />
                  <rect x="5" y="10" width="22" height="16" rx="4" stroke="white" strokeWidth="2.3" />
                  <path d="M11 18.2L14.3 21.5L21.2 14.6" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Job <span className="text-teal-600">Market</span> Admin
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  Enterprise Operations Command Center
                </p>
              </div>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Staff Sign In
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Sign in with your credentials or pick a role-based demo profile.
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
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
                >
                  Staff Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    placeholder="admin@livemcq.bd"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && !activeDemoId ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Sign In to Command Center
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="mt-8 text-xs text-slate-400 dark:text-slate-500">
            Student portal available at{' '}
            <a
              href="http://localhost:3000/login"
              className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              localhost:3000/login
            </a>
          </p>
        </div>

        {/* Right column: One-click Role Demo Accounts */}
        <div className="border-t border-slate-200/80 bg-slate-50/90 p-7 sm:p-10 lg:col-span-7 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-300">
                <Sparkles className="h-3 w-3" /> Quick Demo Access
              </div>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                One-Click Staff Role Login
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any profile to auto-fill credentials and sign in immediately.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Password: <code className="font-mono font-semibold text-slate-900 dark:text-white">Admin@123456!</code>
            </div>
          </div>

          <div className="space-y-2.5">
            {STAFF_ACCOUNTS.map((account) => {
              const Icon = ROLE_ICONS[account.role] ?? ShieldCheck;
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
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.icon}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {account.name}
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}>
                          {account.badgeEn}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {account.summaryEn}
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
                      title="Copy email & password"
                      aria-label={`Copy credentials for ${account.badgeEn}`}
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
