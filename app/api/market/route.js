import { NextResponse } from 'next/server';

const YAHOO_SYMBOLS = [
  { key: 'NIFTY', yahoo: '^NSEI', name: 'NIFTY 50', sub: 'Nifty 50' },
  { key: 'BANKNIFTY', yahoo: '^NSEBANK', name: 'NIFTY BANK', sub: 'Bank Nifty' },
  { key: 'SENSEX', yahoo: '^BSESN', name: 'SENSEX', sub: 'BSE Sensex' },
  { key: 'RELIANCE', yahoo: 'RELIANCE.NS', name: 'RELIANCE', sub: 'Reliance Inds.' },
  { key: 'TCS', yahoo: 'TCS.NS', name: 'TCS', sub: 'Tata Consultancy' },
  { key: 'HDFCBANK', yahoo: 'HDFCBANK.NS', name: 'HDFCBANK', sub: 'HDFC Bank' },
  { key: 'ICICIBANK', yahoo: 'ICICIBANK.NS', name: 'ICICIBANK', sub: 'ICICI Bank' },
  { key: 'INFY', yahoo: 'INFY.NS', name: 'INFY', sub: 'Infosys' },
  { key: 'AUDUSD', yahoo: 'AUDUSD=X', name: 'AUDUSD', sub: 'Forex' },
];

async function fetchYahoo(item) {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.yahoo)}?interval=1d&range=1d`,
      { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 15 } }
    );
    const data = await res.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta) return null;
    const price = meta.regularMarketPrice ?? 0;
    const prev = meta.chartPreviousClose ?? price;
    const diff = price - prev;
    const pct = prev ? (diff / prev) * 100 : 0;
    return {
      ...item,
      price: price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      rawPrice: price,
      diff: diff.toFixed(2),
      chg: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
      up: pct >= 0,
    };
  } catch {
    return null;
  }
}

async function fetchBinance(symbol, label) {
  try {
    const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`, { next: { revalidate: 10 } });
    const d = await res.json();
    const price = parseFloat(d.lastPrice || 0);
    const pct = parseFloat(d.priceChangePercent || 0);
    return {
      key: symbol,
      name: label,
      sub: 'Crypto',
      price: price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      rawPrice: price,
      chg: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
      up: pct >= 0,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const [yahooResults, btc, eth] = await Promise.all([
    Promise.all(YAHOO_SYMBOLS.map(fetchYahoo)),
    fetchBinance('BTCUSDT', 'BTCUSDT'),
    fetchBinance('ETHUSDT', 'ETHUSDT'),
  ]);

  const quotes = [...yahooResults.filter(Boolean), btc, eth].filter(Boolean);
  return NextResponse.json({ quotes });
}
