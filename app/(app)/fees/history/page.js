'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Pencil, Trash2, Banknote, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { Q, useDebounced, usePrefetch, useRefreshAll } from '@/lib/queries';
import { Confirm, Empty, ErrorBox, ListSkeleton, PageHead, listItem } from '@/components/ui';
import { money, monthName, fmtDate } from '@/lib/format';

export default function History() {
  const qc = useQueryClient();
  const refreshAll = useRefreshAll();
  const prefetch = usePrefetch();
  const [q, setQ] = useState('');
  const dq = useDebounced(q);
  const [del, setDel] = useState(null);
  const { data: rows, error, isFetching, refetch } = useQuery(Q.history(dq));

  const remove = async () => {
    try {
      await api.del('/fees/' + del._id);
      qc.setQueriesData({ queryKey: ['history'] }, (old) => (Array.isArray(old) ? old.filter((x) => x._id !== del._id) : old));
      toast.success('Fee record delete ho gaya.');
      refreshAll();
    } catch (e) { toast.error(e.message); }
    setDel(null);
  };

  return (
    <>
      <PageHead title="Payment History" subtitle={dq.trim() ? 'Galti se fee jama ho gayi ho to Edit ya Delete karein.' : 'Taaza 300 payments. Purani dhoondne ke liye search karein.'} fetching={isFetching && !!rows}>
        <Link className="btn btn-primary btn-sm" href="/fees"><Banknote size={16} />Collect Fee</Link>
      </PageHead>

      <div className="relative mb-4 md:max-w-md">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
        <input className="input pl-11" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Student naam ya ID..." />
      </div>

      {error && !rows && <ErrorBox error={error} onRetry={refetch} />}
      {!rows ? (!error && <ListSkeleton h="h-24" grid />) : (
        <>
          <div className="grid gap-3 md:grid-cols-2 lg:hidden">
            <AnimatePresence initial={false}>
              {rows.map((p, i) => (
                <motion.article key={p._id} layout="position" {...listItem(i)} exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }} className="card p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{p.student?.studentName}</div>
                      <div className="flex items-center gap-2"><span className="chip">{p.student?.studentCode}</span><span className="text-xs text-muted">{monthName(p.month)} {p.year}</span></div>
                    </div>
                    <span className="badge b-green">{money(p.amount)}</span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="min-w-0 flex-1 text-xs text-muted">
                      <div>{fmtDate(p.paymentDate)}</div>
                      {p.remarks && <div className="truncate">{p.remarks}</div>}
                    </div>
                    <Link className="btn-icon primary" href={`/fees/${p._id}/edit`} onPointerDown={prefetch(Q.payment(p._id))} aria-label="Edit"><Pencil size={17} /></Link>
                    <button className="btn-icon danger" onClick={() => setDel(p)} aria-label="Delete"><Trash2 size={17} /></button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
            {!rows.length && <div className="card md:col-span-2"><Empty icon={Search} text="Koi payment nahi mili." /></div>}
          </div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Date</th><th>ID</th><th>Student</th><th>Fee Month</th>
                    <th className="text-right">Amount</th><th>Remarks</th><th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p._id}>
                      <td className="whitespace-nowrap">{fmtDate(p.paymentDate)}</td>
                      <td><span className="chip">{p.student?.studentCode}</span></td>
                      <td className="font-semibold">{p.student?.studentName}</td>
                      <td className="whitespace-nowrap">{monthName(p.month)} {p.year}</td>
                      <td className="text-right"><span className="badge b-green">{money(p.amount)}</span></td>
                      <td className="text-muted">{p.remarks}</td>
                      <td>
                        <div className="flex justify-end gap-1.5">
                          <Link className="btn-icon primary size-9" href={`/fees/${p._id}/edit`} onPointerEnter={prefetch(Q.payment(p._id))} aria-label="Edit"><Pencil size={16} /></Link>
                          <button className="btn-icon danger size-9" onClick={() => setDel(p)} aria-label="Delete"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!rows.length && <Empty icon={Search} text="Koi payment nahi mili." />}
          </motion.div>
        </>
      )}

      <Confirm open={!!del} title="Fee record delete karein?" message={del ? `${del.student?.studentName} ki ${monthName(del.month)} ${del.year} wali ${money(del.amount)} entry delete ho jayegi.` : ''} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
