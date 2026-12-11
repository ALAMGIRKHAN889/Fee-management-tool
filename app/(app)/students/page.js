'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { UserPlus, Eye, Pencil, Trash2, MessageCircle, Search, Phone } from 'lucide-react';
import { api } from '@/lib/api';
import { useConfig } from '@/app/providers';
import { Q, useDebounced, usePrefetch, useRefreshAll } from '@/lib/queries';
import { Avatar, Confirm, Empty, ErrorBox, Fab, ListSkeleton, PageHead, Segmented, listItem } from '@/components/ui';
import { money } from '@/lib/format';
import { reminderLink, chatLink } from '@/lib/whatsapp';

function StudentsInner() {
  const config = useConfig();
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();
  const refreshAll = useRefreshAll();
  const prefetch = usePrefetch();
  const [q, setQ] = useState(params.get('q') || '');
  const [status, setStatus] = useState(params.get('status') || '');
  const [del, setDel] = useState(null);
  const dq = useDebounced(q);

  useEffect(() => { setQ(params.get('q') || ''); }, [params]);

  const { data: rows, error, isFetching, refetch } = useQuery(Q.students(dq, status));

  const remove = async () => {
    try {
      await api.del('/students/' + del._id);
      // List se foran hata do (server ka intezar kiye bagair)
      qc.setQueriesData({ queryKey: ['students'] }, (old) => (Array.isArray(old) ? old.filter((x) => x._id !== del._id) : old));
      toast.success('Student delete ho gaya.');
      refreshAll();
    } catch (e) { toast.error(e.message); }
    setDel(null);
  };

  const waHref = (s) => (s.summary.due > 0 ? reminderLink(s, s.summary.due, config) : chatLink(s, config));
  const onSearch = (v) => {
    setQ(v);
    router.replace(v ? '/students?q=' + encodeURIComponent(v) : '/students', { scroll: false });
  };

  return (
    <>
      <PageHead title="Students" subtitle={rows ? `${rows.length} students` : 'Sab students ki list'} fetching={isFetching && !!rows}>
        <Link className="btn btn-primary hidden md:inline-flex" href="/students/new"><UserPlus size={17} />Add Student</Link>
      </PageHead>

      <div className="mb-4 space-y-3 md:flex md:items-center md:gap-3 md:space-y-0">
        <div className="relative md:max-w-md md:flex-1">
          <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input className="input pl-11" type="search" enterKeyHint="search" value={q} onChange={(e) => onSearch(e.target.value)} placeholder="Naam, ID, class ya number se search..." />
        </div>
        <div className="md:w-80">
          <Segmented id="st-status" value={status} onChange={setStatus} options={[{ value: '', label: 'Sab' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
        </div>
      </div>

      {error && !rows && <ErrorBox error={error} onRetry={refetch} />}
      {!rows ? (!error && <ListSkeleton h="h-44" grid />) : (
        <>
          {/* ===== Mobile + Tablet: cards ===== */}
          <div className="grid gap-3 md:grid-cols-2 lg:hidden">
            <AnimatePresence initial={false}>
              {rows.map((s, i) => (
                <motion.article key={s._id} layout="position" {...listItem(i)} exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }} className="card p-3.5">
                  <Link href={`/students/${s._id}`} onPointerDown={prefetch(Q.student(s._id))} className="flex items-center gap-3">
                    <Avatar name={s.studentName} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] font-bold">{s.studentName}</div>
                      <div className="mt-0.5 flex items-center gap-2"><span className="chip">{s.studentCode}</span><span className="truncate text-xs text-muted">{s.className}</span></div>
                    </div>
                    {s.isActive ? <span className="badge b-green">Active</span> : <span className="badge b-gray">Inactive</span>}
                  </Link>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-soft px-3 py-2"><div className="text-[11px] text-muted">Monthly Fee</div><div className="truncate text-sm font-bold">{money(s.monthlyFee)}</div></div>
                    <div className="rounded-xl bg-soft px-3 py-2"><div className="text-[11px] text-muted">Due</div><div className={'truncate text-sm font-bold ' + (s.summary.due > 0 ? 'text-red-500' : 'text-green-600')}>{money(s.summary.due)}</div></div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5 text-xs text-muted"><Phone size={13} /><span className="truncate">{s.parentName} · {s.parentWhatsApp}</span></div>
                  <div className="mt-3 flex items-center gap-2">
                    <a className="btn btn-wa h-10 flex-1" target="_blank" rel="noreferrer" href={waHref(s)}><MessageCircle size={17} />WhatsApp</a>
                    <Link className="btn-icon" href={`/students/${s._id}`} onPointerDown={prefetch(Q.student(s._id))} aria-label="Details"><Eye size={18} /></Link>
                    <Link className="btn-icon primary" href={`/students/${s._id}/edit`} onPointerDown={prefetch(Q.student(s._id))} aria-label="Edit"><Pencil size={17} /></Link>
                    <button className="btn-icon danger" onClick={() => setDel(s)} aria-label="Delete"><Trash2 size={17} /></button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
            {!rows.length && <div className="card md:col-span-2"><Empty icon={Search} text="Koi student nahi mila." /></div>}
          </div>

          {/* ===== Laptop: table ===== */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>ID</th><th>Student</th><th>Parent</th><th>WhatsApp</th><th>Class</th>
                    <th className="text-right">Monthly Fee</th><th className="text-right">Due</th><th>Status</th><th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s._id}>
                      <td><span className="chip">{s.studentCode}</span></td>
                      <td><Link href={`/students/${s._id}`} onPointerEnter={prefetch(Q.student(s._id))} className="flex items-center gap-3 font-semibold hover:text-blue-600"><Avatar name={s.studentName} />{s.studentName}</Link></td>
                      <td>{s.parentName}</td>
                      <td className="whitespace-nowrap">{s.parentWhatsApp}</td>
                      <td>{s.className}</td>
                      <td className="text-right whitespace-nowrap">{money(s.monthlyFee)}</td>
                      <td className={'text-right font-semibold whitespace-nowrap ' + (s.summary.due > 0 ? 'text-red-500' : 'text-green-600')}>{money(s.summary.due)}</td>
                      <td>{s.isActive ? <span className="badge b-green">Active</span> : <span className="badge b-gray">Inactive</span>}</td>
                      <td>
                        <div className="flex justify-end gap-1.5">
                          <a className="btn-icon wa size-9" target="_blank" rel="noreferrer" aria-label="WhatsApp" href={waHref(s)}><MessageCircle size={16} /></a>
                          <Link className="btn-icon size-9" href={`/students/${s._id}`} onPointerEnter={prefetch(Q.student(s._id))} aria-label="Details"><Eye size={16} /></Link>
                          <Link className="btn-icon primary size-9" href={`/students/${s._id}/edit`} onPointerEnter={prefetch(Q.student(s._id))} aria-label="Edit"><Pencil size={16} /></Link>
                          <button className="btn-icon danger size-9" onClick={() => setDel(s)} aria-label="Delete"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!rows.length && <Empty icon={Search} text="Koi student nahi mila." />}
          </motion.div>
        </>
      )}

      <Fab href="/students/new" icon={UserPlus} label="Add" />

      <Confirm
        open={!!del}
        title="Student delete karein?"
        message={del ? `${del.studentName} aur iski sab fee records delete ho jayengi. Ye wapas nahi ho sakta.` : ''}
        onConfirm={remove}
        onCancel={() => setDel(null)}
      />
    </>
  );
}

export default function Students() {
  return (
    <Suspense fallback={<ListSkeleton h="h-44" grid />}>
      <StudentsInner />
    </Suspense>
  );
}
