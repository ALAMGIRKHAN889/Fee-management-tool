'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CheckCircle2, MessageCircle, History as HistoryIcon, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { useConfig } from '@/app/providers';
import { Q, useDebounced, usePrefetch, useRefreshAll } from '@/lib/queries';
import { Avatar, Empty, ErrorBox, ListSkeleton, MonthSelect, PageHead, ReceiptBanner, Spinner, listItem } from '@/components/ui';
import { money } from '@/lib/format';
import { reminderLink, receiptLink } from '@/lib/whatsapp';

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

function Balance({ r }) {
  const cls = r.balance <= 0 ? 'b-green' : r.paid > 0 ? 'b-orange' : 'b-red';
  return (
    <motion.span key={r.balance} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }} className={'badge ' + cls}>
      {r.balance <= 0 ? 'Paid' : money(r.balance)}
    </motion.span>
  );
}

export default function Fees() {
  const config = useConfig();
  const qc = useQueryClient();
  const refreshAll = useRefreshAll();
  const prefetch = usePrefetch();
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [q, setQ] = useState('');
  const dq = useDebounced(q);
  const [amounts, setAmounts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const opts = Q.fees(month, year, dq);
  const { data, error, isFetching, refetch } = useQuery(opts);

  const pay = async (row) => {
    const sid = row.student._id;
    const amount = amounts[sid] ?? row.balance;
    setBusyId(sid);
    try {
      const r = await api.post('/fees/pay', { studentId: sid, month, year, amount });
      // Row ko foran "Paid" dikhao — server ka intezar nahi
      qc.setQueryData(opts.queryKey, (old) => old && {
        ...old,
        rows: old.rows.map((x) => (x.student._id === sid ? { ...x, paid: round2(x.paid + r.payment.amount), balance: r.monthBalance } : x)),
      });
      setAmounts((a) => { const n = { ...a }; delete n[sid]; return n; });
      toast.success(`${row.student.studentName} ki ${money(r.payment.amount)} fee jama ho gayi.`);
      setReceipt(receiptLink(r.student, r.payment, r.monthBalance, config));
      refreshAll();
    } catch (e) { toast.error(e.message); }
    setBusyId(null);
  };

  const amountInput = (r, cls) => (
    <input className={'input ' + cls} type="number" inputMode="decimal" min="1" max={r.balance} step="0.01" aria-label="Amount"
      value={amounts[r.student._id] ?? r.balance} onChange={(e) => setAmounts({ ...amounts, [r.student._id]: e.target.value })} />
  );

  return (
    <>
      <PageHead title="Fees" subtitle="Mahina select karein, fee likhein aur Paid dabayein." fetching={isFetching && !!data}>
        <Link className="btn btn-outline btn-sm md:h-11 md:px-4 md:text-sm" href="/fees/history" onPointerEnter={prefetch(Q.history())}><HistoryIcon size={16} />Payment History / Edit</Link>
      </PageHead>

      <ReceiptBanner href={receipt} onClose={() => setReceipt(null)} />

      <div className="mb-4 space-y-3 md:flex md:items-center md:gap-3 md:space-y-0">
        <div className="grid grid-cols-5 gap-3 md:w-80">
          <MonthSelect className="col-span-3" value={month} onChange={setMonth} />
          <input className="input col-span-2" type="number" inputMode="numeric" min="2000" max="2100" value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Year" />
        </div>
        <div className="relative md:max-w-md md:flex-1">
          <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input className="input pl-11" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Student search..." />
        </div>
      </div>

      {error && !data && <ErrorBox error={error} onRetry={refetch} />}
      {!data ? (!error && <ListSkeleton h="h-36" grid />) : (
        <>
          {/* ===== Mobile + Tablet: cards ===== */}
          <div className="grid gap-3 md:grid-cols-2 lg:hidden">
            {data.rows.map((r, i) => {
              const s = r.student;
              return (
                <motion.article key={s._id} {...listItem(i)} className="card p-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.studentName} />
                    <Link href={`/students/${s._id}`} onPointerDown={prefetch(Q.student(s._id))} className="min-w-0 flex-1">
                      <div className="truncate font-bold">{s.studentName}</div>
                      <div className="flex items-center gap-2"><span className="chip">{s.studentCode}</span><span className="truncate text-xs text-muted">{s.className}</span></div>
                    </Link>
                    <Balance r={r} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-soft px-3 py-2"><div className="text-[11px] text-muted">Fee</div><div className="truncate text-sm font-bold">{money(s.monthlyFee)}</div></div>
                    <div className="rounded-xl bg-soft px-3 py-2"><div className="text-[11px] text-muted">Paid</div><div className="truncate text-sm font-bold">{money(r.paid)}</div></div>
                  </div>
                  {r.balance > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      {amountInput(r, 'h-11 min-w-0 flex-1')}
                      <motion.button whileTap={{ scale: 0.92 }} className="btn btn-success flex-none" disabled={busyId === s._id} onClick={() => pay(r)}>
                        {busyId === s._id ? <Spinner /> : <CheckCircle2 size={17} />}Paid
                      </motion.button>
                      <a className="btn-icon wa size-11" target="_blank" rel="noreferrer" aria-label="WhatsApp reminder" href={reminderLink(s, r.balance, config)}><MessageCircle size={18} /></a>
                    </div>
                  )}
                </motion.article>
              );
            })}
            {!data.rows.length && <div className="card md:col-span-2"><Empty icon={Search} text="Is mahine ke liye koi student nahi." /></div>}
          </div>

          {/* ===== Laptop: table ===== */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>ID</th><th>Student</th><th>Class</th>
                    <th className="text-right">Fee</th><th className="text-right">Paid</th><th className="text-right">Balance</th>
                    <th>Fee jama karein</th><th />
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r) => {
                    const s = r.student;
                    return (
                      <tr key={s._id}>
                        <td><span className="chip">{s.studentCode}</span></td>
                        <td><Link href={`/students/${s._id}`} onPointerEnter={prefetch(Q.student(s._id))} className="flex items-center gap-3 font-semibold hover:text-blue-600"><Avatar name={s.studentName} />{s.studentName}</Link></td>
                        <td>{s.className}</td>
                        <td className="text-right whitespace-nowrap">{money(s.monthlyFee)}</td>
                        <td className="text-right whitespace-nowrap">{money(r.paid)}</td>
                        <td className="text-right"><Balance r={r} /></td>
                        <td>
                          {r.balance > 0 && (
                            <div className="flex items-center gap-2">
                              {amountInput(r, 'h-10 w-32')}
                              <button className="btn btn-success btn-sm h-10" disabled={busyId === s._id} onClick={() => pay(r)}>{busyId === s._id ? <Spinner className="size-4" /> : <CheckCircle2 size={16} />}Paid</button>
                            </div>
                          )}
                        </td>
                        <td className="text-right">
                          {r.balance > 0 && <a className="btn-icon wa ml-auto size-9" target="_blank" rel="noreferrer" aria-label="WhatsApp reminder" href={reminderLink(s, r.balance, config)}><MessageCircle size={16} /></a>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {!data.rows.length && <Empty icon={Search} text="Is mahine ke liye koi student nahi." />}
          </motion.div>
        </>
      )}
    </>
  );
}
