'use client';
import { useState } from 'react';
import { LayoutDashboard, Users, Banknote, BarChart3, MessageCircle, ShieldCheck, Globe, Phone, Mail, Code2, Database, Server, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { PageHead, listItem } from '@/components/ui';
import { DEV } from '@/lib/developer';
import { waLink } from '@/lib/whatsapp';

const features = [
  { icon: LayoutDashboard, t: 'Dashboard', d: 'Total fee, wasool hui fee, due fee, charts aur unpaid students ki follow-up list.' },
  { icon: Users, t: 'Students', d: 'Add, list, update, delete. Har student ka automatic ID (STU-0001...) aur parent ka WhatsApp number.' },
  { icon: Banknote, t: 'Fees', d: 'Mahina select karein, fee likh kar Paid dabayein. Galti ho to Edit ya Delete.' },
  { icon: BarChart3, t: 'Report', d: 'Mahine ka paid aur unpaid ka hisaab.' },
  { icon: MessageCircle, t: 'WhatsApp', d: 'Reminder aur receipt ka message tayyar hokar WhatsApp mein khul jata hai.' },
  { icon: ShieldCheck, t: 'Secure Login', d: 'Admin login ke bagair koi page nahi khulta.' },
];

const skills = [
  { icon: Layers, t: 'Frontend', d: 'Next.js, React, Tailwind CSS, Motion' },
  { icon: Server, t: 'Backend', d: 'Next.js API Routes, Node.js, REST APIs' },
  { icon: Database, t: 'Database', d: 'MongoDB, Mongoose' },
];

export default function About() {
  const [tab, setTab] = useState('app');
  const links = [
    DEV.whatsapp && { href: waLink(DEV.whatsapp, 'Assalam o Alaikum ' + DEV.name + ','), label: 'WhatsApp', icon: MessageCircle, cls: 'bg-[#25D366]' },
    DEV.phone && { href: 'tel:' + DEV.phone, label: 'Call', icon: Phone, cls: 'bg-blue-600' },
    DEV.email && { href: 'mailto:' + DEV.email, label: 'Email', icon: Mail, cls: 'bg-amber-500' },
  ].filter(Boolean);
  return (
    <div>
      <PageHead title="About" subtitle="Project ki tafseel" />

      {/* Mobile tabs: About App | About Developer */}
      <div className="mb-4 grid grid-cols-2 rounded-2xl border border-line bg-surface p-1 md:hidden">
        {[['app', 'About App'], ['dev', 'About Developer']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={'relative rounded-xl py-2.5 text-sm font-semibold transition-colors duration-300 ' + (tab === k ? 'text-white' : 'text-muted')}>
            {tab === k && <motion.span layoutId="about-tab" className="absolute inset-0 rounded-xl bg-blue-600 shadow-lg shadow-blue-600/35" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>

      <div className={(tab === 'app' ? '' : 'hidden ') + 'md:block'}>
      <div className="space-y-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-5 lg:space-y-0">
      <div className="space-y-4 lg:col-span-8">
      <section className="card animate-fade-up p-4 lg:p-6">
        <h3 className="text-lg font-bold text-head">The Harvard Academy - Fee Manager</h3>
        <p className="mt-1.5 text-sm text-muted">Ye academy / tuition center ke liye students ki fee manage karne ka web software hai. Isse students add karna, monthly fee jama karna, baqaya (due) fee dekhna aur parents ko WhatsApp par fee ka message bhejna asaan ho jata hai.</p>
      </section>

      <section className="card divide-y divide-line/70 overflow-hidden animate-fade-up" style={{ animationDelay: '70ms' }}>
        {features.map(({ icon: Icon, t, d }, i) => (
          <motion.div key={t} {...listItem(i)} className="flex gap-3 px-4 py-3.5">
            <span className="inline-flex size-10 flex-none items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white"><Icon size={18} /></span>
            <div className="min-w-0"><div className="font-semibold">{t}</div><div className="text-[13px] text-muted">{d}</div></div>
          </motion.div>
        ))}
      </section>
      </div>

      <div className="space-y-4 lg:col-span-4">
      <section className="card animate-fade-up p-4 lg:p-5" style={{ animationDelay: '140ms' }}>
        <h4 className="mb-1.5 font-semibold text-head">Fee ka hisaab kaise hota hai</h4>
        <p className="text-sm text-muted">Admission ke mahine se aaj ke mahine tak har mahine ki monthly fee banti hai. <b className="text-ink">Due = (mahine x monthly fee) - jama ki hui fee.</b> Ek mahine ki fee kai qiston mein bhi jama ho sakti hai, lekin mahine ki fee se zyada nahi.</p>
      </section>

      <section className="card animate-fade-up p-4 lg:p-5" style={{ animationDelay: '210ms' }}>
        <h4 className="mb-1.5 font-semibold text-head">Technology</h4>
        <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted">
          <li>MongoDB Atlas + Mongoose</li>
          <li>Next.js (App Router + API Routes)</li>
          <li>React + Tailwind CSS + Motion + Chart.js</li>
          <li>TanStack Query (offline cache, fori load)</li>
          <li>Settings sirf admin password se badalti hain</li>
        </ul>
        <div className="mt-3 text-xs text-muted">Version 2.0 · The Harvard Academy</div>
      </section>
      </div>
      </div>
      </div>

      <div className={(tab === 'dev' ? '' : 'hidden ') + 'mt-0 md:mt-4 md:block'}>
        <section className="card animate-fade-up p-4 lg:p-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex size-16 flex-none items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-cyan-500 text-2xl font-bold text-white">{DEV.name.split(' ').map((w) => w[0]).join('')}</span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-head">{DEV.name}</h3>
              <div className="flex items-center gap-1.5 text-sm text-muted"><Code2 size={15} className="text-blue-600" />{DEV.role}</div>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted">Is software ko {DEV.name} ne design aur develop kiya hai. Wo ek Full Stack Developer hain: frontend se le kar backend aur database tak poora project (Next.js + MongoDB) unhon ne khud banaya hai. Kisi naye software, website ya is app mein tabdeeli ke liye neeche diye gaye rabte istemal karein.</p>

          <div className="mt-4 divide-y divide-line/70 overflow-hidden rounded-xl border border-line/70">
            {skills.map(({ icon: Icon, t, d }) => (
              <div key={t} className="flex items-center gap-3 px-3 py-2.5">
                <span className="inline-flex size-9 flex-none items-center justify-center rounded-lg bg-blue-600/10 text-blue-600"><Icon size={17} /></span>
                <div className="min-w-0"><div className="text-sm font-semibold">{t}</div><div className="text-[13px] text-muted">{d}</div></div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {[
              DEV.whatsapp && { icon: MessageCircle, l: 'WhatsApp', v: DEV.whatsapp, cls: 'text-[#25D366] bg-[#25D366]/10' },
              DEV.email && { icon: Mail, l: 'Email', v: DEV.email, cls: 'text-amber-500 bg-amber-500/10' },
              { icon: Globe, l: 'Portfolio', v: DEV.portfolio.replace(/^https?:\/\//, '').replace(/\/$/, ''), cls: 'text-cyan-600 bg-cyan-600/10' },
            ].filter(Boolean).map(({ icon: Icon, l, v, cls }) => (
              <div key={l} className="flex min-w-0 items-center gap-3 rounded-xl border border-line/70 px-3 py-2.5">
                <span className={'inline-flex size-9 flex-none items-center justify-center rounded-lg ' + cls}><Icon size={17} /></span>
                <div className="min-w-0"><div className="text-xs text-muted">{l}</div><div className="truncate text-sm font-semibold select-all">{v}</div></div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a href={DEV.portfolio} target="_blank" rel="noreferrer" className="btn bg-blue-600 text-white shadow-lg shadow-blue-600/30"><Globe size={17} /> View Portfolio</a>
            {links.map(({ href, label, icon: Icon, cls }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className={'btn text-white ' + cls}><Icon size={17} /> {label}</a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
