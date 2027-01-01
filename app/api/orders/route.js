import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Order, Position, User } from '@/lib/models';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const now = new Date();
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffsetMs);
    const istMidnight = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) - istOffsetMs);

    await Promise.all([
      Position.deleteMany({ userId: session.userId, status: { $ne: 'Active' }, updatedAt: { $lt: istMidnight } }),
      Order.deleteMany({ userId: session.userId, createdAt: { $lt: istMidnight } }),
    ]);

    const [orders, positions, user] = await Promise.all([
      Order.find({ userId: session.userId }).sort({ createdAt: -1 }),
      Position.find({ userId: session.userId }).sort({ createdAt: -1 }),
      User.findById(session.id).select('balance'),
    ]);

    return NextResponse.json({ orders, positions, balance: user?.balance ?? 100000 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { symbol, side, qty, price } = await req.json();
    if (!symbol || !side || !qty || !price) {
      return NextResponse.json({ error: 'Symbol, side, qty, and price are required.' }, { status: 400 });
    }

    const required = Number((price * qty).toFixed(2));
    const user = await User.findById(session.id).select('balance');
    const currentBal = user?.balance ?? 0;
    if (currentBal < required) {
      return NextResponse.json(
        { error: `Insufficient balance (₹${currentBal}). Required: ₹${required}. Please add funds.` },
        { status: 400 }
      );
    }

    await User.findByIdAndUpdate(session.id, { $inc: { balance: -required } });
    const order = await Order.create({ userId: session.userId, symbol, side, qty, price, status: 'Executed' });
    const position = await Position.create({
      userId: session.userId,
      symbol,
      side,
      qty,
      entryPrice: price,
      status: 'Active',
    });

    return NextResponse.json({ message: `${side} ${qty} ${symbol} Executed @ ${price}`, order, position });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const session = await getSession('txo_user');
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { positionId, exitPrice } = await req.json();
    const pos = await Position.findOne({ _id: positionId, userId: session.userId, status: 'Active' });
    if (!pos) return NextResponse.json({ error: 'Active position not found' }, { status: 404 });

    const closePrice = exitPrice || pos.entryPrice;
    const diff = pos.side === 'BUY' ? closePrice - pos.entryPrice : pos.entryPrice - closePrice;
    const pnl = Number((diff * pos.qty).toFixed(2));

    pos.exitPrice = closePrice;
    pos.pnl = pnl;
    pos.status = 'Closed';
    await pos.save();

    const returnedAmount = Number((pos.entryPrice * pos.qty + pnl).toFixed(2));
    await User.findByIdAndUpdate(session.id, { $inc: { balance: returnedAmount } });

    return NextResponse.json({ message: `Position closed (P&L: ${pnl})`, position: pos });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
