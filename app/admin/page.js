'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPanelPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('users');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [zoomImg, setZoomImg] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 5;

  const [newAdmin, setNewAdmin] = useState({ newAdminId: '', name: '', password: '' });
  const [adminMsg, setAdminMsg] = useState('');
  const [walletAdmin, setWalletAdmin] = useState({ deposits: [], withdraws: [], qrImage: '' });
  const [balInput, setBalInput] = useState('');

  const loadUsers = () => {
    setLoading(true);
    fetch('/api/admin/users')
      .then((r) => {
        if (!r.ok) throw new Error('Unauthorized');
        return r.json();
      })
      .then((d) => {
        setAuthorized(true);
        setUsers(d.users || []);
        setLoading(false);
      })
      .catch(() => router.replace('/admin/login'));
  };

  useEffect(() => {
    loadUsers();
    fetch('/api/admin/wallet').then((r) => r.json()).then((d) => {
      if (d.deposits) setWalletAdmin(d);
    }).catch(() => {});
  }, []);

  const updateStatus = async (id, kycStatus) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, kycStatus }),
    });
    loadUsers();
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to remove this user?')) return;
    await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    loadUsers();
  };

  const createAdmin = async (e) => {
    e.preventDefault();
    setAdminMsg('');
    const res = await fetch('/api/admin/auth', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAdmin),
    });
    const data = await res.json();
    if (res.ok) {
      setAdminMsg(`Admin "${data.adminId}" created!`);
      setNewAdmin({ newAdminId: '', name: '', password: '' });
    } else {
      setAdminMsg(data.error);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.fullName?.toLowerCase().includes(q) ||
      u.userId?.toLowerCase().includes(q) ||
      u.mobile?.includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.panNumber?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  if (!authorized) {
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
          <button onClick={() => { setTab('users'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'users' ? 'active' : ''}`}>
            Registered Users
          </button>
          <button onClick={() => { setTab('wallet'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'wallet' ? 'active' : ''}`}>
            Wallet &amp; QR
          </button>
          <button onClick={() => { setTab('create-admin'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'create-admin' ? 'active' : ''}`}>
            Create Admin
          </button>
          <Link href="/" className="admin-nav-item">View Website</Link>
          <button onClick={handleLogout} className="admin-nav-item logout">Logout</button>
        </nav>
      </aside>

      <main className="admin-main">
        {tab === 'users' ? (
          <>
            <div className="admin-topbar">
              <input
                type="search"
                placeholder="Search by Name, User ID, Mobile, Email, PAN..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="admin-search"
              />
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Total users: {filtered.length}</p>
            </div>

            {loading ? (
              <div className="admin-loader">
                <div className="spinner" />
              </div>
            ) : paginated.length === 0 ? (
              <div className="admin-empty">No registered users found.</div>
            ) : (
              <div className="admin-users-list">
                {paginated.map((u, idx) => (
                  <div key={u._id} className="admin-user-card">
                    <div className="admin-user-head" style={{ marginBottom: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--navy)' }}>
                          #{(page - 1) * perPage + idx + 1} &nbsp;{u.fullName}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{u.userId} &bull; {u.mobile}</div>
                      </div>
                      <span className={`status-pill status-${u.kycStatus?.toLowerCase()}`}>{u.kycStatus}</span>
                    </div>
                    <div className="admin-actions" style={{ flexWrap: 'wrap' }}>
                      <button onClick={() => setSelectedUser(u)} className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.8rem' }}>
                        View
                      </button>
                      <button onClick={() => updateStatus(u._id, 'Verified')} className="btn btn-ghost" style={{ padding: '7px 14px', fontSize: '0.8rem', color: '#15803d', background: '#dcfce7' }}>
                        Verify
                      </button>
                      <button onClick={() => updateStatus(u._id, 'Rejected')} className="btn btn-ghost" style={{ padding: '7px 14px', fontSize: '0.8rem', color: '#b91c1c', background: '#fee2e2' }}>
                        Reject
                      </button>
                      <button onClick={() => deleteUser(u._id)} className="btn btn-ghost" style={{ width: '100%', padding: '8px 14px', fontSize: '0.82rem', color: '#ffffff', background: '#dc2626' }}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="admin-pagination">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn btn-ghost">Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="btn btn-ghost">Next</button>
            </div>

            {selectedUser && (
              <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
                <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-head">
                    <div>
                      <h2 style={{ fontSize: '1.2rem', color: 'var(--navy)' }}>{selectedUser.fullName}</h2>
                      <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{selectedUser.userId}</span>
                    </div>
                    <button onClick={() => setSelectedUser(null)} className="btn btn-ghost">✕</button>
                  </div>

                  <div className="modal-details-grid">
                    <div><span>Full Name</span><strong>{selectedUser.fullName || '-'}</strong></div>
                    <div><span>User ID</span><strong>{selectedUser.userId || '-'}</strong></div>
                    <div><span>Mobile</span><strong>{selectedUser.mobile || '-'}</strong></div>
                    <div><span>Email</span><strong>{selectedUser.email || '-'}</strong></div>
                    <div><span>Full Address</span><strong>{selectedUser.address || '-'}</strong></div>
                    <div><span>City</span><strong>{selectedUser.city || '-'}</strong></div>
                    <div><span>State</span><strong>{selectedUser.state || '-'}</strong></div>
                    <div><span>Referral Code</span><strong>{selectedUser.referralCode || '-'}</strong></div>
                    <div><span>PAN Number</span><strong>{selectedUser.panNumber || '-'}</strong></div>
                    <div><span>Aadhaar Number</span><strong>{selectedUser.aadhaarNumber || '-'}</strong></div>
                    <div><span>Bank Account</span><strong>{selectedUser.bankAccount || '-'}</strong></div>
                    <div><span>IFSC Code</span><strong>{selectedUser.ifscCode || '-'}</strong></div>
                    <div><span>KYC Status</span><strong>{selectedUser.kycStatus}</strong></div>
                    <div><span>Registered</span><strong>{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : '-'}</strong></div>
                  </div>

                  <div className="admin-docs" style={{ marginTop: 16, flexDirection: 'column' }}>
                    <div className="doc-box" style={{ width: '100%' }}>
                      <span>PAN Card Photo</span>
                      {selectedUser.panImage ? (
                        <img
                          src={selectedUser.panImage}
                          alt="PAN"
                          className="doc-thumb-full"
                          onClick={() => { setZoomImg(selectedUser.panImage); setZoomScale(1); }}
                        />
                      ) : <small>Not Uploaded</small>}
                    </div>
                    <div className="doc-box" style={{ width: '100%' }}>
                      <span>Aadhaar Photo</span>
                      {selectedUser.aadhaarImage ? (
                        <img
                          src={selectedUser.aadhaarImage}
                          alt="Aadhaar"
                          className="doc-thumb-full"
                          onClick={() => { setZoomImg(selectedUser.aadhaarImage); setZoomScale(1); }}
                        />
                      ) : <small>Not Uploaded</small>}
                    </div>
                    <div className="doc-box" style={{ width: '100%' }}>
                      <span>Selfie / Photo</span>
                      {selectedUser.selfieImage ? (
                        <img
                          src={selectedUser.selfieImage}
                          alt="Selfie"
                          className="doc-thumb-full"
                          onClick={() => { setZoomImg(selectedUser.selfieImage); setZoomScale(1); }}
                        />
                      ) : <small>Not Uploaded</small>}
                    </div>
                  </div>

                  <div className="admin-actions" style={{ marginTop: 20 }}>
                    <button onClick={() => { updateStatus(selectedUser._id, 'Verified'); setSelectedUser(null); }} className="btn btn-primary">Verify KYC</button>
                    <button onClick={() => { updateStatus(selectedUser._id, 'Rejected'); setSelectedUser(null); }} className="btn btn-ghost">Reject</button>
                  </div>
                </div>
              </div>
            )}

            {zoomImg && (
              <div className="modal-backdrop" style={{ zIndex: 200 }} onClick={() => setZoomImg(null)}>
                <div className="modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
                  <div className="modal-head">
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => setZoomScale((s) => Math.min(3, s + 0.25))} className="btn btn-primary" style={{ padding: '6px 14px' }}>+</button>
                      <button onClick={() => setZoomScale((s) => Math.max(0.5, s - 0.25))} className="btn btn-ghost" style={{ padding: '6px 14px' }}>-</button>
                    </div>
                    <button onClick={() => setZoomImg(null)} className="btn btn-ghost">✕</button>
                  </div>
                  <div style={{ overflow: 'auto', maxHeight: '70vh', textAlign: 'center' }}>
                    <img
                      src={zoomImg}
                      alt="Document Preview"
                      style={{ maxWidth: '100%', transform: `scale(${zoomScale})`, transformOrigin: 'center top', transition: 'transform 0.2s ease' }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="admin-create-box">
            <h1 className="admin-heading">Create New Admin Credential</h1>
            {adminMsg && <div className="alert-success">{adminMsg}</div>}
            <form onSubmit={createAdmin} className="form-grid" style={{ maxWidth: 420, marginTop: 16 }}>
              <label className="field">
                <span>New Admin ID</span>
                <input required placeholder="Enter Admin ID" value={newAdmin.newAdminId} onChange={(e) => setNewAdmin({ ...newAdmin, newAdminId: e.target.value })} />
              </label>
              <label className="field">
                <span>Admin Name</span>
                <input required placeholder="Enter Name" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} />
              </label>
              <label className="field">
                <span>Password</span>
                <input required type="password" placeholder="Enter Password" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} />
              </label>
              <button type="submit" className="btn btn-primary">Create Admin</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
