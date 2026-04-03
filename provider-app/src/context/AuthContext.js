import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { api, setAuthToken } from '../api/api';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'qs_provider_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      console.log('📱 Loading provider session...');
      const stored = await AsyncStorage.getItem(TOKEN_KEY);
      if (stored) {
        console.log('✅ Token found, validating...');
        setAuthToken(stored);
        setToken(stored);
        const meResp = await api.get('/api/auth/me');
        setUser(meResp.data.user);
        console.log('✅ Provider session loaded:', meResp.data.user.name);
      } else {
        console.log('ℹ️ No stored token found');
      }
    } catch (e) {
      console.log('⚠️ Session load failed:', e.message);
      await AsyncStorage.removeItem(TOKEN_KEY);
      setAuthToken(null);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = useCallback(async ({ email, password }) => {
    const resp = await api.post('/api/auth/login', { email, password, role: 'provider' });
    const nextToken = resp.data.token;
    await AsyncStorage.setItem(TOKEN_KEY, nextToken);
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(resp.data.user);
  }, []);

  const register = useCallback(async ({ name, email, phone = '', password, skills, locationText }) => {
    const resp = await api.post('/api/auth/register-provider', {
      name,
      email,
      phone,
      password,
      skills,
      locationText,
    });
    return resp.data;
  }, []);

  const verifyOtp = useCallback(async ({ email, otp }) => {
    const resp = await api.post('/api/auth/verify-email', { email, otp });
    const nextToken = resp.data.token;
    if (nextToken) {
      await AsyncStorage.setItem(TOKEN_KEY, nextToken);
      setAuthToken(nextToken);
      setToken(nextToken);
      setUser(resp.data.user);
    }
    return resp.data;
  }, []);

  const resendOtp = useCallback(async ({ email }) => {
    const resp = await api.post('/api/auth/resend-otp', { email });
    return resp.data;
  }, []);

  const forgotPassword = useCallback(async (email) => {
    const resp = await api.post('/api/auth/forgot-password', { email });
    return resp.data;
  }, []);

  const resetPassword = useCallback(async ({ email, otp, newPassword }) => {
    const resp = await api.post('/api/auth/reset-password', { email, otp, newPassword });
    return resp.data;
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      register,
      verifyOtp,
      resendOtp,
      forgotPassword,
      resetPassword,
      logout,
    }),
    [token, user, loading, login, register, verifyOtp, resendOtp, forgotPassword, resetPassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
