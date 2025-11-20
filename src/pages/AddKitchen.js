import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kitchensAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import ProtectedRoute from '../components/ProtectedRoute';

const AddKitchen = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cuisineType: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    contact: {
      phone: '',
      email: user?.email || ''
    },
    openingHours: {
      open: '09:00',
      close: '22:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    },
    deliveryOptions: ['delivery', 'pickup']
  });
  
  const [loading, setLoading] = useState(false);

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
    } else if (name.startsWith('contact.')) {
      const contactField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        contact: {
          ...prev.contact,
          [contactField]: value
        }
      }));
    } else if (name.startsWith('openingHours.')) {
      const hoursField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        openingHours: {
          ...prev.openingHours,
          [hoursField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      openingHours: {
        ...prev.openingHours,
        days: prev.openingHours.days.includes(day)
          ? prev.openingHours.days.filter(d => d !== day)
          : [...prev.openingHours.days, day]
      }
    }));
  };

  const handleDeliveryOptionToggle = (option) => {
    setFormData(prev => ({
      ...prev,
      deliveryOptions: prev.deliveryOptions.includes(option)
        ? prev.deliveryOptions.filter(o => o !== option)
        : [...prev.deliveryOptions, option]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await kitchensAPI.create(formData);
      toast.success('Kitchen created successfully!');
      navigate('/chef/dashboard');
    } catch (error) {
      console.error('Error creating kitchen:', error);
      toast.error('Failed to create kitchen');
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = [
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
    { value: 'sunday', label: 'Sunday' }
  ];

  return (
    <ProtectedRoute role="chef">
      <div style={styles.container}>
        <div style={styles.header}>
          <h1>Add New Kitchen</h1>
          <p>Set up your cloud kitchen on CraveCrew</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Basic Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Basic Information</h3>
            
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label htmlFor="name" style={styles.label}>Kitchen Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="e.g., Spice Paradise Kitchen"
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="cuisineType" style={styles.label}>Cuisine Type *</label>
                <select
                  id="cuisineType"
                  name="cuisineType"
                  value={formData.cuisineType}
                  onChange={handleChange}
                  required
                  style={styles.input}
                >
                  <option value="">Select Cuisine</option>
                  <option value="indian">Indian</option>
                  <option value="chinese">Chinese</option>
                  <option value="italian">Italian</option>
                  <option value="mexican">Mexican</option>
                  <option value="american">American</option>
                  <option value="thai">Thai</option>
                  <option value="mediterranean">Mediterranean</option>
                  <option value="japanese">Japanese</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label htmlFor="description" style={styles.label}>Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                style={styles.textarea}
                placeholder="Describe your kitchen, specialties, and what makes it unique..."
                rows="4"
              />
            </div>
          </div>

          {/* Contact Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Contact Information</h3>
            
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label htmlFor="contact.phone" style={styles.label}>Phone Number *</label>
                <input
                  type="tel"
                  id="contact.phone"
                  name="contact.phone"
                  value={formData.contact.phone}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="contact.email" style={styles.label}>Email Address *</label>
                <input
                  type="email"
                  id="contact.email"
                  name="contact.email"
                  value={formData.contact.email}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="contact@yourkitchen.com"
                />
              </div>
            </div>
          </div>

          {/* Address */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Kitchen Location</h3>
            
            <div style={styles.formGroup}>
              <label htmlFor="address.street" style={styles.label}>Street Address *</label>
              <input
                type="text"
                id="address.street"
                name="address.street"
                value={formData.address.street}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="123 Main Street"
              />
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label htmlFor="address.city" style={styles.label}>City *</label>
                <input
                  type="text"
                  id="address.city"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="New York"
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="address.state" style={styles.label}>State *</label>
                <input
                  type="text"
                  id="address.state"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="NY"
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="address.zipCode" style={styles.label}>ZIP Code *</label>
                <input
                  type="text"
                  id="address.zipCode"
                  name="address.zipCode"
                  value={formData.address.zipCode}
                  onChange={handleChange}
                  required
                  style={styles.input}
                  placeholder="10001"
                />
              </div>
            </div>
          </div>

          {/* Operating Hours */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Operating Hours</h3>
            
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label htmlFor="openingHours.open" style={styles.label}>Opening Time *</label>
                <input
                  type="time"
                  id="openingHours.open"
                  name="openingHours.open"
                  value={formData.openingHours.open}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="openingHours.close" style={styles.label}>Closing Time *</label>
                <input
                  type="time"
                  id="openingHours.close"
                  name="openingHours.close"
                  value={formData.openingHours.close}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Operating Days *</label>
              <div style={styles.daysGrid}>
                {daysOfWeek.map(day => (
                  <label key={day.value} style={styles.dayLabel}>
                    <input
                      type="checkbox"
                      checked={formData.openingHours.days.includes(day.value)}
                      onChange={() => handleDayToggle(day.value)}
                      style={styles.checkbox}
                    />
                    {day.label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Delivery Options */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Service Options</h3>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Available Services *</label>
              <div style={styles.optionsGrid}>
                <label style={styles.optionLabel}>
                  <input
                    type="checkbox"
                    checked={formData.deliveryOptions.includes('delivery')}
                    onChange={() => handleDeliveryOptionToggle('delivery')}
                    style={styles.checkbox}
                  />
                  🚗 Delivery
                </label>
                <label style={styles.optionLabel}>
                  <input
                    type="checkbox"
                    checked={formData.deliveryOptions.includes('pickup')}
                    onChange={() => handleDeliveryOptionToggle('pickup')}
                    style={styles.checkbox}
                  />
                  🏃 Pickup
                </label>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => navigate('/chef/dashboard')}
              style={styles.cancelButton}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.submitButton,
                ...(loading ? styles.submitButtonDisabled : {})
              }}
            >
              {loading ? 'Creating Kitchen...' : 'Create Kitchen'}
            </button>
          </div>
        </form>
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
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  section: {
    marginBottom: '2rem',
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
    gridTemplateColumns: '1fr 1fr',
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
  textarea: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem',
    resize: 'vertical',
    minHeight: '100px',
    fontFamily: 'inherit',
  },
  daysGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '0.5rem',
  },
  dayLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
  optionsGrid: {
    display: 'flex',
    gap: '2rem',
  },
  optionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
  checkbox: {
    margin: 0,
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '2rem',
  },
  cancelButton: {
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '5px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
  submitButton: {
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
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
};

export default AddKitchen;