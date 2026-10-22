import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, SlidersHorizontal, PlusCircle, AlertCircle, RefreshCw, Compass } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import ItemCard from '../components/ItemCard';
import itemService from '../services/itemService';

const CATEGORIES = [
  'All Categories',
  'Electronics',
  'Keys & IDs',
  'Bottles & Containers',
  'Academic Supplies',
  'Clothing & Accessories',
  'Bags & Backpacks',
  'Cards & Wallets',
  'Other'
];

const BrowseItems = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        search: searchQuery.trim() || undefined,
        type: typeFilter === 'all' ? undefined : typeFilter,
        category: categoryFilter === 'All Categories' ? undefined : categoryFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
        sort: sortBy
      };

      const res = await itemService.getItems(params);
      setItems(res.data || []);
    } catch (err) {
      setError('Failed to fetch items from the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [typeFilter, categoryFilter, statusFilter, sortBy]);

  const handleSearchSubmit = () => {
    setSearchParams(searchQuery ? { search: searchQuery } : {});
    fetchItems();
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
    // Trigger immediate reload
    setTimeout(() => {
      fetchItems();
    }, 50);
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem' }}>
      {/* Header and Search */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Browse Campus Reports</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Explore lost belongings or items found by students and staff across the university.
        </p>

        <div style={{ maxWidth: '640px' }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearchSubmit}
            onClear={handleClearSearch}
            placeholder="Search items by name, keywords, or location..."
          />
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div
        style={{
          background: 'var(--surface)',
          padding: '1.25rem 1.5rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          marginBottom: '2rem',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {/* Type Filter Pills */}
        <div className="filter-tabs">
          <button
            className={`filter-tab ${typeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setTypeFilter('all')}
          >
            All Reports
          </button>
          <button
            className={`filter-tab ${typeFilter === 'lost' ? 'active' : ''}`}
            onClick={() => setTypeFilter('lost')}
          >
            Lost Only
          </button>
          <button
            className={`filter-tab ${typeFilter === 'found' ? 'active' : ''}`}
            onClick={() => setTypeFilter('found')}
          >
            Found Only
          </button>
        </div>

        {/* Dropdown Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Category Dropdown */}
          <select
            className="form-select"
            style={{ width: 'auto', padding: '0.55rem 1rem', fontSize: '0.88rem' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            className="form-select"
            style={{ width: 'auto', padding: '0.55rem 1rem', fontSize: '0.88rem' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="open">Active / Open</option>
            <option value="resolved">Resolved</option>
          </select>

          {/* Sort Dropdown */}
          <select
            className="form-select"
            style={{ width: 'auto', padding: '0.55rem 1rem', fontSize: '0.88rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort reports"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Loading Indicator */}
      {loading && <div className="spinner" role="status" aria-label="Loading reports" />}

      {/* Error Notice */}
      {error && (
        <div className="empty-state" style={{ borderColor: 'rgba(217, 45, 32, 0.3)' }}>
          <div className="empty-state-icon" style={{ color: '#D92D20' }}>
            <AlertCircle size={32} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Unable to load items</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>{error}</p>
          <button onClick={fetchItems} className="btn btn-secondary">
            <RefreshCw size={16} />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Items List */}
      {!loading && !error && items.length > 0 && (
        <>
          <div style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Showing <strong>{items.length}</strong> {items.length === 1 ? 'item' : 'items'}
          </div>
          <div className="cards-grid">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        </>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Compass size={32} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>No matching items found</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            We couldn't find any items matching your filters or search query. Try adjusting your search term or category.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setCategoryFilter('All Categories');
                setStatusFilter('all');
              }}
              className="btn btn-secondary"
            >
              Reset Filters
            </button>
            <Link to="/report" className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Report an Item</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseItems;
