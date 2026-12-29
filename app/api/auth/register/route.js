import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { signToken } from '@/lib/auth';

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const {
      fullName,
      email,
      mobile,
      city,
      address,
      state,
      password,
      referralCode,
      panNumber,
      aadhaarNumber,
      bankAccount,
      ifscCode,
      panImage,
      aadhaarImage,
      selfieImage,
    } = body;

    if (!fullName || !email || !mobile || !password) {
      return NextResponse.json({ error: 'Full name, email, mobile, and password are required.' }, { status: 400 });
    }

    const existing = await User.findOne({ $or: [{ mobile }, { email: email.toLowerCase() }] });
    if (existing) {
      return NextResponse.json({ error: 'Account already exists with this mobile or email.' }, { status: 409 });
    }

    const userId = 'TXO' + Math.floor(100000 + Math.random() * 900000);
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      userId,
      fullName,
      email,
      mobile,
      city: city || '',
      address: address || '',
      state: state || '',
      passwordHash,
      referralCode: referralCode || '',
      panNumber: panNumber || '',
      aadhaarNumber: aadhaarNumber || '',
      bankAccount: bankAccount || '',
      ifscCode: ifscCode || '',
      panImage: panImage || '',
      aadhaarImage: aadhaarImage || '',
      selfieImage: selfieImage || '',
    });

    const token = signToken({ userId: user.userId, id: user._id.toString(), role: 'user' });
    const res = NextResponse.json({
      message: 'Account created successfully',
      userId: user.userId,
      fullName: user.fullName,
    });
    res.cookies.set('txo_user', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Registration failed' }, { status: 500 });
  }
}
