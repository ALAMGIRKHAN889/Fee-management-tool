import 'server-only';
import mongoose from 'mongoose';

const { Schema } = mongoose;

const studentSchema = new Schema(
  {
    studentCode: { type: String, unique: true, index: true },
    studentName: { type: String, required: true, trim: true, maxlength: 100 },
    parentName: { type: String, required: true, trim: true, maxlength: 100 },
    parentWhatsApp: { type: String, required: true, trim: true, maxlength: 20 },
    className: { type: String, required: true, trim: true, maxlength: 50 },
    monthlyFee: { type: Number, required: true, min: 1 },
    admissionDate: { type: Date, required: true, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const paymentSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2000, max: 2100 },
    amount: { type: Number, required: true, min: 1 },
    paymentDate: { type: Date, required: true, default: Date.now },
    remarks: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true }
);
paymentSchema.index({ student: 1, year: 1, month: 1 });
paymentSchema.index({ year: 1, month: 1 });
paymentSchema.index({ paymentDate: -1, createdAt: -1 });

// STU-0001 jaise codes ke liye atomic counter
const counterSchema = new Schema({ _id: String, seq: { type: Number, default: 0 } });
counterSchema.statics.next = async function next(name) {
  const doc = await this.findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { returnDocument: 'after', upsert: true });
  return doc.seq;
};

// App ki settings (ek hi document, _id: 'app')
const settingSchema = new Schema(
  {
    _id: { type: String, default: 'app' },
    academyName: { type: String, trim: true, maxlength: 100 },
    adminWhatsApp: { type: String, trim: true, maxlength: 20 },
    waApiEnabled: { type: Boolean, default: false },
    waApiPhoneId: { type: String, trim: true, maxlength: 50, default: '' },
    waApiToken: { type: String, trim: true, maxlength: 600, default: '' },
  },
  { timestamps: true }
);

export const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);
export const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
export const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);
export const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);
