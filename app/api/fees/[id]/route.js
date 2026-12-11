import { z } from 'zod';
import { json, route, body, HttpError } from '@/lib/server/http';
import { Student, Payment } from '@/lib/server/models';
import { round2, money } from '@/lib/server/fee';

const editSchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
  amount: z.coerce.number({ invalid_type_error: 'Amount likhein' }).positive('Amount 0 se zyada likhein'),
  paymentDate: z.coerce.date({ invalid_type_error: 'Payment date sahi likhein' }),
  remarks: z.string().trim().max(200).optional().default(''),
});

export const GET = route(async (req, { params }) => {
  const payment = await Payment.findById(params.id).populate('student').lean();
  if (!payment) throw new HttpError(404, 'Fee record nahi mila');
  return json(payment);
});

// Galti se fee jama ho gayi ho to edit.
export const PUT = route(async (req, { params }) => {
  const data = editSchema.parse(await body(req));
  const payment = await Payment.findById(params.id);
  if (!payment) throw new HttpError(404, 'Fee record nahi mila');
  const student = await Student.findById(payment.student);
  if (!student) throw new HttpError(404, 'Student nahi mila');

  const others = await Payment.aggregate([
    { $match: { student: student._id, month: data.month, year: data.year, _id: { $ne: payment._id } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const remaining = round2(student.monthlyFee - (others[0] ? others[0].total : 0));
  if (data.amount > remaining) throw new HttpError(400, `Is mahine ki zyada se zyada ${money(Math.max(0, remaining))} jama ho sakti hai.`);

  Object.assign(payment, { ...data, amount: round2(data.amount) });
  await payment.save();
  return json(payment);
});

export const DELETE = route(async (req, { params }) => {
  const payment = await Payment.findByIdAndDelete(params.id);
  if (!payment) throw new HttpError(404, 'Fee record nahi mila');
  return json({ ok: true });
});
