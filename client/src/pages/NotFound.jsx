import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
      <div className="empty-state" style={{ maxWidth: '520px', margin: '0 auto', padding: '3.5rem 2rem' }}>
        <div
          className="empty-state-icon"
          style={{
            width: '80px',
            height: '80px',
            background: 'var(--surface-lavender)',
            color: 'var(--lavender)',
            margin: '0 auto 1.5rem'
          }}
        >
          <Compass size={40} />
        </div>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem', fontWeight: 700 }}>
          Page Lost in Campus
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: '1.6' }}>
          The page or report you are looking for doesn't exist or may have been moved.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={18} />
            <span>Return to Home</span>
          </Link>
          <Link to="/browse" className="btn btn-secondary">
            <ArrowLeft size={18} />
            <span>Browse Items</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
