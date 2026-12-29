import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Otp, User } from '@/lib/models';

export async function POST(req) {
  try {
    await connectDB();
    const { mobile } = await req.json();
    if (!mobile || mobile.length !== 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const existingUser = await User.findOne({ mobile });
    if (existingUser) {
      return NextResponse.json({ error: 'Account Already Exists with this mobile number. Please Login.' }, { status: 409 });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.deleteMany({ mobile });
    await Otp.create({ mobile, otp, expiresAt });

    const apiKey = process.env.TWOFACTOR_API_KEY || 'bb7bd662-0379-11f2-a936-0200cd936042';
    const res = await fetch(`https://2factor.in/API/V1/${apiKey}/SMS/+91${mobile}/${otp}/TRADESXO_OTP`);
    const data = await res.json();

    if (data.Status !== 'Success') {
      return NextResponse.json({ error: data.Details || 'Failed to send SMS OTP' }, { status: 500 });
    }

    return NextResponse.json({ message: 'OTP sent to your mobile number.' });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to send OTP' }, { status: 500 });
  }
}
