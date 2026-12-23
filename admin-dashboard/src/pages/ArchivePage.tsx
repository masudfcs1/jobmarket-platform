import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2, Archive as ArchiveIcon } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

interface ArchivePaper {
  id: string;
  slug: string;
  titleEn: string;
  titleBn?: string;
  examGroup: string;
  year: number;
  durationMinutes: number;
  totalMarks: number;
  totalQuestions: number;
  negativeMark: number;
  isPremium: boolean;
}

export function ArchivePage() {
  const [papers, setPapers] = useState<ArchivePaper[]>([]);
  const [yearFilter, setYearFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    slug: '',
    titleEn: '',
    titleBn: '',
    examGroup: 'BCS',
    year: 2026,
    durationMinutes: 120,
    totalMarks: 200,
    negativeMark: 0.5,
    isPremium: false,
  });

  const load = () => {
    const qs = yearFilter ? `?year=${yearFilter}` : '';
    apiRequest<ArchivePaper[]>(`/archive/papers${qs}`).then((r) => setPapers(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [yearFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/archive/papers', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        year: Number(form.year),
        durationMinutes: Number(form.durationMinutes),
        totalMarks: Number(form.totalMarks),
        negativeMark: Number(form.negativeMark),
      }),
    });
    setOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/archive/papers/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Archive Management (2017–2026+)</h1>
          <p className="text-sm text-slate-500">Manage previous year question papers, PDFs, verified solutions & repeated analytics.</p>
        </div>
        <div className="flex gap-2">
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="">All Years</option>
            {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700">
            <Plus className="h-4 w-4" /> Add Paper
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {papers.map((p) => (
          <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-teal-50 p-2 text-teal-600 dark:bg-teal-950/60"><ArchiveIcon className="h-4 w-4" /></div>
                <div>
                  <Badge tone="blue">{p.year}</Badge> <Badge tone="teal">{p.examGroup}</Badge>
                </div>
              </div>
              <button onClick={() => handleDelete(p.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{p.titleEn}</h3>
            {p.titleBn && <p className="text-xs text-slate-500">{p.titleBn}</p>}
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span>{p.totalMarks} marks</span>
              <span>· {p.durationMinutes} min</span>
              <span>· -{p.negativeMark} neg</span>
              <span>· {p.totalQuestions} MCQs</span>
            </div>
            {p.isPremium && <div className="mt-3"><Badge tone="amber">PREMIUM ARCHIVE</Badge></div>}
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Archive Question Paper">
        <form onSubmit={handleCreate} className="space-y-4">
          <input required placeholder="Slug (e.g. 47th-bcs-2026)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input required placeholder="Paper Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input placeholder="Paper Title (বাংলা)" value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.examGroup} onChange={(e) => setForm({ ...form, examGroup: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'GOVT_JOBS', 'BAR_COUNCIL', 'BJS', 'RAILWAY'].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} placeholder="Minutes" className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input type="number" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })} placeholder="Marks" className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input type="number" step="0.05" value={form.negativeMark} onChange={(e) => setForm({ ...form, negativeMark: Number(e.target.value) })} placeholder="Neg Mark" className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <button type="submit" className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white">Save Archive Paper</button>
        </form>
      </Modal>
    </div>
  );
}
