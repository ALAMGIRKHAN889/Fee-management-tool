'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { createPortal } from 'react-dom';
import { CheckCircle2, ChevronDown, MessageCircle } from 'lucide-react';
import { initial, MONTHS } from '@/lib/format';

/* Fixed cheezein (sheet, FAB) body mein render hon taake page animation unhe hila na sake */
export function Portal({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? createPortal(children, document.body) : null;
}

export function Avatar({ name, size = 'md' }) {
  const s = size === 'lg' ? 'size-12 text-lg' : 'size-10 text-base';
  return (
    <span className={`inline-flex ${s} flex-none items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-cyan-500 font-bold text-white`}>
      {initial(name)}
    </span>
  );
}

/* Numbers pichli value se nayi value tak ginte hue jaate hain (refresh par bhi smooth) */
export function CountUp({ value, format = (n) => String(n), duration = 0.9 }) {
  const target = Number(value) || 0;
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => format(Math.round(v)));
  const first = useRef(true);
  useEffect(() => {
    const c = animate(mv, target, { duration: first.current ? duration : 0.5, ease: [0.22, 1, 0.36, 1] });
    first.current = false;
    return () => c.stop();
  }, [target, duration, mv]);
  return <motion.span>{text}</motion.span>;
}

export function Spinner({ className = '' }) {
  return <div className={'size-5 animate-spin rounded-full border-[3px] border-current/25 border-t-current ' + className} aria-label="Loading" />;
}

export function ListSkeleton({ rows = 4, h = 'h-28', grid = false }) {
  return (
    <div className={grid ? 'grid gap-3 md:grid-cols-2 lg:grid-cols-1' : 'space-y-3'} aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className={`skeleton ${h}`} style={{ animationDelay: `${i * 80}ms` }} />)}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading">
      <div className="skeleton h-44 !rounded-3xl" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-36" />)}
      </div>
      <div className="skeleton h-64" />
    </div>
  );
}

/* List items ek ke baad ek upar aate hain */
export const listItem = (i) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 10) * 0.035 },
});

export function StatCard({ title, value, format, sub, icon: Icon, color, i = 0 }) {
  return (
    <motion.div
      {...listItem(i)}
      whileTap={{ scale: 0.97 }}
      className="card card-hover min-w-0 border-t-[3px] p-3.5 lg:p-4"
      style={{ borderTopColor: color }}
    >
      <div className="mb-3 flex size-11 items-center justify-center rounded-full text-white shadow-md" style={{ background: color }}>
        <Icon size={21} />
      </div>
      <div className="truncate text-[clamp(1.05rem,5.4vw,1.35rem)] leading-tight font-bold text-ink md:text-xl">
        {format ? <CountUp value={value} format={format} /> : <CountUp value={value} />}
      </div>
      <div className="mt-0.5 truncate text-[13px] text-muted">{title}</div>
      {sub && <div className="truncate text-xs text-muted/80">{sub}</div>}
    </motion.div>
  );
}

export function PageHead({ title, subtitle, children, fetching }) {
  return (
    <div className="mb-4 lg:mb-6 md:flex md:items-center md:justify-between md:gap-4">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[22px] leading-tight font-bold text-head lg:text-[26px]">
          {title}
          <AnimatePresence>
            {fetching && (
              <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} className="text-blue-600">
                <Spinner className="size-4 border-2" />
              </motion.span>
            )}
          </AnimatePresence>
        </h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {children && <div className="mt-3 flex flex-wrap gap-2 empty:hidden md:mt-0">{children}</div>}
    </div>
  );
}

/* Neeche se upar aane wali confirm sheet (mobile par neeche khench kar band ho jati hai) */
export function Confirm({ open, title, message, confirmText = 'Delete', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;
  // Band hote waqt (animation ke dauran) purana text dikhta rahe
  const last = useRef({ title, message });
  if (open) last.current = { title, message };
  useEffect(() => {
    if (!open) return undefined;
    setBusy(false);
    const onKey = (e) => e.key === 'Escape' && cancelRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = async () => {
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); }
  };

  return (
    <Portal>
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] md:items-center md:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            className="w-full max-w-[520px] rounded-t-3xl bg-surface px-5 pt-3 shadow-2xl md:max-w-md md:rounded-3xl md:pt-6"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 600) && onCancel()}
            onClick={(e) => e.stopPropagation()}
            role="dialog" aria-modal="true"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line md:hidden" />
            <h3 className="text-lg font-bold text-head">{last.current.title}</h3>
            <p className="mt-1.5 text-sm text-muted">{last.current.message}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button className="btn btn-outline h-12" onClick={onCancel}>Cancel</button>
              <button className="btn btn-danger h-12" onClick={go} disabled={busy}>{busy ? <Spinner /> : confirmText}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </Portal>
  );
}

export function Select({ children, className = '', ...rest }) {
  return (
    <div className={`relative ${className}`}>
      <select className="input appearance-none pr-10" {...rest}>{children}</select>
      <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted" />
    </div>
  );
}

export function MonthSelect({ value, onChange, className, ...rest }) {
  return (
    <Select className={className} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label="Month" {...rest}>
      {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
    </Select>
  );
}

/* Sab / Active / Inactive — chalti hui pill */
export function Segmented({ value, onChange, options, id = 'seg' }) {
  return (
    <div className="flex gap-1 rounded-xl border border-line bg-surface p-1">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)}
          className={'relative flex h-10 flex-1 items-center justify-center rounded-lg text-[13px] font-semibold transition-colors duration-200 active:scale-95 ' + (value === o.value ? 'text-white' : 'text-muted')}>
          {value === o.value && (
            <motion.span layoutId={id} className="absolute inset-0 rounded-lg bg-blue-600 shadow-md shadow-blue-600/30" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon: Icon, text }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="py-12 text-center text-muted">
      {Icon && <Icon size={34} className="mx-auto mb-2 opacity-60" />}
      <div className="text-sm">{text}</div>
    </motion.div>
  );
}

/* Neeche right mein floating + button (sirf mobile) */
export function Fab({ href, icon: Icon, label }) {
  return (
    <Portal>
    <div className="pointer-events-none fixed inset-x-0 z-40 mx-auto flex max-w-[560px] justify-end px-4 md:hidden" style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 96px)' }}>
      <motion.div className="pointer-events-auto" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.15 }} whileTap={{ scale: 0.88 }}>
        <Link href={href} aria-label={label} className="inline-flex h-14 items-center gap-2 rounded-full bg-blue-600 px-5 font-semibold text-white shadow-xl shadow-blue-600/40">
          <Icon size={22} />{label}
        </Link>
      </motion.div>
    </div>
    </Portal>
  );
}

export function Field({ label, children, className = '' }) {
  return <div className={className}><label className="label">{label}</label>{children}</div>;
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="alert alert-error">
      {error?.message || 'Masla aa gaya'}
      {onRetry && <button className="btn btn-sm btn-outline ml-auto" onClick={onRetry}>Dobara try</button>}
    </div>
  );
}

/* Kamyab payment ke baad WhatsApp receipt ka banner */
export function ReceiptBanner({ href, onClose }) {
  return (
    <AnimatePresence>
      {href && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          className="alert alert-success overflow-hidden"
        >
          <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 15, delay: 0.1 }}><CheckCircle2 size={18} /></motion.span>
          Fee jama ho gayi.
          <a className="btn btn-wa btn-sm ml-auto" target="_blank" rel="noreferrer" href={href} onClick={onClose}><MessageCircle size={15} />WhatsApp receipt</a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
