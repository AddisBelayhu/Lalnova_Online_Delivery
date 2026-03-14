import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { Toaster } from 'react-hot-toast';

// Context
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Dashboard
import DashboardRoute from './dashboard/DashboardRoute';
const DashboardLayout    = lazy(() => import('./dashboard/DashboardLayout'));
const Overview           = lazy(() => import('./dashboard/pages/Overview'));
const DashOrders         = lazy(() => import('./dashboard/pages/Orders'));
const Menu               = lazy(() => import('./dashboard/pages/Menu'));
const Employees          = lazy(() => import('./dashboard/pages/Employees'));
const ShopSettings       = lazy(() => import('./dashboard/pages/ShopSettings'));
const DeliveryDashboard  = lazy(() => import('./dashboard/pages/DeliveryDashboard'));

// Customer Pages - Lazy loaded
const Home         = lazy(() => import('./pages/Home'));
const Login        = lazy(() => import('./pages/Login'));
const Register     = lazy(() => import('./pages/Register'));
const Shops        = lazy(() => import('./pages/Shops'));
const ShopDetail   = lazy(() => import('./pages/ShopDetail'));
const Cart         = lazy(() => import('./pages/Cart'));
const Orders       = lazy(() => import('./pages/Orders'));
const OrderDetail  = lazy(() => import('./pages/OrderDetail'));
const Search       = lazy(() => import('./pages/Search'));
const EmployeeLogin = lazy(() => import('./pages/EmployeeLogin'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <Router>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* ── Customer-facing site ── */}
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="shops" element={<Shops />} />
                  <Route path="shops/:id" element={<ShopDetail />} />
                  <Route path="search" element={<Search />} />
                  <Route path="employee/login" element={<EmployeeLogin />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="cart" element={<Cart />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="orders/:id" element={<OrderDetail />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>

                {/* ── Employee Dashboard ── */}
                <Route element={<DashboardRoute />}>
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    {/* Manager & Chief */}
                    <Route index element={<Overview />} />
                    <Route path="orders" element={<DashOrders />} />
                    <Route path="menu" element={<Menu />} />
                    {/* Manager only */}
                    <Route path="employees" element={<Employees />} />
                    <Route path="shop" element={<ShopSettings />} />
                    {/* Delivery man */}
                    <Route path="deliveries" element={<DeliveryDashboard />} />
                  </Route>
                </Route>
              </Routes>
            </Suspense>

            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: { background: '#363636', color: '#fff' },
                success: { duration: 3000, iconTheme: { primary: '#4aed88' } },
                error:   { duration: 5000, iconTheme: { primary: '#ff6b6b' } },
              }}
            />
          </Router>
        </CartProvider>
      </AuthProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
