'use client';
import { useEffect, useState } from 'react';
import { keepPreviousData, useQueryClient } from '@tanstack/react-query';
import { api } from './api';

const qs = (o) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== '' && v != null) p.set(k, String(v).trim());
  const s = p.toString();
  return s ? '?' + s : '';
};

/**
 * Har screen ka data yahan define hai. Ek hi key = ek hi cache:
 * page dobara khole to data foran dikhta hai, aur background mein taaza ho jata hai.
 */
export const Q = {
  config: () => ({ queryKey: ['config'], queryFn: () => api.get('/config'), staleTime: 60 * 60 * 1000 }),
  dashboard: () => ({ queryKey: ['dashboard'], queryFn: () => api.get('/dashboard') }),
  students: (q = '', status = '') => ({
    queryKey: ['students', { q: q.trim(), status }],
    queryFn: () => api.get('/students' + qs({ q, status })),
    placeholderData: keepPreviousData,
  }),
  student: (id) => ({ queryKey: ['student', id], queryFn: () => api.get('/students/' + id), enabled: !!id }),
  fees: (month, year, q = '') => ({
    queryKey: ['fees', { month, year, q: q.trim() }],
    queryFn: () => api.get('/fees' + qs({ month, year, q })),
    placeholderData: keepPreviousData,
  }),
  history: (q = '') => ({
    queryKey: ['history', q.trim()],
    queryFn: () => api.get('/fees/history' + qs({ q })),
    placeholderData: keepPreviousData,
  }),
  payment: (id) => ({ queryKey: ['payment', id], queryFn: () => api.get('/fees/' + id), enabled: !!id }),
  report: (month, year) => ({
    queryKey: ['report', month, year],
    queryFn: () => api.get(`/reports/monthly?month=${month}&year=${year}`),
    placeholderData: keepPreviousData,
  }),
};

// Kuch bhi save/delete ho to sab screens ka data "purana" mark -> jo screen khuli hai wo foran refresh
export function useRefreshAll() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'config' });
}

// Link par ungli/mouse aate hi data pehle se mangwa lo -> page khulte hi data tayyar
export function usePrefetch() {
  const qc = useQueryClient();
  return (opts) => () => qc.prefetchQuery({ ...opts, staleTime: 20_000 });
}

export function useDebounced(value, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function useNow() {
  // Server aur browser ke waqt ka farq hydration error na de, is liye mount ke baad
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  return now;
}
