import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Users, UtensilsCrossed,
  Truck, LogOut, Menu, X, Bell, Store, MessageSquare, ShieldCheck
} from 'lucide-react';
import { useQuery } from 'react-query';
import { contactAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

const navByRole = {
  manager: [
    { label: 'Overview',   icon: LayoutDashboard, to: '/dashboard' },
    { label: 'Orders',     icon: ShoppingBag,     to: '/dashboard/orders' },
    { label: 'Menu',       icon: UtensilsCrossed, to: '/dashboard/menu' },
    { label: 'Employees',  icon: Users,           to: '/dashboard/employees' },
    { label: 'Messages',   icon: MessageSquare,   to: '/dashboard/messages' },
    { label: 'Roles',      icon: ShieldCheck,     to: '/dashboard/roles' },
    { label: 'Shop',       icon: Store,           to: '/dashboard/shop' },
  ],
  chief: [
    { label: 'Overview',   icon: LayoutDashboard, to: '/dashboard' },
    { label: 'Orders',     icon: ShoppingBag,     to: '/dashboard/orders' },
    { label: 'Menu',       icon: UtensilsCrossed, to: '/dashboard/menu' },
  ],
  chaser: [
    { label: 'Overview',   icon: LayoutDashboard, to: '/dashboard' },
    { label: 'Orders',     icon: ShoppingBag,     to: '/dashboard/orders' },
    { label: 'My Deliveries', icon: Truck,        to: '/dashboard/deliveries' },
  ],
  'delivery man': [
    { label: 'My Deliveries', icon: Truck,        to: '/dashboard/deliveries' },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = user?.role?.toLowerCase() || 'manager';
  const nav = navByRole[role] || navByRole.manager;

  const { data: msgData } = useQuery(
    ['contactMessages'],
    () => contactAPI.getAll(),
    { enabled: !!user && role === 'manager', refetchInterval: 60000 }
  );
  const unreadCount = (msgData?.data?.data || []).filter(m => !m.isRead).length;

  const handleLogout = async () => {
    await logout();
    navigate('/employee/login');
  };

  const NavLink = ({ item }) => {
    const active = location.pathname === item.to ||
      (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
    const badge = item.to === '/dashboard/messages' && unreadCount > 0 ? unreadCount : null;
    return (
      <Link
        to={item.to}
        onClick={() => setSidebarOpen(false)}
        className={clsx(
          'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
          active
            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
            : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
        )}
      >
        <item.icon className="h-5 w-5 flex-shrink-0" />
        <span className="flex-1">{item.label}</span>
        {badge && (
          <span className="bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </Link>
    );
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
          <Store className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-gray-900 text-sm">LalNova Delivery</p>
          <p className="text-xs text-gray-500 capitalize">{role} Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav.map(item => <NavLink key={item.to} item={item} />)}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 truncate capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl">
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-100 px-4 lg:px-6 py-4 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 lg:flex-none">
            <h1 className="text-lg font-semibold text-gray-900 ml-2 lg:ml-0">
              {user?.shopName}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-gray-100">
              <Bell className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
