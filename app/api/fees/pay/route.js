import { z } from 'zod';
import { json, route, body, HttpError } from '@/lib/server/http';
import { Student, Payment } from '@/lib/server/models';
import { round2, MONTHS, money } from '@/lib/server/fee';

const paySchema = z.object({
  studentId: z.string().min(1, 'Student chunein'),
  month: z.coerce.number().int().min(1, 'Mahina galat hai').max(12, 'Mahina galat hai'),
  year: z.coerce.number().int().min(2000, 'Saal galat hai').max(2100, 'Saal galat hai'),
  amount: z.coerce.number({ invalid_type_error: 'Amount likhein' }).positive('Amount 0 se zyada likhein'),
  remarks: z.string().trim().max(200).optional().default(''),
});

export const POST = route(async (req) => {
  const { studentId, month, year, amount, remarks } = paySchema.parse(await body(req));
  const student = await Student.findById(studentId);
  if (!student) throw new HttpError(404, 'Student nahi mila');

  const agg = await Payment.aggregate([
    { $match: { student: student._id, month, year } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const paid = agg[0] ? agg[0].total : 0;
  const remaining = round2(student.monthlyFee - paid);
  if (remaining <= 0) throw new HttpError(400, `${student.studentName} ki ${MONTHS[month]} ${year} ki fee pehle hi mukammal ada hai.`);
  if (amount > remaining) throw new HttpError(400, `Is mahine ki sirf ${money(remaining)} fee baqaya hai. Isse zyada jama nahi ho sakti.`);

  const payment = await Payment.create({ student: student._id, month, year, amount: round2(amount), paymentDate: new Date(), remarks });
  return json({ payment, student, monthBalance: round2(remaining - amount) }, 201);
});
