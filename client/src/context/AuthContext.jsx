import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('rbac_token') || null);
  const [loading, setLoading] = useState(true);

  // Parse JWT token payload manually without external library
  const parseJwt = (tokenStr) => {
    try {
      const base64Url = tokenStr.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  // Check initial authentication state on mount
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          // Fetch latest profile from backend /api/profile
          const res = await api.get('/profile');
          setUser(res.data.user);
        } catch (error) {
          console.warn('Initial session check failed (token invalid or expired):', error.message);
          // If token is invalid/expired, clear token
          if (error.status === 401) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    
    localStorage.setItem('rbac_token', newToken);
    setToken(newToken);
    setUser(userData);
    return res.data;
  };

  // Register handler
  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    const { token: newToken, user: userData } = res.data;

    localStorage.setItem('rbac_token', newToken);
    setToken(newToken);
    setUser(userData);
    return res.data;
  };

  // Handle setting token & user from Google OAuth callback
  const handleAuthCallback = async (newToken) => {
    localStorage.setItem('rbac_token', newToken);
    setToken(newToken);
    try {
      const res = await api.get('/profile');
      setUser(res.data.user);
    } catch (err) {
      console.error('Failed to load profile from callback token:', err);
    }
  };

  // Update profile
  const updateProfile = async (name, email) => {
    const res = await api.put('/profile', { name, email });
    setUser(res.data.user);
    return res.data;
  };

  // Logout handler
  const logout = () => {
    try {
      api.post('/auth/logout').catch(() => {});
    } catch (e) {}
    localStorage.removeItem('rbac_token');
    setToken(null);
    setUser(null);
  };

  const decodedToken = token ? parseJwt(token) : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        decodedToken,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
        handleAuthCallback,
        updateProfile,
        parseJwt,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
