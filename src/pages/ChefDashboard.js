import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { kitchensAPI, ordersAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

const ChefDashboard = () => {
  const { user } = useAuth();
  const [kitchens, setKitchens] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [kitchensResponse, ordersResponse] = await Promise.all([
        kitchensAPI.getAll(),
        ordersAPI.getChefOrders()
      ]);
      
      // Safely filter kitchens owned by current chef
      const chefKitchens = kitchensResponse.data.filter(
        kitchen => kitchen.chef && kitchen.chef._id === user?._id
      );
      
      setKitchens(chefKitchens);
      setOrders(ordersResponse.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setKitchens([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  // Safe order status filtering
  const pendingOrdersCount = orders.filter(order => order.status === 'pending').length;
  const activeOrdersCount = orders.filter(order => 
    ['preparing', 'ready', 'out-for-delivery'].includes(order.status)
  ).length;
  const completedOrdersCount = orders.filter(order => order.status === 'delivered').length;

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <ProtectedRoute role="chef">
      <div style={styles.container}>
        <div style={styles.header}>
          <h1>Chef Dashboard</h1>
          <p>Welcome back, Chef {user?.name || 'User'}!</p>
        </div>

        {/* Stats Overview */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{kitchens.length}</h3>
            <p style={styles.statLabel}>Kitchens</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{pendingOrdersCount}</h3>
            <p style={styles.statLabel}>Pending Orders</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{activeOrdersCount}</h3>
            <p style={styles.statLabel}>Active Orders</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{completedOrdersCount}</h3>
            <p style={styles.statLabel}>Completed Orders</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={styles.tabs}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              ...styles.tab,
              ...(activeTab === 'overview' ? styles.activeTab : {})
            }}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('kitchens')}
            style={{
              ...styles.tab,
              ...(activeTab === 'kitchens' ? styles.activeTab : {})
            }}
          >
            My Kitchens
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            style={{
              ...styles.tab,
              ...(activeTab === 'orders' ? styles.activeTab : {})
            }}
          >
            Orders
          </button>
        </div>

        {/* Tab Content */}
        <div style={styles.tabContent}>
          {activeTab === 'overview' && (
            <div>
              <h2>Recent Orders</h2>
              {orders.slice(0, 5).map(order => (
                <div key={order._id} style={styles.orderCard}>
                  <div style={styles.orderHeader}>
                    <h4>Order #{order._id?.slice(-6) || 'N/A'}</h4>
                    <span style={{
                      ...styles.statusBadge,
                      ...styles[`status${order.status}`]
                    }}>
                      {order.status || 'unknown'}
                    </span>
                  </div>
                  <p>Customer: {order.user?.name || 'Unknown'}</p>
                  <p>Total: ${order.totalAmount || '0.00'}</p>
                  <p>Ordered: {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Unknown date'}</p>
                </div>
              ))}
              {orders.length === 0 && (
                <div style={styles.emptyState}>
                  <p>No recent orders found.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'kitchens' && (
            <div>
              <div style={styles.sectionHeader}>
                <h2>My Kitchens</h2>
                <Link to="/kitchens/new" style={styles.addButton}>
                  + Add New Kitchen
                </Link>
              </div>
              
              {kitchens.length === 0 ? (
                <div style={styles.emptyState}>
                  <h3>No kitchens yet</h3>
                  <p>Start by adding your first kitchen to CraveCrew</p>
                  <Link to="/kitchens/new" style={styles.primaryButton}>
                    Add Your First Kitchen
                  </Link>
                </div>
              ) : (
                <div style={styles.kitchensList}>
                  {kitchens.map(kitchen => (
                    <div key={kitchen._id} style={styles.kitchenCard}>
                      <h3>{kitchen.name || 'Unnamed Kitchen'}</h3>
                      <p><strong>Cuisine:</strong> {kitchen.cuisineType || 'Not specified'}</p>
                      <p><strong>Location:</strong> {kitchen.address?.city || 'Location not set'}</p>
                      <p><strong>Status:</strong> 
                        <span style={{
                          color: kitchen.isActive ? '#28a745' : '#dc3545'
                        }}>
                          {kitchen.isActive ? ' Active' : ' Inactive'}
                        </span>
                      </p>
                      <div style={styles.kitchenActions}>
                        <Link 
                          to={`/kitchens/${kitchen._id}/edit`}
                          style={styles.editButton}
                        >
                          Edit
                        </Link>
                        <Link 
                          to={`/kitchens/${kitchen._id}/menu`}
                          style={styles.menuButton}
                        >
                          Manage Menu
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h2>All Orders</h2>
              {orders.length === 0 ? (
                <div style={styles.emptyState}>
                  <h3>No orders yet</h3>
                  <p>Orders will appear here when customers place them</p>
                </div>
              ) : (
                <div style={styles.ordersList}>
                  {orders.map(order => (
                    <div key={order._id} style={styles.orderCard}>
                      <div style={styles.orderHeader}>
                        <div>
                          <h4>Order #{order._id?.slice(-6) || 'N/A'}</h4>
                          <p>Customer: {order.user?.name || 'Unknown'} • {order.user?.phone || 'No phone'}</p>
                        </div>
                        <span style={{
                          ...styles.statusBadge,
                          ...styles[`status${order.status}`]
                        }}>
                          {order.status || 'unknown'}
                        </span>
                      </div>
                      
                      <div style={styles.orderItems}>
                        <strong>Items:</strong>
                        {order.items && order.items.length > 0 ? (
                          order.items.map((item, index) => (
                            <div key={index} style={styles.orderItem}>
                              {item.quantity || 0}x {item.menuItem?.name || 'Unknown Item'} - ${item.price || '0.00'}
                            </div>
                          ))
                        ) : (
                          <div style={styles.orderItem}>No items in this order</div>
                        )}
                      </div>
                      
                      <div style={styles.orderFooter}>
                        <div>
                          <p><strong>Total: ${order.totalAmount || '0.00'}</strong></p>
                          <p>Ordered: {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Unknown date'}</p>
                        </div>
                        
                        {order.status && order.status !== 'delivered' && order.status !== 'cancelled' && (
                          <div style={styles.orderActions}>
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                              style={styles.statusSelect}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="preparing">Preparing</option>
                              <option value="ready">Ready</option>
                              <option value="out-for-delivery">Out for Delivery</option>
                              <option value="delivered">Delivered</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: 'Arial, sans-serif',
  },
  header: {
    marginBottom: '2rem',
    textAlign: 'center',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center',
    border: '1px solid #e0e0e0',
  },
  statNumber: {
    fontSize: '2rem',
    margin: '0',
    color: '#e74c3c',
    fontWeight: 'bold',
  },
  statLabel: {
    margin: '0',
    color: '#666',
    fontSize: '0.9rem',
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #ddd',
    marginBottom: '2rem',
    backgroundColor: 'white',
    borderRadius: '8px 8px 0 0',
    padding: '0.5rem',
  },
  tab: {
    padding: '1rem 2rem',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    borderBottom: '2px solid transparent',
    transition: 'all 0.3s',
    borderRadius: '4px',
    margin: '0 0.25rem',
  },
  activeTab: {
    borderBottomColor: '#e74c3c',
    color: '#e74c3c',
    fontWeight: 'bold',
    backgroundColor: '#fdf2f2',
  },
  tabContent: {
    minHeight: '400px',
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '0 0 8px 8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  addButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  addButtonHover: {
    backgroundColor: '#c0392b',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    margin: '2rem 0',
  },
  primaryButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    display: 'inline-block',
    marginTop: '1rem',
    transition: 'background-color 0.3s',
  },
  kitchensList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  kitchenCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    border: '1px solid #e0e0e0',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  kitchenCardHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
  },
  kitchenActions: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '1rem',
    flexWrap: 'wrap',
  },
  editButton: {
    backgroundColor: '#6c757d',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'background-color 0.3s',
  },
  menuButton: {
    backgroundColor: '#28a745',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'background-color 0.3s',
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  orderCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    border: '1px solid #e0e0e0',
    transition: 'transform 0.2s',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  statusBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    textTransform: 'capitalize',
    whiteSpace: 'nowrap',
  },
  statuspending: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  statusconfirmed: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460',
  },
  statuspreparing: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460',
  },
  statusready: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statusoutfordelivery: {
    backgroundColor: '#cce7ff',
    color: '#004085',
  },
  statusdelivered: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statuscancelled: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  statusunknown: {
    backgroundColor: '#e9ecef',
    color: '#495057',
  },
  orderItems: {
    marginBottom: '1rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '5px',
  },
  orderItem: {
    padding: '0.25rem 0',
    borderBottom: '1px solid #e9ecef',
  },
  orderFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '1rem',
    borderTop: '1px solid #e9ecef',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  orderActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  statusSelect: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    backgroundColor: 'white',
    minWidth: '150px',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    fontSize: '1.2rem',
    color: '#666',
  },
};

// Add hover effects
const addHoverEffects = () => {
  const hoverStyles = {
    addButtonHover: { backgroundColor: '#c0392b' },
    primaryButtonHover: { backgroundColor: '#c0392b' },
    editButtonHover: { backgroundColor: '#545b62' },
    menuButtonHover: { backgroundColor: '#218838' },
    kitchenCardHover: { transform: 'translateY(-2px)', boxShadow: '0 4px 8px rgba(0,0,0,0.15)' },
    orderCardHover: { transform: 'translateY(-1px)', boxShadow: '0 4px 8px rgba(0,0,0,0.15)' },
  };
  return hoverStyles;
};

export default ChefDashboard;