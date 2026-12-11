import 'server-only';
import { timingSafeEqual, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { HttpError } from './http';

// Brute-force se bachao: 15 minute mein 10 koshishein (har IP). Serverless par har instance ka apna hisaab hota hai.
const hits = new Map();
function rateLimit(ip, max = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { count: 1, reset: now + windowMs }); return true; }
  h.count += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
  return h.count <= max;
}

const sha = (v) => createHash('sha256').update(String(v)).digest();

// .env se admin password check karta hai. Do tareeqe:
//   ADMIN_PASSWORD="admin123"            (seedha password, sab se aasaan)
//   ADMIN_PASSWORD_HASH="$2b$10$..."      (bcrypt hash)
async function passwordOk(password) {
  // Vercel/.env mein galti se "\$" reh jaye to theek kar do
  const hash = (process.env.ADMIN_PASSWORD_HASH || '').trim().replace(/\\\$/g, '$');
  if (/^\$2[aby]\$\d{2}\$.{53}$/.test(hash) && (await bcrypt.compare(password, hash))) return true;
  if (hash && !/^\$2[aby]\$/.test(hash)) console.warn('ADMIN_PASSWORD_HASH sahi format mein nahi (.env mein $ se pehle \\ lagayein, ya ADMIN_PASSWORD istemal karein).');
  const plain = process.env.ADMIN_PASSWORD;
  if (plain) return timingSafeEqual(sha(password), sha(plain));
  return false;
}

// Settings badalne se pehle admin ka username/password check
export async function requireAdmin(req, username, password) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (!rateLimit(ip)) throw new HttpError(429, 'Bohat zyada koshishein. 15 minute baad dobara try karein.');
  if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
    throw new HttpError(500, 'Server par admin password set nahi. .env.local mein ADMIN_PASSWORD likh kar server restart karein.');
  }
  const adminUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const ok = String(username || '').trim().toLowerCase() === adminUser && (await passwordOk(String(password || '')));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600));
    throw new HttpError(401, 'Admin username ya password galat hai.');
  }
}
