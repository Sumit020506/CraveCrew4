
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { kitchensAPI } from '../utils/api';

const Home = () => {
  const [featuredKitchens, setFeaturedKitchens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedKitchens = async () => {
      try {
        const response = await kitchensAPI.getAll({ rating: 4 });
        setFeaturedKitchens(response.data.slice(0, 6));
      } catch (error) {
        console.error('Error fetching kitchens:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedKitchens();
  }, []);

  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Discover Your Favorite Cloud Kitchens</h1>
          <p style={styles.heroSubtitle}>
            CraveCrew brings together the best cloud kitchens in your city. 
            Order from multiple kitchens in one platform.
          </p>
          <div style={styles.heroButtons}>
            <Link to="/kitchens" style={styles.primaryButton}>
              Explore Kitchens
            </Link>
            <Link to="/register?role=chef" style={styles.secondaryButton}>
              Join as Chef
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features}>
        <div style={styles.sectionHeader}>
          <h2>Why Choose CraveCrew?</h2>
        </div>
        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <h3>🍽️ Multiple Kitchens</h3>
            <p>Access hundreds of cloud kitchens from different cuisines</p>
          </div>
          <div style={styles.featureCard}>
            <h3>⚡ Fast Delivery</h3>
            <p>Quick delivery from kitchens near you</p>
          </div>
          <div style={styles.featureCard}>
            <h3>👨‍🍳 Professional Chefs</h3>
            <p>All kitchens are run by certified professional chefs</p>
          </div>
          <div style={styles.featureCard}>
            <h3>💰 Best Prices</h3>
            <p>Competitive prices with no hidden charges</p>
          </div>
        </div>
      </section>

      {/* Featured Kitchens */}
      <section style={styles.featured}>
        <div style={styles.sectionHeader}>
          <h2>Featured Kitchens</h2>
          <Link to="/kitchens" style={styles.viewAllLink}>View All →</Link>
        </div>
        
        {loading ? (
          <div style={styles.loading}>Loading kitchens...</div>
        ) : (
          <div style={styles.kitchensGrid}>
            {featuredKitchens.map(kitchen => (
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
                  <div style={styles.kitchenMeta}>
                    <span style={styles.rating}>⭐ {kitchen.rating}</span>
                    <span style={styles.delivery}>🚗 20-30 min</span>
                  </div>
                  <Link 
                    to={`/kitchens/${kitchen._id}`}
                    style={styles.viewKitchenButton}
                  >
                    View Menu
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section style={styles.cta}>
        <div style={styles.ctaContent}>
          <h2>Ready to Start Your Cloud Kitchen?</h2>
          <p>Join CraveCrew as a chef and reach thousands of customers</p>
          <Link to="/register?role=chef" style={styles.ctaButton}>
            Register Your Kitchen
          </Link>
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
  },
  hero: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '4rem 2rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '3rem',
    marginBottom: '1rem',
    fontWeight: 'bold',
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    marginBottom: '2rem',
    opacity: 0.9,
  },
  heroButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryButton: {
    backgroundColor: 'white',
    color: '#e74c3c',
    padding: '1rem 2rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    transition: 'transform 0.3s',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    color: 'white',
    padding: '1rem 2rem',
    border: '2px solid white',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  features: {
    padding: '4rem 2rem',
    backgroundColor: '#f8f9fa',
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '1200px',
    margin: '0 auto 3rem',
  },
  viewAllLink: {
    color: '#e74c3c',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  featureCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    textAlign: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  featured: {
    padding: '4rem 2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    fontSize: '1.2rem',
    color: '#666',
  },
  kitchensGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem',
  },
  kitchenCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s',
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
  },
  kitchenInfo: {
    padding: '1.5rem',
  },
  kitchenName: {
    fontSize: '1.2rem',
    marginBottom: '0.5rem',
  },
  kitchenCuisine: {
    color: '#666',
    marginBottom: '1rem',
  },
  kitchenMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  },
  rating: {
    fontWeight: 'bold',
  },
  delivery: {
    color: '#666',
  },
  viewKitchenButton: {
    display: 'block',
    textAlign: 'center',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  cta: {
    backgroundColor: '#2c3e50',
    color: 'white',
    padding: '4rem 2rem',
    textAlign: 'center',
  },
  ctaContent: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  ctaButton: {
    display: 'inline-block',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    marginTop: '1rem',
  },
};

export default Home;