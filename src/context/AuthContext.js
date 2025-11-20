import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI, testAPIConnection } from '../utils/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  // Test API connection on app start
  useEffect(() => {
    const testConnection = async () => {
      const result = await testAPIConnection();
      setApiConnected(result.success);
      
      if (!result.success) {
        console.error('API Connection Issue:', result.error);
        toast.error('Cannot connect to server. Please check your connection.');
      }
    };
    
    testConnection();
    loadUser();
  }, []);

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.getProfile();
      if (response.data.success) {
        setUser(response.data.data);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    try {
      console.log('📝 Registration attempt:', { ...formData, password: '***' });
      
      const response = await authAPI.register(formData);
      
      if (response.data.success) {
        const { data, token } = response.data.data;
        localStorage.setItem('token', token);
        setUser(data);
        
        return { 
          success: true, 
          data: data,
          message: response.data.message 
        };
      } else {
        return { 
          success: false, 
          message: response.data.message 
        };
      }
    } catch (error) {
      console.error('🔥 Registration error:', error);
      
      let errorMessage = 'Registration failed';
      
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        errorMessage = 'Network error: Cannot connect to server. Please check your internet connection and make sure the backend is running.';
      } else if (error.response) {
        // Server responded with error status
        errorMessage = error.response.data?.message || 'Registration failed';
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Server is not responding. Please try again later.';
      }
      
      return {
        success: false,
        message: errorMessage,
        error: error.response?.data
      };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      
      if (response.data.success) {
        const { data, token } = response.data.data;
        localStorage.setItem('token', token);
        setUser(data);
        
        return { 
          success: true, 
          data: data,
          message: response.data.message 
        };
      } else {
        return { 
          success: false, 
          message: response.data.message 
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed';
      
      if (error.code === 'NETWORK_ERROR') {
        errorMessage = 'Cannot connect to server';
      } else if (error.response) {
        errorMessage = error.response.data?.message || 'Login failed';
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    toast.info('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      
      if (response.data.success) {
        setUser(response.data.data);
        return { 
          success: true, 
          data: response.data.data,
          message: response.data.message 
        };
      } else {
        return { 
          success: false, 
          message: response.data.message 
        };
      }
    } catch (error) {
      console.error('Profile update error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed'
      };
    }
  };

  const value = {
    user,
    loading,
    apiConnected,
    register,
    login,
    logout,
    updateProfile,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};