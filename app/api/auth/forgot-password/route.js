import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { Otp, User } from '@/lib/models';

export async function POST(req) {
  try {
    await connectDB();
    const { action, mobile, otp, newPassword } = await req.json();

    if (!mobile || mobile.length !== 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const user = await User.findOne({ mobile });
    if (!user) {
      return NextResponse.json({ error: 'No account found with this mobile number.' }, { status: 404 });
    }

    if (action === 'send') {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
      await Otp.deleteMany({ mobile });
      await Otp.create({ mobile, otp: code, expiresAt });

      const apiKey = process.env.TWOFACTOR_API_KEY || 'bb7bd662-0379-11f2-a936-0200cd936042';
      const res = await fetch(`https://2factor.in/API/V1/${apiKey}/SMS/+91${mobile}/${code}/TRADESXO_OTP`);
      const data = await res.json();
      if (data.Status !== 'Success') {
        return NextResponse.json({ error: data.Details || 'Failed to send OTP' }, { status: 500 });
      }
      return NextResponse.json({ message: 'You will receive a phone call with your 6-digit OTP shortly.' });
    }

    if (action === 'verify') {
      const record = await Otp.findOne({ mobile, otp });
      if (!record || record.expiresAt < new Date()) {
        return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
      }
      return NextResponse.json({ verified: true, message: '✓ OTP verified! Enter your new password.' });
    }

    if (action === 'reset') {
      if (!otp || !newPassword || newPassword.length < 6) {
        return NextResponse.json({ error: 'Enter OTP and a new password (min 6 characters).' }, { status: 400 });
      }
      const record = await Otp.findOne({ mobile, otp });
      if (!record || record.expiresAt < new Date()) {
        return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
      }
      user.passwordHash = await bcrypt.hash(newPassword, 10);
      await user.save();
      await Otp.deleteMany({ mobile });
      return NextResponse.json({ message: 'Password reset successfully! Please login.' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Request failed' }, { status: 500 });
  }
}
