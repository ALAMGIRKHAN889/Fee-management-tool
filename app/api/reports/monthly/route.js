import { json, route } from '@/lib/server/http';
import { Student } from '@/lib/server/models';
import { paidForMonth, monthSummary, monthYear } from '@/lib/server/fee';

// Is mahine kitni fee jama hui aur kitni baqaya hai.
export const GET = route(async (req) => {
  const { month, year } = monthYear(req.nextUrl.searchParams);
  const [students, paidMap] = await Promise.all([Student.find({}, 'monthlyFee admissionDate isActive').lean(), paidForMonth(month, year)]);
  return json({ month, year, report: monthSummary(students, paidMap, month, year) });
});
