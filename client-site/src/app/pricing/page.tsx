'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BadgeCheck, CheckCircle2, Tag } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/lib/auth-context';

interface Plan {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  description?: string;
  priceBdt: number;
  durationDays: number;
  features: string[];
  isPopular: boolean;
}

export default function PricingPage() {
  const { user } = useApp();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [gateway, setGateway] = useState<'BKASH' | 'NAGAD' | 'SSLCOMMERZ'>('BKASH');
  const [couponCode, setCouponCode] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiFetch<Plan[]>('/payments/plans').then((r) => setPlans(r.data)).catch(() => {});
  }, []);

  const handleCheckout = async (plan: Plan) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setMessage('');
    try {
      const res = await apiFetch<{ invoiceNumber: string; netAmountBdt: number; status: string }>('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          planId: plan.id,
          gateway,
          couponCode: couponCode || undefined,
          simulateSuccess: true,
        }),
      });
      setMessage(`✅ Payment Confirmed! Invoice ${res.data.invoiceNumber} — ৳${res.data.netAmountBdt} via ${gateway}.`);
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : 'Checkout failed'}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Subscriptions & Packages</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">Upgrade Your Exam Preparation</h1>
        <p className="mt-2 text-sm text-slate-500">Pay seamlessly with bKash, Nagad, or SSLCommerz. Try coupon <strong>LIVE2026</strong> for 20% off!</p>
      </div>

      <div className="mx-auto mb-8 flex max-w-xl flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex gap-1.5">
          {(['BKASH', 'NAGAD', 'SSLCOMMERZ'] as const).map((g) => (
            <button key={g} onClick={() => setGateway(g)} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${gateway === g ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
              {g}
            </button>
          ))}
        </div>
        <div className="relative">
          <Tag className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
          <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Coupon (LIVE2026)" className="w-40 rounded-xl border border-slate-300 py-1.5 pl-8 pr-2 text-xs uppercase dark:border-slate-700 dark:bg-slate-800" />
        </div>
      </div>

      {message && (
        <div className="mx-auto mb-8 flex max-w-2xl items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5" /> {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className={`relative flex flex-col justify-between rounded-3xl border p-7 ${plan.isPopular ? 'border-teal-500 bg-white shadow-xl dark:bg-slate-900' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
            {plan.isPopular && <span className="absolute -top-3 left-6 rounded-full bg-teal-600 px-3 py-1 text-[10px] font-bold uppercase text-white">Best Value</span>}
            <div>
              <h2 className="text-xl font-extrabold">{plan.nameEn}</h2>
              <p className="text-xs text-slate-500">{plan.nameBn}</p>
              <p className="mt-4 text-4xl font-black">৳{plan.priceBdt}<span className="text-sm font-medium text-slate-500"> / {plan.durationDays}d</span></p>
              {plan.description && <p className="mt-2 text-xs text-slate-500">{plan.description}</p>}
              <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {(Array.isArray(plan.features) ? plan.features : []).map((f) => (
                  <li key={f} className="flex items-start gap-2"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {f}</li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => handleCheckout(plan)}
              className={`mt-8 w-full rounded-2xl py-3 text-sm font-bold transition ${plan.isPopular ? 'bg-teal-600 text-white hover:bg-teal-700' : 'bg-slate-900 text-white hover:bg-teal-700 dark:bg-slate-800'}`}
            >
              {plan.priceBdt === 0 ? 'Activate Free Plan' : `Pay with ${gateway}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
