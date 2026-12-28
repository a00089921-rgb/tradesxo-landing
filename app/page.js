export default function HomePage() {
  return (
    <>
      <header>
        <a href="#" className="brand">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect width="32" height="32" rx="9" fill="#0f2f63" />
            <path d="M8 21L14 15L18 19L24 11" stroke="#5790e6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 11H24V15" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          TradesXO
        </a>
        <nav>
          <a href="#markets">Markets</a>
          <a href="#pricing">Pricing</a>
          <a href="#features">Platforms</a>
          <a href="#about">About</a>
        </nav>
        <div className="nav-actions">
          <a href="#pricing" className="login-link">Login</a>
          <a href="#pricing" className="pill pill-navy">Open Account</a>
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <div>
            <div className="eyebrow">Institutional-Grade Trading</div>
            <h1>Trade Every Market</h1>
          </div>
          <div className="hero-bottom">
            <div className="hero-copy">
              <h2>Real Capital, Real Control</h2>
              <p>Execute across equities, F&amp;O, commodities, and global indices from one fast, transparent platform.</p>
              <div className="hero-ctas">
                <a href="#pricing" className="pill pill-light">Open Free Account</a>
                <a href="#features" className="pill pill-outline-white">Explore Platform</a>
              </div>
            </div>
            <div className="hero-widgets">
              <div className="glass-card">
                <div className="glass-label">NIFTY 50</div>
                <div className="glass-value">24,180.45</div>
                <div className="glass-sub">+0.75% Today</div>
              </div>
              <div className="glass-card">
                <div className="glass-label">Active Community</div>
                <div className="glass-value">5,000+</div>
                <div className="glass-sub">Traders on TradesXO</div>
              </div>
            </div>
          </div>
        </section>

        <section id="markets" className="stats-block">
          <div className="eyebrow">By The Numbers</div>
          <h2 className="section-title">Built for speed and reliability</h2>
          <div className="stats-grid">
            <div>
              <div className="stat-num">0.02s</div>
              <div className="stat-label">Average order execution speed</div>
            </div>
            <div>
              <div className="stat-num">₹0</div>
              <div className="stat-label">Account opening &amp; AMC</div>
            </div>
            <div>
              <div className="stat-num">99.98%</div>
              <div className="stat-label">Platform uptime</div>
            </div>
            <div>
              <div className="stat-num">24/7</div>
              <div className="stat-label">Dedicated trader support</div>
            </div>
          </div>
        </section>

        <section id="pricing" className="section section-tint">
          <div className="container">
            <div className="eyebrow eyebrow-dark">Transparent Pricing</div>
            <h2 className="section-title">Simple plans, zero hidden fees</h2>
            <p className="section-lead">Choose an account tier built for your trading volume and style.</p>
            <div className="pricing-grid">
              <div className="plan-card">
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
                <a href="#" className="pill pill-navy">Get Started</a>
              </div>

              <div className="plan-card featured">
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
                <a href="#" className="pill pill-light">Open Active Account</a>
              </div>

              <div className="plan-card">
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
                <a href="#" className="pill pill-navy">Contact Desk</a>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section">
          <div className="container">
            <div className="eyebrow eyebrow-dark">Trading Toolkit</div>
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

        <footer id="about">
          <div className="footer-top">
            <div className="brand" style={{ color: '#ffffff' }}>
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect width="32" height="32" rx="9" fill="#2563c9" />
                <path d="M8 21L14 15L18 19L24 11" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              TradesXO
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
        </footer>
      </main>
    </>
  );
}
