import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const user = await User.findById(session.id).select('-passwordHash -panImage -aadharImage -selfieImage');
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const body = await req.json();
    const allowed = [
      'fullName',
      'email',
      'mobile',
      'city',
      'address',
      'state',
      'referralCode',
      'panNumber',
      'aadhaarNumber',
      'bankAccount',
      'ifscCode',
      'panImage',
      'aadhaarImage',
      'selfieImage',
    ];
    const updates = {};
    for (const key of allowed) {
      if (body[key] !== undefined) updates[key] = body[key];
    }
    if (body.newPassword && body.newPassword.length >= 6) {
      updates.passwordHash = await bcrypt.hash(body.newPassword, 10);
    }

    const user = await User.findByIdAndUpdate(session.id, updates, { new: true }).select('-passwordHash');
    return NextResponse.json({ message: 'Profile updated', user });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
