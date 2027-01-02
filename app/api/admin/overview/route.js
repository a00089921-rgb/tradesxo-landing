import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/mongodb';
import { User, Order, Position, DepositRequest, WithdrawRequest, AppSetting } from '@/lib/models';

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

export async function POST(req) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { userId, symbol, side, qty, price } = await req.json();
    const q = Number(qty);
    const p = Number(price);
    if (!userId || !symbol || !side || !q || q <= 0 || !p || p <= 0) {
      return NextResponse.json({ error: 'All trade fields are required' }, { status: 400 });
    }
    await connectDB();

    let user = await User.findOne({ userId }).catch(() => null);
    if (!user) user = await User.findById(userId).catch(() => null);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const total = p * q;
    await Order.create({
      userId: user.userId,
      symbol,
      side,
      qty: q,
      price: p,
      total,
      status: 'Executed',
    });

    await Position.create({
      userId: user.userId,
      symbol,
      side,
      qty: q,
      entryPrice: p,
      status: 'Active',
      pnl: 0,
    });

    user.balance = Math.max(0, (user.balance ?? 0) - total);
    await user.save();

    return NextResponse.json({ ok: true, message: `${side} ${q} ${symbol} placed for ${user.fullName || user.mobile}` });
  } catch (err) {
    console.error('Admin place trade error:', err);
    return NextResponse.json({ error: 'Failed to place trade' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { symbolName, yahooTicker, segment } = await req.json();
    if (!symbolName || !yahooTicker) {
      return NextResponse.json({ error: 'Symbol name and Yahoo ticker are required' }, { status: 400 });
    }
    await connectDB();
    const setting = await AppSetting.findOne({ key: 'custom_instruments' });
    let list = [];
    try { list = JSON.parse(setting?.value || '[]'); } catch {}
    list.push({
      key: symbolName.replace(/\s+/g, '').toUpperCase(),
      name: symbolName.toUpperCase(),
      yahoo: yahooTicker.trim(),
      sub: segment || 'NSE FO',
    });
    await AppSetting.findOneAndUpdate(
      { key: 'custom_instruments' },
      { value: JSON.stringify(list) },
      { upsert: true, new: true }
    );
    return NextResponse.json({ ok: true, message: `${symbolName.toUpperCase()} added to Market` });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to add instrument' }, { status: 500 });
  }
}
