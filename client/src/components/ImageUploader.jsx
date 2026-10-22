import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import itemService from '../services/itemService';

const ImageUploader = ({ value, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setImgLoadError(false);
  }, [value]);

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  const handleFileProcess = async (file) => {
    setError(null);

    if (!file) return;

    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setError('Please select a valid image file (.jpg, .jpeg, .png, or .webp).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image file is too large. Maximum size is 5MB.');
      return;
    }

    try {
      setUploading(true);
      const res = await itemService.uploadImage(file);
      if (res && res.url) {
        onChange(res.url);
      } else {
        throw new Error('Upload completed but no image URL was returned.');
      }
    } catch (err) {
      let msg = err.response?.data?.message || err.message || 'Image upload failed. Please try again.';
      if (
        msg.toLowerCase().includes('cloudinary') ||
        msg.toLowerCase().includes('credential') ||
        msg.toLowerCase().includes('server/.env') ||
        msg === 'Error'
      ) {
        msg = 'Unable to upload image at this moment. Please try again or submit without an image.';
      }
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onChange('');
    setError(null);
    setImgLoadError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <label className="form-label">
        Upload Item Photo <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(JPEG, JPG, PNG, WEBP — Max 5MB)</span>
      </label>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpeg,.jpg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {value ? (
        /* Uploaded Image Preview */
        <div
          style={{
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            border: '1.5px solid var(--border)',
            background: 'var(--surface-lavender)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Image Display Area with solid minimum height */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              minHeight: '220px',
              height: '240px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f8f6fc',
              overflow: 'hidden'
            }}
          >
            {imgLoadError ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                <UploadCloud size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.6 }} />
                <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text)' }}>
                  Image could not be loaded
                </p>
                <p style={{ fontSize: '0.78rem' }}>
                  Click "Change Photo" below to select a new image.
                </p>
              </div>
            ) : (
              <img
                src={value}
                alt="Uploaded item preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  padding: '0.5rem'
                }}
                onError={() => setImgLoadError(true)}
              />
            )}
          </div>

          {/* Dedicated Bottom Control Strip (Zero Overlap Guaranteed) */}
          <div
            style={{
              padding: '0.75rem 1rem',
              background: '#ffffff',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap'
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#1C7F46',
                background: 'rgba(28, 127, 70, 0.1)',
                padding: '0.3rem 0.75rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8rem',
                fontWeight: 600
              }}
            >
              <CheckCircle2 size={15} />
              <span>Uploaded to Cloudinary</span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => !uploading && fileInputRef.current?.click()}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }}
              >
                Change Photo
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="btn btn-danger"
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }}
              >
                <X size={15} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Dropzone / Upload Area */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragging ? 'var(--lavender)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            background: isDragging ? 'var(--surface-lavender)' : 'var(--bg)',
            cursor: uploading ? 'wait' : 'pointer',
            transition: 'var(--transition)'
          }}
        >
          {uploading ? (
            <div>
              <div className="spinner" style={{ width: '36px', height: '36px', margin: '0 auto 0.85rem' }} />
              <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text)' }}>
                Uploading to Cloudinary...
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Please wait while your image is being processed
              </p>
            </div>
          ) : (
            <div>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: 'var(--surface-lavender)',
                  color: 'var(--lavender)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.85rem'
                }}
              >
                <UploadCloud size={28} />
              </div>
              <p style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--text)', marginBottom: '0.35rem' }}>
                Click to browse or drag & drop item image
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Supports JPEG, JPG, PNG, and WEBP formats (Max 5MB)
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: '0.75rem',
            padding: '0.75rem 1rem',
            background: '#FEE4E2',
            color: '#B42318',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
