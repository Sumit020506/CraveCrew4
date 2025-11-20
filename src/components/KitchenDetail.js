import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { kitchensAPI, ordersAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const KitchenDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  
  const [kitchen, setKitchen] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);

  useEffect(() => {
    fetchKitchenData();
  }, [id]);

  const fetchKitchenData = async () => {
    try {
      setLoading(true);
      const [kitchenResponse, menuResponse] = await Promise.all([
        kitchensAPI.getById(id),
        kitchensAPI.getMenu(id)
      ]);
      
      setKitchen(kitchenResponse.data);
      setMenuItems(menuResponse.data);
    } catch (error) {
      console.error('Error fetching kitchen data:', error);
      toast.error('Failed to load kitchen details');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (menuItem) => {
    const existingItem = cart.find(item => item.menuItem._id === menuItem._id);
    
    if (existingItem) {
      setCart(cart.map(item =>
        item.menuItem._id === menuItem._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        menuItem,
        quantity: 1,
        price: menuItem.price
      }]);
    }
    
    toast.success(`${menuItem.name} added to cart!`);
  };

  const removeFromCart = (menuItemId) => {
    setCart(cart.filter(item => item.menuItem._id !== menuItemId));
  };

  const updateQuantity = (menuItemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(menuItemId);
      return;
    }
    
    setCart(cart.map(item =>
      item.menuItem._id === menuItemId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to place an order');
      return;
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      setOrderLoading(true);
      
      const orderData = {
        items: cart.map(item => ({
          menuItem: item.menuItem._id,
          quantity: item.quantity,
          kitchenId: kitchen._id
        })),
        deliveryAddress: user.address || {
          street: '123 Main St',
          city: 'Your City',
          state: 'Your State',
          zipCode: '12345'
        },
        paymentMethod: 'card'
      };

      await ordersAPI.create(orderData);
      
      toast.success('Order placed successfully!');
      setCart([]);
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order');
    } finally {
      setOrderLoading(false);
    }
  };

  const groupByCategory = () => {
    const grouped = {};
    menuItems.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading kitchen details...</div>
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div style={styles.error}>
        <h2>Kitchen not found</h2>
      </div>
    );
  }

  const groupedMenu = groupByCategory();

  return (
    <div style={styles.container}>
      {/* Kitchen Header */}
      <div style={styles.kitchenHeader}>
        <div style={styles.kitchenInfo}>
          <h1 style={styles.kitchenName}>{kitchen.name}</h1>
          <p style={styles.kitchenCuisine}>{kitchen.cuisineType}</p>
          <p style={styles.kitchenDescription}>{kitchen.description}</p>
          
          <div style={styles.kitchenMeta}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>⭐ Rating:</span>
              <span>{kitchen.rating || 'New'}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>📍 Location:</span>
              <span>{kitchen.address?.city || 'Not specified'}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>🕒 Opening Hours:</span>
              <span>{kitchen.openingHours?.open} - {kitchen.openingHours?.close}</span>
            </div>
          </div>
        </div>
        
        {kitchen.images && kitchen.images.length > 0 && (
          <div style={styles.kitchenImage}>
            <img 
              src={kitchen.images[0]} 
              alt={kitchen.name}
              style={styles.image}
            />
          </div>
        )}
      </div>

      <div style={styles.content}>
        {/* Menu Section */}
        <div style={styles.menuSection}>
          <h2 style={styles.sectionTitle}>Menu</h2>
          
          {Object.keys(groupedMenu).length === 0 ? (
            <div style={styles.emptyMenu}>
              <p>No menu items available at the moment.</p>
            </div>
          ) : (
            Object.entries(groupedMenu).map(([category, items]) => (
              <div key={category} style={styles.categorySection}>
                <h3 style={styles.categoryTitle}>{category}</h3>
                <div style={styles.menuGrid}>
                  {items.map(item => (
                    <div key={item._id} style={styles.menuItem}>
                      <div style={styles.menuItemInfo}>
                        <h4 style={styles.itemName}>{item.name}</h4>
                        <p style={styles.itemDescription}>{item.description}</p>
                        <p style={styles.itemPrice}>${item.price}</p>
                        
                        {item.dietaryInfo && (
                          <div style={styles.dietaryTags}>
                            {item.dietaryInfo.isVegetarian && (
                              <span style={styles.dietaryTag}>🌱 Vegetarian</span>
                            )}
                            {item.dietaryInfo.isVegan && (
                              <span style={styles.dietaryTag}>💚 Vegan</span>
                            )}
                            {item.dietaryInfo.isGlutenFree && (
                              <span style={styles.dietaryTag}>🌾 Gluten-Free</span>
                            )}
                            {item.dietaryInfo.isSpicy && (
                              <span style={styles.dietaryTag}>🌶️ Spicy</span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <button
                        onClick={() => addToCart(item)}
                        style={styles.addButton}
                        disabled={!item.isAvailable}
                      >
                        {item.isAvailable ? 'Add to Cart' : 'Unavailable'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Sidebar */}
        {cart.length > 0 && (
          <div style={styles.cartSidebar}>
            <div style={styles.cartHeader}>
              <h3>Your Order</h3>
              <button 
                onClick={() => setCart([])}
                style={styles.clearCartButton}
              >
                Clear All
              </button>
            </div>
            
            <div style={styles.cartItems}>
              {cart.map(item => (
                <div key={item.menuItem._id} style={styles.cartItem}>
                  <div style={styles.cartItemInfo}>
                    <h4 style={styles.cartItemName}>{item.menuItem.name}</h4>
                    <p style={styles.cartItemPrice}>${item.price} each</p>
                  </div>
                  
                  <div style={styles.quantityControls}>
                    <button
                      onClick={() => updateQuantity(item.menuItem._id, item.quantity - 1)}
                      style={styles.quantityButton}
                    >
                      -
                    </button>
                    <span style={styles.quantity}>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.menuItem._id, item.quantity + 1)}
                      style={styles.quantityButton}
                    >
                      +
                    </button>
                  </div>
                  
                  <button
                    onClick={() => removeFromCart(item.menuItem._id)}
                    style={styles.removeButton}
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
            
            <div style={styles.cartTotal}>
              <h3>Total: ${getTotalAmount().toFixed(2)}</h3>
            </div>
            
            <button
              onClick={handlePlaceOrder}
              disabled={orderLoading}
              style={{
                ...styles.orderButton,
                ...(orderLoading ? styles.orderButtonDisabled : {})
              }}
            >
              {orderLoading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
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
  error: {
    textAlign: 'center',
    padding: '4rem 2rem',
    color: '#666',
  },
  kitchenHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
    marginBottom: '3rem',
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  kitchenInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  kitchenName: {
    fontSize: '2.5rem',
    margin: 0,
    color: '#333',
  },
  kitchenCuisine: {
    fontSize: '1.2rem',
    color: '#e74c3c',
    fontWeight: 'bold',
    margin: 0,
  },
  kitchenDescription: {
    fontSize: '1.1rem',
    lineHeight: '1.6',
    color: '#666',
    margin: 0,
  },
  kitchenMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  metaItem: {
    display: 'flex',
    gap: '0.5rem',
  },
  metaLabel: {
    fontWeight: 'bold',
    color: '#333',
  },
  kitchenImage: {
    borderRadius: '10px',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 350px',
    gap: '2rem',
    alignItems: 'start',
  },
  menuSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '2rem',
    marginBottom: '2rem',
    color: '#333',
    borderBottom: '2px solid #e74c3c',
    paddingBottom: '0.5rem',
  },
  emptyMenu: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
  },
  categorySection: {
    marginBottom: '3rem',
  },
  categoryTitle: {
    fontSize: '1.5rem',
    marginBottom: '1rem',
    color: '#333',
    paddingBottom: '0.5rem',
    borderBottom: '1px solid #eee',
  },
  menuGrid: {
    display: 'grid',
    gap: '1rem',
  },
  menuItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '1.5rem',
    border: '1px solid #eee',
    borderRadius: '8px',
    transition: 'box-shadow 0.3s',
  },
  menuItemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: '1.2rem',
    margin: '0 0 0.5rem 0',
    color: '#333',
  },
  itemDescription: {
    margin: '0 0 0.5rem 0',
    color: '#666',
    lineHeight: '1.5',
  },
  itemPrice: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    margin: '0 0 0.5rem 0',
  },
  dietaryTags: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  dietaryTag: {
    fontSize: '0.8rem',
    padding: '0.2rem 0.5rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
    color: '#666',
  },
  addButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  cartSidebar: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: '2rem',
  },
  cartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #eee',
  },
  clearCartButton: {
    backgroundColor: 'transparent',
    color: '#e74c3c',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  cartItems: {
    maxHeight: '400px',
    overflowY: 'auto',
    marginBottom: '1rem',
  },
  cartItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 0',
    borderBottom: '1px solid #f0f0f0',
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    margin: '0 0 0.25rem 0',
    fontSize: '1rem',
  },
  cartItemPrice: {
    margin: 0,
    fontSize: '0.9rem',
    color: '#666',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  quantityButton: {
    width: '30px',
    height: '30px',
    border: '1px solid #ddd',
    backgroundColor: 'white',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    minWidth: '20px',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  removeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  cartTotal: {
    padding: '1rem 0',
    borderTop: '2px solid #eee',
    borderBottom: '2px solid #eee',
    marginBottom: '1rem',
  },
  orderButton: {
    width: '100%',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: '1rem',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    transition: 'background-color 0.3s',
  },
  orderButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
};

export default KitchenDetail;