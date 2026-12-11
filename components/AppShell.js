'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard, Users, Banknote, BarChart3, Info, Settings, Sun, Moon, ChevronLeft, PanelLeftClose, PanelLeft,
  Search, Calendar, Headset, X, Phone, Mail, Globe, MessageCircle, RefreshCw,
} from 'lucide-react';
import { useApp } from '@/app/providers';
import { Q, useNow } from '@/lib/queries';
import { DEV } from '@/lib/developer';
import { ListSkeleton } from '@/components/ui';
import { waLink } from '@/lib/whatsapp';

const nav = [
  { href: '/', label: 'Home', long: 'Dashboard', icon: LayoutDashboard },
  { href: '/students', label: 'Student', long: 'Students', icon: Users },
  { href: '/fees', label: 'Fee', long: 'Fees', icon: Banknote },
  { href: '/reports', label: 'Report', long: 'Reports', icon: BarChart3 },
  { href: '/about', label: 'About', long: 'About', icon: Info },
];
const tabs = ['', 'students', 'fees', 'reports', 'about'];

function titleFor(pathname) {
  const p = pathname.split('/').filter(Boolean);
  if (!p.length) return 'Dashboard';
  if (p[0] === 'students') {
    if (p.length === 1) return 'Students';
    if (p[1] === 'new') return 'Add Student';
    return p[2] === 'edit' ? 'Edit Student' : 'Student Detail';
  }
  if (p[0] === 'fees') {
    if (p.length === 1) return 'Fees';
    return p[1] === 'history' ? 'Payment History' : 'Edit Fee';
  }
  if (p[0] === 'reports') return 'Report';
  if (p[0] === 'about') return 'About';
  if (p[0] === 'settings') return 'Settings';
  return 'Fee Manager';
}

const tap = () => { try { navigator.vibrate?.(8); } catch { /* ignore */ } };

function ContactMenu() {
  const [open, setOpen] = useState(false);
  const items = [
    DEV.whatsapp && { href: waLink(DEV.whatsapp, 'Assalam o Alaikum ' + DEV.name + ','), label: 'WhatsApp', icon: MessageCircle, cls: 'bg-[#25D366]' },
    DEV.phone && { href: 'tel:' + DEV.phone, label: 'Call', icon: Phone, cls: 'bg-blue-600' },
    DEV.email && { href: 'mailto:' + DEV.email, label: 'Email', icon: Mail, cls: 'bg-amber-500' },
    { href: DEV.portfolio, label: 'Portfolio', icon: Globe, cls: 'bg-cyan-600' },
  ].filter(Boolean);
  return (
    <div className="relative hidden md:block">
      <button onClick={() => setOpen((o) => !o)} aria-label="Contact" className="btn-icon size-11 rounded-2xl"><Headset size={20} /></button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              className="card absolute right-0 top-14 z-50 w-64 origin-top-right p-3 shadow-nav"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <div className="leading-tight"><b className="block text-sm text-head">Contact Developer</b><small className="text-xs text-muted">{DEV.name}</small></div>
                <button onClick={() => setOpen(false)} aria-label="Close" className="text-muted hover:text-head"><X size={18} /></button>
              </div>
              <div className="space-y-1.5">
                {items.map(({ href, label, icon: Icon, cls }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium text-ink transition hover:bg-blue-600/10">
                    <span className={'inline-flex size-9 items-center justify-center rounded-lg text-white ' + cls}><Icon size={17} /></span>{label}
                  </a>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Mobile: upar se neeche khenchne par sab data refresh (app jaisa) */
function usePullToRefresh(onRefresh) {
  const y = useMotionValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    let startY = null;
    let pulling = false;
    const mobile = () => window.matchMedia('(max-width: 767px)').matches;
    const blocked = (el) => el.closest?.('input,select,textarea,[role="dialog"],[data-no-ptr]');
    const onStart = (e) => {
      startY = mobile() && window.scrollY <= 0 && e.touches.length === 1 && !blocked(e.target) && !busy.current ? e.touches[0].clientY : null;
    };
    const onMove = (e) => {
      if (startY == null) return;
      const dy = e.touches[0].clientY - startY;
      if (dy > 0 && window.scrollY <= 0) { pulling = true; y.set(Math.min(120, dy * 0.45)); }
      else if (pulling) { pulling = false; y.set(0); }
    };
    const onEnd = async () => {
      startY = null;
      if (!pulling) return;
      pulling = false;
      if (y.get() >= 64) {
        busy.current = true;
        setRefreshing(true);
        animate(y, 56, { duration: 0.2 });
        tap();
        try { await onRefresh(); } finally {
          busy.current = false;
          setRefreshing(false);
          animate(y, 0, { type: 'spring', stiffness: 300, damping: 30 });
        }
      } else animate(y, 0, { type: 'spring', stiffness: 400, damping: 32 });
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [onRefresh, y]);
  return { y, refreshing };
}

export default function AppShell({ children }) {
  const { theme, toggleTheme } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();
  const now = useNow();
  const [typing, setTyping] = useState(false);
  // Pages ka data phone ke cache se aata hai jo server ke paas nahi, is liye pages mount ke baad hi render hon
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [collapsed, setCollapsed] = useState(false);
  const [q, setQ] = useState('');

  const seg = pathname.split('/').filter(Boolean);
  const isSub = seg.length > 1;
  const idx = tabs.indexOf(seg[0] || ''); // settings jaise page par koi tab active nahi
  const title = titleFor(pathname);

  // Sidebar ki halat yaad rahe
  useEffect(() => {
    try { setCollapsed(localStorage.getItem('sidebar') === 'mini'); } catch { /* ignore */ }
  }, []);
  const toggleSidebar = () => setCollapsed((c) => {
    try { localStorage.setItem('sidebar', c ? 'full' : 'mini'); } catch { /* ignore */ }
    return !c;
  });

  // App khulte hi baqi tabs ka data chupke se pehle se mangwa lo -> har tab foran khule
  useEffect(() => {
    const d = new Date();
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    const run = () => {
      for (const o of [Q.config(), Q.dashboard(), Q.students(), Q.fees(m, y), Q.report(m, y), Q.history()]) qc.prefetchQuery(o);
    };
    const id = 'requestIdleCallback' in window ? window.requestIdleCallback(run, { timeout: 2500 }) : setTimeout(run, 1200);
    return () => ('cancelIdleCallback' in window ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, [qc]);

  // Mobile: keyboard khulne par neeche wala nav chhup jata hai
  useEffect(() => {
    const isField = (el) => el && ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) && el.type !== 'checkbox';
    const onIn = (e) => isField(e.target) && setTyping(true);
    const onOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 60);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => { document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut); };
  }, []);

  // whatsapp:// links naye (khali) Chrome tab mein na khulein -> seedha WhatsApp app
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="whatsapp:"]');
      if (!a) return;
      e.preventDefault();
      window.location.href = a.getAttribute('href');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // iPhone Safari pinch-zoom band
  useEffect(() => {
    const prevent = (e) => e.preventDefault();
    const multi = (e) => e.touches.length > 1 && e.preventDefault();
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, prevent, { passive: false }));
    document.addEventListener('touchmove', multi, { passive: false });
    return () => {
      ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.removeEventListener(t, prevent));
      document.removeEventListener('touchmove', multi);
    };
  }, []);

  const [refreshFn] = useState(() => () => qc.refetchQueries({ type: 'active' }));
  const { y: pullY, refreshing } = usePullToRefresh(refreshFn);
  const pullRotate = useTransform(pullY, [0, 120], [0, 300]);
  const pullOpacity = useTransform(pullY, [0, 40, 64], [0, 0.6, 1]);
  const pullScale = useTransform(pullY, [0, 64], [0.6, 1]);

  const back = () => (window.history.length > 1 ? router.back() : router.push('/' + seg[0]));
  const search = (e) => { e.preventDefault(); router.push('/students?q=' + encodeURIComponent(q.trim())); };
  const today = now?.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' });

  const sideW = collapsed ? 'lg:w-[88px]' : 'lg:w-64';
  const contentML = collapsed ? 'lg:ml-[88px]' : 'lg:ml-64';
  const mini = collapsed; // lg par mini; md par hamesha mini (CSS se)

  return (
    <div className="min-h-dvh bg-app">
      {/* ===== Tablet + Laptop: left sidebar (tablet par icons wali patli rail) ===== */}
      <aside className={'fixed inset-y-0 left-0 z-40 hidden w-[88px] flex-col border-r border-line bg-surface px-3 py-5 transition-[width] duration-300 ease-out md:flex ' + sideW + (mini ? '' : ' lg:px-4')}>
        <div className={'mb-4 flex items-center gap-3 border-b border-line pb-5 ' + (mini ? 'justify-center' : 'lg:px-1 justify-center lg:justify-start')}>
          <Image src="/logo.png" alt="The Harvard Academy" width={52} height={57} priority className="h-12 w-auto flex-none lg:h-14" />
          <div className={'leading-tight ' + (mini ? 'hidden' : 'hidden lg:block')}>
            <b className="block text-[15px] text-head">The Harvard<br />Academy</b>
            <small className="text-xs text-muted">Fee Manager</small>
          </div>
        </div>
        <nav className="flex flex-col gap-1.5">
          {nav.map(({ href, long, icon: Icon }, i) => {
            const active = i === idx;
            return (
              <Link key={href} href={href} title={long}
                className={'relative flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-medium transition-colors duration-200 ' +
                  (mini ? '' : 'lg:flex-row lg:gap-3 lg:px-3.5 lg:py-3 lg:text-[15px] ') +
                  (active ? 'text-white' : 'text-muted hover:bg-blue-600/10 hover:text-blue-600')}>
                {active && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-xl bg-blue-600 shadow-lg shadow-blue-600/35" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <Icon size={20} className="relative" />
                <span className="relative">{long}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          <Link href="/settings" title="Settings"
            className={'relative flex w-full flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-medium transition-colors duration-200 ' + (mini ? '' : 'lg:flex-row lg:gap-3 lg:px-3.5 lg:py-3 lg:text-[15px] ') + (seg[0] === 'settings' ? 'text-white' : 'bg-blue-600/10 text-blue-600 hover:bg-blue-600/20')}>
            {seg[0] === 'settings' && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-xl bg-blue-600 shadow-lg shadow-blue-600/35" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <Settings size={20} className="relative" /> <span className="relative">Settings</span>
          </Link>
          <div className={'pt-3 text-center text-xs text-muted ' + (mini ? '' : 'lg:px-1 lg:text-left')}>v2.0</div>
        </div>
      </aside>

      {/* ===== Content ===== */}
      <div className={'relative mx-auto flex min-h-dvh w-full max-w-[560px] flex-col bg-app md:mx-0 md:ml-[88px] md:w-auto md:max-w-none lg:transition-[margin] lg:duration-300 ' + contentML}>
        <header className="sticky top-0 z-30 border-b border-line/80 bg-app/80 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
          <div className="flex h-16 items-center gap-3 px-4 md:px-6 lg:px-8">
            <button onClick={toggleSidebar} aria-label="Menu" className="btn-icon hidden size-11 !border-blue-600 !bg-blue-600 !text-white lg:inline-flex">
              {collapsed ? <PanelLeft size={21} /> : <PanelLeftClose size={21} />}
            </button>
            <AnimatePresence mode="popLayout" initial={false}>
              {isSub ? (
                <motion.button key="back" onClick={back} aria-label="Back" className="btn-icon size-11"
                  initial={{ opacity: 0, x: -12, scale: 0.8 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -12, scale: 0.8 }}>
                  <ChevronLeft size={22} />
                </motion.button>
              ) : (
                <motion.div key="logo" className="flex-none md:hidden" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                  <Image src="/logo.png" alt="The Harvard Academy" width={41} height={44} priority className="h-11 w-auto" />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="relative min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.h1 key={title} className="truncate text-lg font-bold text-head lg:text-xl"
                  initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.22 }}>
                  {title}
                </motion.h1>
              </AnimatePresence>
            </div>

            <form onSubmit={search} className="relative hidden w-64 md:block lg:w-72">
              <input className="input h-11 rounded-full pr-12 pl-5" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students..." />
              <button type="submit" aria-label="Search" className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:text-blue-600"><Search size={18} /></button>
            </form>
            <div className="hidden items-center gap-2 text-sm font-semibold whitespace-nowrap text-head xl:flex"><Calendar size={17} className="text-blue-600" />{today}</div>

            <ContactMenu />
            <motion.button whileTap={{ scale: 0.85, rotate: -20 }} onClick={toggleTheme} aria-label="Day / Night" className="btn-icon size-11 rounded-2xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} exit={{ rotate: 90, scale: 0 }} transition={{ duration: 0.2 }}>
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <motion.div whileTap={{ scale: 0.85, rotate: 60 }} className="md:hidden">
              <Link href="/settings" aria-label="Settings" className={'btn-icon size-11 rounded-2xl ' + (seg[0] === 'settings' ? '!border-blue-600 !bg-blue-600 !text-white' : '')}><Settings size={20} /></Link>
            </motion.div>
          </div>
        </header>

        {/* Pull-to-refresh nishan (mobile) */}
        <motion.div className="pointer-events-none fixed inset-x-0 z-20 mx-auto flex max-w-[560px] justify-center md:hidden"
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 64px)', y: pullY, opacity: pullOpacity, scale: pullScale }}>
          <div className="-mt-11 flex size-10 items-center justify-center rounded-full border border-line bg-surface text-blue-600 shadow-nav">
            <motion.span style={{ rotate: pullRotate }} className={refreshing ? 'animate-spin' : ''}><RefreshCw size={18} /></motion.span>
          </div>
        </motion.div>

        <main className="w-full flex-1 px-4 pt-4 pb-36 md:px-6 md:pb-10 lg:mx-auto lg:max-w-[1400px] lg:px-8 lg:pt-6">
          {mounted ? children : <ListSkeleton rows={4} h="h-28" />}
        </main>

        <footer className="mt-auto hidden flex-wrap items-center justify-between gap-2 border-t border-line px-8 py-4 text-[13px] text-muted md:flex">
          <span>&copy; {now ? now.getFullYear() : ''} The Harvard Academy. All rights reserved.</span>
          <span>Developed by <a href={DEV.portfolio} target="_blank" rel="noreferrer" className="font-semibold text-blue-600 hover:underline">{DEV.name}</a> · v2.0</span>
        </footer>

        {/* ===== Mobile: floating bottom tab bar ===== */}
        <nav
          className={'fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[560px] px-3 transition-transform duration-300 md:hidden ' + (typing ? 'translate-y-[140%]' : 'translate-y-0')}
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)' }}
          aria-label="Main"
        >
          <div className="grid grid-cols-5 rounded-[28px] border border-line bg-surface/90 p-1.5 shadow-nav backdrop-blur-xl">
            {nav.map(({ href, label, icon: Icon }, i) => {
              const active = i === idx;
              return (
                <Link key={href} href={href} onClick={() => !active && tap()}
                  className={'relative flex flex-col items-center gap-0.5 rounded-[22px] py-2.5 text-[11px] font-semibold transition-colors duration-300 active:scale-90 ' + (active ? 'text-white' : 'text-muted')}>
                  {active && (
                    <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[22px] bg-blue-600 shadow-lg shadow-blue-600/40"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                  )}
                  <motion.span className="relative" animate={{ y: active ? -1 : 0, scale: active ? 1.1 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                    <Icon size={22} />
                  </motion.span>
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
