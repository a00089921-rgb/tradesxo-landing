'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SiteHeader />

      <div className="auth-shell">
        <div className="auth-card" style={{ maxWidth: 420 }}>
          <h1 className="auth-title" style={{ textAlign: 'center', marginBottom: 20 }}>Login</h1>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            <label className="field">
              <span>User ID / Mobile / Email</span>
              <input required placeholder="TXO123456 or 9999900000" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
            </label>
            <label className="field">
              <span>Password</span>
              <input required type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: 14 }}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem', color: 'var(--muted)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/open-account" style={{ color: 'var(--blue)', fontWeight: 600 }}>
              Create Account
            </Link>
          </p>
        </div>
      </div>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-col-brand">
              <p className="footer-tagline">
                Institutional-grade execution across equities, F&amp;O, commodities, and global indices.
              </p>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Markets</div>
              <a href="/#markets">Equities &amp; F&amp;O</a>
              <a href="/#markets">Commodities</a>
              <a href="/#markets">Global Indices</a>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Platform</div>
              <a href="/#pricing">Pricing Plans</a>
              <a href="/#features">Trading Toolkit</a>
              <a href="/open-account">Open Account</a>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Access</div>
              <a href="/login">Client Login</a>
              <a href="/admin/login">Admin Panel</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; 2026 TradesXO. All rights reserved.</span>
            <span>Trading involves market risk. Please trade responsibly.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
