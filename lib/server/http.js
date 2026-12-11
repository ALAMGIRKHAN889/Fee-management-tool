import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { connectDB } from './db';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const NO_STORE = { 'Cache-Control': 'private, no-store' };
export const json = (data, status = 200) => NextResponse.json(data, { status, headers: NO_STORE });

/**
 * Har API route isi wrapper se guzarta hai:
 * DB connect (cached) aur errors ka ek jaisa JSON jawab.
 */
export function route(handler, { db = true } = {}) {
  return async (req, ctx) => {
    try {
      if (db) await connectDB();
      const params = ctx?.params ? await ctx.params : {};
      return await handler(req, { params });
    } catch (err) {
      if (err instanceof ZodError) return json({ message: err.issues.map((i) => i.message).join(', ') }, 400);
      if (err?.name === 'CastError') return json({ message: 'Galat ID' }, 400);
      if (err?.name === 'SyntaxError') return json({ message: 'Galat request' }, 400);
      if (err?.status) return json({ message: err.message }, err.status);
      console.error(err);
      return json({ message: 'Server mein masla aa gaya' }, 500);
    }
  };
}

export async function body(req) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > 100_000) throw new HttpError(413, 'Request bohat bari hai');
  return req.json();
}
