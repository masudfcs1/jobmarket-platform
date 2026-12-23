'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface CategoryDetail {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string;
  description?: string;
  color?: string;
  _count: { questions: number; exams: number };
  subcategories: {
    id: string;
    nameEn: string;
    nameBn: string;
    subjects: {
      id: string;
      nameEn: string;
      nameBn: string;
      topics: {
        id: string;
        slug: string;
        nameEn: string;
        nameBn: string;
        _count: { questions: number; chapters: number };
      }[];
    }[];
  }[];
}

export default function CategoryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [cat, setCat] = useState<CategoryDetail | null>(null);

  useEffect(() => {
    if (!slug) return;
    apiFetch<CategoryDetail>(`/taxonomy/categories/${slug}`).then((r) => setCat(r.data)).catch(() => {});
  }, [slug]);

  if (!cat) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">Loading category topics...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <Link href="/categories" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Categories
      </Link>
      <div className="mb-10 rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 h-2 w-16 rounded-full" style={{ backgroundColor: cat.color || '#0d9488' }} />
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{cat.nameBn}</h1>
        <p className="text-sm font-semibold text-teal-600">{cat.nameEn}</p>
        {cat.description && <p className="mt-2 text-sm text-slate-500">{cat.description}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/mcq?categorySlug=${cat.slug}`} className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700">
            <Play className="h-4 w-4" /> Practice All {cat._count.questions} MCQs
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        {cat.subcategories.map((sub) => (
          <div key={sub.id}>
            <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-white">{sub.nameBn} — {sub.nameEn}</h2>
            {sub.subjects.map((subj) => (
              <div key={subj.id} className="mb-6">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">{subj.nameEn}</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {subj.topics.map((t) => (
                    <div key={t.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">{t.nameBn}</h4>
                        <p className="text-xs text-slate-500">{t.nameEn}</p>
                        <div className="mt-3 flex gap-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <span>{t._count.questions} MCQs</span>
                          <span>· {t._count.chapters} Chapters</span>
                        </div>
                      </div>
                      <Link
                        href={`/mcq?topicSlug=${t.slug}`}
                        className="mt-4 block rounded-xl bg-slate-100 py-2 text-center text-xs font-bold text-slate-900 hover:bg-teal-600 hover:text-white dark:bg-slate-800 dark:text-white"
                      >
                        Start Topic Practice →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
