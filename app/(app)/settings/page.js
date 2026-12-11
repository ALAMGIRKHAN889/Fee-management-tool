'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { MessageCircle, Phone, School, KeyRound, User, Lock, Eye, EyeOff, ShieldCheck, Check, PlugZap } from 'lucide-react';
import { api } from '@/lib/api';
import { Q } from '@/lib/queries';
import { ErrorBox, Field, ListSkeleton, PageHead, Spinner, listItem } from '@/components/ui';

function Toggle({ on, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl bg-soft px-4 py-3 select-none">
      <span className="text-sm font-medium">{label}</span>
      <span className={'relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 ' + (on ? 'bg-green-600' : 'bg-line')}>
        <input type="checkbox" className="sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} />
        <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={'absolute size-6 rounded-full bg-white shadow ' + (on ? 'right-0.5' : 'left-0.5')} />
      </span>
    </label>
  );
}

export default function SettingsPage() {
  const qc = useQueryClient();
  const { data: cfg, error, refetch } = useQuery({ ...Q.config(), staleTime: 0 });
  const [f, setF] = useState(null);
  const [auth, setAuth] = useState({ username: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cfg && !f) setF({ academyName: cfg.academyName, adminWhatsApp: cfg.academyPhone || '', waApiEnabled: cfg.waApiEnabled, waApiPhoneId: cfg.waApiPhoneId, waApiToken: '', clearToken: false });
  }, [cfg, f]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const next = await api.put('/config', { ...f, ...auth });
      qc.setQueryData(['config'], next);
      setF({ ...f, waApiToken: '', clearToken: false });
      setAuth({ username: '', password: '' }); // har dafa naya password maanga jaye
      toast.success('Settings save ho gayin.');
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  if (error && !cfg) return <ErrorBox error={error} onRetry={refetch} />;
  if (!f) return <ListSkeleton rows={3} h="h-32" />;

  return (
    <>
      <PageHead title="Settings" subtitle="WhatsApp messages mein jane wali maloomat." />
      <form onSubmit={save} className="space-y-4 md:grid md:max-w-4xl md:grid-cols-2 md:items-start md:gap-5 md:space-y-0">
        {/* Admin WhatsApp */}
        <motion.section {...listItem(0)} className="card space-y-4 p-4 md:p-5">
          <h3 className="flex items-center gap-2 font-semibold text-head"><MessageCircle size={18} className="text-green-600" />Admin WhatsApp</h3>
          <Field label="Academy Name">
            <div className="relative">
              <School size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
              <input className="input pl-11" value={f.academyName} onChange={set('academyName')} maxLength={100} required />
            </div>
          </Field>
          <Field label="Admin WhatsApp Number">
            <div className="relative">
              <Phone size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
              <input className="input pl-11" type="tel" inputMode="tel" value={f.adminWhatsApp} onChange={set('adminWhatsApp')} placeholder="0300 1234567" />
            </div>
          </Field>
          <div className="rounded-xl bg-green-600/10 px-3.5 py-3 text-[13px] leading-relaxed text-ink">
            Har message ke aakhir mein ye likha jayega:
            <div className="mt-1 font-semibold">{f.academyName || '-'}{f.adminWhatsApp ? <><br />Contact: {f.adminWhatsApp}</> : null}</div>
          </div>
        </motion.section>

        {/* WhatsApp API (optional) */}
        <motion.section {...listItem(1)} className="card space-y-4 p-4 md:p-5">
          <h3 className="flex items-center gap-2 font-semibold text-head">
            <PlugZap size={18} className="text-blue-600" />WhatsApp API <span className="badge b-gray !py-0.5">Optional</span>
          </h3>
          <Toggle label="API on karein" on={f.waApiEnabled} onChange={(v) => setF({ ...f, waApiEnabled: v })} />
          <AnimatePresence initial={false}>
            {f.waApiEnabled && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                <Field label="Phone Number ID">
                  <input className="input" value={f.waApiPhoneId} onChange={set('waApiPhoneId')} placeholder="Meta (WhatsApp Cloud API) se" autoComplete="off" />
                </Field>
                <Field label="Access Token">
                  <div className="relative">
                    <KeyRound size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
                    <input className="input pl-11" type="password" value={f.waApiToken} onChange={set('waApiToken')} autoComplete="off"
                      placeholder={cfg.waApiTokenSet && !f.clearToken ? '•••••• (save hai, badalna ho to likhein)' : 'Token paste karein'} />
                  </div>
                </Field>
              </motion.div>
            )}
          </AnimatePresence>
          {cfg.waApiTokenSet && (
            <label className="flex items-center gap-2 text-[13px] text-muted">
              <input type="checkbox" checked={f.clearToken} onChange={(e) => setF({ ...f, clearToken: e.target.checked, waApiEnabled: e.target.checked ? false : f.waApiEnabled })} />
              Save kiya hua token hata dein
            </label>
          )}
          <p className="text-xs text-muted">API ke bagair bhi sab kaam karta hai: WhatsApp button seedha WhatsApp app kholta hai.</p>
        </motion.section>

        {/* Admin verify */}
        <motion.section {...listItem(2)} className="card space-y-4 border-t-[3px] border-t-amber-500 p-4 md:col-span-2 md:p-5">
          <h3 className="flex items-center gap-2 font-semibold text-head"><ShieldCheck size={18} className="text-amber-500" />Save karne ke liye admin login</h3>
          <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
            <Field label="Admin Username">
              <div className="relative">
                <User size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
                <input className="input pl-11" value={auth.username} onChange={(e) => setAuth({ ...auth, username: e.target.value })} autoComplete="username" autoCapitalize="none" autoCorrect="off" required />
              </div>
            </Field>
            <Field label="Admin Password">
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
                <input className="input px-11" type={showPw ? 'text' : 'password'} value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} autoComplete="current-password" required />
                <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted active:scale-90">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
          </div>
          <motion.button whileTap={{ scale: 0.97 }} className="btn btn-primary h-12 w-full md:ml-auto md:flex md:w-52" disabled={busy}>
            {busy ? <Spinner /> : <Check size={18} />}{busy ? 'Saving...' : 'Save Settings'}
          </motion.button>
        </motion.section>
      </form>
    </>
  );
}
