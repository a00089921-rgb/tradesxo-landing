'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function OpenAccountPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    city: '',
    password: '',
    referralCode: '',
    panNumber: '',
    aadhaarNumber: '',
    bankAccount: '',
    ifscCode: '',
    panImage: '',
    aadhaarImage: '',
    selfieImage: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = (field) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, [field]: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="brand">
            <img src="/logo.jpg" alt="TradesXO" className="brand-wordmark" />
          </Link>
          <div className="header-actions">
            <Link href="/login" className="btn btn-ghost">Login</Link>
          </div>
        </div>
      </header>

      <div className="auth-shell">
        <div className="auth-card" style={{ maxWidth: 640 }}>
          <h1 className="auth-title">Open Your Trading Account</h1>
        <p className="auth-sub">Complete your basic details and KYC documentation to get your TradesXO User ID.</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-section-title">1. Personal &amp; Login Details</div>
          <div className="grid-2">
            <label className="field">
              <span>Full Name *</span>
              <input required placeholder="Rohan Sharma" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </label>
            <label className="field">
              <span>10-Digit Mobile *</span>
              <input required maxLength={10} placeholder="9999900000" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            </label>
            <label className="field">
              <span>Email Address *</span>
              <input required type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="field">
              <span>City</span>
              <input placeholder="Mumbai" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </label>
            <label className="field">
              <span>Create Password *</span>
              <input required type="password" placeholder="Min 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
            <label className="field">
              <span>Referral Code (Optional)</span>
              <input placeholder="Optional" value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} />
            </label>
          </div>

          <div className="form-section-title">2. KYC &amp; Bank Details</div>
          <div className="grid-2">
            <label className="field">
              <span>PAN Number</span>
              <input placeholder="ABCDE1234F" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value })} />
            </label>
            <label className="field">
              <span>Aadhaar Number</span>
              <input maxLength={12} placeholder="1234 5678 9012" value={form.aadhaarNumber} onChange={(e) => setForm({ ...form, aadhaarNumber: e.target.value })} />
            </label>
            <label className="field">
              <span>Bank Account Number</span>
              <input placeholder="Account Number" value={form.bankAccount} onChange={(e) => setForm({ ...form, bankAccount: e.target.value })} />
            </label>
            <label className="field">
              <span>IFSC Code</span>
              <input placeholder="HDFC0001234" value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value })} />
            </label>
          </div>

          <div className="form-section-title">3. Document Uploads (Saved in Database)</div>
          <div className="grid-3">
            <label className="field">
              <span>PAN Card Photo</span>
              <input type="file" accept="image/*" onChange={handleFile('panImage')} />
            </label>
            <label className="field">
              <span>Aadhaar Photo</span>
              <input type="file" accept="image/*" onChange={handleFile('aadhaarImage')} />
            </label>
            <label className="field">
              <span>Selfie / Photo</span>
              <input type="file" accept="image/*" onChange={handleFile('selfieImage')} />
            </label>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '14px', marginTop: 8 }}>
            {loading ? 'Creating Account...' : 'Create Account & Get User ID'}
          </button>
        </form>
      </div>
    </div>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-bottom" style={{ paddingTop: 0 }}>
            <span>&copy; 2026 TradesXO. All rights reserved.</span>
            <span>Trading involves market risk. Please trade responsibly.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
