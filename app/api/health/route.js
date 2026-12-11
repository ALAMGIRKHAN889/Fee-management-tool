import mongoose from 'mongoose';
import { json, route } from '@/lib/server/http';
import { connectDB } from '@/lib/server/db';

export const GET = route(
  async () => {
    try { await connectDB(); } catch { /* neeche db:false dikhega */ }
    return json({ ok: true, db: mongoose.connection.readyState === 1 });
  },
  { db: false }
);
