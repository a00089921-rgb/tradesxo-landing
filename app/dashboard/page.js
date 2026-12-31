'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import LiveCandleChart from '@/components/LiveCandleChart';

const MARKET_OVERVIEW = [
  { name: 'NIFTY', sub: 'Nifty 50', price: '25,274.85', chg: '-0.46%', up: false },
  { name: 'BANKNIFTY', sub: 'Bank Nifty', price: '62,849.75', chg: '-0.86%', up: false },
  { name: 'FINNIFTY', sub: 'Fin Nifty', price: '28,269.60', chg: '-0.41%', up: false },
  { name: 'SENSEX', sub: 'BSE Sensex', price: '82,181.98', chg: '-0.41%', up: false },
  { name: 'RELIANCE', sub: 'Reliance Inds.', price: '1,221.00', chg: '-0.76%', up: false },
  { name: 'TCS', sub: 'Tata Consultancy', price: '2,470.70', chg: '-0.87%', up: false },
  { name: 'HDFCBANK', sub: 'HDFC Bank', price: '850.75', chg: '-0.79%', up: false },
  { name: 'ICICIBANK', sub: 'ICICI Bank', price: '1,642.10', chg: '-0.24%', up: false },
  { name: 'INFY', sub: 'Infosys', price: '1,088.50', chg: '-0.44%', up: false },
];

const FAVORITES = [
  { sym: 'GOLD27FEBFUT', chg: '+0.26%', bid: '124881.00', ask: '124911.00', up: true },
  { sym: 'GOLD27APRFUT', chg: '+0.27%', bid: '126402.00', ask: '126461.00', up: true },
  { sym: 'BANKNIFTY26DECFUT', chg: '-1.08%', bid: '62646.00', ask: '62646.80', up: false },
  { sym: 'NIFTY 50', chg: '-0.46%', bid: '25274.85', ask: '25274.85', up: false },
  { sym: 'AUDUSD', chg: '+0.03%', bid: '0.6513', ask: '0.6513', up: true },
  { sym: 'BTCUSDT', chg: '-0.26%', bid: '48212.50', ask: '48212.51', up: false },
  { sym: 'XAGUSD', chg: '-0.07%', bid: '42.3510', ask: '42.3600', up: false },
  { sym: 'XAUUSD', chg: '+0.10%', bid: '3594.2700', ask: '3594.4000', up: true },
];

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
);

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [marketTab, setMarketTab] = useState('Stocks');
  const [searchQuery, setSearchQuery] = useState('');
  const [market, setMarket] = useState({ stocks: [], forex: [], crypto: [] });
  const [news, setNews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [positions, setPositions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [walletData, setWalletData] = useState({ deposits: [], withdraws: [], qrImage: '' });
  const [walletMode, setWalletMode] = useState('none'); // 'none' | 'deposit' | 'withdraw'
  const [depStep, setDepStep] = useState(1);
  const [depForm, setDepForm] = useState({ amount: '', utr: '', proofImage: '' });
  const [wdForm, setWdForm] = useState({ amount: '', bankDetails: '' });
  const [walletMsg, setWalletMsg] = useState('');
  const [orderTab, setOrderTab] = useState('Executed');
  const [posTab, setPosTab] = useState('Active');
  const [tradeMsg, setTradeMsg] = useState(null); // { text, type: 'success' | 'error' }

  const showToast = (text, type = 'success') => {
    setTradeMsg({ text, type });
    setTimeout(() => setTradeMsg(null), 3500);
  };
  const [view, setView] = useState('home'); // 'home' | 'market' | 'trade' | 'orders' | 'positions' | 'wallet' | 'profile' | 'settings' | 'edit'
  const [segment, setSegment] = useState('Stocks');
  const [analysisTab, setAnalysisTab] = useState('Price');
  const [niftyHistory, setNiftyHistory] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = JSON.parse(localStorage.getItem('txo_nifty_history') || '[]');
        if (Array.isArray(saved) && saved.length) return saved;
      } catch {}
    }
    return [];
  });
  const [activeSymbol, setActiveSymbol] = useState('NIFTY 50');
  const [timeframe, setTimeframe] = useState('5m');
  const [candles, setCandles] = useState([]);
  const [lastCandle, setLastCandle] = useState({ open: 0, high: 0, low: 0, close: 0 });
  const [showPositions, setShowPositions] = useState(false);
  const [lot, setLot] = useState(1);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/user/profile')
      .then((r) => {
        if (!r.ok) throw new Error('Unauthorized');
        return r.json();
      })
      .then((d) => setUser(d.user))
      .catch(() => router.replace('/login'));

    const loadOrders = () => {
      fetch('/api/orders').then((r) => r.json()).then((d) => {
        if (d.orders) setOrders(d.orders);
        if (d.positions) setPositions(d.positions);
        if (d.balance !== undefined) setBalance(d.balance);
      }).catch(() => {});
    };
    loadOrders();
    fetch('/api/wallet').then((r) => r.json()).then((d) => {
      if (d.balance !== undefined) setBalance(d.balance);
      setWalletData({ deposits: d.deposits || [], withdraws: d.withdraws || [], qrImage: d.qrImage || '' });
    }).catch(() => {});

    const loadMarket = () => {
      fetch('/api/market').then((r) => r.json()).then((d) => {
        if (d.stocks || d.forex || d.crypto) setMarket(d);
      }).catch(() => {});
    };
    loadMarket();
    fetch('/api/news').then((r) => r.json()).then((d) => { if (d.news?.length) setNews(d.news); }).catch(() => {});

    // Real-time SSE stream for Stocks & Forex (every 2s)
    const es = new EventSource('/api/market/stream');
    es.onmessage = (ev) => {
      try {
        const d = JSON.parse(ev.data);
        setMarket((prev) => ({
          ...prev,
          stocks: d.stocks?.length ? d.stocks : prev.stocks,
          forex: d.forex?.length ? d.forex : prev.forex,
        }));
        const niftyVal = parseFloat(String(d.stocks?.[0]?.price || '').replace(/,/g, ''));
        if (!isNaN(niftyVal) && niftyVal > 0) {
          setNiftyHistory((prev) => {
            const next = [...prev.slice(-29), niftyVal];
            try { localStorage.setItem('txo_nifty_history', JSON.stringify(next)); } catch {}
            return next;
          });
        }
      } catch {}
    };

    // Real-time Binance WebSocket for Crypto
    let ws;
    try {
      ws = new WebSocket('wss://stream.binance.com:9443/stream?streams=btcusdt@ticker/ethusdt@ticker/solusdt@ticker/bnbusdt@ticker/xrpusdt@ticker/dogeusdt@ticker');
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          const t = msg?.data;
          if (!t?.s || !t?.c) return;
          const sym = t.s;
          const priceNum = Number(t.c);
          const pctNum = Number(t.P || 0);
          const formattedPrice = priceNum >= 100
            ? priceNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : priceNum.toFixed(4);
          const formattedChg = `${pctNum >= 0 ? '+' : ''}${pctNum.toFixed(2)}%`;
          setMarket((prev) => ({
            ...prev,
            crypto: (prev.crypto || []).map((c) =>
              c.key === sym ? { ...c, price: formattedPrice, chg: formattedChg, up: pctNum >= 0 } : c
            ),
          }));
        } catch {}
      };
    } catch {}

    return () => {
      es.close();
      if (ws) try { ws.close(); } catch {}
    };
  }, [router]);

  useEffect(() => {
    if (view !== 'trade') return;
    const loadCandles = () => {
      fetch(`/api/candles?symbol=${encodeURIComponent(activeSymbol)}&interval=${timeframe}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.candles) setCandles(d.candles);
          if (d.last) setLastCandle(d.last);
        })
        .catch(() => {});
    };
    loadCandles();
    const iv = setInterval(loadCandles, 10000);
    return () => clearInterval(iv);
  }, [view, activeSymbol, timeframe]);

  const notify = (title, body) => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') new Notification(title, { body });
        });
      }
    }
  };

  const getLivePrice = (sym) => {
    const all = [...(market.stocks || []), ...(market.forex || []), ...(market.crypto || [])];
    const found = all.find((item) => item.name === sym || item.key === sym || item.yahoo === sym);
    if (found && found.price) {
      const n = parseFloat(String(found.price).replace(/,/g, ''));
      if (!isNaN(n) && n > 0) return n;
    }
    return lastCandle.close || 0;
  };

  const placeOrder = async (side) => {
    const price = getLivePrice(activeSymbol) || 25274.85;
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol: activeSymbol, side, qty: lot, price }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message, 'success');
      notify('Order Executed', data.message);
      fetch('/api/orders').then((r) => r.json()).then((d) => {
        if (d.orders) setOrders(d.orders);
        if (d.positions) setPositions(d.positions);
        if (d.balance !== undefined) setBalance(d.balance);
      });
    } else {
      showToast(data.error || 'Order failed', 'error');
    }
  };

  const exitPosition = async (pos) => {
    const exitPrice = lastCandle.close || pos.entryPrice;
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ positionId: pos._id, exitPrice }),
    });
    if (res.ok) {
      fetch('/api/orders').then((r) => r.json()).then((d) => {
        if (d.orders) setOrders(d.orders);
        if (d.positions) setPositions(d.positions);
        if (d.balance !== undefined) setBalance(d.balance);
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    const res = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      setMsg('Profile updated!');
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (!user) {
    return (
      <div className="admin-loader" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* V7 Exchange Style Home / Watchlist */}
      {view === 'home' && (
        <div style={{ background: '#ffffff', minHeight: 'calc(100vh - 64px)', paddingBottom: 80 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', alignItems: 'center', width: 155, height: 38, overflow: 'hidden' }}>
              <img src="/logo.jpg" alt="TradesXO" style={{ width: '100%', height: 'auto', objectFit: 'contain', transform: 'scale(1.35)', transformOrigin: 'center center', mixBlendMode: 'multiply' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button type="button" onClick={() => setView('wallet')} style={{ padding: '5px 11px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', textAlign: 'right', cursor: 'pointer' }}>
                <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b', lineHeight: 1 }}>BALANCE</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#059669', marginTop: 2 }}>₹{(user.balance || 0).toLocaleString('en-IN')}</div>
              </button>
              <button type="button" onClick={() => setView('profile')} style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} aria-label="Profile">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 18, overflowX: 'auto', padding: '0 14px', borderBottom: '1px solid #e2e8f0', scrollbarWidth: 'none' }}>
            {[{ id: 'Stocks', label: 'WATCHLIST' }, { id: 'IndexFut', label: 'INDEX FUT' }, { id: 'IndexOpt', label: 'STOCKS' }, { id: 'Crypto', label: 'CRYPTO' }, { id: 'Forex', label: 'FOREX' }].map((t) => {
              const active = marketTab === t.id;
              return (
                <button key={t.id} type="button" onClick={() => setMarketTab(t.id)} style={{ padding: '12px 2px', border: 'none', borderBottom: active ? '2px solid #2563eb' : '2px solid transparent', background: 'transparent', color: active ? '#0f172a' : '#64748b', fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', cursor: 'pointer' }}>
                  {t.label}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#f8fafc' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" placeholder="Search symbols..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, width: '100%', color: '#0f172a' }} />
            </div>
            <button type="button" onClick={() => setView('trade')} style={{ height: 38, padding: '0 14px', borderRadius: 10, border: 'none', background: '#2563eb', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>+ Trade</button>
          </div>
          <div>
            {(marketTab === 'Crypto'
              ? (market.crypto || [])
              : marketTab === 'Forex'
              ? (market.forex || [])
              : marketTab === 'IndexFut'
              ? (market.stocks || []).slice(0, 3)
              : marketTab === 'IndexOpt'
              ? (market.stocks || []).slice(3)
              : [...(market.stocks || []), ...(market.crypto || []).slice(0, 3)])
              .filter((item) => { const q = searchQuery.trim().toLowerCase(); return !q || (item.name || '').toLowerCase().includes(q) || (item.sub || '').toLowerCase().includes(q); })
              .map((item) => {
                const exch = (item.key || '').includes('USDT') ? 'CRYPTO' : (item.yahoo || '').includes('=X') ? 'FOREX' : 'NSE FO';
                return (
                  <div key={item.key || item.name} onClick={() => { setActiveSymbol(item.name); setView('trade'); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}>
                    <div>
                      <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0f172a' }}>{item.name}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', marginTop: 3 }}>{exch} {item.sub ? '• ' + item.sub : ''}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11.5, color: '#64748b' }}>LTP : <strong style={{ color: '#0f172a', fontSize: 13 }}>{item.price}</strong></div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: item.up ? '#059669' : '#dc2626', marginTop: 2 }}>{item.price}</div>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: item.up ? '#059669' : '#dc2626', marginTop: 1 }}>{item.chg}</div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
      {/* MARKET VIEW */}
      {view === 'market' && (
        <div className="app-content">
          <div className="app-head-bar">
            <h2>Market</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setView('wallet')} className="btn-icon" aria-label="Wallet">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/></svg>
              </button>
              <button onClick={() => setView('profile')} className="btn-icon" aria-label="Profile">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>
              </button>
            </div>
          </div>
          <div className="app-search" style={{ marginBottom: 12 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input placeholder="Search in Favorites" />
          </div>
          <div className="pill-row" style={{ marginBottom: 14 }}>
            <span className="chip active">FAVORITES</span>
            <span className="chip">NSE EQ</span>
            <span className="chip">NSE FUT</span>
            <span className="chip">NSE OPT</span>
          </div>
          <div className="app-card">
            {FAVORITES.map((f) => (
              <div key={f.sym} className="market-row" onClick={() => setView('trade')}>
                <div>
                  <div className="m-name">{f.sym}</div>
                  <div className={f.up ? 'up' : 'down'} style={{ fontSize: '0.78rem', fontWeight: 600 }}>{f.chg}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ textAlign: 'right', fontSize: '0.85rem', fontWeight: 700 }}>
                    <div className="down">{f.bid}</div>
                    <div className="up">{f.ask}</div>
                  </div>
                  <span style={{ color: '#f59e0b' }}>★</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRADE VIEW */}
      {view === 'trade' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('home')} className="btn-icon"><BackIcon /></button>
            <div>
              <strong>{activeSymbol}</strong>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>LIVE &bull; {timeframe}</div>
            </div>
            <button onClick={() => setView('wallet')} className="chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              ₹{balance.toLocaleString('en-IN')}
            </button>
          </div>
          <div className="trade-actions">
            <button onClick={() => placeOrder('SELL')} className="trade-btn sell">
              <small>sell</small>
              <strong>{getLivePrice(activeSymbol) ? getLivePrice(activeSymbol).toFixed(2) : '...'}</strong>
            </button>
            <div className="lot-box">
              <button onClick={() => setLot(Math.max(1, lot - 1))}>-</button>
              <span>{lot}</span>
              <button onClick={() => setLot(lot + 1)}>+</button>
            </div>
            <button onClick={() => placeOrder('BUY')} className="trade-btn buy">
              <small>buy</small>
              <strong>{getLivePrice(activeSymbol) ? getLivePrice(activeSymbol).toFixed(2) : '...'}</strong>
            </button>
          </div>
          {tradeMsg && (
            <div className={`toast-alert ${tradeMsg.type}`}>
              <span>{tradeMsg.text}</span>
            </div>
          )}

          <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 12px', marginBottom: 10, fontSize: '0.76rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <strong>{activeSymbol} <span style={{ color: 'var(--muted)', fontWeight: 500 }}>&bull; {timeframe} &bull; LIVE</span></strong>
              <span className="chip" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>TRADESXO</span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', color: 'var(--muted)' }}>
              <span>O <strong style={{ color: '#e11d48' }}>{lastCandle.open?.toFixed(2)}</strong></span>
              <span>H <strong style={{ color: '#16a34a' }}>{lastCandle.high?.toFixed(2)}</strong></span>
              <span>L <strong style={{ color: '#e11d48' }}>{lastCandle.low?.toFixed(2)}</strong></span>
              <span>C <strong style={{ color: 'var(--ink)' }}>{(getLivePrice(activeSymbol) || lastCandle.close)?.toFixed(2)}</strong></span>
            </div>
          </div>
          <div className="app-card" style={{ padding: 8 }}>
            <LiveCandleChart candles={candles} livePrice={getLivePrice(activeSymbol)} height={360} />
            <div className="pill-row" style={{ justifyContent: 'center', marginTop: 10 }}>
              {['1m', '5m', '15m', '1h', '1D'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`chip ${timeframe === tf ? 'active' : ''}`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="app-card" style={{ padding: 12 }}>
            <button
              type="button"
              onClick={() => setShowPositions(!showPositions)}
              style={{ width: '100%', background: 'none', border: 'none', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.06em', color: 'var(--muted)', cursor: 'pointer' }}
            >
              {showPositions ? '⌄ HIDE POSITIONS' : '⌃ SHOW POSITIONS'}
            </button>
            {showPositions && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: '0.85rem' }}>
                {positions.filter((p) => p.status === 'Active').length === 0 ? (
                  <div style={{ color: 'var(--muted)', textAlign: 'center' }}>No open positions.</div>
                ) : (
                  positions.filter((p) => p.status === 'Active').map((p) => (
                    <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
                      <div>
                        <strong>{p.symbol}</strong> <span className={p.side === 'BUY' ? 'up' : 'down'}>{p.side} {p.qty}</span>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>@ {p.entryPrice}</div>
                      </div>
                      <button onClick={() => exitPosition(p)} className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.75rem', color: '#dc2626' }}>Exit</button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDERS VIEW */}
      {view === 'orders' && (
        <div className="app-content">
          <h2 style={{ marginBottom: 12 }}>Orders</h2>
          <div className="app-tabs">
            <button onClick={() => setOrderTab('Open')} className={`app-tab ${orderTab === 'Open' ? 'active' : ''}`}>Open (0)</button>
            <button onClick={() => setOrderTab('Executed')} className={`app-tab ${orderTab === 'Executed' ? 'active' : ''}`}>Executed ({orders.length})</button>
            <button onClick={() => setOrderTab('Rejected')} className={`app-tab ${orderTab === 'Rejected' ? 'active' : ''}`}>Rejected (0)</button>
          </div>
          {orderTab === 'Executed' && orders.length > 0 ? (
            <div className="app-card">
              {orders.map((o) => (
                <div key={o._id} className="market-row">
                  <div>
                    <div className="m-name">{o.symbol}</div>
                    <div className={o.side === 'BUY' ? 'up' : 'down'} style={{ fontSize: '0.78rem', fontWeight: 700 }}>{o.side} &bull; Qty {o.qty}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="m-price">{o.price}</div>
                    <small style={{ color: '#15803d', fontWeight: 600 }}>{o.status}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 10px' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>
              <strong>No {orderTab.toLowerCase()} orders</strong>
              <p>Orders will appear here as soon as you place a trade.</p>
            </div>
          )}
        </div>
      )}

      {/* POSITIONS / PORTFOLIO VIEW */}
      {view === 'positions' && (
        <div className="app-content">
          <div className="app-card" style={{ marginBottom: 16 }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <div><small style={{ color: 'var(--muted)' }}>LEDGER BALANCE</small><div><strong>₹{balance.toLocaleString('en-IN')}</strong></div></div>
              <div><small style={{ color: 'var(--muted)' }}>MARGIN AVAILABLE</small><div><strong>₹{balance.toLocaleString('en-IN')}</strong></div></div>
            </div>
          </div>
          <h2 style={{ marginBottom: 10 }}>Portfolio</h2>
          <div className="app-tabs">
            <button onClick={() => setPosTab('Active')} className={`app-tab ${posTab === 'Active' ? 'active' : ''}`}>Active ({positions.filter((p) => p.status === 'Active').length})</button>
            <button onClick={() => setPosTab('Closed')} className={`app-tab ${posTab === 'Closed' ? 'active' : ''}`}>Closed ({positions.filter((p) => p.status === 'Closed').length})</button>
          </div>
          {positions.filter((p) => p.status === posTab).length > 0 ? (
            <div className="app-card">
              {positions.filter((p) => p.status === posTab).map((p) => (
                <div key={p._id} className="market-row">
                  <div>
                    <div className="m-name">{p.symbol}</div>
                    <div className={p.side === 'BUY' ? 'up' : 'down'} style={{ fontSize: '0.78rem', fontWeight: 700 }}>{p.side} &bull; Qty {p.qty} @ {p.entryPrice}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {p.status === 'Active' ? (
                      <button onClick={() => exitPosition(p)} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.78rem', color: '#dc2626', background: '#fee2e2' }}>Exit</button>
                    ) : (
                      <strong className={p.pnl >= 0 ? 'up' : 'down'}>{p.pnl >= 0 ? '+' : ''}₹{p.pnl}</strong>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 10px' }}><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              <strong>No {posTab.toLowerCase()} positions</strong>
              <p>Open positions appear here as soon as you place a trade.</p>
              <button onClick={() => setView('trade')} className="btn-gradient" style={{ marginTop: 14 }}>
                Place a trade
              </button>
            </div>
          )}
        </div>
      )}

      {/* WALLET VIEW */}
      {view === 'wallet' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('home')} className="btn-icon"><BackIcon /></button>
            <h2>Wallet</h2>
            <span />
          </div>
          <div className="wallet-hero">
            <small>AVAILABLE BALANCE</small>
            <div className="wallet-amt">₹{balance.toLocaleString('en-IN')}</div>
            <div className="wallet-sub">
              <div><small>USED</small><div>0.00</div></div>
              <div><small>CREDIT</small><div>0.00</div></div>
              <div><small>REALISED P&amp;L</small><div>0.00</div></div>
            </div>
          </div>
          <div className="grid-2" style={{ margin: '14px 0' }}>
            <button onClick={() => { setWalletMode(walletMode === 'deposit' ? 'none' : 'deposit'); setDepStep(1); setWalletMsg(''); }} className="btn btn-primary" style={{ background: '#7c3aed' }}>↓ Add funds</button>
            <button onClick={() => { setWalletMode(walletMode === 'withdraw' ? 'none' : 'withdraw'); setWalletMsg(''); }} className="btn btn-ghost">↑ Withdraw</button>
          </div>



          {walletMode === 'deposit' && (
            <div className="modal-backdrop" onClick={() => setWalletMode('none')}>
              <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-head">
                  <strong style={{ color: 'var(--navy)' }}>
                    {depStep === 1 ? 'Deposit Funds' : `Pay ₹${depForm.amount} & Upload Proof`}
                  </strong>
                  <button type="button" onClick={() => setWalletMode('none')} className="btn btn-ghost">✕</button>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (depStep === 1) {
                      setDepStep(2);
                      return;
                    }
                    const res = await fetch('/api/wallet', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ type: 'deposit', ...depForm }),
                    });
                    const d = await res.json();
                    if (res.ok) {
                      showToast('Request is waiting', 'success');
                      setWalletMode('none');
                      setDepStep(1);
                      setDepForm({ amount: '', utr: '', proofImage: '' });
                      fetch('/api/wallet').then((r) => r.json()).then((w) => setWalletData({ deposits: w.deposits || [], withdraws: w.withdraws || [], qrImage: w.qrImage || '' }));
                    }
                  }}
                  className="form-grid"
                >
                  {depStep === 1 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {/* Step Indicator */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#64748b', padding: '4px 0' }}>
                        <span style={{ color: '#2563eb' }}>1. Amount</span>
                        <span style={{ flex: 1, height: 1, background: '#e2e8f0', margin: '0 8px' }} />
                        <span>2. Pay</span>
                        <span style={{ flex: 1, height: 1, background: '#e2e8f0', margin: '0 8px' }} />
                        <span>3. Proof</span>
                      </div>

                      <div style={{ textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: '#0f172a' }}>
                        UPI / QR Payment
                      </div>

                      {/* Quick Amount Pills */}
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 6 }}>DEPOSIT AMOUNT</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                          {[1000, 5000, 10000, 50000].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setDepForm({ ...depForm, amount: String((Number(depForm.amount) || 0) + amt) })}
                              style={{ padding: '7px 4px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: 11.5, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}
                            >
                              +{amt.toLocaleString('en-IN')}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Large Amount Input */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0' }}>
                        <span style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>₹</span>
                        <input
                          required
                          type="number"
                          min="1"
                          placeholder="0"
                          value={depForm.amount}
                          onChange={(e) => setDepForm({ ...depForm, amount: e.target.value })}
                          style={{ width: 140, border: 'none', borderBottom: '2px solid #e2e8f0', fontSize: 30, fontWeight: 800, color: '#0f172a', textAlign: 'center', outline: 'none', background: 'transparent' }}
                        />
                      </div>

                      {/* Summary Box */}
                      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#64748b' }}>Deposit amount</span>
                          <strong style={{ color: '#0f172a' }}>₹{Number(depForm.amount || 0).toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#64748b' }}>Platform fee</span>
                          <strong style={{ color: '#0f172a' }}>₹0 · we don&apos;t charge one</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: 6 }}>
                          <span style={{ color: '#64748b' }}>Credited to your account</span>
                          <strong style={{ color: '#2563eb' }}>₹{Number(depForm.amount || 0).toLocaleString('en-IN')}</strong>
                        </div>
                      </div>

                      <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 46, borderRadius: 12, fontSize: 14.5, fontWeight: 700 }}>
                        Continue &gt;
                      </button>

                      {/* Rules */}
                      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, fontSize: 11.5, color: '#475569', lineHeight: 1.5 }}>
                        <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>Add Funds rules</div>
                        <div>1. The amount you pay must match the screenshot you upload.</div>
                        <div>2. The screenshot must show the transaction ID (UTR).</div>
                      </div>
                      <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: '#059669', letterSpacing: '0.04em' }}>
                        100% SECURE PAYMENTS • UPI / QR
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ textAlign: 'center', padding: 12, background: '#f8fafc', borderRadius: 12, border: '1px solid var(--border)' }}>
                        <small style={{ display: 'block', marginBottom: 6, color: 'var(--muted)' }}>Scan QR to Pay ₹{depForm.amount}</small>
                        {walletData.qrImage ? (
                          <img src={walletData.qrImage} alt="Payment QR" style={{ width: 180, height: 180, objectFit: 'contain' }} />
                        ) : (
                          <div style={{ padding: '24px 0', color: 'var(--muted)', fontSize: '0.85rem' }}>Admin QR not uploaded yet.</div>
                        )}
                      </div>
                      <label className="field"><span>UTR / Transaction ID *</span><input required placeholder="UTR number" value={depForm.utr} onChange={(e) => setDepForm({ ...depForm, utr: e.target.value })} /></label>
                      <label className="field">
                        <span>Upload Payment Proof *</span>
                        <input
                          required
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const r = new FileReader();
                            r.onload = () => setDepForm((p) => ({ ...p, proofImage: r.result }));
                            r.readAsDataURL(f);
                          }}
                        />
                      </label>
                      <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Deposit Request</button>
                    </>
                  )}
                </form>
              </div>
            </div>
          )}

          {walletMode === 'withdraw' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/wallet', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ type: 'withdraw', ...wdForm }),
                });
                const d = await res.json();
                showToast(d.message || d.error || 'Request is waiting', d.error ? 'error' : 'success');
                if (res.ok) {
                  setWalletMode('none');
                  setWdForm({ amount: '', bankDetails: '' });
                  fetch('/api/wallet').then((r) => r.json()).then((w) => setWalletData({ deposits: w.deposits || [], withdraws: w.withdraws || [], qrImage: w.qrImage || '' }));
                }
              }}
              className="app-card form-grid"
            >
              <strong style={{ color: 'var(--navy)' }}>Request Withdrawal</strong>
              <label className="field"><span>Amount (₹) *</span><input required type="number" min="1" max={balance} placeholder="100" value={wdForm.amount} onChange={(e) => setWdForm({ ...wdForm, amount: e.target.value })} /></label>
              <label className="field"><span>Bank / UPI Details *</span><input required placeholder="UPI ID or Account Number" value={wdForm.bankDetails} onChange={(e) => setWdForm({ ...wdForm, bankDetails: e.target.value })} /></label>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Withdraw Request</button>
            </form>
          )}

          <div className="app-card">
            <div className="card-head-row"><span>Deposit Requests</span><small>{walletData.deposits.length}</small></div>
            {walletData.deposits.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>No deposit requests yet.</p>
            ) : (
              walletData.deposits.map((d) => (
                <div key={d._id} className="market-row">
                  <div><strong>₹{d.amount}</strong><div className="m-sub">UTR: {d.utr}</div></div>
                  <span className={`status-pill status-${d.status?.toLowerCase()}`}>{d.status}</span>
                </div>
              ))
            )}
          </div>

          <div className="app-card">
            <div className="card-head-row"><span>Withdrawal Requests</span><small>{walletData.withdraws.length}</small></div>
            {walletData.withdraws.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>No withdrawal requests yet.</p>
            ) : (
              walletData.withdraws.map((w) => (
                <div key={w._id} className="market-row">
                  <div><strong>₹{w.amount}</strong><div className="m-sub">{w.bankDetails}</div></div>
                  <span className={`status-pill status-${w.status?.toLowerCase()}`}>{w.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROFILE VIEW */}
      {view === 'profile' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('home')} className="btn-icon"><BackIcon /></button>
            <span />
            <button onClick={() => setView('settings')} className="btn-icon" aria-label="Settings">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            </button>
          </div>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div className="avatar-circle">{user.fullName?.[0]?.toUpperCase() || 'U'}</div>
            <h2 style={{ marginTop: 8 }}>{user.fullName}</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{user.email}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{user.mobile} · {user.userId}</div>
            <button onClick={() => setView('edit')} className="chip" style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
              Edit profile
            </button>
          </div>
          <div className="mini-grid-3" style={{ marginBottom: 14 }}>
            <div className="mini-card" onClick={() => setView('wallet')}><strong>₹{balance.toLocaleString('en-IN')}</strong><small>Funds</small></div>
            <div className="mini-card"><strong>P&amp;L</strong><small>Daily</small></div>
            <div className="mini-card"><strong>KYC</strong><small>{user.kycStatus}</small></div>
          </div>
          <div className="app-card">
            <div className="profile-row" onClick={() => setView('edit')}>
              <span className="row-icon-label"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg> Account details</span>
              <span><ChevronRight /></span>
            </div>
            <div className="profile-row" onClick={() => setView('edit')}>
              <span className="row-icon-label"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/></svg> Bank accounts</span>
              <span><ChevronRight /></span>
            </div>
            <div className="profile-row" onClick={() => setView('settings')}>
              <span className="row-icon-label"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> App settings</span>
              <span><ChevronRight /></span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-ghost" style={{ width: '100%', color: '#dc2626', marginTop: 12 }}>
            Logout
          </button>
        </div>
      )}

      {/* SETTINGS VIEW */}
      {view === 'settings' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('profile')} className="btn-icon"><BackIcon /></button>
            <h2>Settings</h2>
            <span />
          </div>
          <div className="app-card">
            <div className="profile-row"><span>Theme</span><small>Light <ChevronRight /></small></div>
            <div className="profile-row"><span>Two-factor authentication</span><small>Off <ChevronRight /></small></div>
            <div className="profile-row"><span>Notification preferences</span><small><ChevronRight /></small></div>
            <div className="profile-row" onClick={handleLogout} style={{ color: '#dc2626' }}><span>Log out</span><span /></div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE / KYC VIEW */}
      {view === 'edit' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('profile')} className="btn-icon"><BackIcon /></button>
            <h2>Account Details</h2>
            <span />
          </div>
          {msg && <div className="alert-success">{msg}</div>}
          <form onSubmit={handleSave} className="app-card form-grid">
            <label className="field"><span>Full Name</span><input value={user.fullName || ''} onChange={(e) => setUser({ ...user, fullName: e.target.value })} /></label>
            <label className="field"><span>Email</span><input value={user.email || ''} onChange={(e) => setUser({ ...user, email: e.target.value })} /></label>
            <label className="field"><span>Full Address</span><input value={user.address || ''} onChange={(e) => setUser({ ...user, address: e.target.value })} /></label>
            <label className="field"><span>City</span><input value={user.city || ''} onChange={(e) => setUser({ ...user, city: e.target.value })} /></label>
            <label className="field"><span>State</span><input value={user.state || ''} onChange={(e) => setUser({ ...user, state: e.target.value })} /></label>
            <label className="field"><span>PAN Number</span><input value={user.panNumber || ''} onChange={(e) => setUser({ ...user, panNumber: e.target.value })} /></label>
            <label className="field"><span>Aadhaar Number</span><input value={user.aadhaarNumber || ''} onChange={(e) => setUser({ ...user, aadhaarNumber: e.target.value })} /></label>
            <label className="field"><span>Bank Account</span><input value={user.bankAccount || ''} onChange={(e) => setUser({ ...user, bankAccount: e.target.value })} /></label>
            <label className="field"><span>IFSC Code</span><input value={user.ifscCode || ''} onChange={(e) => setUser({ ...user, ifscCode: e.target.value })} /></label>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%', padding: 14 }}>
              {saving ? 'Saving...' : 'Save Details'}
            </button>
          </form>
        </div>
      )}

      {/* BOTTOM NAVIGATION BAR (V7 Style) */}
      <nav className="bottom-nav">
        <button onClick={() => setView('home')} className={`bnav-item ${view === 'home' ? 'active' : ''}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <small>Market</small>
        </button>
        <button onClick={() => setView('orders')} className={`bnav-item ${view === 'orders' ? 'active' : ''}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h6"/></svg>
          <small>Orders</small>
        </button>
        <button onClick={() => setView('trade')} className={`bnav-item ${view === 'trade' ? 'active' : ''}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>
          <small>Chart</small>
        </button>
        <button onClick={() => setView('positions')} className={`bnav-item ${view === 'positions' ? 'active' : ''}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          <small>Positions</small>
        </button>
        <button onClick={() => setView('profile')} className={`bnav-item ${view === 'profile' ? 'active' : ''}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <small>{user?.fullName ? user.fullName.split(' ')[0] : 'Profile'}</small>
        </button>
      </nav>
    </div>
  );
}
