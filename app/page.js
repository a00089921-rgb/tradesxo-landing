export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a href="#" className="brand">
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="36" height="36" rx="10" fill="#0f2f63" />
              <path d="M9 24L15 18L19.5 22.5L27 13" stroke="#5790e6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 13H27V18" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>TradesXO</span>
          </a>

          <nav className="main-nav">
            <a href="#markets">Markets</a>
            <a href="#pricing">Pricing</a>
            <a href="#features">Platforms</a>
            <a href="#about">About</a>
          </nav>

          <div className="header-actions">
            <a href="#pricing" className="btn btn-ghost">Login</a>
            <a href="#pricing" className="btn btn-primary">Open Account</a>
          </div>
        </div>
      </header>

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
                <a href="#pricing" className="btn btn-white">Open Free Account</a>
                <a href="#features" className="btn btn-outline-white">Explore Platform</a>
              </div>
            </div>

            <div className="ticker-stack">
              <div className="ticker-card">
                <div className="ticker-label">NIFTY 50</div>
                <div className="ticker-val">24,180.45</div>
                <div className="ticker-up">+0.75% Today</div>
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
          <div className="footer-top">
            <div className="brand" style={{ color: '#ffffff' }}>
              <svg width="32" height="32" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect width="36" height="36" rx="10" fill="#2563c9" />
                <path d="M9 24L15 18L19.5 22.5L27 13" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M22 13H27V18" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>TradesXO</span>
            </div>
            <div className="footer-links">
              <a href="#markets">Markets</a>
              <a href="#pricing">Pricing</a>
              <a href="#features">Platforms</a>
              <a href="#">Terms</a>
              <a href="#">Privacy</a>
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
