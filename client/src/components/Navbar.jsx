import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, PlusCircle, LogIn, LogOut, User, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  // Ensure default clean light theme
  useEffect(() => {
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('theme');
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand Logo */}
        <Link to="/" className="nav-brand" onClick={() => setMobileMenuOpen(false)}>
          <img
            src="/logo.png"
            alt="IIT Patna Logo"
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              objectFit: 'contain',
              background: '#FFFFFF',
              padding: '2px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              border: '1px solid var(--border)'
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ lineHeight: 1.15, fontSize: '1.25rem' }}>CampusFind</span>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              IIT PATNA
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <Link
            to="/"
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            to="/browse"
            className={`nav-link ${isActive('/browse') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Browse Items
          </Link>
          <Link
            to="/report"
            className="btn btn-primary"
            style={{ padding: '0.55rem 1.25rem', fontSize: '0.9rem' }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <PlusCircle size={17} />
            <span>Report Item</span>
          </Link>

          {/* User Auth Info / Actions */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--surface-lavender)',
                  fontSize: '0.88rem',
                  fontWeight: 600
                }}
                title={user?.email}
              >
                <User size={15} style={{ color: 'var(--lavender)' }} />
                <span>{user?.name?.split(' ')[0] || 'User'}</span>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="btn-icon"
                title="Log Out"
                aria-label="Log out"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn btn-secondary"
              style={{ padding: '0.55rem 1.15rem', fontSize: '0.88rem' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </Link>
          )}
        </nav>

        {/* Mobile Hamburger Toggle */}
        <button
          className="btn-icon mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
