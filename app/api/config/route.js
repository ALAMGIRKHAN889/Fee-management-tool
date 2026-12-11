import { z } from 'zod';
import { json, route, body } from '@/lib/server/http';
import { Setting } from '@/lib/server/models';
import { requireAdmin } from '@/lib/server/auth';
import { connectDB } from '@/lib/server/db';

// Token kabhi browser ko wapas nahi bheja jata, sirf ye ke set hai ya nahi
function view(s) {
  return {
    academyName: s?.academyName || process.env.ACADEMY_NAME || 'Academy',
    academyPhone: s?.adminWhatsApp ?? process.env.ACADEMY_PHONE ?? '',
    countryCode: process.env.COUNTRY_CODE || '92',
    waApiEnabled: !!s?.waApiEnabled,
    waApiPhoneId: s?.waApiPhoneId || '',
    waApiTokenSet: !!s?.waApiToken,
  };
}

export const GET = route(async () => json(view(await Setting.findById('app').lean())));

const schema = z.object({
  username: z.string().trim().min(1, 'Admin username likhein'),
  password: z.string().min(1, 'Admin password likhein'),
  academyName: z.string().trim().min(1, 'Academy ka naam likhein').max(100),
  adminWhatsApp: z.string().trim().regex(/^([0-9+\s-]{10,16})?$/, 'Sahi WhatsApp number likhein (jaise 0300 1234567)'),
  waApiEnabled: z.boolean().optional().default(false),
  waApiPhoneId: z.string().trim().max(50).optional().default(''),
  waApiToken: z.string().trim().max(600).optional().default(''), // khali = purana token rehne do
  clearToken: z.boolean().optional().default(false),
});

export const PUT = route(async (req) => {
  const d = schema.parse(await body(req));
  await requireAdmin(req, d.username, d.password); // pehle password, phir database
  await connectDB();

  const update = { academyName: d.academyName, adminWhatsApp: d.adminWhatsApp, waApiEnabled: d.waApiEnabled, waApiPhoneId: d.waApiPhoneId };
  if (d.clearToken) update.waApiToken = '';
  else if (d.waApiToken) update.waApiToken = d.waApiToken;

  const current = await Setting.findById('app').lean();
  const tokenAfter = 'waApiToken' in update ? update.waApiToken : current?.waApiToken;
  if (d.waApiEnabled && (!d.waApiPhoneId || !tokenAfter)) {
    return json({ message: 'WhatsApp API on karne ke liye Phone Number ID aur Access Token dono chahiye.' }, 400);
  }

  const s = await Setting.findByIdAndUpdate('app', update, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }).lean();
  return json(view(s));
}, { db: false });
