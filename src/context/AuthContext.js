import React, { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export const AuthContext = createContext();

// Create API instance with better error handling
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    // Log the request (useful for debugging)
    console.log(`Making ${config.method.toUpperCase()} request to: ${config.url}`);
    
    // Add auth token to headers if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request error interceptor:', error);
    return Promise.reject(error);
  }
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => {
    // Log successful response
    console.log(`Response from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    // Log detailed error information
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - server took too long to respond');
    } else if (!error.response) {
      console.error('Network error - server might be down or unreachable');
    } else {
      console.error('Response error:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.config.url
      });
    }
    return Promise.reject(error);
  }
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Check if user is logged in
  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          console.log('Checking authentication with stored token...');
          const res = await api.get('/auth/me');
          
          if (res.data && res.data.success) {
            console.log('User authenticated from stored token');
            setUser(res.data.data);
            setIsAuthenticated(true);
          } else {
            console.warn('Invalid response from /auth/me:', res.data);
            // Invalid response format - clear token
            localStorage.removeItem('token');
            setUser(null);
            setIsAuthenticated(false);
          }
        } catch (err) {
          console.error('Auth check failed:', err.message);
          
          // Only remove token if server explicitly rejects it
          if (err.response && (err.response.status === 401 || err.response.status === 403)) {
            console.log('Token invalid or expired, clearing token');
            localStorage.removeItem('token');
            setUser(null);
            setIsAuthenticated(false);
          } else {
            // For network errors, don't clear token yet
            console.log('Network error during auth check, keeping token');
            setIsAuthenticated(false);
          }
        }
      }
      
      setIsLoading(false);
    };

    checkLoggedIn();
  }, []);

  // Login user
  const login = async (username) => {
    try {
      console.log('Attempting login for:', username);
      
      // Proceed with login
      const res = await api.post('/auth/login', { username, password: 'password' });
      
      console.log('Login response received:', res.status);
      
      if (res.data && res.data.success) {
        // Store token and user data
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setIsAuthenticated(true);
        
        return {
          success: true,
          role: res.data.user.role
        };
      } else {
        // Handle unexpected successful response without success flag
        console.error('Unexpected response format:', res.data);
        return {
          success: false,
          message: 'Invalid response from server'
        };
      }
    } catch (err) {
      console.error('Login error:', err);
      
      // Handle different error cases with detailed messages
      if (err.response) {
        // The request was made and server responded with error status code
        const errorMessage = err.response.data?.message || 'Authentication failed';
        
        if (err.response.status === 401) {
          return {
            success: false,
            message: 'Invalid username or password'
          };
        } else if (err.response.status === 500) {
          return {
            success: false,
            message: 'Server error occurred. Please try again later.'
          };
        } else {
          return {
            success: false,
            message: errorMessage
          };
        }
      } else if (err.request) {
        // The request was made but no response was received
        console.error('No response received from server');
        return {
          success: false,
          message: 'No response from server. Please check your network connection or if the server is running.'
        };
      } else {
        // Something happened in setting up the request
        return {
          success: false,
          message: err.message || 'Error occurred during login'
        };
      }
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    navigate('/login');
  };

  // Test server connection
  const testConnection = async () => {
    try {
      const res = await api.get('/health-check', { timeout: 5000 });
      return {
        success: true,
        message: res.data?.message || 'Server is reachable'
      };
    } catch (err) {
      console.error('Server connection test failed:', err);
      return {
        success: false,
        message: 'Server appears to be offline or unreachable'
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        testConnection,
        api // Export the API instance for use elsewhere
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
