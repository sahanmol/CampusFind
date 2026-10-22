import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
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
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem' }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text)', fontSize: '1.05rem' }}>
                CampusFind
              </span>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                • IIT PATNA
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Lost & Found Network for Indian Institute of Technology Patna.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.88rem' }}>
          <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
          <Link to="/browse" style={{ color: 'var(--text-muted)' }}>Browse</Link>
          <Link to="/report" style={{ color: 'var(--text-muted)' }}>Report Item</Link>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} IIT Patna Campus Community
        </div>
      </div>
    </footer>
  );
};

export default Footer;
