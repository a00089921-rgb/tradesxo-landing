'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'

  useEffect(() => {
    fetch('/api/user/profile').then((r) => {
      if (r.ok) router.replace('/dashboard');
    });
  }, [router]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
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

  const sendResetOtp = async () => {
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', mobile: identifier }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
      setOtpSent(true);
      setMsg(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyResetOtp = async () => {
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', mobile: identifier, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid OTP');
      setOtpVerified(true);
      setMsg(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset', mobile: identifier, otp, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      setMsg(data.message);
      setMode('login');
      setOtpSent(false);
      setOtp('');
      setNewPassword('');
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
          <h1 className="auth-title" style={{ textAlign: 'center', marginBottom: 20 }}>
            {mode === 'login' ? 'Login' : 'Forgot Password'}
          </h1>

          {error && <div className="alert-error">{error}</div>}
          {msg && <div className="alert-success">{msg}</div>}

          {mode === 'login' ? (
            <form onSubmit={handleSubmit} className="form-grid">
              <label className="field">
                <span>Mobile Number</span>
                <input required maxLength={10} placeholder="9999900000" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
              </label>
              <label className="field">
                <span>Password</span>
                <input required type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </label>
              <div style={{ textAlign: 'right', marginTop: -8 }}>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); setMsg(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--blue)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Forgot Password?
                </button>
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: 14, gap: 8 }}>
                {loading ? (
                  <>
                    <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="form-grid">
              {!otpSent ? (
                <>
                  <label className="field">
                    <span>10-Digit Mobile Number</span>
                    <input required maxLength={10} placeholder="9999900000" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
                  </label>
                  <button type="button" disabled={loading} onClick={sendResetOtp} className="btn btn-primary" style={{ width: '100%', padding: 14, gap: 8 }}>
                    {loading ? (
                      <>
                        <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                        Sending OTP...
                      </>
                    ) : (
                      'Send OTP'
                    )}
                  </button>
                </>
              ) : !otpVerified ? (
                <>
                  <label className="field">
                    <span>Enter 6-Digit OTP</span>
                    <input required maxLength={6} placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} />
                  </label>
                  <button type="button" disabled={loading} onClick={verifyResetOtp} className="btn btn-primary" style={{ width: '100%', padding: 14, gap: 8 }}>
                    {loading ? (
                      <>
                        <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                        Verifying OTP...
                      </>
                    ) : (
                      'Verify OTP'
                    )}
                  </button>
                </>
              ) : (
                <>
                  <label className="field">
                    <span>New Password</span>
                    <input required type="password" placeholder="Min 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </label>
                  <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: 14, gap: 8 }}>
                    {loading ? (
                      <>
                        <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                        Updating...
                      </>
                    ) : (
                      'Reset Password'
                    )}
                  </button>
                </>
              )}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                  type="button"
                  aria-label="Back to Login"
                  onClick={() => { setMode('login'); setOtpSent(false); setOtpVerified(false); setError(''); setMsg(''); }}
                  className="btn btn-ghost"
                  style={{ width: 42, height: 42, padding: 0, borderRadius: '50%', border: '1px solid var(--border)', fontSize: '1.1rem' }}
                >
                  &larr;
                </button>
              </div>
            </form>
          )}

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
