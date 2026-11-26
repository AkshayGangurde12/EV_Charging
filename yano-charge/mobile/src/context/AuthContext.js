import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AUTH_TOKEN_KEY = '@yano:token';
const AUTH_USER_KEY = '@yano:user';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from storage on app start
  useEffect(() => {
    const restoreSession = async () => {
      if (__DEV__) console.log('[AUTH] Restoring session from storage');
      try {
        const storedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        const storedUser = await AsyncStorage.getItem(AUTH_USER_KEY);

        if (__DEV__) {
          console.log('[AUTH] Stored token present:', !!storedToken);
          console.log('[AUTH] Stored user present:', !!storedUser);
        }

        if (storedToken && storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setToken(storedToken);
            setUser(parsedUser);
            api.defaults.headers.common.Authorization = `Bearer ${storedToken}`;
            if (__DEV__) console.log('[AUTH] Session restored successfully');
          } catch (parseErr) {
            if (__DEV__) console.log('[AUTH] Failed to parse stored user:', parseErr.message);
            await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
            await AsyncStorage.removeItem(AUTH_USER_KEY);
          }
        }
      } catch (e) {
        if (__DEV__) console.log('[AUTH] Session restore error:', e.message);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const storeSession = useCallback(async (tokenValue, userValue) => {
    if (__DEV__) {
      console.log('[AUTH] Login API response received');
      console.log('[AUTH] Token received:', typeof tokenValue === 'string' && tokenValue.length > 0);
      console.log('[AUTH] User received:', userValue != null && typeof userValue === 'object');
    }

    if (typeof tokenValue !== 'string' || tokenValue.length === 0) {
      const err = new Error('Invalid token received from server');
      if (__DEV__) console.log('[AUTH] Token validation failed:', err.message);
      throw err;
    }
    if (!userValue || typeof userValue !== 'object') {
      const err = new Error('Invalid user object received from server');
      if (__DEV__) console.log('[AUTH] User validation failed:', err.message);
      throw err;
    }

    if (__DEV__) console.log('[AUTH] Saving session');

    try {
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, tokenValue);
      if (__DEV__) console.log('[AUTH] Token saved successfully');
    } catch (tokenErr) {
      if (__DEV__) console.log('[AUTH] Token save failed:', tokenErr.message);
      throw tokenErr;
    }

    try {
      const serializedUser = JSON.stringify(userValue);
      await AsyncStorage.setItem(AUTH_USER_KEY, serializedUser);
      if (__DEV__) console.log('[AUTH] User saved successfully');
    } catch (userErr) {
      if (__DEV__) console.log('[AUTH] User save failed:', userErr.message);
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      throw userErr;
    }

    setToken(tokenValue);
    setUser(userValue);
    api.defaults.headers.common.Authorization = `Bearer ${tokenValue}`;

    if (__DEV__) console.log('[AUTH] Authentication state updated');
  }, []);

  const clearSession = useCallback(async () => {
    if (__DEV__) console.log('[AUTH] Clearing session');
    try {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (e) {
      if (__DEV__) console.log('[AUTH] Token removal error:', e.message);
    }
    try {
      await AsyncStorage.removeItem(AUTH_USER_KEY);
    } catch (e) {
      if (__DEV__) console.log('[AUTH] User removal error:', e.message);
    }
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common.Authorization;
    if (__DEV__) console.log('[AUTH] Session cleared');
  }, []);

  const value = {
    user,
    token,
    loading,
    login: (tokenValue, userValue) => storeSession(tokenValue, userValue),
    logout: clearSession,
    isAuthenticated: !!token && !!user,
  };

  return (
    <AuthContext.Provider value={value}>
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