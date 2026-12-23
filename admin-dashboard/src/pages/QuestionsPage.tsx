import { FormEvent, useEffect, useState } from 'react';
import { Check, Plus, Search, Trash2, Upload, XCircle, Sparkles, Flag } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string;
}

interface Question {
  id: string;
  stemEn: string;
  stemBn?: string;
  correctOptionKey: string;
  difficulty: string;
  status: string;
  examGroup?: string;
  year?: number;
  source?: string;
  isRepeated: boolean;
  appearanceCount: number;
  version: number;
  category: { id: string; nameEn: string };
  options: { optionKey: string; textEn: string; textBn?: string; isCorrect: boolean }[];
}

interface QuestionReport {
  id: string;
  reason: string;
  details?: string;
  status: string;
  question: { stemEn: string; source?: string };
  user: { name: string; email: string };
}

export function QuestionsPage() {
  const [tab, setTab] = useState<'bank' | 'reports'>('bank');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reports, setReports] = useState<QuestionReport[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    categoryId: '',
    stemEn: '',
    stemBn: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOptionKey: 'A',
    explanationEn: '',
    explanationBn: '',
    difficulty: 'MEDIUM',
    examGroup: 'BCS',
    year: 2026,
    source: '',
  });
  const [bulkJson, setBulkJson] = useState('');

  const loadData = () => {
    const qs = new URLSearchParams({ limit: '50' });
    if (search) qs.set('search', search);
    if (statusFilter) qs.set('status', statusFilter);
    apiRequest<Question[]>(`/questions?${qs.toString()}`).then((r) => setQuestions(r.data)).catch(() => {});
    apiRequest<Category[]>('/taxonomy/categories').then((r) => {
      setCategories(r.data);
      if (!form.categoryId && r.data[0]) setForm((f) => ({ ...f, categoryId: r.data[0].id }));
    }).catch(() => {});
    apiRequest<QuestionReport[]>('/questions/reports/all').then((r) => setReports(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, [search, statusFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await apiRequest('/questions', {
        method: 'POST',
        body: JSON.stringify({
          categoryId: form.categoryId,
          stemEn: form.stemEn,
          stemBn: form.stemBn || undefined,
          correctOptionKey: form.correctOptionKey,
          explanationEn: form.explanationEn || undefined,
          explanationBn: form.explanationBn || undefined,
          difficulty: form.difficulty,
          examGroup: form.examGroup,
          year: Number(form.year),
          source: form.source || undefined,
          options: [
            { optionKey: 'A', textEn: form.optionA },
            { optionKey: 'B', textEn: form.optionB },
            { optionKey: 'C', textEn: form.optionC },
            { optionKey: 'D', textEn: form.optionD },
          ],
        }),
      });
      setCreateOpen(false);
      setMessage('✅ Question created successfully (pending verification).');
      loadData();
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : 'Failed to create question'}`);
    }
  };

  const handleBulkImport = async () => {
    setMessage('');
    try {
      const parsed = JSON.parse(bulkJson);
      const res = await apiRequest<{ created: number; skippedDuplicates: number; errors: string[] }>(
        '/questions/bulk-import',
        { method: 'POST', body: JSON.stringify({ questions: Array.isArray(parsed) ? parsed : [parsed] }) },
      );
      setBulkOpen(false);
      setMessage(`✅ Imported ${res.data.created} MCQs, skipped ${res.data.skippedDuplicates} duplicates.`);
      loadData();
    } catch (err) {
      setMessage(`❌ Bulk import error: ${err instanceof Error ? err.message : 'Invalid JSON'}`);
    }
  };

  const handleVerify = async (id: string, status: 'VERIFIED' | 'REJECTED') => {
    await apiRequest(`/questions/${id}/verify`, { method: 'POST', body: JSON.stringify({ status }) });
    loadData();
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/questions/${id}`, { method: 'DELETE' });
    loadData();
  };

  const handleResolveReport = async (id: string, status: 'RESOLVED' | 'DISMISSED') => {
    await apiRequest(`/questions/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolution: `Marked ${status.toLowerCase()} by admin.` }),
    });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Question Bank Management</h1>
          <p className="text-sm text-slate-500">Create, verify, version-track, bulk import & resolve flagged MCQs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setBulkOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Upload className="h-4 w-4" /> Bulk Import JSON
          </button>
          <button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" /> New MCQ
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300">
          {message}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setTab('bank')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'bank' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Question Bank ({questions.length})
        </button>
        <button
          onClick={() => setTab('reports')}
          className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'reports' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Flag className="h-4 w-4" /> Reported Questions ({reports.length})
        </button>
      </div>

      {tab === 'bank' ? (
        <>
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Bengali/English question stem or source..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="PENDING_REVIEW">PENDING_REVIEW</option>
              <option value="DRAFT">DRAFT</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Question</th>
                  <th className="px-4 py-3">Category / Group</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {questions.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="max-w-md px-4 py-3.5">
                      <p className="line-clamp-2 font-semibold text-slate-900 dark:text-white">{q.stemBn || q.stemEn}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Ans: <strong className="text-teal-600">{q.correctOptionKey}</strong> · v{q.version} {q.source ? `· ${q.source}` : ''} {q.isRepeated ? `· Repeated ${q.appearanceCount}x` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-slate-700 dark:text-slate-300">{q.category?.nameEn}</p>
                      <p className="text-slate-500">{q.examGroup ?? '—'} {q.year ?? ''}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={q.difficulty === 'EASY' ? 'emerald' : q.difficulty === 'HARD' ? 'rose' : 'amber'}>
                        {q.difficulty}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={q.status === 'VERIFIED' ? 'emerald' : q.status === 'REJECTED' ? 'rose' : 'amber'}>
                        {q.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {q.status !== 'VERIFIED' && (
                          <button onClick={() => handleVerify(q.id, 'VERIFIED')} title="Verify" className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {q.status !== 'REJECTED' && (
                          <button onClick={() => handleVerify(q.id, 'REJECTED')} title="Reject" className="rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300">
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(q.id)} title="Delete" className="rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No student reports pending review.
            </div>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{r.reason}</p>
                  <p className="text-xs text-slate-500">Question: {r.question.stemEn}</p>
                  <p className="mt-1 text-xs text-slate-400">Reported by {r.user.name} ({r.user.email}) · {r.details}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={r.status === 'OPEN' ? 'amber' : 'emerald'}>{r.status}</Badge>
                  {r.status === 'OPEN' && (
                    <>
                      <button onClick={() => handleResolveReport(r.id, 'RESOLVED')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Resolve</button>
                      <button onClick={() => handleResolveReport(r.id, 'DISMISSED')} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">Dismiss</button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create MCQ Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New MCQ Question">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Category</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn} ({c.nameBn})</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Exam Group</label>
              <select value={form.examGroup} onChange={(e) => setForm({ ...form, examGroup: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
                {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'GOVT_JOBS', 'BAR_COUNCIL', 'BJS', 'RAILWAY'].map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Question Stem (English) *</label>
            <textarea required rows={2} value={form.stemEn} onChange={(e) => setForm({ ...form, stemEn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Question Stem (বাংলা)</label>
            <textarea rows={2} value={form.stemBn} onChange={(e) => setForm({ ...form, stemBn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Option A" value={form.optionA} onChange={(e) => setForm({ ...form, optionA: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input required placeholder="Option B" value={form.optionB} onChange={(e) => setForm({ ...form, optionB: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input required placeholder="Option C" value={form.optionC} onChange={(e) => setForm({ ...form, optionC: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input required placeholder="Option D" value={form.optionD} onChange={(e) => setForm({ ...form, optionD: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select value={form.correctOptionKey} onChange={(e) => setForm({ ...form, correctOptionKey: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              {['A', 'B', 'C', 'D'].map((k) => <option key={k} value={k}>Correct: {k}</option>)}
            </select>
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              {['EASY', 'MEDIUM', 'HARD', 'EXPERT'].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" placeholder="Year" />
          </div>
          <input placeholder="Source (e.g. 46th BCS Preliminary)" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <textarea rows={2} placeholder="Detailed Explanation (English)" value={form.explanationEn} onChange={(e) => setForm({ ...form, explanationEn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <button type="submit" className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white hover:bg-teal-700">
            Save MCQ with Duplicate Check
          </button>
        </form>
      </Modal>

      {/* Bulk Import Modal */}
      <Modal open={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Import MCQs (JSON Array)">
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Paste a JSON array matching the Question DTO. Duplicates are automatically detected and skipped via SHA-256 stem hashing.</span>
          </div>
          <textarea
            rows={10}
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            placeholder={`[{"categoryId":"...","stemEn":"Capital of Bangladesh?","correctOptionKey":"A","options":[{"optionKey":"A","textEn":"Dhaka"},{"optionKey":"B","textEn":"Chattogram"}]}]`}
            className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <button onClick={handleBulkImport} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white hover:bg-teal-700">
            Run Bulk Import
          </button>
        </div>
      </Modal>
    </div>
  );
}
