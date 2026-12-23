import { FormEvent, useEffect, useState } from 'react';
import { Eye, Plus, Radio, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

interface ExamItem {
  id: string;
  slug: string;
  titleEn: string;
  titleBn?: string;
  examType: string;
  examGroup: string;
  status: string;
  durationMinutes: number;
  negativeMarkPerWrong: number;
  isPublished: boolean;
  isPremium: boolean;
  _count: { questions: number; attempts: number };
}

interface MonitorData {
  exam: ExamItem;
  liveCount: number;
  submittedCount: number;
  attempts: { id: string; status: string; obtainedMarks: number; accuracy: number; tabSwitchCount: number; user: { name: string; email: string; studentCode?: string } }[];
}

export function ExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [monitor, setMonitor] = useState<MonitorData | null>(null);
  const [form, setForm] = useState({
    slug: `live-exam-${Date.now()}`,
    titleEn: '',
    titleBn: '',
    examType: 'DAILY_LIVE',
    examGroup: 'BCS',
    durationMinutes: 30,
    negativeMarkPerWrong: 0.25,
    isPremium: false,
  });

  const load = () => {
    apiRequest<ExamItem[]>('/exams?includeDrafts=true').then((r) => setExams(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/exams', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        durationMinutes: Number(form.durationMinutes),
        negativeMarkPerWrong: Number(form.negativeMarkPerWrong),
        status: 'LIVE',
        isPublished: true,
      }),
    });
    setCreateOpen(false);
    load();
  };

  const togglePublish = async (exam: ExamItem) => {
    await apiRequest(`/exams/${exam.id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !exam.isPublished }),
    });
    load();
  };

  const openMonitor = async (id: string) => {
    const res = await apiRequest<MonitorData>(`/exams/${id}/monitor`);
    setMonitor(res.data);
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/exams/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Live Exams & Model Tests</h1>
          <p className="text-sm text-slate-500">Schedule exams, configure negative marking, publish & monitor live participants.</p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700">
          <Plus className="h-4 w-4" /> Create Exam
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {exams.map((exam) => (
          <div key={exam.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <Badge tone={exam.status === 'LIVE' ? 'rose' : exam.status === 'SCHEDULED' ? 'blue' : 'slate'}>
                    {exam.status === 'LIVE' && <Radio className="mr-1 h-3 w-3 animate-pulse" />}
                    {exam.status}
                  </Badge>
                  <Badge tone="teal">{exam.examGroup}</Badge>
                  <Badge tone="indigo">{exam.examType}</Badge>
                  {exam.isPremium && <Badge tone="amber">PREMIUM</Badge>}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{exam.titleEn}</h3>
                {exam.titleBn && <p className="text-xs text-slate-500">{exam.titleBn}</p>}
              </div>
              <button onClick={() => handleDelete(exam.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-800/60">
              <div><p className="font-bold text-slate-900 dark:text-white">{exam._count.questions}</p><p className="text-slate-500">MCQs</p></div>
              <div><p className="font-bold text-slate-900 dark:text-white">{exam.durationMinutes}m</p><p className="text-slate-500">Duration</p></div>
              <div><p className="font-bold text-rose-600">-{exam.negativeMarkPerWrong}</p><p className="text-slate-500">Neg Mark</p></div>
              <div><p className="font-bold text-teal-600">{exam._count.attempts}</p><p className="text-slate-500">Attempts</p></div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                onClick={() => togglePublish(exam)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                  exam.isPublished
                    ? 'border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {exam.isPublished ? 'Published (Unpublish)' : 'Publish Now'}
              </button>
              <button
                onClick={() => openMonitor(exam.id)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600"
              >
                <Eye className="h-3.5 w-3.5" /> Monitor Live
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create & Schedule Examination">
        <form onSubmit={handleCreate} className="space-y-4">
          <input required placeholder="Slug (e.g. bcs-47-sprint-249)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input required placeholder="Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input placeholder="Title (বাংলা)" value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              {['DAILY_LIVE', 'WEEKLY', 'MONTHLY', 'FULL_MODEL_TEST', 'GRAND_MODEL_TEST', 'SUBJECT_WISE', 'PREVIOUS_YEAR'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={form.examGroup} onChange={(e) => setForm({ ...form, examGroup: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              {['BCS', 'BANK', 'PRIMARY', 'NTRCA', 'GOVT_JOBS', 'BAR_COUNCIL', 'BJS', 'RAILWAY'].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min={1} value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" placeholder="Duration (min)" />
            <input type="number" step="0.05" min={0} value={form.negativeMarkPerWrong} onChange={(e) => setForm({ ...form, negativeMarkPerWrong: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" placeholder="Negative mark" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isPremium} onChange={(e) => setForm({ ...form, isPremium: e.target.checked })} />
            Premium Exam (requires active subscription)
          </label>
          <button type="submit" className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white hover:bg-teal-700">Create & Publish Exam</button>
        </form>
      </Modal>

      <Modal open={!!monitor} onClose={() => setMonitor(null)} title={`Live Monitor: ${monitor?.exam?.titleEn ?? ''}`} maxWidth="max-w-3xl">
        {monitor && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-950/40">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">Currently In Progress</p>
                <p className="text-2xl font-black text-rose-700 dark:text-rose-300">{monitor.liveCount}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/40">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Submitted & Graded</p>
                <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">{monitor.submittedCount}</p>
              </div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-800">
                  <tr>
                    <th className="px-3 py-2">Student</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Score</th>
                    <th className="px-3 py-2">Accuracy</th>
                    <th className="px-3 py-2">Tab Switches</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {monitor.attempts.map((a) => (
                    <tr key={a.id}>
                      <td className="px-3 py-2 font-semibold">{a.user.name} <span className="text-slate-400">({a.user.studentCode})</span></td>
                      <td className="px-3 py-2"><Badge tone={a.status === 'IN_PROGRESS' ? 'amber' : 'emerald'}>{a.status}</Badge></td>
                      <td className="px-3 py-2 font-bold">{a.obtainedMarks}</td>
                      <td className="px-3 py-2">{a.accuracy}%</td>
                      <td className="px-3 py-2">{a.tabSwitchCount > 0 ? <Badge tone="rose">{a.tabSwitchCount}</Badge> : '0'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
