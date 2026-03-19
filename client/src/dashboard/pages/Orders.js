import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Search, ChevronDown, RefreshCw, User, Clock, DollarSign, ShoppingBag, CreditCard, Banknote } from 'lucide-react';
import { orderAPI, employeeAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const STATUSES = ['New', 'InKitchen', 'Cooking', 'Packaging', 'OnDelivery', 'Delivered', 'NotDelivered'];

const STATUS_COLORS = {
  New:          'bg-red-100 text-red-700 border-red-200',
  InKitchen:    'bg-orange-100 text-orange-700 border-orange-200',
  Cooking:      'bg-yellow-100 text-yellow-700 border-yellow-200',
  Packaging:    'bg-blue-100 text-blue-700 border-blue-200',
  OnDelivery:   'bg-purple-100 text-purple-700 border-purple-200',
  Delivered:    'bg-green-100 text-green-700 border-green-200',
  NotDelivered: 'bg-gray-100 text-gray-700 border-gray-200',
};

const NEXT_STATUS = {
  New:       'InKitchen',
  InKitchen: 'Cooking',
  Cooking:   'Packaging',
  Packaging: 'OnDelivery',
  OnDelivery:'Delivered',
};

function OrderCard({ order, deliveryEmployees, onStatusUpdate }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(order.deliveryManId || '');
  const nextStatus = NEXT_STATUS[order.status?.status];
  const isTerminal = ['Delivered', 'NotDelivered'].includes(order.status?.status);

  return (
    <div className={clsx(
      'bg-white rounded-2xl border shadow-sm overflow-hidden transition-all',
      order.isUrgent ? 'border-red-300' : 'border-gray-100'
    )}>
      {order.isUrgent && (
        <div className="bg-red-500 text-white text-xs font-semibold px-4 py-1 text-center">
          ⚡ URGENT ORDER
        </div>
      )}
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">#{order.id}</span>
            <span className={clsx('text-xs px-2.5 py-0.5 rounded-full border font-medium', STATUS_COLORS[order.status?.status])}>
              {order.status?.status}
            </span>
            {order.orderType === 'AT' && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Scheduled</span>
            )}
            {order.paymentMethod?.method === 'CreditCard' ? (
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                <CreditCard className="h-3 w-3" /> Paid · Card
              </span>
            ) : (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Banknote className="h-3 w-3" /> Cash
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {order.customer?.firstName} {order.customer?.lastName}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(order.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              ${order.totalPrice?.toFixed(2)}
            </span>
          </div>
        </div>
        <ChevronDown className={clsx('h-4 w-4 text-gray-400 transition-transform flex-shrink-0', expanded && 'rotate-180')} />
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 space-y-4">
          {/* Items */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Items</p>
            <div className="space-y-1">
              {order.orderMeals?.map(om => (
                <div key={om.meal?.id} className="flex justify-between text-sm">
                  <span className="text-gray-700">{om.quantity}× {om.meal?.name}</span>
                  <span className="text-gray-500">${(om.meal?.price * om.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Address */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Delivery Address</p>
            <p className="text-sm text-gray-700">{order.address}</p>
          </div>

          {/* Payment */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Payment</span>
            <div className="text-right">
              <span className="font-medium">{order.paymentMethod?.method}</span>
              {order.stripePaymentId && (
                <p className="text-xs text-gray-400 font-mono mt-0.5">{order.stripePaymentId}</p>
              )}
            </div>
          </div>

          {/* Assign delivery man (for Packaging status) */}
          {order.status?.status === 'Packaging' && deliveryEmployees.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Assign Delivery</p>
              <select
                value={selectedDelivery}
                onChange={e => setSelectedDelivery(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="">Select delivery man</option>
                {deliveryEmployees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Actions */}
          {!isTerminal && (
            <div className="flex gap-2 pt-1">
              {nextStatus && (
                <button
                  onClick={() => onStatusUpdate(order.id, nextStatus, selectedDelivery || undefined)}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium py-2.5 rounded-xl hover:opacity-90 transition-opacity"
                >
                  Move to {nextStatus}
                </button>
              )}
              <button
                onClick={() => onStatusUpdate(order.id, 'NotDelivered')}
                className="px-4 py-2.5 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  const { user } = useAuth();
  const shopId = user?.shopId;
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [search, setSearch] = useState('');

  const { data: ordersData, isLoading, isError, error, refetch } = useQuery(
    ['shopOrders', shopId, filterStatus],
    () => orderAPI.getShopOrders(shopId, filterStatus ? { status: filterStatus } : {}),
    { enabled: !!shopId, refetchInterval: 20000 }
  );

  const { data: employeesData } = useQuery(
    ['shopEmployees', shopId],
    () => employeeAPI.getShopEmployees(shopId),
    { enabled: !!shopId }
  );

  const updateStatus = useMutation(
    ({ orderId, status, deliveryManId }) =>
      orderAPI.updateOrderStatus(orderId, { status, ...(deliveryManId && { deliveryManId: parseInt(deliveryManId) }) }),
    {
      onSuccess: () => {
        toast.success('Order status updated');
        qc.invalidateQueries(['shopOrders', shopId]);
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
    }
  );

  const orders = ordersData?.data?.data || [];
  const deliveryEmployees = (employeesData?.data?.data || []).filter(
    e => e.jobTitle?.title?.toLowerCase() === 'delivery man'
  );

  const filtered = orders.filter(o => {
    if (filterPayment === 'Card' && o.paymentMethod?.method !== 'CreditCard') return false;
    if (filterPayment === 'Cash' && o.paymentMethod?.method !== 'Cash') return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      String(o.id).includes(q) ||
      o.customer?.firstName?.toLowerCase().includes(q) ||
      o.customer?.lastName?.toLowerCase().includes(q)
    );
  });

  // Group by status for kanban-style view
  const activeOrders = filtered.filter(o => !['Delivered', 'NotDelivered'].includes(o.status?.status));
  const completedOrders = filtered.filter(o => ['Delivered', 'NotDelivered'].includes(o.status?.status));

  return (
    <div className="space-y-6">
      {/* Error state */}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          Failed to load orders: {error?.response?.data?.message || error?.message || 'Unknown error'}
          {' '}(shopId: {shopId ?? 'undefined'})
        </div>
      )}
      {!shopId && !isLoading && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-700">
          No shop assigned to your account. Please log out and log in again.
        </div>
      )}
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by order ID or customer..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button
            onClick={() => refetch()}
            className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Status filter pills */}
      <div className="flex gap-2 flex-wrap">
        {['', ...STATUSES].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={clsx(
              'text-xs px-3 py-1.5 rounded-full border font-medium transition-all',
              filterStatus === s
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white border-transparent'
                : 'border-gray-200 text-gray-600 hover:border-orange-300'
            )}
          >
            {s || 'All'}
            {s && (
              <span className="ml-1.5 bg-white/30 rounded-full px-1.5 text-xs">
                {orders.filter(o => o.status?.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Payment filter pills */}
      <div className="flex gap-2">
        {[['', 'All Payments'], ['Card', 'Card (Paid)'], ['Cash', 'Cash']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilterPayment(val)}
            className={clsx(
              'text-xs px-3 py-1.5 rounded-full border font-medium transition-all flex items-center gap-1',
              filterPayment === val
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white border-transparent'
                : 'border-gray-200 text-gray-600 hover:border-blue-300'
            )}
          >
            {val === 'Card' && <CreditCard className="h-3 w-3" />}
            {val === 'Cash' && <Banknote className="h-3 w-3" />}
            {label}
            {val && (
              <span className="ml-1 bg-white/30 rounded-full px-1.5">
                {orders.filter(o => val === 'Card' ? o.paymentMethod?.method === 'CreditCard' : o.paymentMethod?.method === 'Cash').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : (
        <>
          {/* Active Orders */}
          {activeOrders.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Active ({activeOrders.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    deliveryEmployees={deliveryEmployees}
                    onStatusUpdate={(id, status, deliveryManId) =>
                      updateStatus.mutate({ orderId: id, status, deliveryManId })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {/* Completed Orders */}
          {completedOrders.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Completed ({completedOrders.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    deliveryEmployees={deliveryEmployees}
                    onStatusUpdate={(id, status) => updateStatus.mutate({ orderId: id, status })}
                  />
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No orders found</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
