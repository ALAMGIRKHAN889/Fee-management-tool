import { json, route } from '@/lib/server/http';
import { Student } from '@/lib/server/models';
import { round2, paidForMonth, monthYear, escapeRegex } from '@/lib/server/fee';

// Mahina select karein, us mahine ke sab active students ki list.
export const GET = route(async (req) => {
  const sp = req.nextUrl.searchParams;
  const { month, year } = monthYear(sp);
  const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);

  const filter = { isActive: true, admissionDate: { $lte: monthEnd } };
  const q = (sp.get('q') || '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ studentName: rx }, { studentCode: rx }, { parentName: rx }, { className: rx }];
  }
  const [students, paidMap] = await Promise.all([Student.find(filter).sort({ studentName: 1 }).lean(), paidForMonth(month, year)]);
  const rows = students.map((s) => {
    const paid = paidMap.get(String(s._id)) || 0;
    return { student: s, paid: round2(paid), balance: round2(Math.max(0, s.monthlyFee - paid)) };
  });
  return json({ month, year, rows });
});
