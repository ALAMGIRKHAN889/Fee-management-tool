import { json, route } from '@/lib/server/http';
import { Student, Payment } from '@/lib/server/models';
import { escapeRegex } from '@/lib/server/fee';

// Bagair search ke sirf taaza payments bhejte hain taake list fori khule
const LIMIT = 300;

export const GET = route(async (req) => {
  const q = (req.nextUrl.searchParams.get('q') || '').trim();
  const filter = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    const ids = await Student.find({ $or: [{ studentName: rx }, { studentCode: rx }] }).distinct('_id');
    filter.student = { $in: ids };
  }
  const payments = await Payment.find(filter)
    .sort({ paymentDate: -1, createdAt: -1 })
    .limit(q ? 0 : LIMIT) // search na ho to sirf taaza payments (tez load); search par sab
    .populate('student', 'studentName studentCode')
    .lean();
  return json(payments);
});
