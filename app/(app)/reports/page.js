'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Wallet, CheckCircle2, AlertCircle, PieChart } from 'lucide-react';
import { useApp } from '@/app/providers';
import { Q } from '@/lib/queries';
import { ErrorBox, ListSkeleton, MonthSelect, PageHead, StatCard } from '@/components/ui';
import { money, monthName } from '@/lib/format';

const PaidDonut = dynamic(() => import('@/components/charts').then((m) => m.PaidDonut), { ssr: false, loading: () => <div className="skeleton h-full w-full" /> });

export default function Reports() {
  const { theme } = useApp();
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const { data, error, isFetching, refetch } = useQuery(Q.report(month, year));
  const r = data?.report;

  return (
    <>
      <PageHead title="Monthly Report" subtitle="Is mahine kitni fee jama hui aur kitni baqaya hai." fetching={isFetching && !!data} />
      <div className="mb-4 grid grid-cols-5 gap-3 md:max-w-sm">
        <MonthSelect className="col-span-3" value={month} onChange={setMonth} />
        <input className="input col-span-2" type="number" inputMode="numeric" min="2000" max="2100" value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Year" />
      </div>
      {error && !data && <ErrorBox error={error} onRetry={refetch} />}
      {!r ? (!error && <ListSkeleton rows={3} h="h-36" />) : (
        <div className="space-y-4 md:grid md:grid-cols-12 md:items-start md:gap-5 md:space-y-0">
          <div className="grid grid-cols-2 gap-3 md:col-span-6 lg:col-span-7 lg:grid-cols-3 lg:gap-4">
            <div className="col-span-2 lg:col-span-1"><StatCard i={0} title="Total Fee" value={r.expected} format={money} sub={`${r.totalStudents} students`} icon={Wallet} color="#2563EB" /></div>
            <StatCard i={1} title="Paid" value={r.paid} format={money} sub={`${r.paidStudents} pura, ${r.partialStudents} adha`} icon={CheckCircle2} color="#16A34A" />
            <StatCard i={2} title="Unpaid" value={r.unpaid} format={money} sub={`${r.unpaidStudents + r.partialStudents} students baqaya`} icon={AlertCircle} color="#EF4444" />
          </div>
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-4 md:col-span-6 lg:col-span-5 lg:p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-head"><PieChart size={18} className="text-blue-600" />{monthName(data.month)} {data.year}</h3>
            <div className="relative mx-auto h-60 max-w-[280px]">
              <PaidDonut paid={r.paid} unpaid={r.unpaid} colors={['#16A34A', '#EF4444']} legend dark={theme === 'dark'} />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
                <b className="text-2xl">{r.paidPercent}%</b><span className="text-xs text-muted">Paid</span>
              </div>
            </div>
          </motion.section>
        </div>
      )}
    </>
  );
}
