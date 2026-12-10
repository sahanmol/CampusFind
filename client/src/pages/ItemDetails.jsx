import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Tag,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  AlertCircle,
  RefreshCw,
  UserCheck,
  X,
  ImageOff
} from 'lucide-react';
import itemService from '../services/itemService';
import { useAuth } from '../context/AuthContext';

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const fetchItem = async () => {
    try {
      setLoading(true);
      setError(null);
      setImgError(false);
      const res = await itemService.getItemById(id);
      setItem(res.data);
    } catch (err) {
      setError(err.message || 'Item details not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  const handleToggleStatus = async () => {
    if (!item) return;
    const newStatus = item.status === 'resolved' ? 'open' : 'resolved';
    try {
      setActionLoading(true);
      const res = await itemService.updateItem(id, { status: newStatus });
      setItem(res.data);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      setActionLoading(true);
      setDeleteError(null);
      await itemService.deleteItem(id);
      setShowDeleteModal(false);
      navigate('/browse', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete report.';
      setDeleteError(msg);
      setActionLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div className="spinner" role="status" aria-label="Loading item details" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div className="empty-state" style={{ borderColor: 'rgba(217, 45, 32, 0.3)' }}>
          <div className="empty-state-icon" style={{ color: '#D92D20' }}>
            <AlertCircle size={32} />
          </div>
          <h3>Report not found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {error || 'This item could not be retrieved from the database.'}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Link to="/browse" className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Back to Listings</span>
            </Link>
            <button onClick={fetchItem} className="btn btn-primary">
              <RefreshCw size={16} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isResolved = item.status === 'resolved';
  const formattedDate = item.date
    ? new Date(item.date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    : 'Unknown Date';

  // Authorization: ONLY the logged-in publisher of this item can modify (edit/delete/resolve)
  const itemOwnerId = item.user?._id || item.user;
  const isOwner = Boolean(user && itemOwnerId && (user._id === itemOwnerId || user._id === item.user?._id));

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      {/* Top Navigation Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ padding: '0.45rem 1rem', fontSize: '0.88rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Browse</span>
        </button>

        {isOwner && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to={`/items/${id}/edit`} className="btn btn-secondary" style={{ padding: '0.45rem 1rem', fontSize: '0.88rem' }}>
              <Edit3 size={16} />
              <span>Edit</span>
            </Link>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="btn btn-danger"
              style={{ padding: '0.45rem 1rem', fontSize: '0.88rem' }}
            >
              <Trash2 size={16} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Details Layout */}
      <div className="details-layout">
        {/* Left: Item Image */}
        <div className="details-image-box" style={{ position: 'relative', background: item.imageUrl?.trim() && !imgError ? 'var(--surface-lavender)' : '#F1F2F6' }}>
          {item.imageUrl?.trim() && !imgError ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              style={{
                filter: isResolved ? 'grayscale(30%) brightness(0.92)' : 'none',
                transition: 'var(--transition)'
              }}
              onError={() => setImgError(true)}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem', color: 'var(--text-muted)' }}>
              <ImageOff size={40} strokeWidth={1.5} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>No Photo Uploaded</span>
            </div>
          )}

          {/* Resolved Stamp Badge */}
          {isResolved && (
            <div
              style={{
                position: 'absolute',
                top: '1.25rem',
                left: '1.25rem',
                background: 'rgba(28, 127, 70, 0.95)',
                color: '#ffffff',
                padding: '0.45rem 1.15rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.82rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.2)',
                zIndex: 3
              }}
            >
              <CheckCircle2 size={16} strokeWidth={2.5} />
              <span>CLAIMED / RESOLVED</span>
            </div>
          )}
        </div>

        {/* Right: Content Card */}
        <div className="details-content-card">
          {/* Resolved Banner */}
          {isResolved && (
            <div
              style={{
                padding: '0.9rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--badge-found-bg)',
                color: 'var(--badge-found-text)',
                border: '1.5px solid rgba(28, 127, 70, 0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '0.92rem',
                fontWeight: 700
              }}
            >
              <CheckCircle2 size={24} style={{ flexShrink: 0 }} />
              <div>
                <div>Marked as Resolved</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 400, opacity: 0.9 }}>
                  This item has been recovered and closed by the reporter.
                </div>
              </div>
            </div>
          )}

          {/* Badges */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
              {item.type === 'lost' ? '● Lost Item' : '● Found Item'}
            </span>
            <span className={`badge ${isResolved ? 'badge-resolved' : 'badge-found'}`}>
              {isResolved ? '✓ Resolved' : '○ Active / Open'}
            </span>
          </div>

          {/* Title */}
          <h1 style={{ fontSize: '2.2rem', lineHeight: '1.2' }}>{item.title}</h1>

          {/* Key Facts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Tag size={18} style={{ color: 'var(--lavender)' }} />
              <span>Category: <strong style={{ color: 'var(--text)' }}>{item.category || 'General'}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <MapPin size={18} style={{ color: 'var(--peach)' }} />
              <span>Location: <strong style={{ color: 'var(--text)' }}>{item.location}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Calendar size={18} style={{ color: 'var(--yellow)' }} />
              <span>Date Reported: <strong style={{ color: 'var(--text)' }}>{formattedDate}</strong></span>
            </div>
            {item.user?.name && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <UserCheck size={18} style={{ color: 'var(--badge-found-text)' }} />
                <span>Reporter: <strong style={{ color: 'var(--text)' }}>{item.user.name}</strong></span>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', color: 'var(--text)' }}>Description</h3>
            <p style={{ lineHeight: '1.7', color: 'var(--text-muted)', whiteSpace: 'pre-line' }}>
              {item.description}
            </p>
          </div>

          {/* Contact Box */}
          <div className="contact-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', fontWeight: 600, color: 'var(--text)' }}>
              <Phone size={18} style={{ color: 'var(--lavender)' }} />
              <span>Reporter Mobile Number</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.4rem' }}>
              <p style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '0.02em', margin: 0 }}>
                {item.contact}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {item.contact && (
                  <a
                    href={`tel:${item.contact.replace(/\s+/g, '')}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Phone size={14} />
                    <span>Call Reporter</span>
                  </a>
                )}
              </div>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              * Direct contact number for coordination.
            </p>
          </div>

          {/* Status Toggle Button: Only for the publisher of this item */}
          {isOwner && (
            <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
              <button
                onClick={handleToggleStatus}
                disabled={actionLoading}
                className={`btn ${isResolved ? 'btn-secondary' : 'btn-primary'}`}
                style={{ width: '100%', padding: '0.85rem', fontSize: '0.95rem' }}
              >
                {isResolved ? (
                  <>
                    <Clock size={18} />
                    <span>Reopen this Report</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    <span>Mark as Resolved / Claimed</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* In-App Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(20, 16, 25, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
          onClick={() => !actionLoading && setShowDeleteModal(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-lg)',
              padding: '2rem',
              maxWidth: '440px',
              width: '100%',
              boxShadow: 'var(--shadow-hover)',
              border: '1px solid var(--border)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => !actionLoading && setShowDeleteModal(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>

            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: '#FEE4E2',
                color: '#D92D20',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}
            >
              <Trash2 size={24} />
            </div>

            <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem', fontWeight: 700 }}>
              Delete Report?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              Are you sure you want to permanently delete <strong>"{item.title}"</strong>? This action cannot be undone.
            </p>

            {deleteError && (
              <div
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: '#FEE4E2',
                  color: '#B42318',
                  fontSize: '0.85rem',
                  marginBottom: '1.25rem'
                }}
              >
                {deleteError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={actionLoading}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '0.75rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                className="btn btn-danger"
                style={{ flex: 1.2, padding: '0.75rem' }}
              >
                {actionLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetails;
