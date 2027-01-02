import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { AppSetting, DepositRequest, User, WithdrawRequest } from '@/lib/models';
import { getSession } from '@/lib/auth';

export async function GET(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(req.url);
    const proofId = searchParams.get('proofId');
    if (proofId) {
      const dep = await DepositRequest.findById(proofId).select('proofImage');
      return NextResponse.json({ proofImage: dep?.proofImage || '' });
    }
    const [deposits, withdraws, qrSetting, upiSetting, bankSetting] = await Promise.all([
      DepositRequest.find({}).select('-proofImage').sort({ createdAt: -1 }),
      WithdrawRequest.find({}).sort({ createdAt: -1 }),
      AppSetting.findOne({ key: 'payment_qr' }),
      AppSetting.findOne({ key: 'payment_upi' }),
      AppSetting.findOne({ key: 'payment_bank' }),
    ]);
    return NextResponse.json({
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
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { qrImage, upiId, bankDetails } = await req.json();
    if (qrImage !== undefined) {
      await AppSetting.findOneAndUpdate({ key: 'payment_qr' }, { value: qrImage || '' }, { upsert: true, new: true });
    }
    if (upiId !== undefined) {
      await AppSetting.findOneAndUpdate({ key: 'payment_upi' }, { value: upiId || '' }, { upsert: true, new: true });
    }
    if (bankDetails !== undefined) {
      await AppSetting.findOneAndUpdate({ key: 'payment_bank' }, { value: bankDetails || '' }, { upsert: true, new: true });
    }
    return NextResponse.json({ message: 'Payment details updated!' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { action, id, status, note } = await req.json();

    if (action === 'deposit') {
      const dep = await DepositRequest.findById(id);
      if (!dep || dep.status !== 'Pending') return NextResponse.json({ error: 'Not pending' }, { status: 400 });
      dep.status = status;
      if (note) dep.note = note;
      await dep.save();
      if (status === 'Approved') {
        await User.findOneAndUpdate({ userId: dep.userId }, { $inc: { balance: dep.amount } });
      }
      return NextResponse.json({ message: `Deposit ${status}` });
    }

    if (action === 'withdraw') {
      const wd = await WithdrawRequest.findById(id);
      if (!wd || wd.status !== 'Pending') return NextResponse.json({ error: 'Not pending' }, { status: 400 });
      wd.status = status;
      if (note) wd.note = note;
      await wd.save();
      if (status === 'Approved') {
        const u = await User.findOne({ userId: wd.userId });
        if (u) {
          u.balance = Math.max(0, (u.balance ?? 0) - wd.amount);
          await u.save();
        }
      }
      return NextResponse.json({ message: `Withdrawal ${status}` });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { userId, amount, mode } = await req.json();
    const amt = Number(amount);
    if (!userId || !amt || amt <= 0) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    let u = await User.findOne({ userId }).catch(() => null);
    if (!u) u = await User.findById(userId).catch(() => null);
    if (!u) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    u.balance = mode === 'deduct' ? Math.max(0, (u.balance ?? 0) - amt) : (u.balance ?? 0) + amt;
    await u.save();
    return NextResponse.json({ message: `Balance updated to ₹${u.balance}`, balance: u.balance });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
