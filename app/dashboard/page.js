'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const WATCHLIST = [
  { symbol: 'NIFTY 50', price: '24,180.45', change: '+0.75%', up: true },
  { symbol: 'BANKNIFTY', price: '51,920.10', change: '+0.42%', up: true },
  { symbol: 'SENSEX', price: '79,842.10', change: '+0.66%', up: true },
  { symbol: 'RELIANCE', price: '2,945.30', change: '-0.18%', up: false },
  { symbol: 'TCS', price: '4,112.80', change: '+1.12%', up: true },
  { symbol: 'HDFCBANK', price: '1,684.50', change: '+0.35%', up: true },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/user/profile')
      .then((r) => {
        if (!r.ok) throw new Error('Unauthorized');
        return r.json();
      })
      .then((d) => setUser(d.user))
      .catch(() => router.push('/login'));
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
      setMsg('Account details updated successfully!');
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
    <div className="admin-layout">
      <div className="admin-mobile-bar">
        <Link href="/" className="admin-brand">
          <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" />
        </Link>
        <button onClick={() => setMenuOpen(!menuOpen)} className="btn btn-ghost" aria-label="Toggle Menu">
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      <aside className={`admin-sidebar ${menuOpen ? 'open' : ''}`}>
        <Link href="/" className="admin-brand">
          <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" />
        </Link>
        <nav className="admin-nav">
          <button onClick={() => { setTab('overview'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'overview' ? 'active' : ''}`}>
            Overview &amp; Markets
          </button>
          <button onClick={() => { setTab('portfolio'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'portfolio' ? 'active' : ''}`}>
            Portfolio
          </button>
          <button onClick={() => { setTab('funds'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'funds' ? 'active' : ''}`}>
            Funds
          </button>
          <button onClick={() => { setTab('profile'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'profile' ? 'active' : ''}`}>
            Account &amp; KYC
          </button>
          <button onClick={handleLogout} className="admin-nav-item logout">Logout</button>
        </nav>
      </aside>

      <main className="admin-main">
        <div className="dash-banner">
          <div>
            <div className="dash-id">User ID: {user.userId}</div>
            <div className="dash-name">Welcome, {user.fullName}</div>
          </div>
          <span className={`status-pill status-${user.kycStatus?.toLowerCase()}`}>KYC: {user.kycStatus}</span>
        </div>

        {tab === 'overview' && (
          <>
            <div className="stats-grid" style={{ marginBottom: 24 }}>
              <div className="stat-item">
                <div className="stat-num" style={{ fontSize: '1.6rem' }}>₹0.00</div>
                <div className="stat-label">Available Margin</div>
              </div>
              <div className="stat-item">
                <div className="stat-num" style={{ fontSize: '1.6rem' }}>₹0.00</div>
                <div className="stat-label">Used Margin</div>
              </div>
              <div className="stat-item">
                <div className="stat-num" style={{ fontSize: '1.6rem', color: '#15803d' }}>+₹0.00</div>
                <div className="stat-label">Today&apos;s P&amp;L</div>
              </div>
              <div className="stat-item">
                <div className="stat-num" style={{ fontSize: '1.6rem' }}>0</div>
                <div className="stat-label">Open Positions</div>
              </div>
            </div>

            <div className="admin-create-box">
              <h2 className="admin-heading" style={{ fontSize: '1.15rem', marginBottom: 14 }}>Market Watchlist</h2>
              <div className="admin-users-list">
                {WATCHLIST.map((w) => (
                  <div key={w.symbol} className="admin-user-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div>
                      <strong style={{ color: 'var(--navy)' }}>{w.symbol}</strong>
                      <div style={{ fontSize: '0.82rem', color: w.up ? '#15803d' : '#b91c1c', fontWeight: 600 }}>{w.change}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <strong style={{ fontSize: '1rem' }}>{w.price}</strong>
                      <button onClick={() => setTab('funds')} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>Trade</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'portfolio' && (
          <div className="admin-create-box">
            <h2 className="admin-heading" style={{ fontSize: '1.15rem', marginBottom: 8 }}>Holdings &amp; Positions</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>No active holdings yet. Deposit funds to start trading.</p>
          </div>
        )}

        {tab === 'funds' && (
          <div className="admin-create-box">
            <h2 className="admin-heading" style={{ fontSize: '1.15rem', marginBottom: 8 }}>Funds &amp; Margin</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginBottom: 16 }}>
              Available Balance: <strong>₹0.00</strong>
            </p>
            <button onClick={() => setTab('profile')} className="btn btn-primary">Complete KYC to Add Funds</button>
          </div>
        )}

        {tab === 'profile' && (
          <div className="admin-create-box">
            <h2 className="admin-heading" style={{ fontSize: '1.15rem', marginBottom: 14 }}>Edit Account &amp; KYC Details</h2>
            {msg && <div className="alert-success">{msg}</div>}
            <form onSubmit={handleSave} className="form-grid">
              <div className="grid-2">
                <label className="field">
                  <span>Full Name</span>
                  <input value={user.fullName || ''} onChange={(e) => setUser({ ...user, fullName: e.target.value })} />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input value={user.email || ''} onChange={(e) => setUser({ ...user, email: e.target.value })} />
                </label>
                <label className="field">
                  <span>City</span>
                  <input value={user.city || ''} onChange={(e) => setUser({ ...user, city: e.target.value })} />
                </label>
                <label className="field">
                  <span>PAN Number</span>
                  <input value={user.panNumber || ''} onChange={(e) => setUser({ ...user, panNumber: e.target.value })} />
                </label>
                <label className="field">
                  <span>Aadhaar Number</span>
                  <input value={user.aadhaarNumber || ''} onChange={(e) => setUser({ ...user, aadhaarNumber: e.target.value })} />
                </label>
                <label className="field">
                  <span>Bank Account</span>
                  <input value={user.bankAccount || ''} onChange={(e) => setUser({ ...user, bankAccount: e.target.value })} />
                </label>
                <label className="field">
                  <span>IFSC Code</span>
                  <input value={user.ifscCode || ''} onChange={(e) => setUser({ ...user, ifscCode: e.target.value })} />
                </label>
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
                {saving ? 'Saving...' : 'Save Account Details'}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
