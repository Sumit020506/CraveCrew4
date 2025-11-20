import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import ProtectedRoute from '../components/ProtectedRoute';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || {
          street: '',
          city: '',
          state: '',
          zipCode: ''
        }
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await updateProfile(formData);

    if (result.success) {
      toast.success('Profile updated successfully!');
    } else {
      toast.error(result.message);
    }

    setLoading(false);
  };

  return (
    <ProtectedRoute>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1>My Profile</h1>
          <p>Manage your account information and preferences</p>
        </div>

        <div style={styles.profileCard}>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Personal Information</h3>
              
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label htmlFor="name" style={styles.label}>Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="email" style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    style={styles.input}
                    disabled
                  />
                  <small style={styles.helpText}>Email cannot be changed</small>
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="phone" style={styles.label}>Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Account Type</label>
                  <div style={styles.roleDisplay}>
                    <span style={styles.roleBadge}>
                      {user?.role === 'chef' ? '👨‍🍳 Chef' : '👤 User'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Delivery Address</h3>
              
              <div style={styles.formGroup}>
                <label htmlFor="address.street" style={styles.label}>Street Address</label>
                <input
                  type="text"
                  id="address.street"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Enter your street address"
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label htmlFor="address.city" style={styles.label}>City</label>
                  <input
                    type="text"
                    id="address.city"
                    name="address.city"
                    value={formData.address.city}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="City"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="address.state" style={styles.label}>State</label>
                  <input
                    type="text"
                    id="address.state"
                    name="address.state"
                    value={formData.address.state}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="State"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="address.zipCode" style={styles.label}>ZIP Code</label>
                  <input
                    type="text"
                    id="address.zipCode"
                    name="address.zipCode"
                    value={formData.address.zipCode}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="ZIP Code"
                  />
                </div>
              </div>
            </div>

            <div style={styles.actions}>
              <button 
                type="submit" 
                disabled={loading}
                style={{
                  ...styles.saveButton,
                  ...(loading ? styles.saveButtonDisabled : {})
                }}
              >
                {loading ? 'Updating...' : 'Update Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Account Stats */}
        {user?.role === 'user' && (
          <div style={styles.statsSection}>
            <h3 style={styles.sectionTitle}>Order Statistics</h3>
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>12</div>
                <div style={styles.statLabel}>Total Orders</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>8</div>
                <div style={styles.statLabel}>Completed</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>4</div>
                <div style={styles.statLabel}>This Month</div>
              </div>
            </div>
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
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  profileCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  section: {
    paddingBottom: '2rem',
    borderBottom: '1px solid #eee',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    marginBottom: '1.5rem',
    color: '#333',
    borderBottom: '2px solid #e74c3c',
    paddingBottom: '0.5rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontWeight: '600',
    color: '#333',
    fontSize: '0.9rem',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
  },
  helpText: {
    color: '#666',
    fontSize: '0.8rem',
    fontStyle: 'italic',
  },
  roleDisplay: {
    padding: '1rem 0',
  },
  roleBadge: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  saveButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '5px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  statsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '1rem',
  },
  statCard: {
    textAlign: 'center',
    padding: '1.5rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    border: '1px solid #e9ecef',
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: '0.5rem',
  },
  statLabel: {
    color: '#666',
    fontSize: '0.9rem',
  },
};

export default Profile;