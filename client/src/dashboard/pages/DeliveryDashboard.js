import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Phone, Package, ChevronDown } from 'lucide-react';
import { employeeAPI } from '../../services/api';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const NEXT = { Packaging: 'OnDelivery', OnDelivery: 'Delivered' };
const STATUS_COLORS = {
  Packaging:  'bg-blue-100 text-blue-700',
  OnDelivery: 'bg-purple-100 text-purple-700',
  Delivered:  'bg-green-100 text-green-700',
};

function DeliveryCard({ order, onUpdate }) {
  const [expanded, setExpanded] = useState(false);
  const next = NEXT[order.status?.status];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold flex-shrink-0">
          #{order.id}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900">
            {order.customer?.firstName} {order.customer?.lastName}
          </p>
          <p className="text-xs text-gray-500 truncate">{order.address || order.customer?.address}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', STATUS_COLORS[order.status?.status])}>
            {order.status?.status}
          </span>
          <ChevronDown className={clsx('h-4 w-4 text-gray-400 transition-transform', expanded && 'rotate-180')} />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 space-y-4">
          {/* Customer contact */}
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Customer</p>
              <p className="text-sm text-gray-900">{order.customer?.firstName} {order.customer?.lastName}</p>
              <p className="text-xs text-gray-500">{order.customer?.phone}</p>
            </div>
            <a
              href={`tel:${order.customer?.phone}`}
              className="p-2.5 bg-green-100 text-green-600 rounded-xl hover:bg-green-200"
            >
              <Phone className="h-4 w-4" />
            </a>
          </div>

          {/* Shop info */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Pickup From</p>
            <p className="text-sm text-gray-900">{order.shop?.name}</p>
            <p className="text-xs text-gray-500">{order.shop?.address}</p>
          </div>

          {/* Items */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Items</p>
            <div className="space-y-1">
              {order.orderMeals?.map(om => (
                <div key={om.meal?.id} className="flex justify-between text-sm">
                  <span className="text-gray-700">{om.quantity}× {om.meal?.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="flex justify-between text-sm font-semibold border-t border-gray-100 pt-3">
            <span>Total</span>
            <span>${order.totalPrice?.toFixed(2)}</span>
          </div>

          {/* Actions */}
          {next && (
            <div className="flex gap-2">
              <button
                onClick={() => onUpdate(order.id, next)}
                className="flex-1 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium rounded-xl hover:opacity-90"
              >
                {next === 'OnDelivery' ? '🚗 Start Delivery' : '✅ Mark Delivered'}
              </button>
              {next === 'OnDelivery' && (
                <button
                  onClick={() => onUpdate(order.id, 'NotDelivered')}
                  className="px-4 py-2.5 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50"
                >
                  Failed
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DeliveryDashboard() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery(
    'deliveryOrders',
    () => employeeAPI.getDeliveryManOrders(),
    { refetchInterval: 15000 }
  );

  const updateStatus = useMutation(
    ({ orderId, status }) => employeeAPI.updateDeliveryStatus(orderId, { status }),
    {
      onSuccess: () => {
        toast.success('Status updated');
        qc.invalidateQueries('deliveryOrders');
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
    }
  );

  const orders = data?.data?.data || [];
  const packaging = orders.filter(o => o.status?.status === 'Packaging');
  const onDelivery = orders.filter(o => o.status?.status === 'OnDelivery');

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 mb-1">Ready to Pick Up</p>
          <p className="text-3xl font-bold text-blue-600">{packaging.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 mb-1">On Delivery</p>
          <p className="text-3xl font-bold text-purple-600">{onDelivery.length}</p>
        </div>
      </div>

      {/* On Delivery */}
      {onDelivery.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            On Delivery ({onDelivery.length})
          </h3>
          <div className="space-y-3">
            {onDelivery.map(order => (
              <DeliveryCard
                key={order.id}
                order={order}
                onUpdate={(id, status) => updateStatus.mutate({ orderId: id, status })}
              />
            ))}
          </div>
        </div>
      )}

      {/* Ready for pickup */}
      {packaging.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Ready for Pickup ({packaging.length})
          </h3>
          <div className="space-y-3">
            {packaging.map(order => (
              <DeliveryCard
                key={order.id}
                order={order}
                onUpdate={(id, status) => updateStatus.mutate({ orderId: id, status })}
              />
            ))}
          </div>
        </div>
      )}

      {orders.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <Package className="h-14 w-14 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No active deliveries</p>
          <p className="text-sm mt-1">New orders will appear here automatically</p>
        </div>
      )}
    </div>
  );
}
