import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardRoute() {
  const { isAuthenticated, user, isLoading } = useAuth();

  // Always wait for auth to resolve before making routing decisions
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/employee/login" replace />;
  }

  // Customers cannot access dashboard
  if (user.role?.toLowerCase() === 'customer') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
