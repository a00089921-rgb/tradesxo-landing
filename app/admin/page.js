'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPanelPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('users');
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 5;

  const [newAdmin, setNewAdmin] = useState({ newAdminId: '', name: '', password: '' });
  const [adminMsg, setAdminMsg] = useState('');

  const loadUsers = () => {
    fetch('/api/admin/users')
      .then((r) => {
        if (!r.ok) throw new Error('Unauthorized');
        return r.json();
      })
      .then((d) => setUsers(d.users || []))
      .catch(() => router.push('/admin/login'));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateStatus = async (id, kycStatus) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, kycStatus }),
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
        <Link href="/" className="admin-brand desktop-only-brand">
          <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" />
        </Link>
        <nav className="admin-nav">
          <button onClick={() => { setTab('users'); setMenuOpen(false); }} className={`admin-nav-item ${tab === 'users' ? 'active' : ''}`}>
            Registered Users ({users.length})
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
              <h1 className="admin-heading">Registered Users ({filtered.length})</h1>
              <input
                type="search"
                placeholder="Search by Name, User ID, Mobile, Email, PAN..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="admin-search"
              />
            </div>

            {paginated.length === 0 ? (
              <div className="admin-empty">No registered users found.</div>
            ) : (
              <div className="admin-users-list">
                {paginated.map((u) => (
                  <div key={u._id} className="admin-user-card">
                    <div className="admin-user-head">
                      <div>
                        <strong>{u.fullName}</strong> ({u.userId}) — {u.mobile} | {u.email}
                      </div>
                      <span className={`status-pill status-${u.kycStatus?.toLowerCase()}`}>{u.kycStatus}</span>
                    </div>
                    <div className="admin-user-meta">
                      <span>City: {u.city || '-'}</span>
                      <span>PAN: {u.panNumber || '-'}</span>
                      <span>Aadhaar: {u.aadhaarNumber || '-'}</span>
                      <span>Bank: {u.bankAccount || '-'} ({u.ifscCode || '-'})</span>
                    </div>
                    {(u.panImage || u.aadhaarImage || u.selfieImage) && (
                      <div className="admin-docs">
                        {u.panImage && <img src={u.panImage} alt="PAN" className="doc-thumb" />}
                        {u.aadhaarImage && <img src={u.aadhaarImage} alt="Aadhaar" className="doc-thumb" />}
                        {u.selfieImage && <img src={u.selfieImage} alt="Selfie" className="doc-thumb" />}
                      </div>
                    )}
                    <div className="admin-actions">
                      <button onClick={() => updateStatus(u._id, 'Verified')} className="btn btn-primary">Verify KYC</button>
                      <button onClick={() => updateStatus(u._id, 'Rejected')} className="btn btn-ghost">Reject</button>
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
