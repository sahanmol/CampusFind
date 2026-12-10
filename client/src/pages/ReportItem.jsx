import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { HelpCircle, CheckCircle, AlertCircle, Sparkles, Send, ArrowLeft, LogIn } from 'lucide-react';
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

const ReportItem = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    type: 'lost', // 'lost' | 'found'
    title: '',
    category: 'Electronics',
    location: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    contact: '',
    imageUrl: ''
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Item title is required';
    if (!formData.location.trim()) errs.location = 'Campus location is required (e.g. Library, Room 204)';
    if (!formData.description.trim()) errs.description = 'Please provide a clear description of the item';

    // Mobile number validation
    if (!formData.contact.trim()) {
      errs.contact = 'Mobile number is compulsory';
    } else if (/@/.test(formData.contact)) {
      errs.contact = 'Only mobile number is allowed. Please do not enter an email address.';
    } else {
      const digits = formData.contact.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        errs.contact = 'Please enter a valid mobile number (10–15 digits)';
      }
    }

    if (!formData.date) errs.date = 'Date is required';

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

  const handleTypeSelect = (type) => {
    setFormData(prev => ({ ...prev, type }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    try {
      setSubmitting(true);
      const res = await itemService.createItem(formData);
      if (res && res.data) {
        setSuccessMsg('Your report has been submitted successfully! Redirecting...');
        setTimeout(() => {
          navigate(`/items/${res.data._id}`);
        }, 1200);
      } else {
        throw new Error('Unable to submit your report right now. Please try again.');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || err.message || 'Failed to submit report. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  // Enforce authentication: anyone can browse/view items, but must log in to report
  if (!user) {
    return (
      <div className="container" style={{ paddingTop: '3.5rem', paddingBottom: '4rem', textAlign: 'center' }}>
        <div className="form-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: '#FFFFFF',
              padding: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
              boxShadow: '0 4px 16px rgba(55, 42, 70, 0.1)',
              border: '1.5px solid var(--border)'
            }}
          >
            <img src="/logo.png" alt="IIT Patna Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Sign In to Report</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
            Anyone on campus can browse and search lost items freely. To report a lost or found item, please sign in with your campus account so you can edit, resolve, or delete it later.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <Link
              to="/login"
              state={{ from: { pathname: '/report' } }}
              className="btn btn-primary"
              style={{ padding: '0.85rem', width: '100%' }}
            >
              <LogIn size={18} />
              <span>Sign In to Continue</span>
            </Link>
            <Link to="/browse" className="btn btn-secondary" style={{ padding: '0.85rem', width: '100%' }}>
              <span>Browse Items Instead</span>
            </Link>
          </div>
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
        <span>Back</span>
      </button>

      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>Report an Item</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '540px', margin: '0 auto' }}>
          Help our campus community recover lost items. Submit your report below to make it discoverable.
        </p>
      </div>

      <div className="form-card">
        {/* Large Selectable Type Panels */}
        <div className="type-selector">
          <button
            type="button"
            className={`type-btn ${formData.type === 'lost' ? 'active lost' : ''}`}
            onClick={() => handleTypeSelect('lost')}
          >
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'var(--badge-lost-bg)',
                color: 'var(--badge-lost-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <HelpCircle size={22} />
            </div>
            <div>
              <div className="type-btn-title">I Lost an Item</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Misplaced or missing belonging
              </div>
            </div>
          </button>

          <button
            type="button"
            className={`type-btn ${formData.type === 'found' ? 'active found' : ''}`}
            onClick={() => handleTypeSelect('found')}
          >
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'var(--badge-found-bg)',
                color: 'var(--badge-found-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CheckCircle size={22} />
            </div>
            <div>
              <div className="type-btn-title">I Found an Item</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Found on campus grounds
              </div>
            </div>
          </button>
        </div>

        {/* Server Success or Error Alerts */}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Title Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">
              Item Title <span style={{ color: '#D92D20' }}>*</span>
            </label>
            <input
              id="title"
              type="text"
              name="title"
              className="form-input"
              placeholder="e.g. Blue Hydro Flask, Sony WH-1000XM4, Student ID Card"
              value={formData.title}
              onChange={handleChange}
            />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          {/* Row: Category and Location */}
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
                placeholder="e.g. Science Block Lab 3, Library 2nd Fl"
                value={formData.location}
                onChange={handleChange}
              />
              {errors.location && <div className="form-error">{errors.location}</div>}
            </div>
          </div>

          {/* Row: Date and Contact */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="date">
                Date {formData.type === 'lost' ? 'Lost' : 'Found'} <span style={{ color: '#D92D20' }}>*</span>
              </label>
              <input
                id="date"
                type="date"
                name="date"
                className="form-input"
                value={formData.date}
                onChange={handleChange}
              />
              {errors.date && <div className="form-error">{errors.date}</div>}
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
              Description & Distinctive Features <span style={{ color: '#D92D20' }}>*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="form-textarea"
              placeholder="Provide identifiable details, stickers, scratches, case color, brand..."
              value={formData.description}
              onChange={handleChange}
            />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>

          {/* Submit Button */}
          <div style={{ marginTop: '2rem' }}>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.9rem', fontSize: '1.05rem' }}
            >
              {submitting ? (
                <span>Submitting Report...</span>
              ) : (
                <>
                  <Send size={18} />
                  <span>Submit {formData.type === 'lost' ? 'Lost' : 'Found'} Report</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportItem;
