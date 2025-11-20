import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { kitchensAPI } from '../utils/api';

const Kitchens = () => {
  const [kitchens, setKitchens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    cuisine: '',
    city: '',
    rating: ''
  });

  useEffect(() => {
    fetchKitchens();
  }, [filters]);

  const fetchKitchens = async () => {
    try {
      setLoading(true);
      const response = await kitchensAPI.getAll(filters);
      setKitchens(response.data);
    } catch (error) {
      console.error('Error fetching kitchens:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      cuisine: '',
      city: '',
      rating: ''
    });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Discover Cloud Kitchens</h1>
        <p>Find the best cloud kitchens near you</p>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <select
          name="cuisine"
          value={filters.cuisine}
          onChange={handleFilterChange}
          style={styles.filterSelect}
        >
          <option value="">All Cuisines</option>
          <option value="indian">Indian</option>
          <option value="chinese">Chinese</option>
          <option value="italian">Italian</option>
          <option value="mexican">Mexican</option>
          <option value="american">American</option>
          <option value="thai">Thai</option>
        </select>

        <input
          type="text"
          name="city"
          value={filters.city}
          onChange={handleFilterChange}
          placeholder="Filter by city"
          style={styles.filterInput}
        />

        <select
          name="rating"
          value={filters.rating}
          onChange={handleFilterChange}
          style={styles.filterSelect}
        >
          <option value="">Any Rating</option>
          <option value="4">4+ Stars</option>
          <option value="3">3+ Stars</option>
        </select>

        <button onClick={clearFilters} style={styles.clearButton}>
          Clear Filters
        </button>
      </div>

      {loading ? (
        <div style={styles.loading}>Loading kitchens...</div>
      ) : (
        <div style={styles.kitchensGrid}>
          {kitchens.length === 0 ? (
            <div style={styles.noResults}>
              <h3>No kitchens found</h3>
              <p>Try adjusting your filters or check back later for new kitchens.</p>
            </div>
          ) : (
            kitchens.map(kitchen => (
              <div key={kitchen._id} style={styles.kitchenCard}>
                <div style={styles.kitchenImage}>
                  {kitchen.images && kitchen.images.length > 0 ? (
                    <img 
                      src={kitchen.images[0]} 
                      alt={kitchen.name}
                      style={styles.image}
                    />
                  ) : (
                    <div style={styles.placeholderImage}>🍽️</div>
                  )}
                </div>
                <div style={styles.kitchenInfo}>
                  <h3 style={styles.kitchenName}>{kitchen.name}</h3>
                  <p style={styles.kitchenCuisine}>{kitchen.cuisineType}</p>
                  <p style={styles.kitchenDescription}>
                    {kitchen.description.length > 100 
                      ? `${kitchen.description.substring(0, 100)}...`
                      : kitchen.description
                    }
                  </p>
                  <div style={styles.kitchenMeta}>
                    <span style={styles.rating}>⭐ {kitchen.rating || 'New'}</span>
                    <span style={styles.reviews}>({kitchen.totalReviews} reviews)</span>
                  </div>
                  <div style={styles.kitchenLocation}>
                    📍 {kitchen.address?.city || 'Location not specified'}
                  </div>
                  <Link 
                    to={`/kitchens/${kitchen._id}`}
                    style={styles.viewMenuButton}
                  >
                    View Menu & Order
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  filterSelect: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    minWidth: '150px',
  },
  filterInput: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    minWidth: '200px',
  },
  clearButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#666',
  },
  kitchensGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '2rem',
  },
  kitchenCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s, box-shadow 0.3s',
  },
  kitchenImage: {
    height: '200px',
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
    backgroundColor: '#e9ecef',
  },
  kitchenInfo: {
    padding: '1.5rem',
  },
  kitchenName: {
    fontSize: '1.3rem',
    marginBottom: '0.5rem',
    color: '#333',
  },
  kitchenCuisine: {
    color: '#e74c3c',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
  },
  kitchenDescription: {
    color: '#666',
    marginBottom: '1rem',
    lineHeight: '1.5',
  },
  kitchenMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  rating: {
    fontWeight: 'bold',
  },
  reviews: {
    color: '#666',
    fontSize: '0.9rem',
  },
  kitchenLocation: {
    color: '#666',
    marginBottom: '1rem',
  },
  viewMenuButton: {
    display: 'block',
    textAlign: 'center',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  noResults: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
  },
};

export default Kitchens;