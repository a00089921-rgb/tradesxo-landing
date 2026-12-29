import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    city: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    passwordHash: { type: String, required: true },
    referralCode: { type: String, default: '', trim: true },
    panNumber: { type: String, default: '', uppercase: true, trim: true },
    aadhaarNumber: { type: String, default: '', trim: true },
    bankAccount: { type: String, default: '', trim: true },
    ifscCode: { type: String, default: '', uppercase: true, trim: true },
    panImage: { type: String, default: '' },
    aadhaarImage: { type: String, default: '' },
    selfieImage: { type: String, default: '' },
    kycStatus: { type: String, enum: ['Pending', 'Verified', 'Rejected'], default: 'Pending' },
  },
  { timestamps: true }
);

const AdminSchema = new mongoose.Schema(
  {
    adminId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const OtpSchema = new mongoose.Schema({
  mobile: { type: String, required: true, trim: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
});

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
export const Otp = mongoose.models.Otp || mongoose.model('Otp', OtpSchema);
