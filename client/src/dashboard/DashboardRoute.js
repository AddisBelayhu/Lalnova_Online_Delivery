import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
  </div>
);

export default function DashboardRoute() {
  const { isAuthenticated, user, isLoading } = useAuth();

  // Wait while auth is resolving
  if (isLoading) return <Spinner />;

  // If not authenticated but a token exists in storage, we're mid-login — wait
  const hasToken = !!localStorage.getItem('token');
  if (!isAuthenticated && hasToken) return <Spinner />;

  if (!isAuthenticated || !user) {
    return <Navigate to="/employee/login" replace />;
  }

  // Customers cannot access dashboard
  if (user.role?.toLowerCase() === 'customer') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
