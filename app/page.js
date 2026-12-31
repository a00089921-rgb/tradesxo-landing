'use client';
import { useState } from 'react';

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a href="#" className="brand">
            <img src="/logo.jpg" alt="TradesXO" style={{ height: 30, width: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
          </a>

          <nav className="main-nav">
            <a href="#markets">Markets</a>
            <a href="#pricing">Pricing</a>
            <a href="#features">Platforms</a>
            <a href="#about">About</a>
          </nav>

          <div className="header-actions desktop-actions">
            <a href="/login" className="btn btn-ghost">Login</a>
            <a href="/open-account" className="btn btn-primary">Open Account</a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="btn btn-ghost mobile-menu-btn"
            aria-label="Toggle Menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>

      <aside className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-head">
          <img src="/logo.jpg" alt="TradesXO" style={{ height: 30, width: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
          <button onClick={() => setMenuOpen(false)} className="btn btn-ghost">✕</button>
        </div>
        <nav className="mobile-drawer-nav">
          <a href="#markets" onClick={() => setMenuOpen(false)}>Markets</a>
          <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>Platforms</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <hr style={{ borderColor: '#e2e8f0', margin: '8px 0' }} />
          <a href="/login" className="btn btn-ghost" style={{ width: '100%' }}>Login</a>
          <a href="/open-account" className="btn btn-primary" style={{ width: '100%' }}>Open Account</a>
        </nav>
      </aside>

      <main>
        <section className="hero-section">
          <div className="wrap hero-grid">
            <div>
              <div className="badge">
                <span className="badge-dot" />
                Institutional-Grade Trading
              </div>
              <h1>Trade Every Market</h1>
              <div className="hero-sub">Real Capital, Real Control</div>
              <p className="hero-desc">
                Execute across equities, F&amp;O, commodities, and global indices from one fast, transparent platform.
              </p>
              <div className="hero-btns">
                <a href="/open-account" className="btn btn-white">Open Free Account</a>
                <a href="#features" className="btn btn-outline-white">Explore Platform</a>
              </div>
            </div>

            <div className="ticker-stack">
              <div className="ticker-card ticker-chart-card">
                <div className="ticker-row">
                  <div>
                    <div className="ticker-label">NIFTY 50</div>
                    <div className="ticker-val">24,180.45</div>
                    <div className="ticker-up">+0.75% Today</div>
                  </div>
                  <svg width="96" height="44" viewBox="0 0 96 44" fill="none" aria-hidden="true">
                    <path d="M2 36L18 28L30 31L46 18L60 22L78 8L94 4" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 36L18 28L30 31L46 18L60 22L78 8L94 4V42H2V36Z" fill="url(#chartGrad)" opacity="0.25" />
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="44" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#22c55e" />
                        <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
              <div className="ticker-card">
                <div className="ticker-label">Active Community</div>
                <div className="ticker-val">5,000+</div>
                <div className="ticker-up">Traders on TradesXO</div>
              </div>
            </div>
          </div>
        </section>

        <section id="markets" className="stats-section">
          <div className="wrap stats-grid">
            <div className="stat-item">
              <div className="stat-num">0.02s</div>
              <div className="stat-label">Average order execution speed</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">₹0</div>
              <div className="stat-label">Account opening &amp; AMC</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">99.98%</div>
              <div className="stat-label">Platform uptime</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">24/7</div>
              <div className="stat-label">Dedicated trader support</div>
            </div>
          </div>
        </section>

        <section id="pricing" className="section">
          <div className="wrap">
            <div className="section-eyebrow">Transparent Pricing</div>
            <h2 className="section-title">Simple plans, zero hidden fees</h2>
            <p className="section-lead">Choose an account tier built for your trading volume and style.</p>
            <div className="pricing-grid">
              <div className="plan">
                <div>
                  <div className="plan-name">Starter</div>
                  <div className="plan-price">₹0</div>
                  <p className="plan-desc">For new traders getting started with delivery &amp; basic charts.</p>
                  <ul className="plan-list">
                    <li>Zero account opening fee</li>
                    <li>Real-time market watch</li>
                    <li>Instant UPI deposits</li>
                  </ul>
                </div>
                <a href="#" className="btn btn-primary">Get Started</a>
              </div>

              <div className="plan featured">
                <div>
                  <div className="plan-name">Active Trader</div>
                  <div className="plan-price">₹20 / order</div>
                  <p className="plan-desc">Flat fee for intraday, F&amp;O, and high-frequency execution.</p>
                  <ul className="plan-list">
                    <li>Ultra-low latency routing</li>
                    <li>Advanced option chain &amp; Greeks</li>
                    <li>Priority margin &amp; support</li>
                  </ul>
                </div>
                <a href="#" className="btn btn-white">Open Active Account</a>
              </div>

              <div className="plan">
                <div>
                  <div className="plan-name">Pro Desk</div>
                  <div className="plan-price">Custom</div>
                  <p className="plan-desc">API access and dedicated relationship manager for desks.</p>
                  <ul className="plan-list">
                    <li>REST &amp; WebSocket APIs</li>
                    <li>Multi-account management</li>
                    <li>Custom reporting &amp; analytics</li>
                  </ul>
                </div>
                <a href="#" className="btn btn-primary">Contact Desk</a>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section section-alt">
          <div className="wrap">
            <div className="section-eyebrow">Trading Toolkit</div>
            <h2 className="section-title">Everything you need in one place</h2>
            <p className="section-lead">Clean analytics, fast execution, and institutional-grade security.</p>
            <div className="features-grid">
              <div className="feature-card">
                <h3>Real-Time Execution</h3>
                <p>Direct order routing with minimal slippage so you never miss a market move.</p>
              </div>
              <div className="feature-card">
                <h3>Secure by Design</h3>
                <p>256-bit encryption, 2FA protection, and strict session controls for your capital.</p>
              </div>
              <div className="feature-card">
                <h3>Portfolio Analytics</h3>
                <p>Track P&amp;L, margin utilization, and trade history in one clean dashboard.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="about" className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-col-brand">
              <p className="footer-tagline">
                Institutional-grade execution across equities, F&amp;O, commodities, and global indices.
              </p>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Markets</div>
              <a href="#markets">Equities &amp; F&amp;O</a>
              <a href="#markets">Commodities</a>
              <a href="#markets">Global Indices</a>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Platform</div>
              <a href="#pricing">Pricing Plans</a>
              <a href="#features">Trading Toolkit</a>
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
