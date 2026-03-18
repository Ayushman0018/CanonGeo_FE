"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiFetch } from './lib/api';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE = 'http://localhost:8000/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await apiFetch('GET', `${API_BASE}/me`);
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        // 401 or other error - user is not authenticated
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await apiFetch('POST', `${API_BASE}/login`, { email, password });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    // After login, check auth to get user data
    await checkAuth();
  };

  const signup = async (username: string, email: string, password: string) => {
    const response = await apiFetch('POST', `${API_BASE}/signup`, { username, email, password });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Signup failed');
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    const response = await apiFetch('POST', `${API_BASE}/verify-otp`, { email, otp });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'OTP verification failed');
    }

    // After verification, check auth to get user data
    await checkAuth();
  };

  const refreshToken = async () => {
    const response = await apiFetch('POST', `${API_BASE}/refresh`);

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }
  };

  const logout = () => {
    setUser(null);
    // Note: Since cookies are HttpOnly, we can't clear them from frontend
    // The backend should handle logout by clearing cookies
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      signup,
      verifyOtp,
      logout,
      refreshToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}