'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPanelPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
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

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ maxWidth: 1000 }}>
        <div className="auth-top">
          <Link href="/" className="brand">
            <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" />
          </Link>
          <button onClick={handleLogout} className="btn btn-ghost">Logout</button>
        </div>

        <h1 className="auth-title">Admin Panel — Registered Accounts ({users.length})</h1>

        <div className="admin-users-list">
          {users.length === 0 && (
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>No registered users yet.</p>
          )}
          {users.map((u) => (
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
              <div className="admin-docs">
                {u.panImage && <img src={u.panImage} alt="PAN" className="doc-thumb" />}
                {u.aadhaarImage && <img src={u.aadhaarImage} alt="Aadhaar" className="doc-thumb" />}
                {u.selfieImage && <img src={u.selfieImage} alt="Selfie" className="doc-thumb" />}
              </div>
              <div className="admin-actions">
                <button onClick={() => updateStatus(u._id, 'Verified')} className="btn btn-primary">Verify KYC</button>
                <button onClick={() => updateStatus(u._id, 'Rejected')} className="btn btn-ghost">Reject</button>
              </div>
            </div>
          ))}
        </div>

        <hr style={{ margin: '32px 0', borderColor: '#e2e8f0' }} />

        <h2 className="auth-title" style={{ fontSize: '1.2rem' }}>Create New Admin Credential</h2>
        {adminMsg && <div className="alert-success">{adminMsg}</div>}
        <form onSubmit={createAdmin} className="grid-3" style={{ marginTop: 12 }}>
          <input required placeholder="New Admin ID" value={newAdmin.newAdminId} onChange={(e) => setNewAdmin({ ...newAdmin, newAdminId: e.target.value })} className="simple-input" />
          <input required placeholder="Admin Name" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} className="simple-input" />
          <input required type="password" placeholder="Password" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} className="simple-input" />
          <button type="submit" className="btn btn-primary">Create Admin</button>
        </form>
      </div>
    </div>
  );
}
