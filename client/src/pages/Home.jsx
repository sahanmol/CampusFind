import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, PlusCircle, Compass, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import ItemCard from '../components/ItemCard';
import itemService from '../services/itemService';

const Home = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const fetchRecentItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await itemService.getItems({
        type: filterType === 'all' ? undefined : filterType,
        sort: 'newest'
      });
      setItems(res.data || []);
    } catch (err) {
      setError('Could not load recent items. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentItems();
  }, [filterType]);

  const handleHeroSearchSubmit = () => {
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/browse');
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-card">
            <div className="hero-pill">
              <Sparkles size={16} style={{ color: 'var(--lavender)' }} />
              <span>Campus Lost & Found Network</span>
            </div>

            <h1 className="hero-title">
              Lost something? <span>Find it back.</span>
            </h1>

            <p className="hero-desc">
              A trusted, student-driven space to report misplaced gear, discover found belongings,
              and connect securely across our college campus.
            </p>

            {/* Hero Search Bar */}
            <div className="hero-search-wrapper" style={{ marginBottom: '2rem' }}>
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={handleHeroSearchSubmit}
                placeholder="Search lost laptops, IDs, water bottles, keys..."
              />
            </div>

            {/* Quick Action CTAs */}
            <div className="hero-actions">
              <Link to="/report" className="btn btn-primary">
                <PlusCircle size={18} />
                <span>Report an Item</span>
              </Link>
              <Link to="/browse" className="btn btn-secondary">
                <span>Browse All Items</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Reported Section */}
      <section className="container" style={{ marginTop: '1rem' }}>
        <div className="section-header">
          <div>
            <h2 className="section-title">Recently Reported</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Latest updates from libraries, classrooms, cafeterias, and dorms.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              All Items
            </button>
            <button
              className={`filter-tab ${filterType === 'lost' ? 'active' : ''}`}
              onClick={() => setFilterType('lost')}
            >
              Lost
            </button>
            <button
              className={`filter-tab ${filterType === 'found' ? 'active' : ''}`}
              onClick={() => setFilterType('found')}
            >
              Found
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && <div className="spinner" role="status" aria-label="Loading recent items" />}

        {/* Error State */}
        {error && (
          <div className="empty-state" style={{ borderColor: 'rgba(217, 45, 32, 0.3)' }}>
            <div className="empty-state-icon" style={{ color: '#D92D20' }}>
              <AlertCircle size={32} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Connection Notice</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 1.5rem' }}>
              {error}
            </p>
            <button onClick={fetchRecentItems} className="btn btn-secondary">
              <RefreshCw size={16} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Items Grid */}
        {!loading && !error && items.length > 0 && (
          <div className="cards-grid">
            {items.slice(0, 8).map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Compass size={32} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>No reports found</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 1.5rem' }}>
              There are currently no items under this category. Have you found or lost something recently?
            </p>
            <Link to="/report" className="btn btn-primary">
              <PlusCircle size={18} />
              <span>Submit a Report</span>
            </Link>
          </div>
        )}

        {/* Browse More Footer Link */}
        {!loading && items.length > 8 && (
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/browse" className="btn btn-secondary">
              <span>View all reports</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
