import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('carepulse_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('carepulse_token') || null;
  });

  const [loading, setLoading] = useState(false);

  const persistAuth = useCallback((nextToken, nextUser) => {
    setToken(nextToken || null);
    setUser(nextUser || null);

    if (nextToken) {
      localStorage.setItem('carepulse_token', nextToken);
    } else {
      localStorage.removeItem('carepulse_token');
    }

    if (nextUser) {
      localStorage.setItem('carepulse_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('carepulse_user');
    }
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Login failed.');
        }

        persistAuth(data.token, data.user);
        return { success: true, user: data.user, token: data.token };
      } catch (err) {
        return { success: false, message: err.message || 'Network error during login.' };
      } finally {
        setLoading(false);
      }
    },
    [persistAuth]
  );

  const register = useCallback(
    async ({ name, email, password, role = 'patient', department, specialization }) => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, role, department, specialization }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed.');
        }

        persistAuth(data.token, data.user);
        return { success: true, user: data.user, token: data.token };
      } catch (err) {
        return { success: false, message: err.message || 'Network error during registration.' };
      } finally {
        setLoading(false);
      }
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    persistAuth(null, null);
  }, [persistAuth]);

  // Authenticated fetch helper for protected API routes
  const authFetch = useCallback(
    async (endpoint, options = {}) => {
      const headers = {
        ...(options.headers || {}),
      };

      if (options.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        logout();
      }

      return response;
    },
    [token, logout]
  );

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'carepulse_token' && !e.newValue) {
        setToken(null);
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const value = {
    user,
    token,
    loading,
    apiBaseUrl: API_BASE_URL,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
    authFetch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}