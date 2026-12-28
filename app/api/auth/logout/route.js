import { NextResponse } from 'next/server';

export async function POST() {
  const res = NextResponse.json({ message: 'Logged out' });
  res.cookies.set('txo_user', '', { httpOnly: true, path: '/', maxAge: 0 });
  res.cookies.set('txo_admin', '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
