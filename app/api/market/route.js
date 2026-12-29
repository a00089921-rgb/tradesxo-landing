import { NextResponse } from 'next/server';

const STOCK_SYMBOLS = [
  { key: 'NIFTY', yahoo: '^NSEI', name: 'NIFTY 50', sub: 'Nifty 50' },
  { key: 'BANKNIFTY', yahoo: '^NSEBANK', name: 'NIFTY BANK', sub: 'Bank Nifty' },
  { key: 'SENSEX', yahoo: '^BSESN', name: 'SENSEX', sub: 'BSE Sensex' },
  { key: 'RELIANCE', yahoo: 'RELIANCE.NS', name: 'RELIANCE', sub: 'Reliance Inds.' },
  { key: 'TCS', yahoo: 'TCS.NS', name: 'TCS', sub: 'Tata Consultancy' },
  { key: 'HDFCBANK', yahoo: 'HDFCBANK.NS', name: 'HDFCBANK', sub: 'HDFC Bank' },
  { key: 'ICICIBANK', yahoo: 'ICICIBANK.NS', name: 'ICICIBANK', sub: 'ICICI Bank' },
  { key: 'INFY', yahoo: 'INFY.NS', name: 'INFY', sub: 'Infosys' },
];

const FOREX_SYMBOLS = [
  { key: 'EURUSD', yahoo: 'EURUSD=X', name: 'EUR/USD', sub: 'Euro / US Dollar' },
  { key: 'GBPUSD', yahoo: 'GBPUSD=X', name: 'GBP/USD', sub: 'British Pound / USD' },
  { key: 'USDJPY', yahoo: 'USDJPY=X', name: 'USD/JPY', sub: 'US Dollar / Yen' },
  { key: 'AUDUSD', yahoo: 'AUDUSD=X', name: 'AUD/USD', sub: 'Australian Dollar / USD' },
  { key: 'USDINR', yahoo: 'USDINR=X', name: 'USD/INR', sub: 'US Dollar / Rupee' },
  { key: 'EURINR', yahoo: 'EURINR=X', name: 'EUR/INR', sub: 'Euro / Rupee' },
];

const CRYPTO_SYMBOLS = [
  { symbol: 'BTCUSDT', name: 'BTC/USDT', sub: 'Bitcoin' },
  { symbol: 'ETHUSDT', name: 'ETH/USDT', sub: 'Ethereum' },
  { symbol: 'SOLUSDT', name: 'SOL/USDT', sub: 'Solana' },
  { symbol: 'BNBUSDT', name: 'BNB/USDT', sub: 'BNB' },
  { symbol: 'XRPUSDT', name: 'XRP/USDT', sub: 'Ripple' },
  { symbol: 'DOGEUSDT', name: 'DOGE/USDT', sub: 'Dogecoin' },
];

async function fetchYahoo(item, decimals = 2) {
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
      price: price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
      chg: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
      up: pct >= 0,
    };
  } catch {
    return null;
  }
}

async function fetchBinance(item) {
  try {
    const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${item.symbol}`, { next: { revalidate: 10 } });
    const d = await res.json();
    const price = parseFloat(d.lastPrice || 0);
    const pct = parseFloat(d.priceChangePercent || 0);
    const decimals = price < 10 ? 4 : 2;
    return {
      key: item.symbol,
      name: item.name,
      sub: item.sub,
      price: price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
      chg: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
      up: pct >= 0,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const [stocks, forex, crypto] = await Promise.all([
    Promise.all(STOCK_SYMBOLS.map((s) => fetchYahoo(s, 2))),
    Promise.all(FOREX_SYMBOLS.map((f) => fetchYahoo(f, 4))),
    Promise.all(CRYPTO_SYMBOLS.map(fetchBinance)),
  ]);

  return NextResponse.json({
    stocks: stocks.filter(Boolean),
    forex: forex.filter(Boolean),
    crypto: crypto.filter(Boolean),
  });
}
