import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, ArrowUpRight, CheckCircle2 } from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=600&q=80';

const ItemCard = ({ item }) => {
  const {
    _id,
    title,
    type,
    category,
    location,
    date,
    description,
    imageUrl,
    status
  } = item;

  const isResolved = status === 'resolved';

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recently';

  return (
    <article
      className="item-card"
      style={{
        border: isResolved ? '1.5px solid rgba(28, 127, 70, 0.35)' : '1px solid var(--border)',
        boxShadow: isResolved ? '0 8px 24px rgba(28, 127, 70, 0.08)' : 'var(--shadow)'
      }}
    >
      {/* Top Media Area - Clickable to View Details */}
      <Link
        to={`/items/${_id}`}
        className="card-image-wrap"
        style={{
          display: 'block',
          position: 'relative',
          cursor: 'pointer',
          textDecoration: 'none',
          background: imageUrl?.trim() ? 'var(--surface-lavender)' : 'linear-gradient(135deg, rgba(231, 221, 245, 0.7), rgba(245, 216, 203, 0.5))'
        }}
        title={`Click to view details for ${title}`}
      >
        <img
          src={imageUrl?.trim() || FALLBACK_IMAGE}
          alt={title}
          className="card-img"
          loading="lazy"
          style={{
            filter: isResolved ? 'grayscale(30%) brightness(0.92)' : 'none',
            transition: 'var(--transition)'
          }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = FALLBACK_IMAGE;
          }}
        />

        {/* Type Badge */}
        <div className="card-badge-pos" style={{ zIndex: 4 }}>
          <span className={`badge ${type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
            {type === 'lost' ? '● Lost Item' : '● Found Item'}
          </span>
        </div>

        {/* Resolved Stamp / Overlay over Image */}
        {isResolved && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(28, 127, 70, 0.18)',
              backdropFilter: 'blur(1px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 3
            }}
          >
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                color: '#1C7F46',
                padding: '0.45rem 1rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8rem',
                fontWeight: 800,
                letterSpacing: '0.06em',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.15)',
                border: '1.5px solid #1C7F46'
              }}
            >
              <CheckCircle2 size={16} strokeWidth={2.5} />
              <span>RESOLVED / CLAIMED</span>
            </div>
          </div>
        )}
      </Link>

      {/* Card Body Area */}
      <div className="card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
          {category && <span className="card-category" style={{ marginBottom: 0 }}>{category}</span>}
          {isResolved && (
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                color: '#1C7F46',
                background: 'var(--badge-found-bg)',
                padding: '0.15rem 0.55rem',
                borderRadius: 'var(--radius-pill)'
              }}
            >
              ✓ Resolved
            </span>
          )}
        </div>

        <h3 className="card-title">
          <Link to={`/items/${_id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            {title}
          </Link>
        </h3>
        <p className="card-desc">{description}</p>

        {/* Meta details: location & date */}
        <div className="card-meta">
          <div className="card-meta-row">
            <MapPin size={15} style={{ color: 'var(--lavender)' }} />
            <span>{location}</span>
          </div>
          <div className="card-meta-row">
            <Calendar size={15} style={{ color: 'var(--peach)' }} />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Card Footer Action */}
      <div className="card-footer">
        <Link
          to={`/items/${_id}`}
          className={`btn ${isResolved ? 'btn-secondary' : 'btn-secondary'}`}
          style={{ width: '100%', padding: '0.65rem 1rem' }}
        >
          <span>{isResolved ? 'View Resolution Details' : 'View Details'}</span>
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
};

export default ItemCard;
