export const dynamic = 'force-dynamic';

const STOCKS_META = [
  { key: 'NIFTY', yahoo: '^NSEI', name: 'NIFTY 50', sub: 'Nifty 50' },
  { key: 'BANKNIFTY', yahoo: '^NSEBANK', name: 'NIFTY BANK', sub: 'Bank Nifty' },
  { key: 'SENSEX', yahoo: '^BSESN', name: 'SENSEX', sub: 'BSE Sensex' },
  { key: 'RELIANCE', yahoo: 'RELIANCE.NS', name: 'RELIANCE', sub: 'Reliance Inds.' },
  { key: 'TCS', yahoo: 'TCS.NS', name: 'TCS', sub: 'Tata Consultancy' },
  { key: 'HDFCBANK', yahoo: 'HDFCBANK.NS', name: 'HDFCBANK', sub: 'HDFC Bank' },
  { key: 'ICICIBANK', yahoo: 'ICICIBANK.NS', name: 'ICICIBANK', sub: 'ICICI Bank' },
  { key: 'INFY', yahoo: 'INFY.NS', name: 'INFY', sub: 'Infosys' },
];

const FOREX_META = [
  { key: 'EURUSD', yahoo: 'EURUSD=X', name: 'EUR/USD', sub: 'Euro / US Dollar' },
  { key: 'GBPUSD', yahoo: 'GBPUSD=X', name: 'GBP/USD', sub: 'British Pound / USD' },
  { key: 'USDJPY', yahoo: 'USDJPY=X', name: 'USD/JPY', sub: 'US Dollar / Yen' },
  { key: 'AUDUSD', yahoo: 'AUDUSD=X', name: 'AUD/USD', sub: 'Australian Dollar / USD' },
  { key: 'USDINR', yahoo: 'USDINR=X', name: 'USD/INR', sub: 'US Dollar / Rupee' },
  { key: 'EURINR', yahoo: 'EURINR=X', name: 'EUR/INR', sub: 'Euro / Rupee' },
];

const MCX_META = [
  { key: 'GOLD', yahoo: 'GC=F', name: 'GOLD 05FEB27 FUT', sub: 'MCX_FO' },
  { key: 'SILVER', yahoo: 'SI=F', name: 'SILVER 05MAR27 FUT', sub: 'MCX_FO' },
  { key: 'CRUDEOIL', yahoo: 'CL=F', name: 'CRUDEOIL 19JAN27 FUT', sub: 'MCX_FO' },
  { key: 'XAUUSD', yahoo: 'GC=F', name: 'XAUUSD', sub: 'COMEX' },
];

async function fetchYahooQuote(symbol) {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1m&range=1d`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta || !meta.regularMarketPrice) return null;
    const price = Number(meta.regularMarketPrice);
    const prev = Number(meta.chartPreviousClose || meta.previousClose || price);
    const high = Number(meta.regularMarketDayHigh || price);
    const low = Number(meta.regularMarketDayLow || price);
    const open = Number(meta.regularMarketOpen || prev);
    const pct = prev ? ((price - prev) / prev) * 100 : 0;
    return { price, pct, up: pct >= 0, high, low, open, prev };
  } catch {
    return null;
  }
}

function fmtPrice(val, isForex) {
  if (val == null) return '0.00';
  if (isForex) return Number(val).toFixed(4);
  return Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtChg(pct) {
  const n = Number(pct) || 0;
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;
}

export async function GET(req) {
  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const sendTick = async () => {
        if (closed) return;
        try {
          const now = Date.now();
          let payload = global.__txoStreamCache;
          if (!payload || now - (global.__txoStreamCacheAt || 0) > 3500) {
            const [stockQuotes, forexQuotes, mcxQuotes] = await Promise.all([
              Promise.all(STOCKS_META.map((s) => fetchYahooQuote(s.yahoo))),
              Promise.all(FOREX_META.map((f) => fetchYahooQuote(f.yahoo))),
              Promise.all(MCX_META.map((m) => fetchYahooQuote(m.yahoo))),
            ]);

            const stocks = STOCKS_META.map((s, i) => {
              const q = stockQuotes[i];
              return {
                ...s,
                price: q ? fmtPrice(q.price, false) : '0.00',
                chg: q ? fmtChg(q.pct) : '+0.00%',
                up: q ? q.up : true,
                high: q ? fmtPrice(q.high, false) : '0.00',
                low: q ? fmtPrice(q.low, false) : '0.00',
                open: q ? fmtPrice(q.open, false) : '0.00',
                prevClose: q ? fmtPrice(q.prev, false) : '0.00',
              };
            });

            const forex = FOREX_META.map((f, i) => {
              const q = forexQuotes[i];
              return {
                ...f,
                price: q ? fmtPrice(q.price, true) : '0.0000',
                chg: q ? fmtChg(q.pct) : '+0.00%',
                up: q ? q.up : true,
                high: q ? fmtPrice(q.high, true) : '0.0000',
                low: q ? fmtPrice(q.low, true) : '0.0000',
                open: q ? fmtPrice(q.open, true) : '0.0000',
                prevClose: q ? fmtPrice(q.prev, true) : '0.0000',
              };
            });

            const mcx = MCX_META.map((m, i) => {
              const q = mcxQuotes[i];
              return {
                ...m,
                price: q ? fmtPrice(q.price, false) : '0.00',
                chg: q ? fmtChg(q.pct) : '+0.00%',
                up: q ? q.up : true,
                high: q ? fmtPrice(q.high, false) : '0.00',
                low: q ? fmtPrice(q.low, false) : '0.00',
                open: q ? fmtPrice(q.open, false) : '0.00',
                prevClose: q ? fmtPrice(q.prev, false) : '0.00',
              };
            });

            payload = JSON.stringify({ stocks, forex, mcx });
            global.__txoStreamCache = payload;
            global.__txoStreamCacheAt = now;
          }

          if (!closed && payload) {
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          }
        } catch {
          // ignore transient tick errors
        }
      };

      await sendTick();
      const iv = setInterval(sendTick, 4000);

      req.signal?.addEventListener('abort', () => {
        closed = true;
        clearInterval(iv);
        try { controller.close(); } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
