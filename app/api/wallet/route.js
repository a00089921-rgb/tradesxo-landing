import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { AppSetting, DepositRequest, User, WithdrawRequest } from '@/lib/models';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const [user, deposits, withdraws, qrSetting, upiSetting, bankSetting] = await Promise.all([
      User.findById(session.id).select('balance fullName'),
      DepositRequest.find({ userId: session.userId }).select('-proofImage').sort({ createdAt: -1 }),
      WithdrawRequest.find({ userId: session.userId }).sort({ createdAt: -1 }),
      AppSetting.findOne({ key: 'payment_qr' }),
      AppSetting.findOne({ key: 'payment_upi' }),
      AppSetting.findOne({ key: 'payment_bank' }),
    ]);

    return NextResponse.json({
      balance: user?.balance ?? 0,
      deposits,
      withdraws,
      qrImage: qrSetting?.value || '',
      upiId: upiSetting?.value || '',
      bankDetails: bankSetting?.value || '',
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { type, amount, utr, proofImage, bankDetails } = await req.json();
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      return NextResponse.json({ error: 'Enter a valid amount.' }, { status: 400 });
    }

    const user = await User.findById(session.id).select('balance fullName');

    if (type === 'deposit') {
      const dep = await DepositRequest.create({
        userId: session.userId,
        fullName: user?.fullName || '',
        amount: amt,
        utr: utr || '',
        proofImage: proofImage || '',
      });
      return NextResponse.json({ message: 'Deposit request submitted! Waiting for Admin approval.', dep });
    }

    if (type === 'withdraw') {
      if ((user?.balance ?? 0) < amt) {
        return NextResponse.json({ error: 'Insufficient balance for withdrawal.' }, { status: 400 });
      }
      const wd = await WithdrawRequest.create({
        userId: session.userId,
        fullName: user?.fullName || '',
        amount: amt,
        bankDetails: bankDetails || '',
      });
      return NextResponse.json({ message: 'Withdrawal request submitted!', wd });
    }

    return NextResponse.json({ error: 'Invalid request type' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
