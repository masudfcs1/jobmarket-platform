'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Moon, Sparkles, Sun, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useApp } from '@/lib/auth-context';

const LINKS = [
  { href: '/exams', en: 'Live Exams', bn: 'লাইভ পরীক্ষা' },
  { href: '/archive', en: 'Archive', bn: 'আর্কাইভ' },
  { href: '/categories', en: 'Categories', bn: 'ক্যাটাগরি' },
  { href: '/mcq', en: 'MCQ Bank', bn: 'এমসিকিউ ব্যাংক' },
  { href: '/leaderboard', en: 'Leaderboard', bn: 'লিডারবোর্ড' },
  { href: '/ai-assistant', en: 'AI Tutor', bn: 'AI সহায়ক' },
  { href: '/pricing', en: 'Pricing', bn: 'প্যাকেজ' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, lang, setLang, logout } = useApp();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('lmq_theme') === 'dark';
    setDark(saved);
    document.documentElement.classList.toggle('dark', saved);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('lmq_theme', next ? 'dark' : 'light');
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-700 font-black text-white shadow-md shadow-teal-600/25">
            LM
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              Live <span className="text-teal-600">MCQ</span>
            </span>
            <span className="hidden text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:block">
              Bangladesh
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + '/');
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {l.href === '/ai-assistant' && <Sparkles className="mr-1 inline h-3.5 w-3.5 text-amber-500" />}
                {lang === 'bn' ? l.bn : l.en}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>

          <button
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                {lang === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard'}
              </Link>
              <button
                onClick={logout}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {lang === 'bn' ? 'লগইন' : 'Sign In'}
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                {lang === 'bn' ? 'ফ্রি শুরু করুন' : 'Start Free'}
              </Link>
            </div>
          )}

          <button
            onClick={() => setOpen((o) => !o)}
            className="rounded-xl border border-slate-200 p-2 lg:hidden dark:border-slate-700"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {lang === 'bn' ? l.bn : l.en}
              </Link>
            ))}
            <div className="mt-3 flex gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              {user ? (
                <Link href="/dashboard" onClick={() => setOpen(false)} className="w-full rounded-xl bg-teal-600 py-2.5 text-center text-sm font-bold text-white">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-center text-sm font-bold">
                    Sign In
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="flex-1 rounded-xl bg-teal-600 py-2.5 text-center text-sm font-bold text-white">
                    Start Free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
