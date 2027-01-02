import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/mongodb';
import { User, Order, Position, DepositRequest, WithdrawRequest } from '@/lib/models';

export const dynamic = 'force-dynamic';

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('txo_admin')?.value;
  return Boolean(token);
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await connectDB();

    const [
      totalUsers,
      usersList,
      openPositionsCount,
      executedOrdersCount,
      pendingDepositsCount,
      pendingWithdrawsCount,
      positions,
      orders,
    ] = await Promise.all([
      User.countDocuments({}),
      User.find({}, 'balance fullName mobile userId').lean(),
      Position.countDocuments({ status: 'Active' }),
      Order.countDocuments({ status: 'Executed' }),
      DepositRequest.countDocuments({ status: 'Pending' }),
      WithdrawRequest.countDocuments({ status: 'Pending' }),
      Position.find({}).sort({ updatedAt: -1 }).limit(200).lean(),
      Order.find({}).sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    const totalBalance = usersList.reduce((acc, u) => acc + (Number(u.balance) || 0), 0);
    const marginUsed = positions
      .filter((p) => p.status === 'Active')
      .reduce((acc, p) => acc + (Number(p.avgPrice) || 0) * (Number(p.qty) || 0), 0);

    const userMap = {};
    for (const u of usersList) {
      const info = {
        fullName: u.fullName || 'User',
        mobile: u.mobile || '',
        userId: u.userId || '',
      };
      userMap[u._id.toString()] = info;
      if (u.userId) userMap[u.userId] = info;
    }

    const enrichedPositions = positions.map((p) => ({
      ...p,
      _id: p._id.toString(),
      avgPrice: Number(p.avgPrice || p.entryPrice || 0),
      userName: userMap[p.userId]?.fullName || 'User',
      userMobile: userMap[p.userId]?.mobile || p.userId || '',
    }));

    const enrichedOrders = orders.map((o) => ({
      ...o,
      _id: o._id.toString(),
      userName: userMap[o.userId]?.fullName || 'User',
      userMobile: userMap[o.userId]?.mobile || '',
    }));

    return NextResponse.json({
      metrics: {
        totalUsers,
        totalBalance,
        marginUsed,
        openPositionsCount,
        executedOrdersCount,
        pendingDepositsCount,
        pendingWithdrawsCount,
      },
      positions: enrichedPositions,
      orders: enrichedOrders,
    });
  } catch (err) {
    console.error('Admin overview GET error:', err);
    return NextResponse.json({ error: 'Failed to load overview' }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { positionId } = await req.json();
    if (!positionId) {
      return NextResponse.json({ error: 'positionId is required' }, { status: 400 });
    }
    await connectDB();

    const pos = await Position.findById(positionId);
    if (!pos || pos.status !== 'Active') {
      return NextResponse.json({ error: 'Active position not found' }, { status: 404 });
    }

    const exitPrice = Number(pos.avgPrice) || 0;
    const creditBack = exitPrice * (Number(pos.qty) || 0);

    pos.status = 'Closed';
    pos.pnl = 0;
    await pos.save();

    if (creditBack > 0 && pos.userId) {
      await User.findByIdAndUpdate(pos.userId, { $inc: { balance: creditBack } });
    }

    return NextResponse.json({ ok: true, position: pos });
  } catch (err) {
    console.error('Admin overview PATCH error:', err);
    return NextResponse.json({ error: 'Failed to square-off position' }, { status: 500 });
  }
}
