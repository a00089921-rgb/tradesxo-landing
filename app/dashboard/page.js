'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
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
      setMsg('Personal details updated successfully!');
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
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="brand">
            <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" />
          </Link>
          <button onClick={handleLogout} className="btn btn-ghost">Logout</button>
        </div>
      </header>

      <div className="auth-shell">
        <div className="auth-card" style={{ maxWidth: 680 }}>
          <div className="dash-banner">
            <div>
              <div className="dash-id">User ID: {user.userId}</div>
              <div className="dash-name">{user.fullName}</div>
            </div>
            <span className={`status-pill status-${user.kycStatus?.toLowerCase()}`}>
              KYC: {user.kycStatus}
            </span>
          </div>

          <h2 className="admin-heading" style={{ fontSize: '1.15rem', marginBottom: 14 }}>Personal Details</h2>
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
              {saving ? 'Saving...' : 'Save Personal Details'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
