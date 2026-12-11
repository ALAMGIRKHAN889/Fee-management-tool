import { json, route, body } from '@/lib/server/http';
import { Student, Counter } from '@/lib/server/models';
import { summary, paidTotals, escapeRegex } from '@/lib/server/fee';
import { studentSchema } from './schema';

export const GET = route(async (req) => {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get('q') || '').trim();
  const status = sp.get('status');
  const filter = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ studentName: rx }, { parentName: rx }, { studentCode: rx }, { className: rx }, { parentWhatsApp: rx }];
  }
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  const [students, totals] = await Promise.all([Student.find(filter).sort({ studentName: 1 }).lean(), paidTotals()]);
  return json(students.map((s) => ({ ...s, summary: summary(s, totals.get(String(s._id))) })));
});

export const POST = route(async (req) => {
  const data = studentSchema.parse(await body(req));
  const seq = await Counter.next('student');
  const student = await Student.create({ ...data, studentCode: 'STU-' + String(seq).padStart(4, '0') });
  return json(student, 201);
});
