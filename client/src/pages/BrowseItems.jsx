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

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const ITEMS_PER_PAGE = 12;

  const fetchItems = async (targetPage = page) => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        search: searchQuery.trim() || undefined,
        type: typeFilter === 'all' ? undefined : typeFilter,
        category: categoryFilter === 'All Categories' ? undefined : categoryFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
        sort: sortBy,
        page: targetPage,
        limit: ITEMS_PER_PAGE
      };

      const res = await itemService.getItems(params);
      setItems(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotalItems(res.total ?? (res.data ? res.data.length : 0));
    } catch (err) {
      setError('Unable to load items right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(page);
  }, [typeFilter, categoryFilter, statusFilter, sortBy, page]);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleSearchSubmit = () => {
    setSearchParams(searchQuery ? { search: searchQuery } : {});
    if (page !== 1) {
      setPage(1);
    } else {
      fetchItems(1);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
    setPage(1);
    setTimeout(() => {
      fetchItems(1);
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
            onClick={() => handleFilterChange(setTypeFilter)('all')}
          >
            All Reports
          </button>
          <button
            className={`filter-tab ${typeFilter === 'lost' ? 'active' : ''}`}
            onClick={() => handleFilterChange(setTypeFilter)('lost')}
          >
            Lost Only
          </button>
          <button
            className={`filter-tab ${typeFilter === 'found' ? 'active' : ''}`}
            onClick={() => handleFilterChange(setTypeFilter)('found')}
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
            onChange={(e) => handleFilterChange(setCategoryFilter)(e.target.value)}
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
            onChange={(e) => handleFilterChange(setStatusFilter)(e.target.value)}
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
            onChange={(e) => handleFilterChange(setSortBy)(e.target.value)}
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
          <div style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span>
              Showing <strong>{items.length}</strong> of <strong>{totalItems}</strong> {totalItems === 1 ? 'item' : 'items'}
            </span>
            {totalPages > 1 && (
              <span>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
            )}
          </div>
          <div className="cards-grid">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', marginTop: '2.5rem' }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
                style={{ opacity: page === 1 ? 0.5 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', padding: '0 0.5rem' }}>
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-secondary"
                style={{ opacity: page === totalPages ? 0.5 : 1, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
              >
                Next
              </button>
            </div>
          )}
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
                setSearchParams({});
                setTypeFilter('all');
                setCategoryFilter('All Categories');
                setStatusFilter('all');
                setPage(1);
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
