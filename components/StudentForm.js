'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Check, Phone } from 'lucide-react';
import { api } from '@/lib/api';
import { Q, useRefreshAll } from '@/lib/queries';
import { ErrorBox, Field, ListSkeleton, PageHead, Spinner } from '@/components/ui';
import { toInputDate } from '@/lib/format';

const blank = () => ({ studentName: '', parentName: '', parentWhatsApp: '', className: '', monthlyFee: '', admissionDate: toInputDate(new Date()), isActive: true });

export default function StudentForm({ id }) {
  const router = useRouter();
  const qc = useQueryClient();
  const refreshAll = useRefreshAll();
  const { data: s, error, refetch } = useQuery({ ...Q.student(id), enabled: !!id });
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (f) return;
    if (!id) setF(blank());
    else if (s) setF({ studentName: s.studentName, parentName: s.parentName, parentWhatsApp: s.parentWhatsApp, className: s.className, monthlyFee: s.monthlyFee, admissionDate: toInputDate(s.admissionDate), isActive: s.isActive });
  }, [id, s, f]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (id) await api.put('/students/' + id, f);
      else await api.post('/students', f);
      toast.success(id ? 'Student update ho gaya.' : 'Student add ho gaya.');
      if (id) qc.removeQueries({ queryKey: ['student', id] });
      refreshAll();
      router.push('/students');
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  if (id && error && !s) return <ErrorBox error={error} onRetry={refetch} />;
  if (!f) return <ListSkeleton rows={3} h="h-24" />;

  return (
    <>
      <PageHead title={id ? 'Edit Student' : 'Add Student'} subtitle={id ? 'Student ID change nahi hoti.' : 'Student ID (STU-0001...) khud ban jayegi.'} />
      <motion.form initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="card space-y-4 p-4 md:grid md:max-w-3xl md:grid-cols-2 md:gap-5 md:space-y-0 md:p-6" onSubmit={submit}>
        {id && <Field label="Student ID"><input className="input" value={s?.studentCode || ''} readOnly /></Field>}
        <Field label="Student Name"><input className="input" value={f.studentName} onChange={set('studentName')} maxLength={100} autoComplete="off" required /></Field>
        <Field label="Parent / Father Name"><input className="input" value={f.parentName} onChange={set('parentName')} maxLength={100} autoComplete="off" required /></Field>
        <Field label="Parent WhatsApp Number">
          <div className="relative">
            <Phone size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input className="input pl-11" type="tel" inputMode="tel" value={f.parentWhatsApp} onChange={set('parentWhatsApp')} placeholder="0300 1234567" required />
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3 md:contents">
          <Field label="Class"><input className="input" value={f.className} onChange={set('className')} placeholder="Class 5" maxLength={50} required /></Field>
          <Field label="Monthly Fee"><input className="input" type="number" inputMode="decimal" min="1" step="0.01" value={f.monthlyFee} onChange={set('monthlyFee')} required /></Field>
        </div>
        <Field label="Admission Date"><input className="input" type="date" value={f.admissionDate} onChange={set('admissionDate')} required /></Field>

        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-soft px-4 py-3 select-none md:col-span-2">
          <span className="text-sm font-medium">Active (fee dene wala)</span>
          <span className={'relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 ' + (f.isActive ? 'bg-blue-600' : 'bg-line')}>
            <input type="checkbox" className="sr-only" checked={f.isActive} onChange={set('isActive')} />
            <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={'absolute size-6 rounded-full bg-white shadow ' + (f.isActive ? 'right-0.5' : 'left-0.5')} />
          </span>
        </label>

        <div className="grid grid-cols-3 gap-3 pt-1 md:col-span-2 md:flex md:justify-end">
          <button type="button" className="btn btn-outline h-12 md:w-36" onClick={() => router.back()}>Cancel</button>
          <button className="btn btn-primary col-span-2 h-12 md:w-44" disabled={busy}>{busy ? <Spinner /> : <Check size={18} />}{busy ? 'Saving...' : id ? 'Update' : 'Save'}</button>
        </div>
      </motion.form>
    </>
  );
}
