import { json, route, body, HttpError } from '@/lib/server/http';
import { Student, Payment } from '@/lib/server/models';
import { summary } from '@/lib/server/fee';
import { studentSchema } from '../schema';

export const GET = route(async (req, { params }) => {
  const [student, payments] = await Promise.all([
    Student.findById(params.id).lean(),
    Payment.find({ student: params.id }).sort({ year: -1, month: -1, createdAt: -1 }).lean(),
  ]);
  if (!student) throw new HttpError(404, 'Student nahi mila');
  const paid = payments.reduce((t, p) => t + p.amount, 0);
  return json({ ...student, summary: summary(student, paid), payments });
});

export const PUT = route(async (req, { params }) => {
  const data = studentSchema.parse(await body(req));
  // studentCode kabhi change nahi hota
  const student = await Student.findByIdAndUpdate(params.id, data, { returnDocument: 'after', runValidators: true });
  if (!student) throw new HttpError(404, 'Student nahi mila');
  return json(student);
});

export const DELETE = route(async (req, { params }) => {
  const student = await Student.findByIdAndDelete(params.id);
  if (!student) throw new HttpError(404, 'Student nahi mila');
  await Payment.deleteMany({ student: student._id }); // iski fee records bhi delete
  return json({ ok: true });
});
