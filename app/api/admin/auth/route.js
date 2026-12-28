import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { Admin } from '@/lib/models';
import { signToken, getSession } from '@/lib/auth';

export async function POST(req) {
  try {
    await connectDB();
    const count = await Admin.countDocuments();
    if (count === 0) {
      const defaultHash = await bcrypt.hash('Admin@123', 10);
      await Admin.create({ adminId: 'TXOADMIN', name: 'Super Admin', passwordHash: defaultHash });
    }

    const { adminId, password } = await req.json();
    if (!adminId || !password) {
      return NextResponse.json({ error: 'Admin ID and Password are required.' }, { status: 400 });
    }

    const admin = await Admin.findOne({ adminId: adminId.trim() });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return NextResponse.json({ error: 'Invalid Admin credentials.' }, { status: 401 });
    }

    const token = signToken({ adminId: admin.adminId, id: admin._id.toString(), role: 'admin' });
    const res = NextResponse.json({ message: 'Admin login successful', adminId: admin.adminId, name: admin.name });
    res.cookies.set('txo_admin', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Admin login failed' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getSession('txo_admin');
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { newAdminId, name, password } = await req.json();
    if (!newAdminId || !name || !password) {
      return NextResponse.json({ error: 'Admin ID, Name, and Password are required.' }, { status: 400 });
    }

    const exists = await Admin.findOne({ adminId: newAdminId.trim() });
    if (exists) {
      return NextResponse.json({ error: 'Admin ID already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await Admin.create({ adminId: newAdminId.trim(), name: name.trim(), passwordHash });
    return NextResponse.json({ message: 'New Admin credential created', adminId: created.adminId });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
