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


function isIndianMarketOpen(item) {
  const k = (item?.key || item?.name || '').toUpperCase();
  const s = (item?.sub || '').toUpperCase();
  if (k.includes('USDT') || s.includes('CRYPTO') || s.includes('FOREX') || s.includes('COMEX') || s.includes('MCX') || (item?.yahoo || '').includes('=X')) {
    return true;
  }
  const now = new Date();
  const ist = new Date(now.getTime() + (5.5 * 60 + now.getTimezoneOffset()) * 60000);
  const day = ist.getDay();
  if (day === 0 || day === 6) return false;
  const mins = ist.getHours() * 60 + ist.getMinutes();
  return mins >= 9 * 60 + 15 && mins <= 15 * 60 + 30;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [wdBusy, setWdBusy] = useState(false);
  const [depBusy, setDepBusy] = useState(false);
  const [stmtLoading, setStmtLoading] = useState(false);
  const [showBalDrop, setShowBalDrop] = useState(false);
  const [bottomAlert, setBottomAlert] = useState(null);

  const playOrderChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {}
  };

  const [pickerTab, setPickerTab] = useState('ALL');
  const [pickerSearch, setPickerSearch] = useState('');
  const [favSymbols, setFavSymbols] = useState(() => {
    if (typeof window !== 'undefined') {
      try { return JSON.parse(localStorage.getItem('txo_fav_symbols') || '[]'); } catch {}
    }
    return [];
  });
  const toggleFav = (sym) => {
    setFavSymbols((prev) => {
      const next = prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym];
      try { localStorage.setItem('txo_fav_symbols', JSON.stringify(next)); } catch {}
      return next;
    });
  };
  const [marketTab, setMarketTab] = useState('Stocks');
  const [searchQuery, setSearchQuery] = useState('');
  const [orderSheet, setOrderSheet] = useState(null);
  const [sheetAlert, setSheetAlert] = useState(null);
  const [orderType, setOrderType] = useState('Market');
  const [limitPrice, setLimitPrice] = useState('');
  const [showSlTp, setShowSlTp] = useState(false);
  const [sheetSide, setSheetSide] = useState('BUY');
  const [slPrice, setSlPrice] = useState('');
  const [tpPrice, setTpPrice] = useState('');
  const [market, setMarket] = useState({ stocks: [], forex: [], crypto: [] });
  const [news, setNews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [positions, setPositions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [walletData, setWalletData] = useState({ deposits: [], withdraws: [], qrImage: '', upiId: '', bankDetails: '' });
  const [walletMode, setWalletMode] = useState('none'); // 'none' | 'deposit' | 'withdraw'
  const [depStep, setDepStep] = useState(1);
  const [wdStep, setWdStep] = useState(1);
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
      setWalletData({ deposits: d.deposits || [], withdraws: d.withdraws || [], qrImage: d.qrImage || '', upiId: d.upiId || '', bankDetails: d.bankDetails || '' });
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
          mcx: d.mcx?.length ? d.mcx : prev.mcx,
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


  // AUTO SL-TP MONITOR (per user._id)
  useEffect(() => {
    if (!user?._id || !showSlTp) return;
    const sl = Number(slPrice);
    const tp = Number(tpPrice);
    if (!sl && !tp) return;
    const active = positions.filter((p) => p.status === 'Active' && (!p.userId || p.userId === user._id));
    for (const pos of active) {
      const lp = getLivePrice(pos.symbol);
      if (!lp) continue;
      const hitSL = sl > 0 && (pos.side === 'BUY' ? lp <= sl : lp >= sl);
      const hitTP = tp > 0 && (pos.side === 'BUY' ? lp >= tp : lp <= tp);
      if (hitSL || hitTP) {
        exitPosition(pos);
        setSlPrice('');
        setTpPrice('');
        setShowSlTp(false);
        break;
      }
    }
  }, [market, user, showSlTp, slPrice, tpPrice, positions]);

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
      playOrderChime();
      setBottomAlert(data.message || `${side} order executed`);
      setTimeout(() => setBottomAlert(null), 3200);
      notify('Order Executed', data.message);
      fetch('/api/orders').then((r) => r.json()).then((d) => {
        if (d.orders) setOrders(d.orders);
        if (d.positions) setPositions(d.positions);
        if (d.balance !== undefined) setBalance(d.balance);
      });
      return true;
    } else {
      const errMsg = data.error || 'Insufficient balance or order failed';
      showToast(errMsg, 'error');
      setSheetAlert({ msg: errMsg, type: 'error' });
      return false;
    }
  };

  const exitPosition = async (pos) => {
    const exitPrice = getLivePrice(pos.symbol) || pos.entryPrice || pos.avgPrice;
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ positionId: pos._id, exitPrice }),
    });
    if (res.ok) {
      showToast('Position exited successfully', 'success');
      playOrderChime();
      setBottomAlert('Position exited successfully');
      setTimeout(() => setBottomAlert(null), 3200);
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
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img src="/logo.jpg" alt="TradesXO" style={{ height: 28, width: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button type="button" onClick={() => setShowBalDrop((v) => !v)} style={{ padding: '5px 11px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b', lineHeight: 1 }}>M2M</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#059669', marginTop: 2 }}>₹{((user.balance || 0) + positions.filter((p) => p.status === 'Active').reduce((acc, p) => { const lp = getLivePrice(p.symbol) || Number(p.avgPrice || p.entryPrice || 0); const entry = Number(p.avgPrice || p.entryPrice || lp); return acc + (p.side === 'BUY' ? (lp - entry) * Number(p.qty || 0) : (entry - lp) * Number(p.qty || 0)); }, 0)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.5" style={{ transform: showBalDrop ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}><path d="m6 9 6 6 6-6"/></svg>
              </button>
            </div>
          </div>
          {showBalDrop && (() => {
            const marginUsed = positions.filter((p) => p.status === 'Active').reduce((acc, p) => acc + (Number(p.avgPrice || p.entryPrice || 0) * Number(p.qty || 0)), 0);
            const ledger = (user.balance || 0) + marginUsed;
            return (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                <div style={{ padding: '10px 14px', borderRight: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b' }}>LEDGER BALANCE</div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>₹{ledger.toLocaleString('en-IN')}</div>
                </div>
                <div style={{ padding: '10px 14px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b' }}>MARGIN AVAILABLE</div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>₹{(user.balance || 0).toLocaleString('en-IN')}</div>
                </div>
                <div style={{ padding: '10px 14px', borderRight: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b' }}>MARGIN USED</div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: '#d97706', marginTop: 2 }}>₹{marginUsed.toLocaleString('en-IN')}</div>
                </div>
                <div style={{ padding: '10px 14px' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b' }}>M2M</div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: '#059669', marginTop: 2 }}>₹{(user.balance || 0).toLocaleString('en-IN')}</div>
                </div>
              </div>
            );
          })()}
          <div style={{ display: 'flex', gap: 18, overflowX: 'auto', padding: '0 14px', borderBottom: '1px solid #e2e8f0', scrollbarWidth: 'none' }}>
            {[{ id: 'Stocks', label: 'WATCHLIST' }, { id: 'IndexFut', label: 'INDEX FUT' }, { id: 'IndexOpt', label: 'INDEX OPT' }, { id: 'StockFut', label: 'STOCK FUT' }, { id: 'McxFut', label: 'MCX FUT' }, { id: 'Crypto', label: 'CRYPTO' }, { id: 'Forex', label: 'FOREX' }, { id: 'Comex', label: 'COMEX' }].map((t) => {
              const active = marketTab === t.id;
              return (
                <button key={t.id} type="button" onClick={() => setMarketTab(t.id)} style={{ padding: '12px 2px', border: 'none', borderBottom: active ? '2px solid #2563eb' : '2px solid transparent', background: 'transparent', color: active ? '#0f172a' : '#64748b', fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', cursor: 'pointer' }}>
                  {t.label}
                </button>
              );
            })}
          </div>
          {(['IndexFut', 'IndexOpt', 'StockFut'].includes(marketTab) && !isIndianMarketOpen({ key: 'NIFTY', sub: 'NSE FO' })) && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 14px', background: '#fef2f2', borderBottom: '1px solid #fecaca', color: '#dc2626', fontSize: 11.5, fontWeight: 700 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                <span>Market Closed ({new Date().getDay() === 6 ? 'Saturday Closure' : new Date().getDay() === 0 ? 'Sunday Closure' : 'Trading starts at 09:16 IST'})</span>
              </div>
              <span style={{ fontSize: 10.5, opacity: 0.85 }}>{marketTab === 'IndexFut' ? 'INDEX FUT' : marketTab === 'IndexOpt' ? 'INDEX OPT' : 'STOCK FUT'}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#f8fafc' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" placeholder="Search symbols..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, width: '100%', color: '#0f172a' }} />
            </div>
            <button type="button" onClick={() => { setPickerSearch(''); setView('addSymbol'); }} style={{ height: 38, padding: '0 14px', borderRadius: 10, border: 'none', background: '#2563eb', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>+ Trade</button>
          </div>
          <div>
            {(marketTab === 'Crypto'
              ? (market.crypto || [])
              : marketTab === 'Forex'
              ? (market.forex || [])
              : marketTab === 'McxFut'
              ? (market.mcx || []).slice(0, 3)
              : marketTab === 'Comex'
              ? (market.mcx || []).slice(3)
              : marketTab === 'IndexFut'
              ? (market.stocks || []).slice(0, 3)
              : marketTab === 'IndexOpt' || marketTab === 'StockFut'
              ? (market.stocks || []).slice(3)
              : [...(market.stocks || []), ...(market.mcx || []), ...(market.crypto || []), ...(market.forex || [])])
              .filter((item) => { const q = searchQuery.trim().toLowerCase(); return !q || (item.name || '').toLowerCase().includes(q) || (item.sub || '').toLowerCase().includes(q); })
              .map((item) => {
                const exch = (item.key || '').includes('USDT') ? 'CRYPTO' : (item.yahoo || '').includes('=X') ? 'FOREX' : 'NSE FO';
                return (
                  <div key={item.key || item.name} onClick={() => { setActiveSymbol(item.name); setOrderSheet(item); setLimitPrice(''); setSheetAlert(null); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}>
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
      
      {/* V7 WATCHLIST PICKER SCREEN */}
      {view === 'addSymbol' && (() => {
        const allSyms = [
          ...(market.stocks || []).map((x) => ({ ...x, seg: 'STOCKS' })),
          ...(market.mcx || []).map((x) => ({ ...x, seg: 'MCX' })),
          ...(market.crypto || []).map((x) => ({ ...x, seg: 'CRYPTO' })),
          ...(market.forex || []).map((x) => ({ ...x, seg: 'FOREX' })),
        ];
        const filtered = allSyms.filter((item) => {
          const q = pickerSearch.trim().toLowerCase();
          const matchQ = !q || (item.name || '').toLowerCase().includes(q) || (item.sub || '').toLowerCase().includes(q);
          const matchTab = pickerTab === 'ALL' || item.seg === pickerTab;
          return matchQ && matchTab;
        });
        return (
          <div style={{ background: '#fff', minHeight: 'calc(100vh - 64px)', paddingBottom: 80 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderBottom: '1px solid #e2e8f0' }}>
              <button type="button" onClick={() => setView('home')} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#fff', fontSize: 16, cursor: 'pointer' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                <input
                  type="text"
                  placeholder="Search Watchlist"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13.5, width: '100%', color: '#0f172a' }}
                />
                {pickerSearch && (
                  <button type="button" onClick={() => setPickerSearch('')} style={{ border: 'none', background: 'transparent', fontSize: 12, color: '#64748b', fontWeight: 700, cursor: 'pointer' }}>Clear</button>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '10px 14px', borderBottom: '1px solid #f1f5f9', scrollbarWidth: 'none' }}>
              {[
                { id: 'ALL', label: 'WATCHLIST' },
                { id: 'STOCKS', label: 'INDEX / STOCKS' },
                { id: 'MCX', label: 'MCX / COMEX' },
                { id: 'CRYPTO', label: 'CRYPTO' },
                { id: 'FOREX', label: 'FOREX' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPickerTab(t.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: 'none',
                    background: pickerTab === t.id ? '#eff6ff' : '#f1f5f9',
                    color: pickerTab === t.id ? '#2563eb' : '#475569',
                    fontSize: 11.5,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div>
              {filtered.map((item) => {
                const isFav = favSymbols.includes(item.name);
                return (
                  <div key={item.key || item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px', borderBottom: '1px solid #f1f5f9' }}>
                    <strong style={{ fontSize: 14, color: '#0f172a' }}>{item.name}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <button type="button" onClick={() => { setActiveSymbol(item.name); setView('trade'); }} style={{ border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', padding: 2 }} title="Open Chart">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>
                      </button>
                      <button type="button" onClick={() => { setActiveSymbol(item.name); setOrderSheet(item); setLimitPrice(''); setSheetAlert(null); }} style={{ border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', padding: 2 }} title="Trade">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16l4-4-4-4M8 12h8"/></svg>
                      </button>
                      <button type="button" onClick={() => toggleFav(item.name)} style={{ border: 'none', background: 'transparent', color: isFav ? '#2563eb' : '#94a3b8', cursor: 'pointer', padding: 2 }} title="Favorite">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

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
        <div style={{ background: '#ffffff', minHeight: 'calc(100vh - 64px)', paddingBottom: 84 }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #e2e8f0', fontSize: 17, fontWeight: 800, color: '#0f172a' }}>
            Orders
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid #e2e8f0' }}>
            {[
              { id: 'Open', count: orders.filter((o) => o.status === 'Pending').length },
              { id: 'Executed', count: orders.filter((o) => o.status === 'Executed').length },
              { id: 'Rejected', count: orders.filter((o) => o.status === 'Rejected').length },
            ].map((t) => {
              const active = orderTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOrderTab(t.id)}
                  style={{
                    padding: '12px 4px',
                    border: 'none',
                    borderBottom: active ? '2px solid #2563eb' : '2px solid transparent',
                    background: 'transparent',
                    color: active ? '#0f172a' : '#64748b',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <span>{t.id}</span>
                  {t.count > 0 && (
                    <span style={{ fontSize: 11, fontWeight: 800, padding: '1px 6px', borderRadius: 999, background: active ? '#2563eb' : '#f1f5f9', color: active ? '#fff' : '#475569' }}>
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div>
            {(() => {
              const list = orders.filter((o) =>
                orderTab === 'Open' ? o.status === 'Pending' : orderTab === 'Rejected' ? o.status === 'Rejected' : o.status === 'Executed'
              );
              if (!list.length) {
                return (
                  <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8', fontSize: 14, fontWeight: 600 }}>
                    No {orderTab.toLowerCase()} orders
                  </div>
                );
              }
              return list.map((o) => (
                <div key={o._id} style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 15, color: '#0f172a' }}>{o.symbol}</strong>
                    <span style={{
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: 6,
                      border: o.status === 'Rejected' ? '1px solid #fecaca' : '1px solid #bbf7d0',
                      background: o.status === 'Rejected' ? '#fef2f2' : '#ecfdf5',
                      color: o.status === 'Rejected' ? '#dc2626' : '#059669',
                    }}>
                      {o.status?.toUpperCase() || 'EXECUTED'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: 5,
                        background: o.side === 'BUY' ? '#ecfdf5' : '#fef2f2',
                        color: o.side === 'BUY' ? '#059669' : '#dc2626',
                      }}>
                        {o.side}
                      </span>
                      <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>MARKET</span>
                    </div>
                    <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                      {o.createdAt ? new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#334155', marginTop: 6, fontWeight: 600 }}>
                    Qty: <strong>{o.qty}</strong> &nbsp;@&nbsp; <strong>₹{Number(o.price || 0).toFixed(2)}</strong>
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}
      {view === 'positions' && (() => {
        const activeList = positions.filter((p) => p.status === 'Active');
        const closedList = positions.filter((p) => p.status !== 'Active');
        const totalPnl = activeList.reduce((acc, p) => {
          const lp = getLivePrice(p.symbol) || Number(p.avgPrice || p.entryPrice || 0);
          const entry = Number(p.avgPrice || p.entryPrice || lp);
          const mtm = p.side === 'BUY' ? (lp - entry) * Number(p.qty || 0) : (entry - lp) * Number(p.qty || 0);
          return acc + mtm;
        }, 0);
        const marginUsed = activeList.reduce((acc, p) => acc + Number(p.avgPrice || p.entryPrice || 0) * Number(p.qty || 0), 0);
        const totalFund = (user.balance || 0) + marginUsed;
        const m2mTotal = (user.balance || 0) + totalPnl;
        const shownList = posTab === 'Active' ? activeList : closedList;

        return (
          <div style={{ background: '#f5f7fb', minHeight: 'calc(100vh - 64px)', paddingBottom: 84 }}>
            <div style={{ background: '#fff', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 18, color: '#0f172a' }}>Position</strong>
              {activeList.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    for (const p of activeList) {
                      await exitPosition(p);
                    }
                  }}
                  style={{ padding: '7px 12px', borderRadius: 9, border: 'none', background: '#ef4444', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  Batch Close
                </button>
              )}
            </div>

            {/* Tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#fff', borderBottom: '1px solid #e2e8f0' }}>
              <button type="button" onClick={() => setPosTab('Active')} style={{ padding: '11px 8px', border: 'none', borderBottom: posTab === 'Active' ? '2px solid #2563eb' : '2px solid transparent', background: '#fff', fontSize: 13, fontWeight: 700, color: posTab === 'Active' ? '#0f172a' : '#64748b', cursor: 'pointer' }}>
                Active ({activeList.length})
              </button>
              <button type="button" onClick={() => setPosTab('Closed')} style={{ padding: '11px 8px', border: 'none', borderBottom: posTab === 'Closed' ? '2px solid #2563eb' : '2px solid transparent', background: '#fff', fontSize: 13, fontWeight: 700, color: posTab === 'Closed' ? '#0f172a' : '#64748b', cursor: 'pointer' }}>
                Closed ({closedList.length})
              </button>
            </div>

            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {stmtLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', fontSize: 13.5, fontWeight: 600 }}>
                <div style={{ width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', margin: '0 auto 10px', animation: 'spin 0.7s linear infinite' }} />
                Loading statement...
              </div>
            ) : (
            <>
              {/* TOTAL P&L Card */}
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '14px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>TOTAL P&amp;L</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: totalPnl >= 0 ? '#059669' : '#dc2626', marginTop: 4 }}>
                  {totalPnl >= 0 ? '+' : '-'}₹{Math.abs(totalPnl).toFixed(2)}
                </div>
              </div>

              {/* 4-Card Horizontal Strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(105px, 1fr))', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b' }}>TOTAL FUND</div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a', marginTop: 3 }}>₹{totalFund.toLocaleString('en-IN')}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b' }}>M2M</div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: m2mTotal >= 0 ? '#059669' : '#dc2626', marginTop: 3 }}>₹{m2mTotal.toLocaleString('en-IN')}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b' }}>AVAIL. MARGIN</div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a', marginTop: 3 }}>₹{(user.balance || 0).toLocaleString('en-IN')}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b' }}>USED MARGIN</div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#d97706', marginTop: 3 }}>₹{marginUsed.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {/* Position Rows */}
              {shownList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8', fontSize: 13.5, fontWeight: 600 }}>
                  No {posTab.toLowerCase()} positions
                </div>
              ) : (
                shownList.map((p) => {
                  const entry = Number(p.avgPrice || p.entryPrice || 0);
                  const lp = getLivePrice(p.symbol) || entry;
                  const mtm = p.status === 'Active' ? (p.side === 'BUY' ? (lp - entry) * Number(p.qty || 0) : (entry - lp) * Number(p.qty || 0)) : Number(p.pnl || 0);
                  return (
                    <div key={p._id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 7px', borderRadius: 5, background: p.side === 'BUY' ? '#ecfdf5' : '#fef2f2', color: p.side === 'BUY' ? '#059669' : '#dc2626' }}>{p.side}</span>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 5, background: '#eff6ff', color: '#2563eb' }}>MARKET</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>Qty {p.qty}</span>
                        </div>
                        <strong style={{ fontSize: 15, color: mtm >= 0 ? '#059669' : '#dc2626' }}>
                          {mtm >= 0 ? '+' : ''}₹{mtm.toFixed(2)}
                        </strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                        <div>
                          <strong style={{ fontSize: 15, color: '#0f172a' }}>{p.symbol}</strong>
                          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                            {p.status === 'Active' ? `${entry.toFixed(2)} → ${lp.toFixed(2)}` : `Entry: ₹${entry.toFixed(2)} • Closed`}
                          </div>
                        </div>
                        {p.status === 'Active' && (
                          <button type="button" onClick={() => exitPosition(p)} style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                            Exit
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })()}

      {view === 'deposit' && (
        <div style={{ background: '#f5f7fb', minHeight: 'calc(100vh - 64px)', paddingBottom: 84 }}>
          <div style={{ background: '#fff', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" onClick={() => setView('wallet')} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#fff', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
            <strong style={{ fontSize: 17, color: '#0f172a' }}>{depStep === 1 ? 'Deposit Funds' : `Pay ₹${depForm.amount} & Upload Proof`}</strong>
          </div>
          <div style={{ padding: 14 }}>
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 16 }}>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (depStep === 1) {
                      setDepStep(2);
                      return;
                    }
                    setDepBusy(true);
                    try {
                      const res = await fetch('/api/wallet', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ type: 'deposit', ...depForm }),
                      });
                      const d = await res.json();
                      if (res.ok) {
                        showToast('Request is waiting', 'success');
                        setView('wallet');
                        setDepStep(1);
                        setDepForm({ amount: '', utr: '', proofImage: '' });
                        fetch('/api/wallet').then((r) => r.json()).then((w) => setWalletData({ deposits: w.deposits || [], withdraws: w.withdraws || [], qrImage: w.qrImage || '' }));
                      } else {
                        showToast(d.error || 'Failed to submit deposit', 'error');
                      }
                    } finally {
                      setDepBusy(false);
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
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>Continue <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></span>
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
                        {walletData.upiId && (
                          <div style={{ marginTop: 10, padding: '8px 10px', background: '#f8fafc', borderRadius: 8, fontSize: 12.5, color: '#0f172a', fontWeight: 700 }}>
                            UPI ID: {walletData.upiId}
                          </div>
                        )}
                        {walletData.bankDetails && (
                          <div style={{ marginTop: 6, padding: '8px 10px', background: '#f8fafc', borderRadius: 8, fontSize: 12, color: '#334155', fontWeight: 600 }}>
                            Bank: {walletData.bankDetails}
                          </div>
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
                      <button type="submit" disabled={depBusy} className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        {depBusy ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> : 'Submit Deposit Request'}
                      </button>
                    </>
                  )}
                </form>
            </div>
          </div>
        </div>
      )}

    
      
      {view === 'withdraw' && (
        <div style={{ background: '#f5f7fb', minHeight: 'calc(100vh - 64px)', paddingBottom: 84 }}>
          <div style={{ background: '#fff', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" onClick={() => setView('wallet')} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <strong style={{ fontSize: 17, color: '#0f172a' }}>Withdraw Funds</strong>
          </div>
          <div style={{ padding: 14 }}>
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 16 }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (wdStep === 1) {
                    setWdStep(2);
                    return;
                  }
                  setWdBusy(true);
                  try {
                    const res = await fetch('/api/wallet', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ type: 'withdraw', ...wdForm }),
                    });
                    const d = await res.json();
                    showToast(d.message || d.error || 'Withdrawal request submitted', d.error ? 'error' : 'success');
                    if (res.ok) {
                      setView('wallet');
                      setWdStep(1);
                      setWdForm({ amount: '', bankDetails: '' });
                      fetch('/api/wallet').then((r) => r.json()).then((w) => setWalletData({ deposits: w.deposits || [], withdraws: w.withdraws || [], qrImage: w.qrImage || '' }));
                    }
                  } finally {
                    setWdBusy(false);
                  }
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#64748b', padding: '4px 0' }}>
                  <span style={{ color: wdStep === 1 ? '#2563eb' : '#059669' }}>1. Amount</span>
                  <span style={{ flex: 1, height: 1, background: '#e2e8f0', margin: '0 8px' }} />
                  <span style={{ color: wdStep === 2 ? '#2563eb' : '#64748b' }}>2. Details</span>
                  <span style={{ flex: 1, height: 1, background: '#e2e8f0', margin: '0 8px' }} />
                  <span>3. Confirm</span>
                </div>

                {wdStep === 1 ? (
                  <>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>WITHDRAW AMOUNT</span>
                        <button type="button" onClick={() => setWdForm({ ...wdForm, amount: '' })} style={{ border: 'none', background: 'transparent', fontSize: 11.5, fontWeight: 700, color: '#2563eb', cursor: 'pointer' }}>Reset</button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                        {[
                          { label: '25%', pct: 0.25 },
                          { label: '50%', pct: 0.5 },
                          { label: '75%', pct: 0.75 },
                          { label: 'All', pct: 1 },
                        ].map((p) => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => setWdForm({ ...wdForm, amount: String(Math.floor((user.balance || 0) * p.pct)) })}
                            style={{ padding: '7px 4px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: 11.5, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0' }}>
                      <span style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>₹</span>
                      <input
                        required
                        type="number"
                        min="1"
                        placeholder="0"
                        value={wdForm.amount}
                        onChange={(e) => setWdForm({ ...wdForm, amount: e.target.value })}
                        style={{ width: 140, border: 'none', borderBottom: '2px solid #e2e8f0', fontSize: 30, fontWeight: 800, color: '#0f172a', textAlign: 'center', outline: 'none', background: 'transparent' }}
                      />
                    </div>

                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b' }}>Withdrawal amount</span>
                        <strong style={{ color: '#0f172a' }}>₹{Number(wdForm.amount || 0).toLocaleString('en-IN')}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b' }}>Platform fee</span>
                        <strong style={{ color: '#0f172a' }}>₹0 &middot; we don&apos;t charge one</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: 6 }}>
                        <span style={{ color: '#64748b' }}>You will receive</span>
                        <strong style={{ color: '#2563eb' }}>₹{Number(wdForm.amount || 0).toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 46, borderRadius: 12, fontSize: 14.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <span>Continue &bull; ₹{Number(wdForm.amount || 0).toLocaleString('en-IN')}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                    <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: '#059669' }}>
                      100% SECURE PAYOUTS &bull; BANK &amp; UPI
                    </div>
                  </>
                ) : (
                  <>
                    <label className="field"><span>Bank / UPI Details *</span><input required placeholder="UPI ID or Account Number & IFSC" value={wdForm.bankDetails} onChange={(e) => setWdForm({ ...wdForm, bankDetails: e.target.value })} /></label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => setWdStep(1)} className="btn btn-ghost" style={{ flex: 1 }}>Back</button>
                      <button type="submit" disabled={wdBusy} className="btn btn-primary" style={{ flex: 2, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        {wdBusy ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> : 'Submit Withdraw Request'}
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      )}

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
            <button onClick={() => { setView('deposit'); setDepStep(1); setWalletMsg(''); }} className="btn btn-primary" style={{ background: '#7c3aed' }}>↓ Add funds</button>
            <button onClick={() => { setWalletMode(walletMode === 'withdraw' ? 'none' : 'withdraw'); setWalletMsg(''); }} className="btn btn-ghost">↑ Withdraw</button>
          </div>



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
              <label className="field"><span>Amount (₹) *</span><input required type="number" min="1" placeholder="100" value={wdForm.amount} onChange={(e) => setWdForm({ ...wdForm, amount: e.target.value })} /></label>
              <label className="field"><span>Bank / UPI Details *</span><input required placeholder="UPI ID or Account Number" value={wdForm.bankDetails} onChange={(e) => setWdForm({ ...wdForm, bankDetails: e.target.value })} /></label>
              <button type="submit" disabled={wdBusy} className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {wdBusy ? <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> : 'Submit Withdraw Request'}
                </button>
            </form>
          )}

          <div className="app-card">
            <div className="card-head-row"><span>Deposit Requests</span><small>{walletData.deposits.length}</small></div>
            {walletData.deposits.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>No deposit requests yet.</p>
            ) : (
              walletData.deposits.map((d) => (
                <div key={d._id} className="market-row">
                  <div><strong>₹{d.amount}</strong><div className="m-sub">UTR: {d.utr}</div>{d.note && <div style={{ fontSize: 11.5, color: '#dc2626', fontWeight: 600, marginTop: 2 }}>Reason: {d.note}</div>}</div>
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
                  <div><strong>₹{w.amount}</strong><div className="m-sub">{w.bankDetails}</div>{w.note && <div style={{ fontSize: 11.5, color: '#dc2626', fontWeight: 600, marginTop: 2 }}>Reason: {w.note}</div>}</div>
                  <span className={`status-pill status-${w.status?.toLowerCase()}`}>{w.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROFILE VIEW */}
      {view === 'profile' && (
        <div style={{ background: '#f5f7fb', minHeight: 'calc(100vh - 64px)', paddingBottom: 84 }}>
          <div style={{ background: '#fff', padding: '14px 16px', borderBottom: '1px solid #e2e8f0', fontSize: 17, fontWeight: 800, color: '#0f172a' }}>
            Profile
          </div>
          <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* User Card */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#2563eb', color: '#fff', fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {(user.fullName || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 16, color: '#0f172a' }}>{user.fullName || 'Trader'}</strong>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 5, background: '#ecfdf5', color: '#059669' }}>ACTIVE</span>
                </div>
                <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>{user.mobile}</div>
                {user.email && <div style={{ fontSize: 12, color: '#94a3b8' }}>{user.email}</div>}
              </div>
            </div>

            {/* Funds & Wallet */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <strong style={{ fontSize: 14.5, color: '#0f172a' }}>Funds &amp; Wallet</strong>
                <strong style={{ fontSize: 16, color: '#059669' }}>₹{(user.balance || 0).toLocaleString('en-IN')}</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <button type="button" onClick={() => { setView('deposit'); setDepStep(1); }} style={{ padding: '12px 6px', borderRadius: 12, border: '1px solid #bbf7d0', background: '#ecfdf5', color: '#059669', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>Add</button>
                <button type="button" onClick={() => { setView('withdraw'); setWdStep(1); }} style={{ padding: '12px 6px', borderRadius: 12, border: '1px solid #fde68a', background: '#fffbeb', color: '#d97706', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>Withdraw</button>
                <button type="button" onClick={() => { setView('wallet'); setWalletMode('none'); }} style={{ padding: '12px 6px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>History</button>
              </div>
            </div>

            {/* Quick Links */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden' }}>
              {[
                { label: 'Settlement Bill & Statements', action: () => {
                  setView('statement');
                  setStmtLoading(true);
                  Promise.all([
                    fetch('/api/orders', { cache: 'no-store' }).then((r) => r.json()).then((d) => { if (d.orders) setOrders(d.orders); if (d.positions) setPositions(d.positions); }).catch(() => {}),
                    fetch('/api/wallet', { cache: 'no-store' }).then((r) => r.json()).then((w) => setWalletData({ deposits: w.deposits || [], withdraws: w.withdraws || [], qrImage: w.qrImage || '' })).catch(() => {}),
                  ]).finally(() => setStmtLoading(false));
                } },
                { label: 'Orders', action: () => setView('orders') },
                { label: 'Positions & Margin', action: () => setView('positions') },
                { label: 'Settings', action: () => setView('settings') },
              ].map((item, i) => (
                <button key={item.label} type="button" onClick={item.action} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', border: 'none', borderTop: i > 0 ? '1px solid #f1f5f9' : 'none', background: '#fff', fontSize: 14, fontWeight: 600, color: '#0f172a', cursor: 'pointer', textAlign: 'left' }}>
                  <span>{item.label}</span>
                  <span style={{ color: '#94a3b8', display: 'inline-flex' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></span>
                </button>
              ))}
            </div>

            {/* Logout */}
            <button type="button" onClick={handleLogout} style={{ width: '100%', padding: 14, borderRadius: 12, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 14.5, fontWeight: 700, cursor: 'pointer' }}>
              Logout
            </button>
          </div>
        </div>
      )}

      {/* V7 ORDER BOTTOM SHEET */}
      {orderSheet && (() => {
        const lp = getLivePrice(orderSheet.name) || parseFloat(String(orderSheet.price || '0').replace(/,/g, '')) || 0;
        const activePos = positions.find((p) => p.status === 'Active' && p.symbol === orderSheet.name);
        const entry = activePos ? Number(activePos.avgPrice || activePos.entryPrice || lp) : lp;
        const qtyNum = activePos ? Number(activePos.qty || 1) : 1;
        const mtm = activePos ? (activePos.side === 'BUY' ? (lp - entry) * qtyNum : (entry - lp) * qtyNum) : 0;
        const mktOpen = isIndianMarketOpen(orderSheet);
        return (
          <div className="modal-backdrop" onClick={() => setOrderSheet(null)} style={{ alignItems: 'flex-end', padding: 0 }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 480, background: '#fff', borderRadius: '20px 20px 0 0', padding: '16px 16px 20px', boxShadow: '0 -10px 30px rgba(15,23,42,0.18)', maxHeight: '92vh', overflowY: 'auto' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 16.5, color: '#0f172a' }}>{orderSheet.name}</strong>
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: orderSheet.up ? '#059669' : '#dc2626' }}>₹{lp.toFixed(2)}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>{orderSheet.sub || 'NSE FO'} &bull; LTP {lp.toFixed(2)} &bull; {orderSheet.chg}</div>
                </div>
                <button type="button" onClick={() => setOrderSheet(null)} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 15, cursor: 'pointer' }}>✕</button>
              </div>

              {!mktOpen && (
                <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                  <span>Market Closed (Trading starts at 09:16 IST)</span>
                </div>
              )}

              {/* Current P&L */}
              {activePos && (
                <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b' }}>CURRENT P&amp;L</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: mtm >= 0 ? '#059669' : '#dc2626' }}>{mtm >= 0 ? '+' : ''}₹{mtm.toFixed(2)}</div>
                  </div>
                  <button type="button" onClick={() => { exitPosition(activePos); setOrderSheet(null); }} style={{ padding: '7px 14px', borderRadius: 8, border: 'none', background: '#ef4444', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Exit All</button>
                </div>
              )}

              {/* Charts + BUY/SELL + SL-TP */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => { setActiveSymbol(orderSheet.name); setOrderSheet(null); setView('trade'); }} style={{ padding: '8px 12px', borderRadius: 9, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}>
                  Charts
                </button>
                <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid #cbd5e1', borderRadius: 9, overflow: 'hidden' }}>
                  <button type="button" onClick={() => setSheetSide('BUY')} style={{ padding: '8px 4px', border: 'none', background: sheetSide === 'BUY' ? '#2563eb' : '#fff', color: sheetSide === 'BUY' ? '#fff' : '#475569', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>BUY</button>
                  <button type="button" onClick={() => setSheetSide('SELL')} style={{ padding: '8px 4px', border: 'none', background: sheetSide === 'SELL' ? '#ef4444' : '#fff', color: sheetSide === 'SELL' ? '#fff' : '#475569', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>SELL</button>
                </div>
                <button type="button" onClick={() => {
                    const hasActive = positions.some((p) => p.status === 'Active' && p.symbol === orderSheet.name);
                    if (!hasActive) {
                      setSheetAlert({ msg: 'Please buy this instrument first before setting Stop Loss / Target.', type: 'error' });
                      return;
                    }
                    setSheetAlert(null);
                    setShowSlTp((v) => !v);
                  }} style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #cbd5e1', background: showSlTp ? '#0f172a' : '#fff', fontSize: 11.5, fontWeight: 700, color: showSlTp ? '#fff' : '#334155', cursor: 'pointer' }}>SL - TP</button>
              </div>

              {/* HIGH LOW OPEN PREV CLOSE */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, textAlign: 'center', marginTop: 12, padding: '8px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
                <div><div style={{ fontSize: 9.5, color: '#94a3b8', fontWeight: 700 }}>HIGH</div><div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{orderSheet.high || lp.toFixed(2)}</div></div>
                <div><div style={{ fontSize: 9.5, color: '#94a3b8', fontWeight: 700 }}>LOW</div><div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{orderSheet.low || lp.toFixed(2)}</div></div>
                <div><div style={{ fontSize: 9.5, color: '#94a3b8', fontWeight: 700 }}>OPEN</div><div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{orderSheet.open || lp.toFixed(2)}</div></div>
                <div><div style={{ fontSize: 9.5, color: '#94a3b8', fontWeight: 700 }}>PREV CLOSE</div><div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{orderSheet.prevClose || lp.toFixed(2)}</div></div>
              </div>

              {/* Lot Info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, padding: '7px 10px', borderRadius: 9, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 11.5, color: '#475569' }}>
                <span>Lot Size <strong>{orderSheet.name.includes('NIFTY BANK') ? 30 : orderSheet.name.includes('NIFTY') ? 65 : orderSheet.name.includes('SENSEX') ? 20 : 1}</strong></span>
                <span>Order Lots <strong>{lot}</strong></span>
                <span>Max Lots <strong>50</strong></span>
              </div>

              {showSlTp && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                  <input type="number" placeholder={sheetSide === 'BUY' ? 'Stop Loss (< LTP)' : 'Stop Loss (> LTP)'} value={slPrice} onChange={(e) => setSlPrice(e.target.value)} style={{ height: 38, padding: '0 10px', borderRadius: 10, border: '1px solid #fca5a5', background: '#fef2f2', fontSize: 12.5, fontWeight: 700, color: '#0f172a', outline: 'none' }} />
                  <input type="number" placeholder={sheetSide === 'BUY' ? 'Target (> LTP)' : 'Target (< LTP)'} value={tpPrice} onChange={(e) => setTpPrice(e.target.value)} style={{ height: 38, padding: '0 10px', borderRadius: 10, border: '1px solid #86efac', background: '#ecfdf5', fontSize: 12.5, fontWeight: 700, color: '#0f172a', outline: 'none' }} />
                </div>
              )}
              {/* Price & Lot */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 12px', textAlign: 'center' }}>
                  {orderType === 'Market' ? (
                    <>
                      <div style={{ fontSize: 15.5, fontWeight: 800, color: '#0f172a' }}>Market</div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', marginTop: 2 }}>PRICE</div>
                    </>
                  ) : (
                    <input type="number" placeholder={lp.toFixed(2)} value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} style={{ width: '100%', border: 'none', textAlign: 'center', fontSize: 15, fontWeight: 800, outline: 'none' }} />
                  )}
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <button type="button" onClick={() => setLot((l) => Math.max(1, l - 1))} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>-</button>
                  <div style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      min="1"
                      value={lot}
                      onChange={(e) => setLot(Math.max(1, Number(e.target.value) || 1))}
                      style={{ width: 52, border: 'none', textAlign: 'center', fontSize: 15, fontWeight: 800, color: '#0f172a', outline: 'none', background: 'transparent' }}
                    />
                    <div style={{ fontSize: 9.5, fontWeight: 700, color: '#64748b' }}>LOT ({lot * (orderSheet.name.includes('NIFTY') ? 65 : 1)} QTY)</div>
                  </div>
                  <button type="button" onClick={() => setLot((l) => l + 1)} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>+</button>
                </div>
              </div>

              {/* Market / Limit Toggle */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid #cbd5e1', borderRadius: 10, overflow: 'hidden', marginTop: 10 }}>
                <button type="button" onClick={() => setOrderType('Market')} style={{ padding: '9px', border: 'none', background: orderType === 'Market' ? '#2563eb' : '#fff', color: orderType === 'Market' ? '#fff' : '#475569', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>Market</button>
                <button type="button" onClick={() => setOrderType('Limit')} style={{ padding: '9px', border: 'none', background: orderType === 'Limit' ? '#2563eb' : '#fff', color: orderType === 'Limit' ? '#fff' : '#475569', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>Limit</button>
              </div>

              {/* Intraday / Holding / Available */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 10, padding: '6px 2px', fontSize: 11.5 }}>
                <div><div style={{ color: '#64748b', fontSize: 10, fontWeight: 700 }}>INTRADAY</div><strong style={{ color: '#0f172a' }}>₹{Math.round(lp * lot * 0.1).toLocaleString('en-IN')}</strong></div>
                <div><div style={{ color: '#64748b', fontSize: 10, fontWeight: 700 }}>HOLDING</div><strong style={{ color: '#0f172a' }}>₹{Math.round(lp * lot).toLocaleString('en-IN')}</strong></div>
                <div style={{ textAlign: 'right' }}><div style={{ color: '#64748b', fontSize: 10, fontWeight: 700 }}>AVAILABLE</div><strong style={{ color: '#0f172a' }}>₹{(user.balance || 0).toLocaleString('en-IN')}</strong></div>
              </div>
              {!mktOpen && (
                <div style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 700, color: '#ef4444', marginTop: 4 }}>
                  ● Market Closed (Trading starts at 09:16 IST)
                </div>
              )}

              
              {sheetAlert && (
                <div style={{ marginTop: 10, padding: '9px 12px', borderRadius: 10, fontSize: 12.5, fontWeight: 700, textAlign: 'center', background: sheetAlert.type === 'error' ? '#fef2f2' : '#ecfdf5', color: sheetAlert.type === 'error' ? '#dc2626' : '#059669', border: sheetAlert.type === 'error' ? '1px solid #fecaca' : '1px solid #bbf7d0' }}>
                  {sheetAlert.msg}
                </div>
              )}
              {/* BUY / SELL 2-line buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                <button type="button" disabled={!mktOpen} onClick={async () => { if (await placeOrder('BUY')) setOrderSheet(null); }} style={{ height: 52, borderRadius: 12, border: 'none', background: '#2563eb', color: '#fff', opacity: mktOpen ? 1 : 0.5, cursor: mktOpen ? 'pointer' : 'not-allowed', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 800 }}>BUY</span>
                  <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.92 }}>₹{lp.toFixed(2)}</span>
                </button>
                <button type="button" disabled={!mktOpen} onClick={async () => { if (await placeOrder('SELL')) setOrderSheet(null); }} style={{ height: 52, borderRadius: 12, border: 'none', background: '#ef4444', color: '#fff', opacity: mktOpen ? 1 : 0.5, cursor: mktOpen ? 'pointer' : 'not-allowed', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 800 }}>SELL</span>
                  <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.92 }}>₹{lp.toFixed(2)}</span>
                </button>
              </div>

              <div style={{ textAlign: 'center', fontSize: 10.5, color: '#94a3b8', marginTop: 10, lineHeight: 1.4 }}>
                All market and pending orders (Limit, Target, and Stop Loss) will be executed based on the Bid/Ask price.
              </div>
            </div>
          </div>
        );
      })()}



      {/* SETTLEMENT BILL & STATEMENTS */}
      {view === 'statement' && (
        <div style={{ background: '#f5f7fb', minHeight: 'calc(100vh - 64px)', paddingBottom: 84 }}>
          <div style={{ background: '#fff', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="button" onClick={() => setView('profile')} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <strong style={{ fontSize: 16.5, color: '#0f172a' }}>Settlement Bill &amp; Statements</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                const rows = [
                  ['Type', 'Details', 'Amount/Price', 'Status', 'Date'],
                  ...orders.map((o) => ['ORDER', `${o.side} ${o.symbol} x${o.qty}`, o.price, o.status, o.createdAt || '']),
                  ...(walletData.deposits || []).map((d) => ['DEPOSIT', `UTR: ${d.utr}`, d.amount, d.status, d.createdAt || '']),
                  ...(walletData.withdraws || []).map((w) => ['WITHDRAW', w.bankDetails || '', w.amount, w.status, w.createdAt || '']),
                ];
                const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `tradesxo-statement-${user.userId || 'account'}.csv`;
                a.click();
                URL.revokeObjectURL(url);
                showToast('Statement exported (CSV)', 'success');
              }}
              style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Export CSV
            </button>
          </div>

          <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <strong style={{ fontSize: 14, color: '#0f172a' }}>Positions &amp; Trading History ({positions.length + orders.length})</strong>
              {positions.map((p) => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
                  <div>
                    <strong>{p.side} {p.symbol}</strong> <span style={{ color: '#64748b' }}>x{p.qty}</span>
                    <div style={{ fontSize: 10.5, color: '#94a3b8' }}>
                      Open: {p.createdAt ? new Date(p.createdAt).toLocaleString('en-IN') : '—'}
                      {p.status !== 'Active' && p.updatedAt ? ` • Closed: ${new Date(p.updatedAt).toLocaleString('en-IN')}` : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>₹{Number(p.avgPrice || p.entryPrice || 0).toFixed(2)}</strong>
                    <div style={{ fontSize: 11, color: p.status === 'Active' ? '#2563eb' : '#059669' }}>{p.status}</div>
                  </div>
                </div>
              ))}
              {orders.length === 0 ? (
                <div style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 8 }}>No trades yet.</div>
              ) : (
                orders.slice(0, 30).map((o) => (
                  <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12.5 }}>
                    <div><strong>{o.side} {o.symbol}</strong> <span style={{ color: '#64748b' }}>x{o.qty}</span></div>
                    <div style={{ textAlign: 'right' }}><strong>₹{Number(o.price || 0).toFixed(2)}</strong> <span style={{ color: '#059669', fontSize: 11 }}>{o.status}</span></div>
                  </div>
                ))
              )}
            </div>

            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <strong style={{ fontSize: 14, color: '#0f172a' }}>Deposits &amp; Withdrawals ({(walletData.deposits?.length || 0) + (walletData.withdraws?.length || 0)})</strong>
              {(walletData.deposits || []).map((d) => (
                <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12.5 }}>
                  <div><strong style={{ color: '#059669' }}>DEPOSIT</strong> <span style={{ color: '#64748b' }}>UTR: {d.utr}</span></div>
                  <div><strong>₹{d.amount}</strong> <span style={{ fontSize: 11, color: '#64748b' }}>{d.status}</span></div>
                </div>
              ))}
              {(walletData.withdraws || []).map((w) => (
                <div key={w._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12.5 }}>
                  <div><strong style={{ color: '#dc2626' }}>WITHDRAW</strong> <span style={{ color: '#64748b' }}>{w.bankDetails}</span></div>
                  <div><strong>₹{w.amount}</strong> <span style={{ fontSize: 11, color: '#64748b' }}>{w.status}</span></div>
                </div>
              ))}
            </div>
            </>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM ORDER POPUP */}
      {bottomAlert && (
        <div style={{
          position: 'fixed',
          bottom: 72,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(92vw, 420px)',
          background: '#0f172a',
          color: '#ffffff',
          padding: '12px 16px',
          borderRadius: 12,
          fontSize: 13.5,
          fontWeight: 700,
          boxShadow: '0 10px 28px rgba(15,23,42,0.28)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span>{bottomAlert}</span>
          <span style={{ fontSize: 11, color: '#10b981', fontWeight: 800 }}>FILLED</span>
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
