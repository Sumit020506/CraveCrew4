import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  return (
    <header style={styles.header}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <h1>CraveCrew</h1>
        </Link>
        
        <nav style={styles.nav}>
          <Link to="/kitchens" style={styles.navLink}>Kitchens</Link>
          
          {isAuthenticated ? (
            <div style={styles.userSection}>
              {user?.role === 'chef' && (
                <>
                  <Link to="/chef/dashboard" style={styles.navLink}>
                    Chef Dashboard
                  </Link>
                  <Link to="/kitchens/new" style={styles.navLink}>
                    Add Kitchen
                  </Link>
                </>
              )}
              {user?.role === 'user' && (
                <Link to="/orders" style={styles.navLink}>
                  My Orders
                </Link>
              )}
              
              <div style={styles.dropdown}>
                <button 
                  style={styles.userButton}
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                  {user?.name} ▼
                </button>
                {isMenuOpen && (
                  <div style={styles.dropdownMenu}>
                    <Link 
                      to="/profile" 
                      style={styles.dropdownItem}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <button 
                      style={styles.dropdownItem}
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={styles.authSection}>
              <Link to="/login" style={styles.navLink}>Login</Link>
              <Link to="/register" style={styles.registerButton}>Sign Up</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

const styles = {
  header: {
    backgroundColor: '#fff',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  logo: {
    textDecoration: 'none',
    color: '#e74c3c',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
  },
  navLink: {
    textDecoration: 'none',
    color: '#333',
    fontWeight: '500',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    transition: 'background-color 0.3s',
  },
  registerButton: {
    textDecoration: 'none',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.5rem 1.5rem',
    borderRadius: '5px',
    fontWeight: '500',
    transition: 'background-color 0.3s',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    position: 'relative',
  },
  authSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  userButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    backgroundColor: '#f8f9fa',
  },
  dropdown: {
    position: 'relative',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '100%',
    right: 0,
    backgroundColor: 'white',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    borderRadius: '5px',
    minWidth: '150px',
    marginTop: '0.5rem',
  },
  dropdownItem: {
    display: 'block',
    width: '100%',
    padding: '0.75rem 1rem',
    textDecoration: 'none',
    color: '#333',
    border: 'none',
    background: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    borderBottom: '1px solid #f0f0f0',
  },
};

export default Header;