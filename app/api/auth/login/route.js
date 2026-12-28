import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { signToken } from '@/lib/auth';

export async function POST(req) {
  try {
    await connectDB();
    const { identifier, password } = await req.json();
    if (!identifier || !password) {
      return NextResponse.json({ error: 'User ID / Mobile and Password are required.' }, { status: 400 });
    }

    const user = await User.findOne({
      $or: [
        { userId: identifier.trim() },
        { mobile: identifier.trim() },
        { email: identifier.trim().toLowerCase() },
      ],
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const token = signToken({ userId: user.userId, id: user._id.toString(), role: 'user' });
    const res = NextResponse.json({ message: 'Login successful', userId: user.userId });
    res.cookies.set('txo_user', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Login failed' }, { status: 500 });
  }
}
