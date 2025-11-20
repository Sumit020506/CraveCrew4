import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Kitchens from './pages/Kitchens';
import KitchenDetail from './components/KitchenDetail';
import ChefDashboard from './pages/ChefDashboard';
import UserOrders from './pages/UserOrders';
import Profile from './pages/Profile';
import AddKitchen from './pages/AddKitchen';
import { useAuth } from './context/AuthContext';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading CraveCrew...</div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <Header />
      <main style={styles.main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/kitchens" element={<Kitchens />} />
          <Route path="/kitchens/:id" element={<KitchenDetail />} />
          <Route path="/chef/dashboard" element={<ChefDashboard />} />
          <Route path="/kitchens/new" element={<AddKitchen />} />
          <Route path="/orders" element={<UserOrders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<div style={styles.notFound}>Page not found</div>} />
        </Routes>
      </main>
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p>&copy; 2024 CraveCrew. All rights reserved.</p>
          <p>Cloud Kitchen Aggregation Platform</p>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  main: {
    flex: 1,
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '1.5rem',
    color: '#666',
  },
  notFound: {
    textAlign: 'center',
    padding: '4rem 2rem',
    fontSize: '1.5rem',
    color: '#666',
  },
  footer: {
    backgroundColor: '#2c3e50',
    color: 'white',
    padding: '2rem',
    marginTop: 'auto',
  },
  footerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    textAlign: 'center',
  },
};

export default App;