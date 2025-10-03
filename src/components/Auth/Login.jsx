import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [serverStatus, setServerStatus] = useState('checking'); // 'checking', 'online', 'offline'
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, testConnection, isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/staff/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Check server status when component mounts
  useEffect(() => {
    checkServerStatus();
  }, []);

  // Function to check if the server is online
  const checkServerStatus = async () => {
    setServerStatus('checking');
    try {
      const result = await testConnection();
      setServerStatus(result.success ? 'online' : 'offline');
      if (!result.success) {
        setError('Server appears to be offline. Please try again later.');
      }
    } catch (err) {
      console.error('Error checking server status:', err);
      setServerStatus('offline');
      setError('Cannot connect to server. Please check your network connection.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Check if server is offline
    if (serverStatus === 'offline') {
      // Try checking again
      try {
        await checkServerStatus();
        if (serverStatus === 'offline') {
          setError('Cannot connect to server. Please try again later.');
          setIsLoading(false);
          return;
        }
      } catch (err) {
        setError('Server connection failed. Please try again later.');
        setIsLoading(false);
        return;
      }
    }
    
    try {
      const result = await login(username);
      
      if (result.success) {
        // Redirect based on role
        if (result.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/staff/dashboard');
        }
      } else {
        setError(result.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            School Management System
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Please sign in to your account
          </p>
          
          {/* Server Status Indicator */}
          <div className="mt-2 text-center">
            {serverStatus === 'checking' && (
              <div className="flex items-center justify-center">
                <div className="animate-pulse h-2 w-2 rounded-full bg-yellow-500 mr-2"></div>
                <span className="text-xs text-yellow-600">Checking server status...</span>
              </div>
            )}
            {serverStatus === 'online' && (
              <div className="flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
                <span className="text-xs text-green-600">Server is online</span>
              </div>
            )}
            {serverStatus === 'offline' && (
              <div className="flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-red-500 mr-2"></div>
                <span className="text-xs text-red-600">Server appears to be offline</span>
              </div>
            )}
          </div>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <span className="block sm:inline">{error}</span>
            {serverStatus === 'offline' && (
              <button 
                onClick={checkServerStatus}
                className="underline mt-1 text-sm font-medium text-red-700 hover:text-red-800"
              >
                Check connection again
              </button>
            )}
          </div>
        )}
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="username" className="sr-only">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>

          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading || serverStatus === 'offline'}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </div>
          
          {/* Debug info - remove in production */}
          {process.env.NODE_ENV === 'development' && (
            <div className="text-xs text-gray-400 text-center">
              <p>API URL: {process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}</p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
