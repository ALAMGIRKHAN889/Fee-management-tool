'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Pencil, Trash2, MessageCircle, CheckCircle2, MessagesSquare, Phone, GraduationCap, CalendarDays } from 'lucide-react';
import { api } from '@/lib/api';
import { useConfig } from '@/app/providers';
import { Q, usePrefetch, useRefreshAll } from '@/lib/queries';
import { Avatar, Confirm, CountUp, Empty, ErrorBox, ListSkeleton, MonthSelect, ReceiptBanner, Spinner, listItem } from '@/components/ui';
import { money, monthName, fmtDate } from '@/lib/format';
import { reminderLink, receiptLink, chatLink } from '@/lib/whatsapp';

export default function StudentDetails() {
  const { id } = useParams();
  const config = useConfig();
  const qc = useQueryClient();
  const refreshAll = useRefreshAll();
  const prefetch = usePrefetch();
  const { data: s, error, refetch } = useQuery(Q.student(id));
  const [receipt, setReceipt] = useState(null);
  const [del, setDel] = useState(null);
  const [form, setForm] = useState(() => {
    const now = new Date();
    return { month: now.getMonth() + 1, year: now.getFullYear(), amount: '', remarks: '' };
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (s) setForm((f) => (f.amount === '' ? { ...f, amount: s.monthlyFee } : f));
  }, [s]);

  const pay = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.post('/fees/pay', { studentId: id, ...form });
      toast.success(`${money(r.payment.amount)} fee jama ho gayi.`);
      setReceipt(receiptLink(r.student, r.payment, r.monthBalance, config));
      // Naya payment foran list mein dikhao, phir server se poora hisaab
      qc.setQueryData(['student', id], (old) => (old ? { ...old, payments: [r.payment, ...old.payments] } : old));
      setForm((f) => ({ ...f, remarks: '' }));
      refreshAll();
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  const removePayment = async () => {
    try {
      await api.del('/fees/' + del._id);
      qc.setQueryData(['student', id], (old) => (old ? { ...old, payments: old.payments.filter((p) => p._id !== del._id) } : old));
      toast.success('Fee record delete ho gaya.');
      refreshAll();
    } catch (e) { toast.error(e.message); }
    setDel(null);
  };

  if (error && !s) return <ErrorBox error={error} onRetry={refetch} />;
  if (!s) return <ListSkeleton rows={3} h="h-40" />;
  const sum = s.summary;

  return (
    <div className="space-y-4 md:grid md:grid-cols-12 md:items-start md:gap-5 md:space-y-0">
      <div className="md:col-span-12 empty:hidden"><ReceiptBanner href={receipt} onClose={() => setReceipt(null)} /></div>

      {/* Profile */}
      <motion.section {...listItem(0)} className="card p-4 md:col-span-5 lg:p-5">
        <div className="flex items-center gap-3">
          <motion.div initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
            <Avatar name={s.studentName} size="lg" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold text-head">{s.studentName}</div>
            <div className="flex items-center gap-2"><span className="chip">{s.studentCode}</span>{s.isActive ? <span className="badge b-green !py-0.5">Active</span> : <span className="badge b-gray !py-0.5">Inactive</span>}</div>
          </div>
          <Link className="btn-icon primary" href={`/students/${id}/edit`} aria-label="Edit"><Pencil size={17} /></Link>
        </div>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center gap-3"><Phone size={16} className="flex-none text-muted" /><dt className="w-20 flex-none text-muted">Parent</dt><dd className="min-w-0 truncate font-medium">{s.parentName} · {s.parentWhatsApp}</dd></div>
          <div className="flex items-center gap-3"><GraduationCap size={16} className="flex-none text-muted" /><dt className="w-20 flex-none text-muted">Class</dt><dd className="font-medium">{s.className} · {money(s.monthlyFee)}/mahina</dd></div>
          <div className="flex items-center gap-3"><CalendarDays size={16} className="flex-none text-muted" /><dt className="w-20 flex-none text-muted">Admission</dt><dd className="font-medium">{fmtDate(s.admissionDate)}</dd></div>
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <a className="btn btn-wa" target="_blank" rel="noreferrer" href={reminderLink(s, sum.due, config)}><MessageCircle size={17} />Fee Reminder</a>
          <a className="btn btn-outline" target="_blank" rel="noreferrer" href={chatLink(s, config)}><MessagesSquare size={17} />Chat</a>
        </div>
      </motion.section>

      {/* Hisaab + fee jama */}
      <motion.section {...listItem(1)} className="card p-4 md:col-span-7 lg:p-5">
        <h4 className="mb-3 font-semibold text-head">Fee ka hisaab</h4>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="min-w-0 rounded-xl bg-soft px-1.5 py-2.5"><div className="truncate text-[11px] text-muted">Total ({sum.months} mahine)</div><div className="mt-0.5 truncate text-[14px] font-bold"><CountUp value={sum.totalFee} format={money} /></div></div>
          <div className="min-w-0 rounded-xl bg-green-600/10 px-1.5 py-2.5"><div className="text-[11px] text-muted">Paid</div><div className="mt-0.5 truncate text-[14px] font-bold text-green-600"><CountUp value={sum.paid} format={money} /></div></div>
          <div className="min-w-0 rounded-xl bg-red-500/10 px-1.5 py-2.5"><div className="text-[11px] text-muted">Due</div><div className="mt-0.5 truncate text-[14px] font-bold text-red-500"><CountUp value={sum.due} format={money} /></div></div>
        </div>

        <h4 className="mt-5 mb-3 font-semibold text-head">Fee jama karein</h4>
        <form onSubmit={pay} className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
          <div className="grid grid-cols-5 gap-3">
            <MonthSelect className="col-span-3" value={form.month} onChange={(month) => setForm({ ...form, month })} />
            <input className="input col-span-2" type="number" inputMode="numeric" min="2000" max="2100" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} aria-label="Year" />
          </div>
          <input className="input" type="number" inputMode="decimal" min="1" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Amount" aria-label="Amount" required />
          <input className="input" placeholder="Remarks (optional)" maxLength={200} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
          <motion.button whileTap={{ scale: 0.96 }} className="btn btn-success h-12 w-full" disabled={busy}>{busy ? <Spinner /> : <CheckCircle2 size={18} />}{busy ? 'Please wait...' : 'Paid'}</motion.button>
        </form>
      </motion.section>

      {/* History */}
      <motion.section {...listItem(2)} className="md:col-span-12">
        <h4 className="mb-2.5 font-semibold text-head">Payment History</h4>
        <div className="card divide-y divide-line/70 overflow-hidden">
          <AnimatePresence initial={false}>
            {s.payments.map((p) => (
              <motion.div key={p._id} layout="position"
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }} className="overflow-hidden">
                <div className="flex items-center gap-3 px-3.5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{monthName(p.month)} {p.year}</div>
                    <div className="truncate text-xs text-muted">{fmtDate(p.paymentDate)}{p.remarks ? ' · ' + p.remarks : ''}</div>
                  </div>
                  <span className="badge b-green">{money(p.amount)}</span>
                  <Link className="btn-icon primary size-9" href={`/fees/${p._id}/edit`} onPointerDown={prefetch(Q.payment(p._id))} aria-label="Edit"><Pencil size={15} /></Link>
                  <button className="btn-icon danger size-9" onClick={() => setDel(p)} aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {!s.payments.length && <Empty text="Abhi koi fee jama nahi hui." />}
        </div>
      </motion.section>

      <Confirm open={!!del} title="Fee record delete karein?" message={del ? `${monthName(del.month)} ${del.year} ki ${money(del.amount)} wali entry delete ho jayegi.` : ''} onConfirm={removePayment} onCancel={() => setDel(null)} />
    </div>
  );
}
