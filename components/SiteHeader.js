'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="brand">
            <img src="/logo.jpg" alt="TradesXO" style={{ height: 30, width: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
          </Link>

          <nav className="main-nav">
            <Link href="/#markets">Markets</Link>
            <Link href="/#pricing">Pricing</Link>
            <Link href="/#features">Platforms</Link>
            <Link href="/#about">About</Link>
          </nav>

          <div className="header-actions desktop-actions">
            <Link href="/login" className="btn btn-ghost">Login</Link>
            <Link href="/open-account" className="btn btn-primary">Open Account</Link>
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
          <Link href="/#markets" onClick={() => setMenuOpen(false)}>Markets</Link>
          <Link href="/#pricing" onClick={() => setMenuOpen(false)}>Pricing</Link>
          <Link href="/#features" onClick={() => setMenuOpen(false)}>Platforms</Link>
          <Link href="/#about" onClick={() => setMenuOpen(false)}>About</Link>
          <hr style={{ borderColor: '#e2e8f0', margin: '8px 0' }} />
          <Link href="/login" className="btn btn-ghost" style={{ width: '100%' }}>Login</Link>
          <Link href="/open-account" className="btn btn-primary" style={{ width: '100%' }}>Open Account</Link>
        </nav>
      </aside>
    </>
  );
}
