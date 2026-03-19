import React from 'react';
import { useQuery } from 'react-query';
import { Link, Navigate } from 'react-router-dom';
import {
  ShoppingBag, Clock, DollarSign, Users, ArrowRight,
  AlertCircle, UtensilsCrossed, CreditCard
} from 'lucide-react';
import { orderAPI, employeeAPI, shopAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import clsx from 'clsx';

const STATUS_COLORS = {
  New:          'bg-red-100 text-red-700',
  InKitchen:    'bg-orange-100 text-orange-700',
  Cooking:      'bg-yellow-100 text-yellow-700',
  Packaging:    'bg-blue-100 text-blue-700',
  OnDelivery:   'bg-purple-100 text-purple-700',
  Delivered:    'bg-green-100 text-green-700',
  NotDelivered: 'bg-gray-100 text-gray-700',
};

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={clsx('p-3 rounded-xl', color)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const shopId = user?.shopId;
  const isDeliveryMan = user?.role?.toLowerCase() === 'delivery man';

  const { data: ordersData, isLoading } = useQuery(
    ['shopOrders', shopId],
    () => orderAPI.getShopOrders(shopId, {}),
    { enabled: !!shopId && !isDeliveryMan, refetchInterval: 30000 }
  );

  const { data: employeesData } = useQuery(
    ['shopEmployees', shopId],
    () => employeeAPI.getShopEmployees(shopId),
    { enabled: !!shopId && !isDeliveryMan }
  );

  const { data: mealsData } = useQuery(
    ['shopMeals', shopId],
    () => shopAPI.getShopMeals(shopId),
    { enabled: !!shopId && !isDeliveryMan, staleTime: 5 * 60 * 1000 }
  );

  if (isDeliveryMan) {
    return <Navigate to="/dashboard/deliveries" replace />;
  }

  const orders = ordersData?.data?.data || [];
  const employees = employeesData?.data?.data || [];
  const menuItems = (mealsData?.data?.data || []).length;

  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.orderTime).toDateString() === today);
  const activeOrders = orders.filter(o => !['Delivered', 'NotDelivered'].includes(o.status?.status));
  const todayRevenue = todayOrders
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const onlinePaymentsRevenue = todayOrders
    .filter(o => o.paymentMethod?.method === 'CreditCard')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingOrders = orders.filter(o => o.status?.status === 'New');

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderTime) - new Date(a.orderTime))
    .slice(0, 8);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 h-28 border border-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pendingOrders.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700 font-medium">
            {pendingOrders.length} new order{pendingOrders.length > 1 ? 's' : ''} waiting for confirmation
          </p>
          <Link to="/dashboard/orders" className="ml-auto text-sm text-red-600 font-semibold hover:underline flex items-center gap-1">
            View <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={ShoppingBag} label="Today's Orders" value={todayOrders.length} sub="All statuses" color="bg-orange-100 text-orange-600" />
        <StatCard icon={Clock} label="Active Orders" value={activeOrders.length} sub="In progress" color="bg-blue-100 text-blue-600" />
        <StatCard icon={DollarSign} label="Today's Revenue" value={`$${todayRevenue.toFixed(0)}`} sub="All orders today" color="bg-green-100 text-green-600" />
        <StatCard icon={CreditCard} label="Online Payments" value={`$${onlinePaymentsRevenue.toFixed(0)}`} sub="Card orders today" color="bg-indigo-100 text-indigo-600" />
        <StatCard icon={UtensilsCrossed} label="Menu Items" value={menuItems} sub="Total meals" color="bg-yellow-100 text-yellow-600" />
        <StatCard icon={Users} label="Employees" value={employees.length} sub="Active staff" color="bg-purple-100 text-purple-600" />
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <Link to="/dashboard/orders" className="text-sm text-orange-600 hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentOrders.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">No orders yet today</p>
          ) : recentOrders.map(order => (
            <div key={order.id} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <ShoppingBag className="h-4 w-4 text-orange-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  Order #{order.id} — {order.customer?.firstName} {order.customer?.lastName}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(order.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {' · '}{order.orderMeals?.length} item{order.orderMeals?.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-900">${order.totalPrice?.toFixed(2)}</span>
                {order.paymentMethod?.method === 'CreditCard' && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CreditCard className="h-3 w-3" /> Card
                  </span>
                )}
                <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', STATUS_COLORS[order.status?.status])}>
                  {order.status?.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
