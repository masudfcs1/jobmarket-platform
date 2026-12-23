'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BookOpen, Layers } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';

interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string;
  description?: string;
  color?: string;
  questionCount: number;
  topicCount: number;
}

export default function CategoriesPage() {
  const { lang } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiFetch<Category[]>('/taxonomy/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Structured Hierarchy</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'bn' ? '১৪টি প্রধান বিষয়ভিত্তিক ক্যাটাগরি' : 'Category-wise MCQ Library'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Category → Subcategory → Subject → Topic → Chapter → Verified MCQ
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${c.slug}`}
            className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:border-teal-500 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="h-3 w-12 rounded-full" style={{ backgroundColor: c.color || '#0d9488' }} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {c.questionCount} MCQs
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-teal-600 dark:text-white">
              {c.nameBn}
            </h2>
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{c.nameEn}</p>
            {c.description && <p className="mt-2 text-xs text-slate-500">{c.description}</p>}
            <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500 dark:border-slate-800">
              <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5 text-teal-600" /> {c.topicCount} Topics</span>
              <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5 text-blue-600" /> Practice →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
