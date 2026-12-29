'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';

const INDIA_STATES = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Other'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Other'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Other'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Other'],
  'Delhi': ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Other'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Other'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Other'],
  'Himachal Pradesh': ['Shimla', 'Manali', 'Dharamshala', 'Other'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Other'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Other'],
  'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Other'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Other'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Other'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Other'],
  'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Other'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Other'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Other'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Other'],
  'Uttar Pradesh': ['Lucknow', 'Noida', 'Ghaziabad', 'Kanpur', 'Varanasi', 'Agra', 'Other'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Nainital', 'Other'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Other'],
};

export default function OpenAccountPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    mobile: '',
    fullName: '',
    email: '',
    city: '',
    address: '',
    state: '',
    password: '',
    referralCode: '',
    panNumber: '',
    aadhaarNumber: '',
    panImage: '',
    aadhaarImage: '',
    selfieImage: '',
    bankAccount: '',
    ifscCode: '',
  });
  const [otp, setOtp] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpMsg, setOtpMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    setError('');
    setOtpMsg('');
    setOtpSending(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: form.mobile }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error);
      setOtpSent(true);
      setOtpMsg('You will receive a phone call with your 6-digit OTP shortly.');
    } finally {
      setOtpSending(false);
    }
  };

  const verifyOtp = async () => {
    setError('');
    setOtpVerifying(true);
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: form.mobile, otp }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error);
      setOtpVerified(true);
      setOtpMsg('✓ Mobile number verified!');
      setStep(2);
    } finally {
      setOtpVerifying(false);
    }
  };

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
      router.push('/login');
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
        <div className="auth-card" style={{ maxWidth: 540 }}>
          <h1 className="auth-title" style={{ textAlign: 'center', marginBottom: 10 }}>Create Account</h1>

          <div style={{ textAlign: 'center', marginBottom: 10 }}>
            <span className="form-section-title" style={{ margin: 0 }}>
              Step {step} of 4 &mdash;{' '}
              {step === 1 && 'Mobile & OTP'}
              {step === 2 && 'Basic Details'}
              {step === 3 && 'Documents'}
              {step === 4 && 'Payment / Bank'}
            </span>
          </div>
          <div style={{ height: 6, background: '#e2e8f0', borderRadius: 999, marginBottom: 20, overflow: 'hidden' }}>
            <div style={{ width: `${step * 25}%`, height: '100%', background: 'var(--navy)', transition: 'width 0.3s ease' }} />
          </div>

          {error && <div className="alert-error">{error}</div>}
          {otpMsg && <div className="alert-success">{otpMsg}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            {step === 1 && (
              <>
                {!otpSent && !otpVerified && (
                  <>
                    <label className="field">
                      <span>10-Digit Mobile Number *</span>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ padding: '11px 12px', border: '1px solid var(--border)', borderRadius: 10, background: '#f1f5f9', fontWeight: 600, fontSize: '0.9rem', color: 'var(--navy)', whiteSpace: 'nowrap' }}>
                          🇮🇳 +91
                        </span>
                        <input
                          required
                          maxLength={10}
                          placeholder="9999900000"
                          value={form.mobile}
                          onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                        />
                      </div>
                    </label>
                    <button type="button" disabled={otpSending} onClick={sendOtp} className="btn btn-primary" style={{ width: '100%', padding: 12, gap: 8 }}>
                      {otpSending ? (
                        <>
                          <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                          Sending OTP...
                        </>
                      ) : (
                        'Send OTP'
                      )}
                    </button>
                  </>
                )}

                {otpSent && !otpVerified && (
                  <>
                    <label className="field">
                      <span>Enter 6-Digit OTP *</span>
                      <input maxLength={6} placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} />
                    </label>
                    <button type="button" disabled={otpVerifying} onClick={verifyOtp} className="btn btn-primary" style={{ width: '100%', padding: 12, gap: 8 }}>
                      {otpVerifying ? (
                        <>
                          <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                          Verifying OTP...
                        </>
                      ) : (
                        'Verify OTP'
                      )}
                    </button>
                  </>
                )}

                {otpVerified && (
                  <button type="button" onClick={() => setStep(2)} className="btn btn-primary" style={{ width: '100%', padding: 14 }}>
                    Continue to Basic Details
                  </button>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <label className="field">
                  <span>Full Name *</span>
                  <input required placeholder="Rohan Sharma" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </label>
                <label className="field">
                  <span>Email Address *</span>
                  <input required type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </label>
                <label className="field">
                  <span>Full Address *</span>
                  <input required placeholder="House No, Street, Area" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </label>
                <label className="field">
                  <span>State *</span>
                  <select
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value, city: '' })}
                  >
                    <option value="">Select State</option>
                    {Object.keys(INDIA_STATES).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>City *</span>
                  <select
                    required
                    value={form.city}
                    disabled={!form.state}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  >
                    <option value="">{form.state ? 'Select City' : 'Select State first'}</option>
                    {(INDIA_STATES[form.state] || []).map((ct) => (
                      <option key={ct} value={ct}>{ct}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Create Password *</span>
                  <input required type="password" placeholder="Min 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </label>
                <label className="field">
                  <span>Referral Code (Optional)</span>
                  <input placeholder="Optional" value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} />
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!form.fullName || !form.email || !form.password) return setError('Please fill all required fields.');
                      setError('');
                      setStep(3);
                    }}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: 14 }}
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    aria-label="Back"
                    className="btn btn-ghost"
                    style={{ width: 42, height: 42, padding: 0, borderRadius: '50%', border: '1px solid var(--border)', fontSize: '1.1rem' }}
                  >
                    &larr;
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <label className="field">
                  <span>PAN Number</span>
                  <input placeholder="ABCDE1234F" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value })} />
                </label>
                <label className="field">
                  <span>Aadhaar Number</span>
                  <input maxLength={12} placeholder="1234 5678 9012" value={form.aadhaarNumber} onChange={(e) => setForm({ ...form, aadhaarNumber: e.target.value })} />
                </label>
                <label className="field">
                  <span>PAN Card Photo</span>
                  <input type="file" accept="image/*" onChange={handleFile('panImage')} />
                  {form.panImage && <img src={form.panImage} alt="PAN Preview" className="doc-thumb-lg" style={{ marginTop: 6 }} />}
                </label>
                <label className="field">
                  <span>Aadhaar Card Photo</span>
                  <input type="file" accept="image/*" onChange={handleFile('aadhaarImage')} />
                  {form.aadhaarImage && <img src={form.aadhaarImage} alt="Aadhaar Preview" className="doc-thumb-lg" style={{ marginTop: 6 }} />}
                </label>
                <label className="field">
                  <span>Selfie / Photo</span>
                  <input type="file" accept="image/*" onChange={handleFile('selfieImage')} />
                  {form.selfieImage && <img src={form.selfieImage} alt="Selfie Preview" className="doc-thumb-lg" style={{ marginTop: 6 }} />}
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <button type="button" onClick={() => setStep(4)} className="btn btn-primary" style={{ width: '100%', padding: 14 }}>
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    aria-label="Back"
                    className="btn btn-ghost"
                    style={{ width: 42, height: 42, padding: 0, borderRadius: '50%', border: '1px solid var(--border)', fontSize: '1.1rem' }}
                  >
                    &larr;
                  </button>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <label className="field">
                  <span>Bank Account Number</span>
                  <input placeholder="Account Number" value={form.bankAccount} onChange={(e) => setForm({ ...form, bankAccount: e.target.value })} />
                </label>
                <label className="field">
                  <span>IFSC Code</span>
                  <input placeholder="HDFC0001234" value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value })} />
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: 14, gap: 8 }}>
                    {loading ? (
                      <>
                        <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: '#ffffff' }} />
                        Creating Account...
                      </>
                    ) : (
                      'Create Account & Get User ID'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    aria-label="Back"
                    className="btn btn-ghost"
                    style={{ width: 42, height: 42, padding: 0, borderRadius: '50%', border: '1px solid var(--border)', fontSize: '1.1rem' }}
                  >
                    &larr;
                  </button>
                </div>
              </>
            )}
          </form>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 22 }}>
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                style={{
                  width: step === n ? 22 : 8,
                  height: 8,
                  borderRadius: 999,
                  background: step === n ? 'var(--navy)' : '#cbd5e1',
                  transition: 'all 0.25s ease',
                }}
              />
            ))}
          </div>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem', color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--blue)', fontWeight: 600 }}>
              Login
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
