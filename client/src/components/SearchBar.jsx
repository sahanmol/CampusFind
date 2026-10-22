import React from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, onSubmit, onClear, placeholder = 'Search lost keys, laptops, student IDs, bottles...' }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <Search size={20} style={{ color: 'var(--text-muted)', marginRight: '0.5rem', flexShrink: 0 }} />
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search items"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            if (onClear) onClear();
            else onChange('');
          }}
          className="btn-icon"
          style={{ width: '32px', height: '32px', marginRight: '0.4rem', border: 'none' }}
          aria-label="Clear search query"
        >
          <X size={16} />
        </button>
      )}
      <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 1.25rem', fontSize: '0.88rem' }}>
        Search
      </button>
    </form>
  );
};

export default SearchBar;
