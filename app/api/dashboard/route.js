import { json, route } from '@/lib/server/http';
import { Student, Payment } from '@/lib/server/models';
import { round2, summary, paidTotals, paidForMonth, monthSummary } from '@/lib/server/fee';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const GET = route(async () => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const start = new Date(year, month - 1 - 5, 1);

  // Sab queries ek saath (parallel) -> jaldi jawab
  const [students, totals, monthPaid, recentAgg, totalAgg, recentPayments] = await Promise.all([
    Student.find({}, 'studentCode studentName parentName parentWhatsApp className monthlyFee admissionDate isActive').lean(),
    paidTotals(),
    paidForMonth(month, year),
    Payment.aggregate([
      { $match: { paymentDate: { $gte: start } } },
      { $project: { amount: 1, y: { $year: { date: '$paymentDate', timezone: process.env.TZ } }, m: { $month: { date: '$paymentDate', timezone: process.env.TZ } } } },
      { $group: { _id: { y: '$y', m: '$m' }, total: { $sum: '$amount' } } },
    ]),
    Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.find().sort({ paymentDate: -1, createdAt: -1 }).limit(5).populate('student', 'studentName studentCode').lean(),
  ]);

  const active = students.filter((s) => s.isActive);
  let totalFee = 0, totalDue = 0;
  const followUps = [];
  for (const s of active) {
    const sum = summary(s, totals.get(String(s._id)));
    totalFee += sum.totalFee;
    totalDue += sum.due;
    if (sum.due > 0) followUps.push({ student: s, summary: sum });
  }
  followUps.sort((a, b) => b.summary.due - a.summary.due);

  const byKey = new Map(recentAgg.map((r) => [`${r._id.y}-${r._id.m}`, r.total]));
  const labels = [], values = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    labels.push(`${MON[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`);
    values.push(round2(byKey.get(`${d.getFullYear()}-${d.getMonth() + 1}`) || 0));
  }

  return json({
    totalStudents: students.length,
    activeStudents: active.length,
    totalFee: round2(totalFee),
    totalCollected: round2(totalAgg[0] ? totalAgg[0].total : 0),
    totalDue: round2(totalDue),
    thisMonthCollected: values[values.length - 1],
    thisMonth: monthSummary(students, monthPaid, month, year),
    chart: { labels, values },
    followUps,
    recentPayments,
  });
});
