import { FormEvent, useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';

interface Transaction {
  id: string;
  invoiceNumber: string;
  gateway: string;
  amountBdt: number;
  discountBdt: number;
  netAmountBdt: number;
  status: string;
  gatewayTxnId?: string;
  user: { name: string; email: string };
  plan: { nameEn: string; code: string };
}

interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscountBdt?: number;
  usedCount: number;
  isActive: boolean;
}

export function PaymentsPage() {
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState('');
  const [percent, setPercent] = useState(15);

  const load = () => {
    apiRequest<Transaction[]>('/payments/transactions').then((r) => setTxns(r.data)).catch(() => {});
    apiRequest<Coupon[]>('/payments/coupons').then((r) => setCoupons(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const verifyTxn = async (id: string, status: 'PAID' | 'FAILED') => {
    await apiRequest(`/payments/transactions/${id}/verify`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  const addCoupon = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/payments/coupons', { method: 'POST', body: JSON.stringify({ code, discountPercent: Number(percent) }) });
    setCode('');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Subscriptions, Payments & Coupons</h1>
        <p className="text-sm text-slate-500">Verify bKash, Nagad & SSLCommerz invoices and manage discount campaigns.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Gateway</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {txns.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-mono text-xs font-bold">{t.invoiceNumber}</td>
                <td className="px-4 py-3">{t.user.name}</td>
                <td className="px-4 py-3 text-xs">{t.plan.nameEn}</td>
                <td className="px-4 py-3"><Badge tone="indigo">{t.gateway}</Badge></td>
                <td className="px-4 py-3 font-bold">৳{t.netAmountBdt}</td>
                <td className="px-4 py-3"><Badge tone={t.status === 'PAID' ? 'emerald' : 'amber'}>{t.status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  {t.status !== 'PAID' && (
                    <button onClick={() => verifyTxn(t.id, 'PAID')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                      <Check className="h-3.5 w-3.5" /> Verify Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-bold">Coupons & Discounts</h2>
        <form onSubmit={addCoupon} className="mb-4 flex flex-wrap gap-2">
          <input required placeholder="Code (e.g. BCS47)" value={code} onChange={(e) => setCode(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase dark:border-slate-700 dark:bg-slate-800" />
          <input required type="number" min={1} max={100} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" placeholder="% Off" />
          <button type="submit" className="flex items-center gap-1 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add Coupon</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {coupons.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 px-4 py-2 text-xs dark:border-slate-700">
              <strong className="text-teal-600">{c.code}</strong> · {c.discountPercent}% off · Used {c.usedCount}x
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
