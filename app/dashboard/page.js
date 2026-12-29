'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [view, setView] = useState('home'); // 'home' | 'market' | 'trade' | 'orders' | 'positions' | 'wallet' | 'profile' | 'settings' | 'edit'
  const [segment, setSegment] = useState('Stocks');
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
  }, [router]);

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
      {/* Top Bar for Home */}
      {view === 'home' && (
        <div className="app-topbar">
          <div className="app-search">
            <span>🔍</span>
            <input placeholder="Search options" />
          </div>
          <button onClick={() => setView('wallet')} className="app-icon-btn">
            <span>💳</span>
            <small>Funds</small>
          </button>
          <button onClick={() => setView('profile')} className="app-icon-btn">
            <span>👤</span>
            <small>Profile</small>
          </button>
        </div>
      )}

      {/* HOME VIEW */}
      {view === 'home' && (
        <div className="app-content">
          <div className="app-tabs">
            {['Stocks', 'Forex', 'Crypto'].map((s) => (
              <button key={s} onClick={() => setSegment(s)} className={`app-tab ${segment === s ? 'active' : ''}`}>
                {s}
              </button>
            ))}
            <button onClick={() => setView('settings')} className="app-gear">⚙️</button>
          </div>

          <h3 className="app-sec-title">Indices</h3>
          <div className="indices-row">
            <div className="index-card">
              <div className="index-name">NIFTY 50</div>
              <div className="index-val">25274.85</div>
              <div className="index-chg down">-115.80 (-0.46%)</div>
            </div>
            <div className="index-card">
              <div className="index-name">NIFTY BANK</div>
              <div className="index-val">62849.75</div>
              <div className="index-chg down">-542.00 (-0.86%)</div>
            </div>
          </div>

          <div className="app-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong style={{ fontSize: '1.05rem' }}>NIFTY 50 <span className="down" style={{ fontSize: '0.85rem' }}>-0.46%</span></strong>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 12 }}>Day&apos;s analysis</div>
            <div className="pill-row">
              <span className="chip active">Price</span>
              <span className="chip">OI</span>
              <span className="chip">Change in OI</span>
              <span className="chip">ATM Straddle</span>
            </div>
            <svg viewBox="0 0 300 100" style={{ width: '100%', height: 100, marginTop: 12 }}>
              <line x1="0" y1="55" x2="255" y2="55" stroke="#e11d48" strokeWidth="2" />
              <rect x="0" y="55" width="255" height="40" fill="rgba(225, 29, 72, 0.12)" />
              <rect x="255" y="45" width="45" height="20" rx="4" fill="#e11d48" />
              <text x="277" y="59" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">25,275</text>
            </svg>
          </div>

          <div className="app-card">
            <div className="card-head-row">
              <span>MARKET OVERVIEW</span>
              <small>NSE · BSE</small>
            </div>
            {MARKET_OVERVIEW.map((m) => (
              <div key={m.name} className="market-row" onClick={() => setView('trade')}>
                <div>
                  <div className="m-name">{m.name}</div>
                  <div className="m-sub">{m.sub}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="m-price">{m.price}</div>
                  <div className="m-badge down">{m.chg}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="app-card">
            <div className="card-head-row">
              <span>MARKET NEWS</span>
              <span className="news-tag">INDIAN MARKETS</span>
            </div>
            <div className="news-item">
              <strong>Nifty 50 outlook for tomorrow: Key support &amp; resistance levels</strong>
              <small>Livemint · 33m ago</small>
            </div>
            <div className="news-item">
              <strong>US Stock Market live updates: Futures steady ahead of Fed</strong>
              <small>Economic Times · 37m ago</small>
            </div>
            <div className="news-item">
              <strong>Gold &amp; Silver rate forecast: MCX gold edges higher</strong>
              <small>Livemint · 1h ago</small>
            </div>
          </div>
        </div>
      )}

      {/* MARKET VIEW */}
      {view === 'market' && (
        <div className="app-content">
          <div className="app-head-bar">
            <h2>Market</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setView('wallet')} className="btn-icon">💳</button>
              <button onClick={() => setView('profile')} className="btn-icon">👤</button>
            </div>
          </div>
          <div className="app-search" style={{ marginBottom: 12 }}>
            <span>🔍</span>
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
            <button onClick={() => setView('home')} className="btn-icon">&larr;</button>
            <div>
              <strong>BTCUSD</strong>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>CRYPTO:BTCUSD</div>
            </div>
            <span className="chip">Options</span>
          </div>
          <div className="trade-actions">
            <button className="trade-btn sell">
              <small>sell</small>
              <strong>48218.32</strong>
            </button>
            <div className="lot-box">
              <button onClick={() => setLot(Math.max(1, lot - 1))}>-</button>
              <span>{lot}</span>
              <button onClick={() => setLot(lot + 1)}>+</button>
            </div>
            <button className="trade-btn buy">
              <small>buy</small>
              <strong>48218.33</strong>
            </button>
          </div>
          <div className="app-card" style={{ padding: 12 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 8 }}>
              O 48753.94 H 49299.99 L 48119.23 C 48218.33
            </div>
            <svg viewBox="0 0 300 180" style={{ width: '100%', height: 180 }}>
              {[20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260].map((x, i) => {
                const up = i % 3 === 0;
                const h = 25 + ((i * 17) % 45);
                const y = 40 + ((i * 23) % 60);
                return (
                  <g key={x}>
                    <line x1={x} y1={y - 10} x2={x} y2={y + h + 10} stroke={up ? '#16a34a' : '#e11d48'} strokeWidth="1.5" />
                    <rect x={x - 4} y={y} width="8" height={h} fill={up ? '#16a34a' : '#e11d48'} rx="1" />
                  </g>
                );
              })}
            </svg>
            <div className="pill-row" style={{ justifyContent: 'center', marginTop: 10 }}>
              <span className="chip">1m</span>
              <span className="chip active">5m</span>
              <span className="chip">15m</span>
              <span className="chip">1h</span>
              <span className="chip">1D</span>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS VIEW */}
      {view === 'orders' && (
        <div className="app-content">
          <h2 style={{ marginBottom: 12 }}>Orders</h2>
          <div className="app-tabs">
            <span className="app-tab active">Open (0)</span>
            <span className="app-tab">Executed (0)</span>
            <span className="app-tab">Rejected (0)</span>
          </div>
          <div className="pill-row" style={{ margin: '12px 0' }}>
            <span className="chip active">All</span>
            <span className="chip">Buy</span>
            <span className="chip">Sell</span>
            <span className="chip">SL · TP</span>
          </div>
          <div className="empty-state">
            <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📋</div>
            <strong>No open orders</strong>
            <p>Pending and partially filled orders will appear here.</p>
          </div>
        </div>
      )}

      {/* POSITIONS / PORTFOLIO VIEW */}
      {view === 'positions' && (
        <div className="app-content">
          <div className="app-card" style={{ marginBottom: 16 }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <div><small style={{ color: 'var(--muted)' }}>LEDGER BALANCE</small><div><strong>0.00</strong></div></div>
              <div><small style={{ color: 'var(--muted)' }}>MARGIN AVAILABLE</small><div><strong>0.00</strong></div></div>
              <div><small style={{ color: 'var(--muted)' }}>MARGIN USED</small><div><strong>0.00</strong></div></div>
              <div><small style={{ color: 'var(--muted)' }}>M2M</small><div><strong>0.00</strong></div></div>
            </div>
          </div>
          <h2 style={{ marginBottom: 10 }}>Portfolio</h2>
          <div className="app-tabs">
            <span className="app-tab active">Positions (0)</span>
            <span className="app-tab">Active (0)</span>
            <span className="app-tab">Closed (0)</span>
          </div>
          <div className="empty-state">
            <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>💼</div>
            <strong>No open positions</strong>
            <p>Open positions appear here as soon as you place a trade.</p>
            <button onClick={() => setView('trade')} className="btn-gradient" style={{ marginTop: 14 }}>
              Place a trade
            </button>
          </div>
        </div>
      )}

      {/* WALLET VIEW */}
      {view === 'wallet' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('home')} className="btn-icon">&larr;</button>
            <h2>Wallet</h2>
            <span />
          </div>
          <div className="wallet-hero">
            <small>AVAILABLE BALANCE</small>
            <div className="wallet-amt">₹0.00</div>
            <div className="wallet-sub">
              <div><small>USED</small><div>0.00</div></div>
              <div><small>CREDIT</small><div>0.00</div></div>
              <div><small>REALISED P&amp;L</small><div>0.00</div></div>
            </div>
          </div>
          <div className="grid-2" style={{ margin: '14px 0' }}>
            <button className="btn btn-primary" style={{ background: '#7c3aed' }}>↓ Add funds</button>
            <button className="btn btn-ghost">↑ Withdraw</button>
          </div>
          <div className="app-card">
            <div className="card-head-row"><span>Recent transactions</span><small>View all</small></div>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>No transactions yet.</p>
          </div>
        </div>
      )}

      {/* PROFILE VIEW */}
      {view === 'profile' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('home')} className="btn-icon">&larr;</button>
            <span />
            <button onClick={() => setView('settings')} className="btn-icon">⚙️</button>
          </div>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div className="avatar-circle">{user.fullName?.[0]?.toUpperCase() || 'U'}</div>
            <h2 style={{ marginTop: 8 }}>{user.fullName}</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{user.email}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{user.mobile} · {user.userId}</div>
            <button onClick={() => setView('edit')} className="chip" style={{ marginTop: 10 }}>✏️ Edit profile</button>
          </div>
          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div className="mini-card" onClick={() => setView('wallet')}><strong>₹0.00</strong><small>Funds</small></div>
            <div className="mini-card"><strong>P&amp;L</strong><small>Daily / Monthly</small></div>
            <div className="mini-card"><strong>KYC</strong><small>{user.kycStatus}</small></div>
          </div>
          <div className="app-card">
            <div className="profile-row" onClick={() => setView('edit')}><span>👤 Account details</span><span>&rsaquo;</span></div>
            <div className="profile-row" onClick={() => setView('edit')}><span>💳 Bank accounts</span><span>&rsaquo;</span></div>
            <div className="profile-row" onClick={() => setView('settings')}><span>⚙️ App settings</span><span>&rsaquo;</span></div>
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
            <button onClick={() => setView('profile')} className="btn-icon">&larr;</button>
            <h2>Settings</h2>
            <span />
          </div>
          <div className="app-card">
            <div className="profile-row"><span>🌗 Theme</span><small>Light &rsaquo;</small></div>
            <div className="profile-row"><span>🛡️ Two-factor authentication</span><small>Off &rsaquo;</small></div>
            <div className="profile-row"><span>🔔 Notification preferences</span><small>&rsaquo;</small></div>
            <div className="profile-row" onClick={handleLogout} style={{ color: '#dc2626' }}><span>🚪 Log out</span><span /></div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE / KYC VIEW */}
      {view === 'edit' && (
        <div className="app-content">
          <div className="app-head-bar">
            <button onClick={() => setView('profile')} className="btn-icon">&larr;</button>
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

      {/* BOTTOM NAVIGATION BAR */}
      <nav className="bottom-nav">
        <button onClick={() => setView('home')} className={`bnav-item ${view === 'home' ? 'active' : ''}`}>
          <span>🏠</span><small>Home</small>
        </button>
        <button onClick={() => setView('market')} className={`bnav-item ${view === 'market' ? 'active' : ''}`}>
          <span>📊</span><small>Market</small>
        </button>
        <button onClick={() => setView('trade')} className="bnav-trade">
          <span>⇅</span>
        </button>
        <button onClick={() => setView('orders')} className={`bnav-item ${view === 'orders' ? 'active' : ''}`}>
          <span>📄</span><small>Orders</small>
        </button>
        <button onClick={() => setView('positions')} className={`bnav-item ${view === 'positions' ? 'active' : ''}`}>
          <span>◔</span><small>Positions</small>
        </button>
      </nav>
    </div>
  );
}
