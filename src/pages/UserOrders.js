import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import { toast } from 'react-toastify';

const UserOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.getMyOrders();
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: '#ffc107',
      confirmed: '#17a2b8',
      preparing: '#fd7e14',
      ready: '#28a745',
      'out-for-delivery': '#007bff',
      delivered: '#6c757d',
      cancelled: '#dc3545'
    };
    return statusColors[status] || '#6c757d';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading your orders...</div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1>My Orders</h1>
          <p>Track your recent orders from CraveCrew kitchens</p>
        </div>

        {orders.length === 0 ? (
          <div style={styles.emptyState}>
            <h3>No orders yet</h3>
            <p>Start exploring kitchens and place your first order!</p>
            <a href="/kitchens" style={styles.exploreButton}>
              Explore Kitchens
            </a>
          </div>
        ) : (
          <div style={styles.ordersList}>
            {orders.map(order => (
              <div key={order._id} style={styles.orderCard}>
                <div style={styles.orderHeader}>
                  <div>
                    <h3 style={styles.orderNumber}>
                      Order #{order._id.slice(-6).toUpperCase()}
                    </h3>
                    <p style={styles.kitchenName}>
                      From: {order.kitchen?.name}
                    </p>
                  </div>
                  <div style={styles.orderMeta}>
                    <span 
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(order.status)
                      }}
                    >
                      {order.status.replace(/-/g, ' ').toUpperCase()}
                    </span>
                    <p style={styles.orderDate}>
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div style={styles.orderItems}>
                  <h4>Items:</h4>
                  {order.items.map((item, index) => (
                    <div key={index} style={styles.orderItem}>
                      <span style={styles.itemQuantity}>{item.quantity}x</span>
                      <span style={styles.itemName}>{item.menuItem?.name}</span>
                      <span style={styles.itemPrice}>${item.price}</span>
                    </div>
                  ))}
                </div>

                <div style={styles.orderFooter}>
                  <div style={styles.orderTotal}>
                    <strong>Total: ${order.totalAmount}</strong>
                  </div>
                  
                  {order.estimatedDelivery && (
                    <div style={styles.deliveryInfo}>
                      <p>
                        <strong>Estimated Delivery:</strong>{' '}
                        {formatDate(order.estimatedDelivery)}
                      </p>
                    </div>
                  )}
                  
                  {order.deliveryAddress && (
                    <div style={styles.deliveryAddress}>
                      <p>
                        <strong>Delivery to:</strong>{' '}
                        {`${order.deliveryAddress.street}, ${order.deliveryAddress.city}`}
                      </p>
                    </div>
                  )}
                </div>

                {order.specialInstructions && (
                  <div style={styles.specialInstructions}>
                    <p>
                      <strong>Special Instructions:</strong>{' '}
                      {order.specialInstructions}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    fontSize: '1.2rem',
    color: '#666',
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    color: '#666',
  },
  exploreButton: {
    display: 'inline-block',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    marginTop: '1rem',
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  orderCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    border: '1px solid #eee',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #eee',
  },
  orderNumber: {
    margin: '0 0 0.5rem 0',
    color: '#333',
  },
  kitchenName: {
    margin: 0,
    color: '#666',
  },
  orderMeta: {
    textAlign: 'right',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    color: 'white',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
  },
  orderDate: {
    margin: 0,
    color: '#666',
    fontSize: '0.9rem',
  },
  orderItems: {
    marginBottom: '1.5rem',
  },
  orderItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '0.5rem 0',
    borderBottom: '1px solid #f8f9fa',
  },
  itemQuantity: {
    fontWeight: 'bold',
    minWidth: '30px',
  },
  itemName: {
    flex: 1,
  },
  itemPrice: {
    fontWeight: 'bold',
    color: '#e74c3c',
  },
  orderFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  orderTotal: {
    fontSize: '1.2rem',
    color: '#333',
  },
  deliveryInfo: {
    textAlign: 'right',
  },
  deliveryAddress: {
    textAlign: 'right',
  },
  specialInstructions: {
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '5px',
    borderLeft: '4px solid #e74c3c',
  },
};

export default UserOrders;