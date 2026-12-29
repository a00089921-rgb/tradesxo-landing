import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Otp } from '@/lib/models';

export async function POST(req) {
  try {
    await connectDB();
    const { mobile } = await req.json();
    if (!mobile || mobile.length !== 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.deleteMany({ mobile });
    await Otp.create({ mobile, otp, expiresAt });

    const apiKey = process.env.FAST2SMS_API_KEY;
    if (apiKey) {
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'otp',
          variables_values: otp,
          numbers: mobile,
        }),
      });
      const data = await res.json();
      if (!data.return) {
        return NextResponse.json({ error: data.message || 'Failed to send SMS OTP' }, { status: 500 });
      }
      return NextResponse.json({ message: 'OTP sent to your mobile number.' });
    }

    return NextResponse.json({
      message: `OTP sent (Demo Mode: ${otp}). Add FAST2SMS_API_KEY in Render for live SMS.`,
      demoOtp: otp,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to send OTP' }, { status: 500 });
  }
}
