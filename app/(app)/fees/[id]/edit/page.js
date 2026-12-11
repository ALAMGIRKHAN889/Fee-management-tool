'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
import { api } from '@/lib/api';
import { Q, useRefreshAll } from '@/lib/queries';
import { ErrorBox, Field, ListSkeleton, MonthSelect, PageHead, Spinner } from '@/components/ui';
import { money, toInputDate } from '@/lib/format';

export default function FeeEdit() {
  const { id } = useParams();
  const router = useRouter();
  const qc = useQueryClient();
  const refreshAll = useRefreshAll();
  const { data: p, error, refetch } = useQuery(Q.payment(id));
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (p && !f) setF({ month: p.month, year: p.year, amount: p.amount, paymentDate: toInputDate(p.paymentDate), remarks: p.remarks || '' });
  }, [p, f]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put('/fees/' + id, f);
      toast.success('Fee record update ho gaya.');
      qc.removeQueries({ queryKey: ['payment', id] });
      refreshAll();
      router.back();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  if (error && !p) return <ErrorBox error={error} onRetry={refetch} />;
  if (!f) return <ListSkeleton rows={2} h="h-40" />;
  return (
    <>
      <PageHead title="Edit Fee" subtitle={`${p.student?.studentName} (${p.student?.studentCode}) · Monthly fee ${money(p.student?.monthlyFee)}`} />
      <motion.form initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card space-y-4 p-4 md:max-w-2xl md:p-6" onSubmit={submit}>
        <div className="grid grid-cols-5 gap-3">
          <Field label="Month" className="col-span-3"><MonthSelect value={f.month} onChange={(month) => setF({ ...f, month })} /></Field>
          <Field label="Year" className="col-span-2"><input className="input" type="number" inputMode="numeric" min="2000" max="2100" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} /></Field>
        </div>
        <Field label="Amount"><input className="input" type="number" inputMode="decimal" min="1" step="0.01" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required /></Field>
        <Field label="Payment Date"><input className="input" type="date" value={f.paymentDate} onChange={(e) => setF({ ...f, paymentDate: e.target.value })} required /></Field>
        <Field label="Remarks"><input className="input" maxLength={200} value={f.remarks} onChange={(e) => setF({ ...f, remarks: e.target.value })} /></Field>
        <div className="grid grid-cols-3 gap-3 pt-1 md:flex md:justify-end">
          <button type="button" className="btn btn-outline h-12 md:w-36" onClick={() => router.back()}>Cancel</button>
          <button className="btn btn-primary col-span-2 h-12 md:w-44" disabled={busy}>{busy ? <Spinner /> : <Check size={18} />}{busy ? 'Saving...' : 'Update'}</button>
        </div>
      </motion.form>
    </>
  );
}
