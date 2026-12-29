'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin login failed');
      router.push('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell" style={{ minHeight: '100vh', alignItems: 'center' }}>
      <div className="auth-card" style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12, overflow: 'hidden' }}>
          <Link href="/" className="brand">
            <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" style={{ margin: '-36px 0' }} />
          </Link>
        </div>

        <h1 className="auth-title">Admin Panel Login</h1>
        <p className="auth-sub">Sign in with your Admin ID and password.</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field">
            <span>Admin ID</span>
            <input required placeholder="Enter Admin ID" value={adminId} onChange={(e) => setAdminId(e.target.value)} />
          </label>
          <label className="field">
            <span>Password</span>
            <input required type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
            {loading ? 'Signing In...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
