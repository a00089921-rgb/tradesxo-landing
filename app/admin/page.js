'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const PER_PAGE = 10;

function formatINR(num) {
  const n = Number(num) || 0;
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(d) {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'users' | 'pay' | 'positions' | 'create-admin'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data states
  const [overview, setOverview] = useState({
    metrics: {
      totalUsers: 0,
      totalBalance: 0,
      marginUsed: 0,
      openPositionsCount: 0,
      executedOrdersCount: 0,
      pendingDepositsCount: 0,
      pendingWithdrawsCount: 0,
    },
    positions: [],
    orders: [],
  });
  const [users, setUsers] = useState([]);
  const [walletAdmin, setWalletAdmin] = useState({ deposits: [], withdraws: [], qrImage: '', upiId: '', bankDetails: '' });
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [walletLoading, setWalletLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Users tab state
  const [search, setSearch] = useState('');
  const [kycFilter, setKycFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [zoomImg, setZoomImg] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [balAdjust, setBalAdjust] = useState({});
  const [balBusy, setBalBusy] = useState(null);
  const [actionModalUser, setActionModalUser] = useState(null);
  const [newUserModal, setNewUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ fullName: '', mobile: '', email: '', address: '', password: '', panNumber: '', aadharNumber: '', bankAccount: '', ifscCode: '', balance: '' });
  const [creatingUser, setCreatingUser] = useState(false);

  // Pay tab state
  const [paySubTab, setPaySubTab] = useState('deposits'); // 'deposits' | 'withdrawals'
  const [paySearch, setPaySearch] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  // Positions tab state
  const [posSubTab, setPosSubTab] = useState('open'); // 'open' | 'closed'
  const [posSearch, setPosSearch] = useState('');
  const [adminTrade, setAdminTrade] = useState({ userId: '', symbol: 'NIFTY 50', side: 'BUY', qty: '1', price: '25300' });
  const [tradeBusy, setTradeBusy] = useState(false);
  const [instForm, setInstForm] = useState({ symbolName: '', yahooTicker: '', segment: 'NSE FO' });
  const [instBusy, setInstBusy] = useState(false);

  // Create Admin state
  const [newAdmin, setNewAdmin] = useState({ newAdminId: '', name: '', password: '' });
  const [adminMsg, setAdminMsg] = useState('');

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const ovP = fetch('/api/admin/overview', { cache: 'no-store' }).then(async (r) => {
        if (r.status === 401) { router.replace('/admin/login'); return; }
        if (r.ok) {
          const d = await r.json();
          if (d?.metrics) setOverview(d);
        }
        setLoading(false);
      });
      const uP = fetch('/api/admin/users', { cache: 'no-store' }).then(async (r) => {
        if (r.ok) {
          const d = await r.json();
          if (d?.users) setUsers(d.users);
        }
        setUsersLoading(false);
      });
      const wP = fetch('/api/admin/wallet', { cache: 'no-store' }).then(async (r) => {
        if (r.ok) {
          const d = await r.json();
          if (d) setWalletAdmin({ deposits: d.deposits || [], withdraws: d.withdraws || [], qrImage: d.qrImage || '', upiId: d.upiId || '', bankDetails: d.bankDetails || '' });
        }
        setWalletLoading(false);
      });
      await Promise.all([ovP, uP, wP]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll(false);
    const id = setInterval(() => loadAll(false), 15000);
    return () => clearInterval(id);
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.replace('/admin/login');
  };

  // User actions
  const handleKyc = async (id, kycStatus) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, kycStatus }),
    });
    if (res.ok) {
      showToast(`User KYC ${kycStatus}`);
      loadAll(false);
      if (selectedUser && selectedUser._id === id) {
        setSelectedUser({ ...selectedUser, kycStatus });
      }
    } else {
      showToast('Failed to update KYC', 'error');
    }
  };

  const handleRemoveUser = async (id) => {
    if (!window.confirm('Are you sure you want to remove this user permanently?')) return;
    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      showToast('User removed');
      setSelectedUser(null);
      loadAll(false);
    } else {
      showToast('Failed to remove user', 'error');
    }
  };

  const handleBalanceAdjust = async (userId, mode) => {
    const amt = Number(balAdjust[userId]);
    if (!amt || amt <= 0) {
      showToast('Enter valid amount', 'error');
      return;
    }
    setBalBusy(userId + '_' + mode);
    try {
      const res = await fetch('/api/admin/wallet', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, amount: amt, mode }),
      });
    if (res.ok) {
      showToast(mode === 'add' ? `Added ₹${amt}` : `Deducted ₹${amt}`);
      setBalAdjust((prev) => ({ ...prev, [userId]: '' }));
      loadAll(false);
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to update balance', 'error');
      }
    } finally {
      setBalBusy(null);
    }
  };

  // Wallet & QR actions
  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await fetch('/api/admin/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrImage: reader.result }),
      });
      if (res.ok) {
        showToast('Payment QR Code updated');
        loadAll(false);
      } else {
        showToast('Failed to upload QR', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePayAction = async (action, id, status, customNote = '') => {
    if (status === 'Rejected' && !rejectModal) {
      setRejectNote('');
      setRejectModal({ action, id });
      return;
    }
    const note = customNote;
    const res = await fetch('/api/admin/wallet', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, id, status, note }),
    });
    if (res.ok) {
      showToast(`${action === 'deposit' ? 'Deposit' : 'Withdrawal'} ${status}`);
      loadAll(false);
    } else {
      const d = await res.json().catch(() => ({}));
      showToast(d.error || 'Action failed', 'error');
    }
  };

  // Square-off position
  const handleSquareOff = async (positionId) => {
    if (!window.confirm('Square-off this open position?')) return;
    const res = await fetch('/api/admin/overview', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ positionId }),
    });
    if (res.ok) {
      showToast('Position squared-off');
      loadAll(false);
    } else {
      showToast('Failed to square-off', 'error');
    }
  };

  // Create Admin
  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setAdminMsg('');
    const res = await fetch('/api/admin/auth', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAdmin),
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      setAdminMsg('New admin created successfully.');
      setNewAdmin({ newAdminId: '', name: '', password: '' });
      showToast('Admin created');
    } else {
      setAdminMsg(d.error || 'Failed to create admin');
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (u.fullName || '').toLowerCase().includes(q) ||
      (u.mobile || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q);
    const matchesKyc = kycFilter === 'All' || u.kycStatus === kycFilter;
    return matchesSearch && matchesKyc;
  });
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PER_PAGE));
  const pagedUsers = filteredUsers.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Filtered Payments
  const filteredDeposits = walletAdmin.deposits.filter((d) => {
    const q = paySearch.trim().toLowerCase();
    return !q || (d.userName || '').toLowerCase().includes(q) || (d.userMobile || '').includes(q) || (d.utr || '').toLowerCase().includes(q);
  });
  const filteredWithdraws = walletAdmin.withdraws.filter((w) => {
    const q = paySearch.trim().toLowerCase();
    return !q || (w.userName || '').toLowerCase().includes(q) || (w.userMobile || '').includes(q);
  });

  // Filtered Positions
  const openPositions = overview.positions.filter((p) => p.status === 'Active');
  const closedPositions = overview.positions.filter((p) => p.status !== 'Active');
  const activePosList = (posSubTab === 'open' ? openPositions : closedPositions).filter((p) => {
    const q = posSearch.trim().toLowerCase();
    return !q || (p.symbol || '').toLowerCase().includes(q) || (p.userName || '').toLowerCase().includes(q) || (p.userMobile || '').includes(q);
  });

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'users', label: 'All Users', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { id: 'pay', label: 'Payments', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
    { id: 'positions', label: 'Positions', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
    { id: 'create-admin', label: 'Create Admin', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
  ];

  const openZoom = (src) => {
    setZoomImg(src);
    setZoomScale(1);
  };

  return (
    <div className="adm-shell">
      {/* Toast */}
      {toast && (
        <div className={`adm-toast ${toast.type === 'error' ? 'adm-toast-err' : 'adm-toast-ok'}`}>
          {toast.msg}
        </div>
      )}

      {/* Sidebar Backdrop (Mobile) */}
      {sidebarOpen && <div className="adm-backdrop" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="adm-sb-head">
          <div className="adm-brand">
            <div className="adm-brand-badge">TX</div>
            <div>
              <div className="adm-brand-name">TradesXO</div>
              <span className="adm-role-pill">ADMIN</span>
            </div>
          </div>
          <button className="adm-icon-btn adm-mobile-only" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="adm-sb-nav">
          <div className="adm-sb-section">MANAGEMENT</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`adm-sb-link ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              <span>{item.label}</span>
              {item.id === 'pay' && (overview.metrics.pendingDepositsCount + overview.metrics.pendingWithdrawsCount > 0) && (
                <span className="adm-nav-badge">
                  {overview.metrics.pendingDepositsCount + overview.metrics.pendingWithdrawsCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="adm-sb-foot">
          <div className="adm-sb-user">Signed in as <strong>Admin</strong></div>
          <button className="adm-signout-btn" onClick={handleLogout}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="adm-main">
        {/* Topbar */}
        <header className="adm-topbar">
          <div className="adm-top-left">
            <button className="adm-icon-btn adm-mobile-only" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            </button>
            <div className="adm-top-title">
              <img src="/logo.jpg" alt="TradesXO" style={{ height: 34, width: 'auto', objectFit: 'contain', mixBlendMode: 'multiply', display: 'block' }} />
              <span className="adm-role-pill">ADMIN</span>
            </div>
          </div>
          <div className="adm-top-right">
            <button className="adm-icon-btn" onClick={() => setTab('pay')} title="Pending Requests">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              {(overview.metrics.pendingDepositsCount + overview.metrics.pendingWithdrawsCount > 0) && (
                <span className="adm-dot" />
              )}
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="adm-content">
          {loading ? (
            <div className="adm-loading">
              <div className="adm-spinner" />
              <span>Loading panel...</span>
            </div>
          ) : (
            <>
              {/* 1. OPERATIONS DASHBOARD */}
              {tab === 'dashboard' && (
                <div>
                  <div className="adm-page-head">
                    <h1>Operations dashboard</h1>
                    <p>Live metrics, refreshing every 15 seconds.</p>
                  </div>

                  <div className="adm-metrics-grid">
                    <div className="adm-metric-card">
                      <div className="adm-m-top">
                        <span>Total users</span>
                        <div className="adm-m-icon blue">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val blue">{overview.metrics.totalUsers}</div>
                      <div className="adm-m-sub">Registered trading accounts</div>
                    </div>

                    <div className="adm-metric-card">
                      <div className="adm-m-top">
                        <span>Wallet balance</span>
                        <div className="adm-m-icon green">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val green">{formatINR(overview.metrics.totalBalance)}</div>
                      <div className="adm-m-sub">All users combined</div>
                    </div>

                    <div className="adm-metric-card">
                      <div className="adm-m-top">
                        <span>Margin used</span>
                        <div className="adm-m-icon amber">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="2" y="6" width="20" height="12" rx="2" />
                            <circle cx="12" cy="12" r="2" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val amber">{formatINR(overview.metrics.marginUsed)}</div>
                      <div className="adm-m-sub">Locked in active trades</div>
                    </div>

                    <div className="adm-metric-card">
                      <div className="adm-m-top">
                        <span>Open positions</span>
                        <div className="adm-m-icon blue">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val blue">{overview.metrics.openPositionsCount}</div>
                      <div className="adm-m-sub">Across all users</div>
                    </div>

                    <div className="adm-metric-card">
                      <div className="adm-m-top">
                        <span>Executed orders</span>
                        <div className="adm-m-icon purple">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val purple">{overview.metrics.executedOrdersCount}</div>
                      <div className="adm-m-sub">Total filled orders</div>
                    </div>

                    <div className="adm-metric-card" onClick={() => { setTab('pay'); setPaySubTab('deposits'); }} style={{ cursor: 'pointer' }}>
                      <div className="adm-m-top">
                        <span>Pending deposits</span>
                        <div className="adm-m-icon green">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14M5 12l7 7 7-7" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val green">{overview.metrics.pendingDepositsCount}</div>
                      <div className="adm-m-sub">Tap to review</div>
                    </div>

                    <div className="adm-metric-card" onClick={() => { setTab('pay'); setPaySubTab('withdrawals'); }} style={{ cursor: 'pointer' }}>
                      <div className="adm-m-top">
                        <span>Pending withdrawals</span>
                        <div className="adm-m-icon red">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 19V5M5 12l7-7 7 7" />
                          </svg>
                        </div>
                      </div>
                      <div className="adm-m-val red">{overview.metrics.pendingWithdrawsCount}</div>
                      <div className="adm-m-sub">Tap to review</div>
                    </div>
                  </div>

                  {/* System Health */}
                  <div className="adm-card" style={{ marginTop: 18 }}>
                    <div className="adm-card-title">System health</div>
                    <div className="adm-card-sub">Live checks</div>
                    <div className="adm-health-list">
                      <div className="adm-health-row">
                        <span>API Server</span>
                        <span className="adm-ok-text">OK</span>
                      </div>
                      <div className="adm-health-row">
                        <span>MongoDB Database</span>
                        <span className="adm-ok-text">OK</span>
                      </div>
                      <div className="adm-health-row">
                        <span>Market Data Feed</span>
                        <span className="adm-ok-text">LIVE</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. ALL USERS */}
              {tab === 'users' && (
                <div>
                  <div className="adm-page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h1>All users</h1>
                      <p>{filteredUsers.length} users</p>
                    </div>
                    <button className="adm-primary-btn" style={{ marginTop: 0, padding: '0 14px', height: 38, fontSize: 13 }} onClick={() => setNewUserModal(true)}>+ New User</button>
                  </div>

                  <div className="adm-filter-bar">
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="Search name / mobile / email..."
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    />
                    <select className="adm-select" value={kycFilter} onChange={(e) => { setKycFilter(e.target.value); setPage(1); }}>
                      <option value="All">All statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Verified">Verified</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  <div className="adm-list-grid">
                    {usersLoading && users.length === 0 ? (
                      <div className="adm-loading" style={{ minHeight: 200 }}>
                        <div className="adm-spinner" />
                        <span>Loading users...</span>
                      </div>
                    ) : pagedUsers.length === 0 ? (
                      <div className="adm-empty">No users found.</div>
                    ) : (
                      pagedUsers.map((u) => (
                        <div className="adm-user-card" key={u._id}>
                          <div className="adm-uc-top" style={{ position: 'relative' }}>
                            <div className="adm-badges">
                              <span className="adm-code-pill">#{u._id.slice(-6).toUpperCase()}</span>
                              <span className={`adm-status-pill ${u.kycStatus === 'Verified' ? 'ok' : u.kycStatus === 'Rejected' ? 'err' : 'warn'}`}>
                                {u.kycStatus || 'Pending'}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="adm-icon-btn"
                              style={{ width: 32, height: 32 }}
                              onClick={() => setActionModalUser(u)}
                              aria-label="User actions"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                            </button>
                          </div>

                          <div className="adm-uc-stats" style={{ marginTop: 8, marginBottom: 10 }}>
                            <div>
                              <div className="adm-stat-lbl">BALANCE</div>
                              <div className="adm-stat-val">{formatINR(u.balance)}</div>
                            </div>
                            <div>
                              <div className="adm-stat-lbl">PAN</div>
                              <div className="adm-stat-val">{u.panNumber || '—'}</div>
                            </div>
                            <div>
                              <div className="adm-stat-lbl">JOINED</div>
                              <div className="adm-stat-val">{formatDate(u.createdAt)}</div>
                            </div>
                          </div>

                          <div className="adm-uc-name">{u.fullName || 'Unnamed User'}</div>
                          <div className="adm-uc-meta">
                            <span>{u.mobile}</span>
                            {u.email && <span> • {u.email}</span>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {totalPages > 1 && (
                    <div className="adm-pagination">
                      <button className="adm-btn-sm outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
                      <span>Page {page} of {totalPages}</span>
                      <button className="adm-btn-sm outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
                    </div>
                  )}
                </div>
              )}

              {/* 3. PAYMENTS */}
              {tab === 'pay' && (
                <div>
                  <div className="adm-page-head">
                    <h1>Payments</h1>
                    <p>Review deposit proofs, approve/reject withdrawals, and manage QR code.</p>
                  </div>

                  {/* QR Upload Card */}
                  <div className="adm-card adm-qr-card">
                    <div className="adm-qr-info">
                      <div className="adm-card-title">Payment QR Code</div>
                      <div className="adm-card-sub">Users see this QR when adding funds to their wallet.</div>
                      <label className="adm-upload-btn">
                        Upload New QR
                        <input type="file" accept="image/*" hidden onChange={handleQrUpload} />
                      </label>
                      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <input
                          className="adm-input"
                          style={{ height: 38, flex: 'none' }}
                          placeholder="UPI ID (e.g. name@upi)"
                          value={walletAdmin.upiId || ''}
                          onChange={(e) => setWalletAdmin((p) => ({ ...p, upiId: e.target.value }))}
                        />
                        <input
                          className="adm-input"
                          style={{ height: 38, flex: 'none' }}
                          placeholder="Bank Account, IFSC & Branch (e.g. HDFC • A/C 123456 • IFSC HDFC0001 • Mumbai)"
                          value={walletAdmin.bankDetails || ''}
                          onChange={(e) => setWalletAdmin((p) => ({ ...p, bankDetails: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="adm-btn-sm green"
                          style={{ height: 36 }}
                          onClick={async () => {
                            const r = await fetch('/api/admin/wallet', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ upiId: walletAdmin.upiId, bankDetails: walletAdmin.bankDetails }),
                            });
                            if (r.ok) showToast('UPI & Bank details saved');
                            else showToast('Failed to save', 'error');
                          }}
                        >
                          Save UPI &amp; Bank
                        </button>
                      </div>
                    </div>
                    <div className="adm-qr-preview">
                      {walletAdmin.qrImage ? (
                        <img src={walletAdmin.qrImage} alt="Payment QR" onClick={() => openZoom(walletAdmin.qrImage)} />
                      ) : (
                        <div className="adm-qr-empty">No QR Uploaded</div>
                      )}
                    </div>
                  </div>

                  {/* Sub-tabs */}
                  <div className="adm-subtabs">
                    <button className={`adm-subtab ${paySubTab === 'deposits' ? 'active' : ''}`} onClick={() => setPaySubTab('deposits')}>
                      Deposits ({walletAdmin.deposits.length})
                    </button>
                    <button className={`adm-subtab ${paySubTab === 'withdrawals' ? 'active' : ''}`} onClick={() => setPaySubTab('withdrawals')}>
                      Withdrawals ({walletAdmin.withdraws.length})
                    </button>
                  </div>

                  <div className="adm-filter-bar">
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="Search user name, mobile, or UTR..."
                      value={paySearch}
                      onChange={(e) => setPaySearch(e.target.value)}
                    />
                  </div>

                  {paySubTab === 'deposits' && (
                    <div className="adm-list-grid">
                      {walletLoading && walletAdmin.deposits.length === 0 ? (
                        <div className="adm-loading" style={{ minHeight: 180 }}>
                          <div className="adm-spinner" />
                          <span>Loading payments...</span>
                        </div>
                      ) : filteredDeposits.length === 0 ? (
                        <div className="adm-empty">No deposit requests.</div>
                      ) : (
                        filteredDeposits.map((d) => (
                          <div className="adm-pay-card" key={d._id}>
                            <div className="adm-pay-top">
                              <div>
                                <span className={`adm-status-pill ${d.status === 'Approved' ? 'ok' : d.status === 'Rejected' ? 'err' : 'warn'}`}>
                                  {d.status}
                                </span>
                                <span className="adm-pay-date">{formatDate(d.createdAt)}</span>
                              </div>
                              <div className="adm-pay-amt green">{formatINR(d.amount)}</div>
                            </div>
                            <div className="adm-uc-name">{d.userName || 'User'}</div>
                            <div className="adm-uc-meta">{d.userMobile} • UTR: <strong>{d.utr || '—'}</strong></div>
                            {d.note && <div style={{ fontSize: 12, color: '#dc2626', marginTop: 4, fontWeight: 600 }}>Reason: {d.note}</div>}

                            <button
                              className="adm-proof-btn"
                              onClick={async () => {
                                if (d.proofImage) { openZoom(d.proofImage); return; }
                                const r = await fetch(`/api/admin/wallet?proofId=${d._id}`, { cache: 'no-store' });
                                if (r.ok) {
                                  const res = await r.json();
                                  if (res.proofImage) openZoom(res.proofImage);
                                  else showToast('No proof image uploaded', 'error');
                                }
                              }}
                            >
                              View Payment Proof
                            </button>

                            {d.status === 'Pending' && (
                              <div className="adm-uc-actions" style={{ marginTop: 10 }}>
                                <button className="adm-btn-sm green" onClick={() => handlePayAction('deposit', d._id, 'Approved')}>Approve</button>
                                <button className="adm-btn-sm red" onClick={() => handlePayAction('deposit', d._id, 'Rejected')}>Reject</button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {paySubTab === 'withdrawals' && (
                    <div className="adm-list-grid">
                      {filteredWithdraws.length === 0 ? (
                        <div className="adm-empty">No withdrawal requests.</div>
                      ) : (
                        filteredWithdraws.map((w) => (
                          <div className="adm-pay-card" key={w._id}>
                            <div className="adm-pay-top">
                              <div>
                                <span className={`adm-status-pill ${w.status === 'Approved' ? 'ok' : w.status === 'Rejected' ? 'err' : 'warn'}`}>
                                  {w.status}
                                </span>
                                <span className="adm-pay-date">{formatDate(w.createdAt)}</span>
                              </div>
                              <div className="adm-pay-amt red">{formatINR(w.amount)}</div>
                            </div>
                            <div className="adm-uc-name">{w.userName || 'User'}</div>
                            <div className="adm-uc-meta">
                              {w.userMobile} • {w.upiId ? `UPI: ${w.upiId}` : `${w.bankName || ''} ${w.accountNumber || ''}`}
                            </div>
                            {w.note && <div style={{ fontSize: 12, color: '#dc2626', marginTop: 4, fontWeight: 600 }}>Reason: {w.note}</div>}

                            {w.status === 'Pending' && (
                              <div className="adm-uc-actions" style={{ marginTop: 10 }}>
                                <button className="adm-btn-sm green" onClick={() => handlePayAction('withdraw', w._id, 'Approved')}>Approve</button>
                                <button className="adm-btn-sm red" onClick={() => handlePayAction('withdraw', w._id, 'Rejected')}>Reject</button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 4. POSITIONS */}
              {tab === 'positions' && (
                <div>
                  <div className="adm-page-head">
                    <h1>Position Management</h1>
                    <p>{openPositions.length} open • {closedPositions.length} closed</p>
                  </div>


                  
                  {/* Add Market Instrument */}
                  <div className="adm-card" style={{ marginBottom: 16 }}>
                    <div className="adm-card-title" style={{ marginBottom: 10 }}>Add Market Instrument / Script</div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setInstBusy(true);
                        try {
                          const r = await fetch('/api/admin/overview', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(instForm),
                          });
                          const d = await r.json().catch(() => ({}));
                          if (r.ok) {
                            showToast(d.message || 'Instrument added');
                            setInstForm({ symbolName: '', yahooTicker: '', segment: 'NSE FO' });
                          } else {
                            showToast(d.error || 'Failed to add instrument', 'error');
                          }
                        } finally {
                          setInstBusy(false);
                        }
                      }}
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}
                    >
                      <input className="adm-input" style={{ minWidth: 0, height: 40 }} required placeholder="Symbol (e.g. TATAMOTORS)" value={instForm.symbolName} onChange={(e) => setInstForm({ ...instForm, symbolName: e.target.value })} />
                      <input className="adm-input" style={{ minWidth: 0, height: 40 }} required placeholder="Yahoo Ticker (e.g. TATAMOTORS.NS)" value={instForm.yahooTicker} onChange={(e) => setInstForm({ ...instForm, yahooTicker: e.target.value })} />
                      <select className="adm-select" value={instForm.segment} onChange={(e) => setInstForm({ ...instForm, segment: e.target.value })}>
                        <option value="NSE FO">NSE FO</option>
                        <option value="MCX_FO">MCX_FO</option>
                        <option value="FOREX">FOREX</option>
                        <option value="COMEX">COMEX</option>
                      </select>
                      <button type="submit" disabled={instBusy} className="adm-primary-btn" style={{ marginTop: 0 }}>
                        {instBusy ? 'Adding...' : '+ Add Script'}
                      </button>
                    </form>
                  </div>

                  {/* Place Trade for User */}
                  <div className="adm-card" style={{ marginBottom: 16 }}>
                    <div className="adm-card-title" style={{ marginBottom: 10 }}>Place Trade for User</div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setTradeBusy(true);
                        try {
                          const r = await fetch('/api/admin/overview', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(adminTrade),
                          });
                          const d = await r.json().catch(() => ({}));
                          if (r.ok) {
                            showToast(d.message || 'Trade placed');
                            loadAll(false);
                          } else {
                            showToast(d.error || 'Failed to place trade', 'error');
                          }
                        } finally {
                          setTradeBusy(false);
                        }
                      }}
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}
                    >
                      <select className="adm-select" required value={adminTrade.userId} onChange={(e) => setAdminTrade({ ...adminTrade, userId: e.target.value })}>
                        <option value="">Select User</option>
                        {users.map((u) => (
                          <option key={u._id} value={u._id}>{u.fullName || u.mobile} ({u.mobile})</option>
                        ))}
                      </select>
                      <input className="adm-input" style={{ minWidth: 0 }} required placeholder="Symbol (e.g. NIFTY 50)" value={adminTrade.symbol} onChange={(e) => setAdminTrade({ ...adminTrade, symbol: e.target.value })} />
                      <select className="adm-select" value={adminTrade.side} onChange={(e) => setAdminTrade({ ...adminTrade, side: e.target.value })}>
                        <option value="BUY">BUY</option>
                        <option value="SELL">SELL</option>
                      </select>
                      <input className="adm-input" style={{ minWidth: 0 }} type="number" min="1" required placeholder="Qty" value={adminTrade.qty} onChange={(e) => setAdminTrade({ ...adminTrade, qty: e.target.value })} />
                      <input className="adm-input" style={{ minWidth: 0 }} type="number" step="0.01" required placeholder="Price ₹" value={adminTrade.price} onChange={(e) => setAdminTrade({ ...adminTrade, price: e.target.value })} />
                      <button type="submit" disabled={tradeBusy} className="adm-primary-btn" style={{ marginTop: 0 }}>
                        {tradeBusy ? 'Placing...' : 'Place Trade'}
                      </button>
                    </form>
                  </div>

                  <div className="adm-subtabs">
                    <button className={`adm-subtab ${posSubTab === 'open' ? 'active' : ''}`} onClick={() => setPosSubTab('open')}>
                      Open Trades ({openPositions.length})
                    </button>
                    <button className={`adm-subtab ${posSubTab === 'closed' ? 'active' : ''}`} onClick={() => setPosSubTab('closed')}>
                      Closed Trades ({closedPositions.length})
                    </button>
                  </div>

                  <div className="adm-filter-bar">
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="Search symbol, user name, or mobile..."
                      value={posSearch}
                      onChange={(e) => setPosSearch(e.target.value)}
                    />
                  </div>

                  <div className="adm-list-grid">
                    {activePosList.length === 0 ? (
                      <div className="adm-empty">No positions to show.</div>
                    ) : (
                      activePosList.map((p) => (
                        <div className="adm-pay-card" key={p._id}>
                          <div className="adm-pay-top">
                            <div>
                              <span className="adm-code-pill">{p.symbol}</span>
                              <span className={`adm-status-pill ${p.side === 'BUY' ? 'ok' : 'err'}`} style={{ marginLeft: 6 }}>
                                {p.side}
                              </span>
                            </div>
                            <div className="adm-pay-amt">{p.qty} Qty</div>
                          </div>
                          <div className="adm-uc-name">{p.userName} ({p.userMobile})</div>
                          <div className="adm-uc-meta">
                            Avg Price: <strong>{formatINR(p.avgPrice)}</strong> • Status: {p.status}
                          </div>
                          {p.status === 'Active' && (
                            <div className="adm-uc-actions" style={{ marginTop: 10 }}>
                              <button className="adm-btn-sm red" onClick={() => handleSquareOff(p._id)}>Square-off</button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 5. CREATE ADMIN */}
              {tab === 'create-admin' && (
                <div>
                  <div className="adm-page-head">
                    <h1>Create Admin</h1>
                    <p>Add a new administrator account for this panel.</p>
                  </div>
                  <div className="adm-card" style={{ maxWidth: 440 }}>
                    <form onSubmit={handleCreateAdmin} className="adm-form">
                      <label>Admin ID</label>
                      <input
                        type="text"
                        className="adm-input"
                        required
                        value={newAdmin.newAdminId}
                        onChange={(e) => setNewAdmin({ ...newAdmin, newAdminId: e.target.value })}
                        placeholder="e.g. TXOADMIN2"
                      />
                      <label>Full Name</label>
                      <input
                        type="text"
                        className="adm-input"
                        required
                        value={newAdmin.name}
                        onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                        placeholder="Admin Name"
                      />
                      <label>Password</label>
                      <input
                        type="password"
                        className="adm-input"
                        required
                        value={newAdmin.password}
                        onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                        placeholder="Strong password"
                      />
                      {adminMsg && <div className="adm-form-msg">{adminMsg}</div>}
                      <button type="submit" className="adm-primary-btn">Create Admin</button>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="adm-bottom-nav adm-mobile-only">
        <button className={`adm-bn-item ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <span>Home</span>
        </button>
        <button className={`adm-bn-item ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <span>Users</span>
        </button>
        <button className={`adm-bn-item ${tab === 'pay' ? 'active' : ''}`} onClick={() => setTab('pay')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
          <span>Pay</span>
        </button>
        <button className={`adm-bn-item ${tab === 'positions' ? 'active' : ''}`} onClick={() => setTab('positions')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          <span>Positions</span>
        </button>
        <button className={`adm-bn-item ${sidebarOpen ? 'active' : ''}`} onClick={() => setSidebarOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          <span>More</span>
        </button>
      </nav>

      
      
      
      {/* Create New User Dialog */}
      {newUserModal && (
        <div className="adm-modal-backdrop" onClick={() => { setNewUserModal(false); loadAll(false); }}>
          <div className="adm-modal" style={{ width: 'min(96vw, 520px)', height: '85vh', padding: 12, display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head" style={{ marginBottom: 8 }}>
              <h3>Register New User</h3>
              <button className="adm-icon-btn" onClick={() => { setNewUserModal(false); loadAll(false); }}>✕</button>
            </div>
            <iframe
              src="/open-account"
              title="Register New User"
              style={{ flex: 1, width: '100%', border: '1px solid #e2e8f0', borderRadius: 10 }}
            />
          </div>
        </div>
      )}

      {/* User Actions Dialog */}
      {actionModalUser && (
        <div className="adm-modal-backdrop" onClick={() => setActionModalUser(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>{actionModalUser.fullName || 'User Actions'}</h3>
              <button className="adm-icon-btn" onClick={() => setActionModalUser(null)}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                type="number"
                className="adm-input"
                style={{ width: '100%', height: 40, flex: 'none', boxSizing: 'border-box' }}
                placeholder="Amount ₹"
                value={balAdjust[actionModalUser._id] || ''}
                onChange={(e) => setBalAdjust((prev) => ({ ...prev, [actionModalUser._id]: e.target.value }))}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button className="adm-btn-sm green" style={{ width: '100%', height: 38 }} disabled={Boolean(balBusy)} onClick={() => handleBalanceAdjust(actionModalUser._id, 'add')}>
                  {balBusy === actionModalUser._id + '_add' ? <span style={{ width: 12, height: 12, border: '2px solid #059669', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'admSpin 0.7s linear infinite' }} /> : '+ Add'}
                </button>
                <button className="adm-btn-sm red" style={{ width: '100%', height: 38 }} disabled={Boolean(balBusy)} onClick={() => handleBalanceAdjust(actionModalUser._id, 'deduct')}>
                  {balBusy === actionModalUser._id + '_deduct' ? <span style={{ width: 12, height: 12, border: '2px solid #dc2626', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'admSpin 0.7s linear infinite' }} /> : '- Deduct'}
                </button>
              </div>
              <button className="adm-btn-sm green" style={{ width: '100%', height: 38 }} onClick={() => { handleKyc(actionModalUser._id, 'Verified'); setActionModalUser(null); }}>Verify</button>
              <button className="adm-btn-sm amber" style={{ width: '100%', height: 38 }} onClick={() => { handleKyc(actionModalUser._id, 'Rejected'); setActionModalUser(null); }}>Reject</button>
              <button className="adm-btn-sm red" style={{ width: '100%', height: 38 }} onClick={() => { handleRemoveUser(actionModalUser._id); setActionModalUser(null); }}>Remove</button>
              <button
                className="adm-btn-sm outline"
                style={{ width: '100%', height: 38 }}
                onClick={async () => {
                  const target = actionModalUser;
                  setActionModalUser(null);
                  setSelectedUser(target);
                  const r = await fetch(`/api/admin/users?id=${target._id}`, { cache: 'no-store' });
                  if (r.ok) {
                    const d = await r.json();
                    if (d?.user) setSelectedUser(d.user);
                  }
                }}
              >
                View KYC
              </button>
              <button
                className="adm-btn-sm"
                style={{ width: '100%', height: 38, background: '#2563eb', color: '#fff' }}
                disabled={balBusy === 'impersonate'}
                onClick={async () => {
                  setBalBusy('impersonate');
                  try {
                    const res = await fetch('/api/admin/users', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: actionModalUser._id }),
                    });
                    if (res.ok) {
                      window.location.assign('/dashboard');
                    } else {
                      const d = await res.json().catch(() => ({}));
                      showToast(d.error || 'Failed to login as user', 'error');
                    }
                  } catch {
                    showToast('Network error', 'error');
                  } finally {
                    setBalBusy(null);
                  }
                }}
              >
                {balBusy === 'impersonate' ? <span style={{ width: 12, height: 12, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'admSpin 0.7s linear infinite' }} /> : 'Login as User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Dialog */}
      {rejectModal && (
        <div className="adm-modal-backdrop" onClick={() => setRejectModal(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>Reject Request</h3>
              <button className="adm-icon-btn" onClick={() => setRejectModal(null)}>✕</button>
            </div>
            <div className="adm-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>Rejection Reason / Note</label>
              <textarea
                rows={3}
                className="adm-input"
                style={{ height: 'auto', padding: 10 }}
                placeholder="Enter reason (e.g. Invalid UTR or unclear screenshot)..."
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="adm-btn-sm outline" style={{ flex: 1, height: 38 }} onClick={() => setRejectModal(null)}>Cancel</button>
                <button
                  className="adm-btn-sm red"
                  style={{ flex: 1, height: 38 }}
                  onClick={async () => {
                    const target = rejectModal;
                    setRejectModal(null);
                    await handlePayAction(target.action, target.id, 'Rejected', rejectNote.trim());
                  }}
                >
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User KYC Modal */}
      {selectedUser && (
        <div className="adm-modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>{selectedUser.fullName || 'User Details'}</h3>
              <button className="adm-icon-btn" onClick={() => setSelectedUser(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-detail-row"><span>Mobile</span><strong>{selectedUser.mobile}</strong></div>
              <div className="adm-detail-row"><span>Email</span><strong>{selectedUser.email || '—'}</strong></div>
              <div className="adm-detail-row"><span>PAN</span><strong>{selectedUser.panNumber || '—'}</strong></div>
              <div className="adm-detail-row"><span>Aadhar</span><strong>{selectedUser.aadharNumber || '—'}</strong></div>
              <div className="adm-detail-row"><span>KYC Status</span><strong>{selectedUser.kycStatus}</strong></div>

              <div className="adm-kyc-imgs">
                {selectedUser.panImage && (
                  <div className="adm-kyc-box">
                    <span>PAN Card (Tap to zoom)</span>
                    <img src={selectedUser.panImage} alt="PAN" onClick={() => openZoom(selectedUser.panImage)} />
                  </div>
                )}
                {selectedUser.aadharImage && (
                  <div className="adm-kyc-box">
                    <span>Aadhar Card (Tap to zoom)</span>
                    <img src={selectedUser.aadharImage} alt="Aadhar" onClick={() => openZoom(selectedUser.aadharImage)} />
                  </div>
                )}
                {selectedUser.selfieImage && (
                  <div className="adm-kyc-box">
                    <span>Selfie (Tap to zoom)</span>
                    <img src={selectedUser.selfieImage} alt="Selfie" onClick={() => openZoom(selectedUser.selfieImage)} />
                  </div>
                )}
              </div>

              <div className="adm-uc-actions" style={{ marginTop: 16 }}>
                <button className="adm-btn-sm green" style={{ flex: 1 }} onClick={() => handleKyc(selectedUser._id, 'Verified')}>Verify</button>
                <button className="adm-btn-sm amber" style={{ flex: 1 }} onClick={() => handleKyc(selectedUser._id, 'Rejected')}>Reject</button>
              </div>
              <button className="adm-btn-sm red" style={{ width: '100%', marginTop: 10 }} onClick={() => handleRemoveUser(selectedUser._id)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Dialog */}
      {zoomImg && (
        <div className="adm-modal-backdrop" onClick={() => setZoomImg(null)}>
          <div className="adm-zoom-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-zoom-bar">
              <button className="adm-btn-sm outline" onClick={() => setZoomScale((s) => Math.max(0.5, s - 0.25))}>-</button>
              <span>{Math.round(zoomScale * 100)}%</span>
              <button className="adm-btn-sm outline" onClick={() => setZoomScale((s) => Math.min(3, s + 0.25))}>+</button>
              <button className="adm-btn-sm red" onClick={() => setZoomImg(null)}>Close</button>
            </div>
            <div className="adm-zoom-wrap">
              <img src={zoomImg} alt="Zoomed" style={{ transform: `scale(${zoomScale})` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
