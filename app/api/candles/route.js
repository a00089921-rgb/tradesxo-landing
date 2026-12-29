import { NextResponse } from 'next/server';

const YAHOO_MAP = {
  'NIFTY 50': '^NSEI',
  'NIFTY BANK': '^NSEBANK',
  'SENSEX': '^BSESN',
  'RELIANCE': 'RELIANCE.NS',
  'TCS': 'TCS.NS',
  'HDFCBANK': 'HDFCBANK.NS',
  'ICICIBANK': 'ICICIBANK.NS',
  'INFY': 'INFY.NS',
  'EUR/USD': 'EURUSD=X',
  'GBP/USD': 'GBPUSD=X',
  'USD/JPY': 'USDJPY=X',
  'AUD/USD': 'AUDUSD=X',
  'USD/INR': 'USDINR=X',
  'EUR/INR': 'EURINR=X',
};

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || 'BTC/USDT';
  const interval = searchParams.get('interval') || '5m';

  try {
    // Crypto via Binance
    if (symbol.includes('USDT') || symbol.includes('BTC') || symbol.includes('ETH')) {
      const pair = symbol.replace('/', '');
      const binanceInt = interval === '1D' ? '1d' : interval;
      const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${pair}&interval=${binanceInt}&limit=36`);
      const rows = await res.json();
      const candles = (Array.isArray(rows) ? rows : []).map((r) => ({
        open: parseFloat(r[1]),
        high: parseFloat(r[2]),
        low: parseFloat(r[3]),
        close: parseFloat(r[4]),
      }));
      const last = candles[candles.length - 1] || { open: 0, high: 0, low: 0, close: 0 };
      return NextResponse.json({ candles, last });
    }

    // Stocks / Indices / Forex via Yahoo Finance
    const yahooSym = YAHOO_MAP[symbol] || '^NSEI';
    const yInt = interval === '1D' ? '1d' : interval;
    const yRange = interval === '1D' ? '1mo' : '1d';
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym)}?interval=${yInt}&range=${yRange}`,
      { headers: { 'User-Agent': 'Mozilla/5.0' } }
    );
    const data = await res.json();
    const result = data?.chart?.result?.[0];
    const q = result?.indicators?.quote?.[0];
    const candles = [];
    if (q?.open) {
      for (let i = 0; i < q.open.length; i++) {
        if (q.open[i] != null && q.close[i] != null) {
          candles.push({
            open: q.open[i],
            high: q.high[i],
            low: q.low[i],
            close: q.close[i],
          });
        }
      }
    }
    const sliced = candles.slice(-36);
    const last = sliced[sliced.length - 1] || { open: 0, high: 0, low: 0, close: 0 };
    return NextResponse.json({ candles: sliced, last });
  } catch (err) {
    return NextResponse.json({ candles: [], last: { open: 0, high: 0, low: 0, close: 0 }, error: err.message });
  }
}
