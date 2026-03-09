import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/',               label: 'Home',           icon: '🏠' },
  { to: '/products',       label: 'Products',       icon: '🎆' },
  { to: '/about',          label: 'About',          icon: 'ℹ️'  },
  { to: '/quick-purchase', label: 'Quick Purchase', icon: '⚡' },
];

export default function Navbar() {
  const { user, logout }     = useAuth();
  const { cartCount }        = useCart();
  const location             = useLocation();
  const navigate             = useNavigate();

  const [menuOpen,   setMenuOpen]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query,      setQuery]      = useState('');
  const [userOpen,   setUserOpen]   = useState(false);

  const userRef = useRef(null);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); setUserOpen(false); }, [location]);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // Close user dropdown on outside click
  useEffect(() => {
    const handler = e => { if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    if (query.trim()) { navigate(`/products?search=${encodeURIComponent(query.trim())}`); setSearchOpen(false); setQuery(''); }
  };

  const isActive = to => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <>
      <nav className="navbar">
        <div className="navbar__inner">

          {/* ── Logo ── */}
          <Link to="/" className="navbar__logo">
            <span className="navbar__logo-icon">🎆</span>
            <div>
              <span className="navbar__logo-text">CRACKERS WORLD</span>
              <span className="navbar__logo-sub">SIVAKASI</span>
            </div>
          </Link>

          {/* ── Desktop links ── */}
          <div className="navbar__links">
            {NAV_LINKS.map(l => (
              <Link key={l.to} to={l.to} className={`navbar__link ${isActive(l.to) ? 'active' : ''}`}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* ── Actions ── */}
          <div className="navbar__actions">

            {/* Search — hidden on mobile via CSS */}
            <button
              className="navbar__icon-btn navbar__search-icon"
              onClick={() => setSearchOpen(o => !o)}
              aria-label="Search"
            >
              <svg width="18" height="18" fill="none" stroke="#1b5e20" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </button>

            {/* Cart */}
            <Link to="/cart" className="navbar__icon-btn navbar__cart-btn" aria-label="Cart">
              <svg width="18" height="18" fill="none" stroke="#1b5e20" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              {cartCount > 0 && <span className="navbar__cart-badge">{cartCount}</span>}
            </Link>

            {/* User / Auth */}
            {user ? (
              <div style={{position:'relative'}} ref={userRef}>
                <button
                  className="navbar__avatar"
                  onClick={() => setUserOpen(o => !o)}
                  aria-label="User menu"
                >
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </button>
                {userOpen && (
                  <div style={{
                    position:'absolute', top:'calc(100% + 8px)', right:0,
                    background:'white', border:'1px solid #e8f5e9',
                    borderRadius:'10px', boxShadow:'0 8px 24px rgba(0,0,0,0.12)',
                    minWidth:'160px', overflow:'hidden', zIndex:999
                  }}>
                    <Link to="/profile" style={{display:'block',padding:'11px 16px',fontSize:'13px',color:'#333',textDecoration:'none',borderBottom:'1px solid #f5f5f5',transition:'background .18s'}}
                      onMouseEnter={e=>e.target.style.background='#f1f8f1'} onMouseLeave={e=>e.target.style.background=''}
                    >👤 My Profile</Link>
                    <Link to="/profile?tab=orders" style={{display:'block',padding:'11px 16px',fontSize:'13px',color:'#333',textDecoration:'none',borderBottom:'1px solid #f5f5f5',transition:'background .18s'}}
                      onMouseEnter={e=>e.target.style.background='#f1f8f1'} onMouseLeave={e=>e.target.style.background=''}
                    >📦 My Orders</Link>
                    <button onClick={logout} style={{width:'100%',padding:'11px 16px',fontSize:'13px',color:'#e53935',background:'none',border:'none',textAlign:'left',cursor:'pointer',transition:'background .18s'}}
                      onMouseEnter={e=>e.target.style.background='#fff5f5'} onMouseLeave={e=>e.target.style.background=''}
                    >🚪 Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login"    className="navbar__login-btn">Login</Link>
                <Link to="/register" className="navbar__register-btn">Register</Link>
              </>
            )}

            {/* Hamburger — shown on tablet/mobile */}
            <button
              className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              <span/><span/><span/>
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className={`navbar__search-bar ${searchOpen ? 'open' : ''}`}>
          <form onSubmit={handleSearch} className="navbar__search-form">
            <input
              type="text"
              placeholder="Search crackers, sparklers..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoFocus={searchOpen}
            />
            <button type="submit">Search</button>
          </form>
        </div>
      </nav>

      {/* ── Mobile drawer ── */}
      <div className={`navbar__mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="navbar__mobile-header">
          <p>Navigation</p>
        </div>

        {NAV_LINKS.map(l => (
          <Link
            key={l.to}
            to={l.to}
            className={`navbar__mobile-link ${isActive(l.to) ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <span className="navbar__mobile-link-icon">{l.icon}</span>
            {l.label}
          </Link>
        ))}

        {/* Mobile auth at bottom */}
        <div className="navbar__mobile-auth">
          {user ? (
            <>
              <Link to="/profile" className="navbar__mobile-auth-btn navbar__mobile-auth-btn--login" onClick={() => setMenuOpen(false)}>
                👤 My Profile
              </Link>
              <Link to="/profile?tab=orders" className="navbar__mobile-auth-btn navbar__mobile-auth-btn--login" onClick={() => setMenuOpen(false)}>
                📦 My Orders
              </Link>
              <button
                onClick={() => { logout(); setMenuOpen(false); }}
                className="navbar__mobile-auth-btn navbar__mobile-auth-btn--register"
                style={{border:'none', cursor:'pointer', fontFamily:'Poppins,sans-serif'}}
              >
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="navbar__mobile-auth-btn navbar__mobile-auth-btn--login"    onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="navbar__mobile-auth-btn navbar__mobile-auth-btn--register" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      </div>

      {/* Overlay */}
      {menuOpen && <div className="navbar__overlay" onClick={() => setMenuOpen(false)} />}
    </>
  );
}