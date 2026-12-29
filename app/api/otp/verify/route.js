import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Otp } from '@/lib/models';

export async function POST(req) {
  try {
    await connectDB();
    const { mobile, otp } = await req.json();
    if (!mobile || !otp) {
      return NextResponse.json({ error: 'Mobile and OTP are required.' }, { status: 400 });
    }

    const record = await Otp.findOne({ mobile, otp });
    if (!record) {
      return NextResponse.json({ error: 'Invalid OTP.' }, { status: 400 });
    }
    if (record.expiresAt < new Date()) {
      return NextResponse.json({ error: 'OTP expired. Please request a new one.' }, { status: 400 });
    }

    await Otp.deleteMany({ mobile });
    return NextResponse.json({ verified: true, message: 'Mobile number verified!' });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'OTP verification failed' }, { status: 500 });
  }
}
