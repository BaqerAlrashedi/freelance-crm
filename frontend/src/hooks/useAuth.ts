'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/auth.store';

export function useAuth() {
  const router = useRouter();
  const { setAuth, logout: storeLogout, user, organization, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, organization, accessToken, refreshToken } = response.data.data;
      setAuth(user, organization, { accessToken, refreshToken });
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Login failed. Please check your credentials.';
      toast.error(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    orgName: string;
    name: string;
    email: string;
    password: string;
  }) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/register', data);
      const { user, organization, accessToken, refreshToken } = response.data.data;
      setAuth(user, organization, { accessToken, refreshToken });
      toast.success('Account created successfully!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed. Please try again.';
      toast.error(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch {
      // ignore logout errors
    } finally {
      storeLogout();
      router.push('/login');
    }
  };

  return { login, register, logout, isLoading, user, organization, isAuthenticated };
}
