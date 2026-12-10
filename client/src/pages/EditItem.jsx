import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import itemService from '../services/itemService';
import ImageUploader from '../components/ImageUploader';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'Electronics',
  'Keys & IDs',
  'Bottles & Containers',
  'Academic Supplies',
  'Clothing & Accessories',
  'Bags & Backpacks',
  'Cards & Wallets',
  'Other'
];

const EditItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [rawItem, setRawItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'lost',
    category: 'Electronics',
    location: '',
    date: '',
    description: '',
    contact: '',
    imageUrl: '',
    status: 'open'
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        const res = await itemService.getItemById(id);
        const item = res.data;
        setRawItem(item);
        setFormData({
          title: item.title || '',
          type: item.type || 'lost',
          category: item.category || 'Electronics',
          location: item.location || '',
          date: item.date ? new Date(item.date).toISOString().split('T')[0] : '',
          description: item.description || '',
          contact: item.contact || '',
          imageUrl: item.imageUrl || '',
          status: item.status || 'open'
        });
      } catch (err) {
        setServerError('Failed to load item for editing.');
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Item title is required';
    if (!formData.location.trim()) errs.location = 'Campus location is required';
    if (!formData.description.trim()) errs.description = 'Please provide a clear description';
    // Mobile number validation
    if (!formData.contact.trim()) {
      errs.contact = 'Mobile number is compulsory';
    } else if (/@/.test(formData.contact)) {
      errs.contact = 'Only mobile number is allowed. Email address is not accepted.';
    } else {
      const digits = formData.contact.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        errs.contact = 'Please enter a valid mobile number (10–15 digits)';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    try {
      setSubmitting(true);
      await itemService.updateItem(id, formData);
      setSuccessMsg('Report updated successfully! Redirecting back...');
      setTimeout(() => {
        navigate(`/items/${id}`);
      }, 1000);
    } catch (err) {
      setServerError(err.response?.data?.message || err.message || 'Failed to update report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div className="spinner" role="status" aria-label="Loading form" />
      </div>
    );
  }

  // Strictly check ownership: only the user who published this item can edit
  const itemOwnerId = rawItem?.user?._id || rawItem?.user;
  const isOwner = Boolean(user && itemOwnerId && (user._id === itemOwnerId || user._id === rawItem?.user?._id));

  if (!isOwner) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="empty-state" style={{ maxWidth: '480px', margin: '0 auto', borderColor: 'rgba(217, 45, 32, 0.3)' }}>
          <div className="empty-state-icon" style={{ color: '#D92D20' }}>
            <AlertCircle size={32} />
          </div>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>Access Denied</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Only the student who published this report has permission to edit its details.
          </p>
          <button onClick={() => navigate(`/items/${id}`)} className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Return to Item Details</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3rem' }}>
      <button
        onClick={() => navigate(-1)}
        className="btn btn-secondary"
        style={{ marginBottom: '1.5rem', padding: '0.45rem 1rem', fontSize: '0.88rem' }}
      >
        <ArrowLeft size={16} />
        <span>Back to Item</span>
      </button>

      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>Edit Report</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Update report details, location, or status for this item.
        </p>
      </div>

      <div className="form-card">
        {successMsg && (
          <div
            style={{
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--badge-found-bg)',
              color: 'var(--badge-found-text)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem'
            }}
          >
            <CheckCircle size={20} />
            <span>{successMsg}</span>
          </div>
        )}

        {serverError && (
          <div
            style={{
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              background: '#FEE4E2',
              color: '#B42318',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem'
            }}
          >
            <AlertCircle size={20} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Status & Type Row */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="type">Report Type</label>
              <select
                id="type"
                name="type"
                className="form-select"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="lost">Lost Item</option>
                <option value="found">Found Item</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="status">Current Status</label>
              <select
                id="status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="open">Active / Open</option>
                <option value="resolved">Resolved / Claimed</option>
              </select>
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">
              Item Title <span style={{ color: '#D92D20' }}>*</span>
            </label>
            <input
              id="title"
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
            />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          {/* Category & Location */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="location">
                Campus Location <span style={{ color: '#D92D20' }}>*</span>
              </label>
              <input
                id="location"
                type="text"
                name="location"
                className="form-input"
                value={formData.location}
                onChange={handleChange}
              />
              {errors.location && <div className="form-error">{errors.location}</div>}
            </div>
          </div>

          {/* Date & Contact */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                name="date"
                className="form-input"
                value={formData.date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact">
                Contact Mobile Number <span style={{ color: '#D92D20' }}>*</span>
              </label>
              <input
                id="contact"
                type="tel"
                name="contact"
                className="form-input"
                placeholder="e.g. 9876543210"
                value={formData.contact}
                onChange={handleChange}
              />
              {errors.contact && <div className="form-error">{errors.contact}</div>}
            </div>
          </div>

          {/* Cloudinary Image Uploader */}
          <ImageUploader
            value={formData.imageUrl}
            onChange={(url) => setFormData(prev => ({ ...prev, imageUrl: url }))}
          />

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="description">
              Description <span style={{ color: '#D92D20' }}>*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
            />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button
              type="button"
              onClick={() => navigate(`/items/${id}`)}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '0.85rem' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ flex: 2, padding: '0.85rem' }}
            >
              <Save size={18} />
              <span>{submitting ? 'Saving changes...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditItem;
