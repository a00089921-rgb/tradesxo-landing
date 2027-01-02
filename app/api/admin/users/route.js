import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { getSession, signToken } from '@/lib/auth';

export async function GET(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (id) {
      const user = await User.findById(id).select('-passwordHash');
      return NextResponse.json({ user });
    }
    const users = await User.find({}).select('-passwordHash -panImage -aadharImage -selfieImage').sort({ createdAt: -1 });
    return NextResponse.json({ users });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { id, kycStatus } = await req.json();
    const user = await User.findByIdAndUpdate(id, { kycStatus }, { new: true }).select('-passwordHash');
    return NextResponse.json({ message: 'KYC status updated', user });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();
    if (body.action === 'create') {
      const { fullName, mobile, email, address, password, panNumber, aadharNumber, bankAccount, ifscCode, balance } = body;
      if (!fullName || !mobile || !password) {
        return NextResponse.json({ error: 'Name, mobile and password are required' }, { status: 400 });
      }
      const existing = await User.findOne({ mobile });
      if (existing) {
        return NextResponse.json({ error: 'Mobile number already exists' }, { status: 400 });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const userId = 'TXO' + Math.floor(100000 + Math.random() * 900000);
      const newUser = await User.create({
        userId,
        fullName,
        mobile,
        email: email || '',
        address: address || '',
        panNumber: panNumber || '',
        aadharNumber: aadharNumber || '',
        bankAccount: bankAccount || '',
        ifscCode: ifscCode || '',
        passwordHash,
        balance: Number(balance) || 0,
        kycStatus: 'Verified',
      });
      return NextResponse.json({ ok: true, user: newUser });
    }
    const { id } = body;
    await User.findByIdAndDelete(id);
    return NextResponse.json({ message: 'User deleted' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await connectDB();
    const body = await req.json();
    if (body.action === 'create') {
      const { fullName, mobile, email, address, password, panNumber, aadharNumber, bankAccount, ifscCode, balance } = body;
      if (!fullName || !mobile || !password) {
        return NextResponse.json({ error: 'Name, mobile and password are required' }, { status: 400 });
      }
      const existing = await User.findOne({ mobile });
      if (existing) {
        return NextResponse.json({ error: 'Mobile number already exists' }, { status: 400 });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const userId = 'TXO' + Math.floor(100000 + Math.random() * 900000);
      const newUser = await User.create({
        userId,
        fullName,
        mobile,
        email: email || '',
        address: address || '',
        panNumber: panNumber || '',
        aadharNumber: aadharNumber || '',
        bankAccount: bankAccount || '',
        ifscCode: ifscCode || '',
        passwordHash,
        balance: Number(balance) || 0,
        kycStatus: 'Verified',
      });
      return NextResponse.json({ ok: true, user: newUser });
    }
    const { id } = body;
    const user = await User.findById(id);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const token = signToken({ id: user._id.toString(), userId: user.userId, mobile: user.mobile, role: 'user' });
    const res = NextResponse.json({ ok: true });
    res.cookies.set('txo_user', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
