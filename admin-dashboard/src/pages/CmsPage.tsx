import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

interface CmsItem {
  id: string;
  type: string;
  slug: string;
  titleEn: string;
  titleBn?: string;
  subtitleEn?: string;
  bodyEn?: string;
  isPublished: boolean;
}

export function CmsPage() {
  const [items, setItems] = useState<CmsItem[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'ANNOUNCEMENT', slug: '', titleEn: '', titleBn: '', subtitleEn: '', bodyEn: '' });

  const load = () => {
    apiRequest<CmsItem[]>('/cms?includeDrafts=true').then((r) => setItems(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/cms', { method: 'POST', body: JSON.stringify({ ...form, isPublished: true }) });
    setOpen(false);
    setForm({ type: 'ANNOUNCEMENT', slug: '', titleEn: '', titleBn: '', subtitleEn: '', bodyEn: '' });
    load();
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/cms/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">CMS & Landing Content</h1>
          <p className="text-sm text-slate-500">Manage hero copy, banners, blogs, announcements, FAQs & policy pages.</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white"><Plus className="h-4 w-4" /> New Content</button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div className="flex gap-2">
                <Badge tone="indigo">{item.type}</Badge>
                <Badge tone={item.isPublished ? 'emerald' : 'slate'}>{item.isPublished ? 'Published' : 'Draft'}</Badge>
              </div>
              <button onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{item.titleEn}</h3>
            {item.titleBn && <p className="text-xs text-slate-500">{item.titleBn}</p>}
            {item.bodyEn && <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">{item.bodyEn}</p>}
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create CMS Entry">
        <form onSubmit={handleCreate} className="space-y-4">
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
            {['HERO', 'BANNER', 'ANNOUNCEMENT', 'BLOG', 'NEWS', 'FAQ', 'PAGE'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input required placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input required placeholder="Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input placeholder="Title (বাংলা)" value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <textarea rows={3} placeholder="Body Content" value={form.bodyEn} onChange={(e) => setForm({ ...form, bodyEn: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <button type="submit" className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white">Publish Content</button>
        </form>
      </Modal>
    </div>
  );
}
