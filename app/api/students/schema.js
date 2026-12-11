import { z } from 'zod';

export const studentSchema = z.object({
  studentName: z.string().trim().min(1, 'Student ka naam likhein').max(100),
  parentName: z.string().trim().min(1, 'Parent ka naam likhein').max(100),
  parentWhatsApp: z.string().trim().regex(/^[0-9+\s-]{10,16}$/, 'Sahi WhatsApp number likhein (jaise 0300 1234567)'),
  className: z.string().trim().min(1, 'Class likhein').max(50),
  monthlyFee: z.coerce.number({ invalid_type_error: 'Monthly fee likhein' }).min(1, 'Monthly fee 0 se zyada honi chahiye').max(10000000),
  admissionDate: z.coerce.date({ invalid_type_error: 'Admission date sahi likhein' }),
  isActive: z.boolean().optional().default(true),
});
