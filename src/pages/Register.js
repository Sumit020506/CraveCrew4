import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'user',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [searchParams] = useSearchParams();

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const role = searchParams.get('role');
    if (role && (role === 'user' || role === 'chef')) {
      setFormData(prev => ({ ...prev, role }));
    }
  }, [searchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const validateForm = () => {
    const errors = {};

    // Name validation
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (!formData.phone) {
      errors.phone = 'Phone number is required';
    } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/[\s\-\(\)]/g, ''))) {
      errors.phone = 'Please enter a valid phone number';
    }

    // Password validation
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Password must contain at least one lowercase letter, one uppercase letter, and one number';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Chef address validation
    if (formData.role === 'chef') {
      if (!formData.address.street.trim()) {
        errors.street = 'Street address is required for chefs';
      }
      if (!formData.address.city.trim()) {
        errors.city = 'City is required for chefs';
      }
      if (!formData.address.state.trim()) {
        errors.state = 'State is required for chefs';
      }
      if (!formData.address.zipCode.trim()) {
        errors.zipCode = 'ZIP code is required for chefs';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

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
      
      // Clear address errors when user starts typing
      if (formErrors[addressField]) {
        setFormErrors(prev => ({
          ...prev,
          [addressField]: ''
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      
      // Clear field errors when user starts typing
      if (formErrors[name]) {
        setFormErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);
    setFormErrors({});

    const { confirmPassword, ...submitData } = formData;
    
    console.log('🚀 Submitting registration data:', {
      ...submitData,
      password: '***' // Don't log actual password
    });
    
    const result = await register(submitData);

    if (result.success) {
      toast.success(result.message || `Registration successful! Welcome to CraveCrew${formData.role === 'chef' ? ' as a Chef!' : '!'}`);
      navigate(formData.role === 'chef' ? '/chef/dashboard' : '/');
    } else {
      // Handle different types of errors
      if (result.errors && result.errors.length > 0) {
        // Show validation errors from server
        result.errors.forEach(error => {
          if (typeof error === 'object') {
            toast.error(error.msg || 'Validation error');
            
            // Map server errors to form fields
            if (error.path) {
              setFormErrors(prev => ({
                ...prev,
                [error.path]: error.msg
              }));
            }
          } else {
            toast.error(error);
          }
        });
      } else {
        // Show general error message
        toast.error(result.message || 'Registration failed. Please try again.');
        
        // If it's a duplicate email error, highlight the email field
        if (result.message && result.message.includes('already exists')) {
          setFormErrors(prev => ({
            ...prev,
            email: 'This email is already registered'
          }));
        }
      }
      
      console.error('Registration failed details:', result);
    }

    setLoading(false);
  };

  const getInputClassName = (fieldName) => {
    return formErrors[fieldName] ? styles.inputError : styles.input;
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>
            Join CraveCrew as {formData.role === 'chef' ? 'a Chef' : 'a User'}
          </h1>
          <p style={styles.subtitle}>Create your account to get started</p>
        </div>

        {/* Role Selection */}
        <div style={styles.roleSelector}>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, role: 'user' }))}
            style={{
              ...styles.roleButton,
              ...(formData.role === 'user' ? styles.roleButtonActive : {})
            }}
          >
            👤 User
          </button>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, role: 'chef' }))}
            style={{
              ...styles.roleButton,
              ...(formData.role === 'chef' ? styles.roleButtonActive : {})
            }}
          >
            👨‍🍳 Chef
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Personal Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Personal Information</h3>
            
            <div style={styles.formGroup}>
              <label htmlFor="name" style={styles.label}>
                Full Name *
                {formErrors.name && <span style={styles.errorText}> - {formErrors.name}</span>}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={getInputClassName('name')}
                placeholder="Enter your full name"
                disabled={loading}
              />
            </div>

            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label htmlFor="email" style={styles.label}>
                  Email Address *
                  {formErrors.email && <span style={styles.errorText}> - {formErrors.email}</span>}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={getInputClassName('email')}
                  placeholder="Enter your email"
                  disabled={loading}
                />
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="phone" style={styles.label}>
                  Phone Number *
                  {formErrors.phone && <span style={styles.errorText}> - {formErrors.phone}</span>}
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={getInputClassName('phone')}
                  placeholder="+1 (555) 123-4567"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Password */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Security</h3>
            
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label htmlFor="password" style={styles.label}>
                  Password *
                  {formErrors.password && <span style={styles.errorText}> - {formErrors.password}</span>}
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={getInputClassName('password')}
                  placeholder="Enter password"
                  disabled={loading}
                />
                <small style={styles.helpText}>
                  Must be at least 6 characters with uppercase, lowercase, and number
                </small>
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="confirmPassword" style={styles.label}>
                  Confirm Password *
                  {formErrors.confirmPassword && <span style={styles.errorText}> - {formErrors.confirmPassword}</span>}
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={getInputClassName('confirmPassword')}
                  placeholder="Confirm password"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Chef Address Section */}
          {formData.role === 'chef' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Kitchen Address</h3>
              
              <div style={styles.formGroup}>
                <label htmlFor="address.street" style={styles.label}>
                  Street Address *
                  {formErrors.street && <span style={styles.errorText}> - {formErrors.street}</span>}
                </label>
                <input
                  type="text"
                  id="address.street"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleChange}
                  className={getInputClassName('street')}
                  placeholder="Enter street address"
                  disabled={loading}
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label htmlFor="address.city" style={styles.label}>
                    City *
                    {formErrors.city && <span style={styles.errorText}> - {formErrors.city}</span>}
                  </label>
                  <input
                    type="text"
                    id="address.city"
                    name="address.city"
                    value={formData.address.city}
                    onChange={handleChange}
                    className={getInputClassName('city')}
                    placeholder="City"
                    disabled={loading}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="address.state" style={styles.label}>
                    State *
                    {formErrors.state && <span style={styles.errorText}> - {formErrors.state}</span>}
                  </label>
                  <input
                    type="text"
                    id="address.state"
                    name="address.state"
                    value={formData.address.state}
                    onChange={handleChange}
                    className={getInputClassName('state')}
                    placeholder="State"
                    disabled={loading}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="address.zipCode" style={styles.label}>
                    ZIP Code *
                    {formErrors.zipCode && <span style={styles.errorText}> - {formErrors.zipCode}</span>}
                  </label>
                  <input
                    type="text"
                    id="address.zipCode"
                    name="address.zipCode"
                    value={formData.address.zipCode}
                    onChange={handleChange}
                    className={getInputClassName('zipCode')}
                    placeholder="ZIP Code"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading}
            style={{
              ...styles.submitButton,
              ...(loading ? styles.submitButtonDisabled : {})
            }}
          >
            {loading ? (
              <div style={styles.loadingSpinner}>
                <span>Creating Account...</span>
                <div style={styles.spinner}></div>
              </div>
            ) : (
              `Create ${formData.role === 'chef' ? 'Chef' : 'User'} Account`
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            Already have an account?{' '}
            <Link to="/login" style={styles.link}>
              Sign in here
            </Link>
          </p>
          <p style={styles.footerText}>
            {formData.role === 'user' ? (
              <>
                Are you a chef?{' '}
                <Link to="/register?role=chef" style={styles.link}>
                  Register your kitchen
                </Link>
              </>
            ) : (
              <>
                Want to order food?{' '}
                <Link to="/register?role=user" style={styles.link}>
                  Register as user
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    padding: '1rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '500px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
    color: '#333',
  },
  subtitle: {
    color: '#666',
  },
  roleSelector: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  roleButton: {
    flex: 1,
    padding: '1rem',
    border: '2px solid #ddd',
    borderRadius: '5px',
    backgroundColor: 'white',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold',
    transition: 'all 0.3s',
  },
  roleButtonActive: {
    borderColor: '#e74c3c',
    backgroundColor: '#e74c3c',
    color: 'white',
  },
  form: {
    marginBottom: '2rem',
  },
  section: {
    marginBottom: '2rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid #eee',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    marginBottom: '1rem',
    color: '#333',
    borderBottom: '2px solid #e74c3c',
    paddingBottom: '0.5rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
    fontFamily: 'inherit',
  },
  inputError: {
    padding: '0.75rem',
    border: '2px solid #e74c3c',
    borderRadius: '5px',
    fontSize: '1rem',
    backgroundColor: '#fdf2f2',
    fontFamily: 'inherit',
  },
  errorText: {
    color: '#e74c3c',
    fontWeight: 'normal',
    fontSize: '0.8rem',
  },
  helpText: {
    color: '#666',
    fontSize: '0.8rem',
    fontStyle: 'italic',
    marginTop: '0.25rem',
  },
  submitButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    fontFamily: 'inherit',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  loadingSpinner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid transparent',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  footer: {
    textAlign: 'center',
    borderTop: '1px solid #eee',
    paddingTop: '1.5rem',
  },
  footerText: {
    marginBottom: '0.5rem',
    color: '#666',
  },
  link: {
    color: '#e74c3c',
    textDecoration: 'none',
    fontWeight: '500',
  },
};

// Add CSS animation for spinner
const spinnerStyles = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

// Inject spinner styles
const styleSheet = document.styleSheets[0];
styleSheet.insertRule(spinnerStyles, styleSheet.cssRules.length);

export default Register;