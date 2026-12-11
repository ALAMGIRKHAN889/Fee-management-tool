'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Users, UserCheck, Wallet, HandCoins, CalendarCheck, AlertCircle, TrendingUp, PieChart, Zap, Receipt, Bell, UserPlus, Banknote, BarChart3, MessageCircle, CalendarDays } from 'lucide-react';
import { useApp, useConfig } from '@/app/providers';
import { Q, usePrefetch, useNow } from '@/lib/queries';
import { StatCard, Avatar, DashboardSkeleton, Empty, ErrorBox, listItem, Spinner } from '@/components/ui';
import { money, monthName, fmtDate } from '@/lib/format';
import { reminderLink } from '@/lib/whatsapp';

// Charts ki library alag se load hoti hai -> pehla page jaldi khulta hai
const chartLoading = () => <div className="skeleton h-full w-full" />;
const CollectionLine = dynamic(() => import('@/components/charts').then((m) => m.CollectionLine), { ssr: false, loading: chartLoading });
const PaidDonut = dynamic(() => import('@/components/charts').then((m) => m.PaidDonut), { ssr: false, loading: chartLoading });

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay },
});

export default function Dashboard() {
  const { theme } = useApp();
  const config = useConfig();
  const prefetch = usePrefetch();
  const now = useNow();
  const { data: d, error, isFetching, refetch } = useQuery(Q.dashboard());

  if (error && !d) return <ErrorBox error={error} onRetry={refetch} />;
  if (!d) return <DashboardSkeleton />;

  const dark = theme === 'dark';
  const m = d.thisMonth;
  const curMonth = monthName((now || new Date()).getMonth() + 1);

  const quick = [
    { href: '/students/new', label: 'Add Student', icon: UserPlus, bg: 'bg-navy' },
    { href: '/fees', label: 'Collect Fee', icon: Banknote, bg: 'bg-green-600' },
    { href: '/students', label: 'All Students', icon: Users, bg: 'bg-blue-600' },
    { href: '/reports', label: 'View Report', icon: BarChart3, bg: 'bg-cyan-500' },
  ];

  return (
    <div className="space-y-5">
      {/* Hero */}
      <motion.section {...fadeUp()} className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0f1d4d] via-navy to-blue-600 p-5 text-white shadow-xl shadow-blue-900/20 md:p-7 lg:p-8">
        <span className="pointer-events-none absolute -top-24 -right-16 size-64 animate-float rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-24 left-16 size-52 animate-float-slow rounded-full bg-cyan-400/20" />
        <div className="relative">
          <h2 className="flex items-center gap-2 text-[clamp(1.35rem,6.4vw,1.75rem)] leading-tight font-bold md:text-[28px] lg:text-[32px]">
            <span>Welcome Back, <span className="text-cyan-300">Admin</span></span>
            {isFetching && <Spinner className="size-4 border-2 text-white/80" />}
          </h2>
          <p className="mt-1.5 text-[14px] leading-snug text-white/85 lg:text-base">Apni academy ki fee aur students ko asaani se manage karein.</p>
          <div className="mt-4 inline-flex max-w-full min-w-64 flex-col gap-2 rounded-2xl bg-white/15 px-4 py-2.5 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-[13px] font-medium"><CalendarDays size={17} />{curMonth}: {m.paidPercent}% fee wasool</div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
              <motion.div className="h-full rounded-full bg-cyan-300" initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, m.paidPercent))}%` }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4 xl:grid-cols-6">
        <StatCard i={0} title="Total Students" value={d.totalStudents} sub="Sab students" icon={Users} color="#2563EB" />
        <StatCard i={1} title="Active Students" value={d.activeStudents} sub="Fee dene wale" icon={UserCheck} color="#16A34A" />
        <StatCard i={2} title="Total Fee" value={d.totalFee} format={money} sub="Ab tak banne wali" icon={Wallet} color="#1e3a8a" />
        <StatCard i={3} title="Collected" value={d.totalCollected} format={money} sub="Ab tak wasool" icon={HandCoins} color="#06B6D4" />
        <StatCard i={4} title="This Month" value={d.thisMonthCollected} format={money} sub="Is mahine ki wasooli" icon={CalendarCheck} color="#F59E0B" />
        <StatCard i={5} title="Due Fee" value={d.totalDue} format={money} sub={`${d.followUps.length} students unpaid`} icon={AlertCircle} color="#EF4444" />
      </section>

      {/* Quick actions */}
      <motion.section {...fadeUp(0.12)}>
        <h3 className="mb-2.5 flex items-center gap-2 font-semibold text-head"><Zap size={18} className="text-blue-600" />Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
          {quick.map(({ href, label, icon: Icon, bg }) => (
            <motion.div key={href} whileTap={{ scale: 0.94 }} whileHover={{ y: -2 }}>
              <Link href={href} className={`${bg} flex items-center gap-2.5 rounded-2xl px-3.5 py-3.5 text-[14px] font-semibold text-white shadow-md`}>
                <Icon size={20} className="flex-none" /><span className="truncate">{label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Charts */}
      <div className="space-y-5 lg:grid lg:grid-cols-3 lg:gap-5 lg:space-y-0">
        <motion.section {...fadeUp(0.16)} className="card p-4 lg:col-span-2 lg:p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-head"><TrendingUp size={18} className="text-blue-600" />Monthly Fee Collection</h3>
          <div className="relative h-52 md:h-64 lg:h-72"><CollectionLine labels={d.chart.labels} values={d.chart.values} dark={dark} /></div>
        </motion.section>

        <motion.section {...fadeUp(0.2)} className="card p-4 lg:p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-head"><PieChart size={18} className="text-blue-600" />{curMonth} Status</h3>
          <div className="md:flex md:items-center md:gap-6 lg:block">
            <div className="relative mx-auto h-44 w-full max-w-[220px] md:mx-0">
              <PaidDonut paid={m.paid} unpaid={m.unpaid} colors={['#2563EB', dark ? '#334155' : '#CBD5E1']} />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <b className="text-2xl">{m.paidPercent}%</b><span className="text-xs text-muted">Paid</span>
              </div>
            </div>
            <div className="mt-3 flex-1 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-blue-600" />Paid</span><b>{money(m.paid)}</b></div>
              <div className="flex justify-between"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: dark ? '#334155' : '#CBD5E1' }} />Unpaid</span><b>{money(m.unpaid)}</b></div>
            </div>
          </div>
        </motion.section>
      </div>

      <div className="space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0">
        {/* Recent payments */}
        <motion.section {...fadeUp(0.24)}>
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-head"><Receipt size={18} className="text-blue-600" />Recent Fee Payments</h3>
            <Link className="text-[13px] font-semibold text-blue-600" href="/fees/history" onPointerEnter={prefetch(Q.history())}>View All</Link>
          </div>
          <div className="card divide-y divide-line/70 overflow-hidden">
            {d.recentPayments.map((p, i) => (
              <motion.div key={p._id} {...listItem(i)} className="flex items-center gap-3 px-3.5 py-3">
                <Avatar name={p.student?.studentName} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{p.student?.studentName}</div>
                  <div className="truncate text-xs text-muted">{p.student?.studentCode} · {monthName(p.month)} {p.year}</div>
                </div>
                <div className="text-right">
                  <span className="badge b-green">{money(p.amount)}</span>
                  <div className="mt-0.5 text-[11px] text-muted">{fmtDate(p.paymentDate)}</div>
                </div>
              </motion.div>
            ))}
            {!d.recentPayments.length && <Empty text="Abhi koi payment nahi." />}
          </div>
        </motion.section>

        {/* Follow-up */}
        <motion.section {...fadeUp(0.28)}>
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold text-head"><Bell size={18} className="text-blue-600" />Follow-up: Unpaid</h3>
            <Link className="text-[13px] font-semibold text-blue-600" href="/fees">View All</Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
            {d.followUps.slice(0, 8).map(({ student: s, summary }, i) => (
              <motion.div key={s._id} {...listItem(i)} className="card flex items-center gap-3 p-3.5">
                <Link href={`/students/${s._id}`} onPointerEnter={prefetch(Q.student(s._id))} className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={s.studentName} />
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{s.studentName}</div>
                    <div className="flex items-center gap-1.5 text-xs text-muted"><span className="truncate">{s.className}</span><span className="badge b-red !px-2 !py-0.5">{money(summary.due)}</span></div>
                  </div>
                </Link>
                <a className="btn-icon wa" target="_blank" rel="noreferrer" href={reminderLink(s, summary.due, config)} aria-label="WhatsApp reminder"><MessageCircle size={18} /></a>
                <Link className="btn btn-primary btn-sm" href={`/students/${s._id}`} onPointerEnter={prefetch(Q.student(s._id))}>Fee Jama</Link>
              </motion.div>
            ))}
            {!d.followUps.length && <div className="card md:col-span-2 lg:col-span-1"><Empty text="Koi unpaid student nahi." /></div>}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
