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
    balance: { type: Number, default: 0 },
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

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    symbol: { type: String, required: true },
    side: { type: String, enum: ['BUY', 'SELL'], required: true },
    qty: { type: Number, required: true },
    price: { type: Number, required: true },
    status: { type: String, default: 'Executed' },
  },
  { timestamps: true }
);

const PositionSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    symbol: { type: String, required: true },
    side: { type: String, enum: ['BUY', 'SELL'], required: true },
    qty: { type: Number, required: true },
    entryPrice: { type: Number, required: true },
    exitPrice: { type: Number, default: 0 },
    pnl: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Closed'], default: 'Active' },
  },
  { timestamps: true }
);

const DepositRequestSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    fullName: { type: String, default: '' },
    amount: { type: Number, required: true },
    utr: { type: String, default: '' },
    proofImage: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

const WithdrawRequestSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    fullName: { type: String, default: '' },
    amount: { type: Number, required: true },
    bankDetails: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

const AppSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, default: '' },
});

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
export const Otp = mongoose.models.Otp || mongoose.model('Otp', OtpSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const Position = mongoose.models.Position || mongoose.model('Position', PositionSchema);
export const DepositRequest = mongoose.models.DepositRequest || mongoose.model('DepositRequest', DepositRequestSchema);
export const WithdrawRequest = mongoose.models.WithdrawRequest || mongoose.model('WithdrawRequest', WithdrawRequestSchema);
export const AppSetting = mongoose.models.AppSetting || mongoose.model('AppSetting', AppSettingSchema);
