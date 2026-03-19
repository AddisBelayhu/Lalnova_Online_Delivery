import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Truck,
  MapPin,
  Phone,
  Eye
} from 'lucide-react';
import { orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Orders = () => {
  const [selectedStatus, setSelectedStatus] = useState('');
  const { user } = useAuth();

  const { data: orders, isLoading } = useQuery(
    ['customerOrders', user?.id, selectedStatus],
    () => orderAPI.getOrders(selectedStatus ? { status: selectedStatus } : {}),
    { enabled: !!user?.id, refetchInterval: 30000 }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'New':
        return 'bg-red-100 text-red-800';
      case 'InKitchen':
        return 'bg-orange-100 text-orange-800';
      case 'Cooking':
        return 'bg-yellow-100 text-yellow-800';
      case 'Packaging':
        return 'bg-blue-100 text-blue-800';
      case 'OnDelivery':
        return 'bg-purple-100 text-purple-800';
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'NotDelivered':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'New':
        return <Package className="h-4 w-4" />;
      case 'InKitchen':
      case 'Cooking':
        return <Clock className="h-4 w-4" />;
      case 'Packaging':
        return <Package className="h-4 w-4" />;
      case 'OnDelivery':
        return <Truck className="h-4 w-4" />;
      case 'Delivered':
        return <CheckCircle className="h-4 w-4" />;
      case 'NotDelivered':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">My Orders</h1>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const ordersList = orders?.data?.data || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">My Orders</h1>
          <p className="text-gray-600">Track and manage your orders</p>
        </div>

        {/* Status Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { value: '', label: 'All Orders' },
              { value: 'New', label: 'New' },
              { value: 'InKitchen', label: 'In Kitchen' },
              { value: 'Cooking', label: 'Cooking' },
              { value: 'Packaging', label: 'Packaging' },
              { value: 'OnDelivery', label: 'On Delivery' },
              { value: 'Delivered', label: 'Delivered' },
              { value: 'NotDelivered', label: 'Not Delivered' }
            ].map((status) => (
              <button
                key={status.value}
                onClick={() => setSelectedStatus(status.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedStatus === status.value
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {ordersList.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <Package className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600 mb-8">Start by ordering some delicious food!</p>
            <Link
              to="/"
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-xl hover:opacity-90 font-medium"
            >
              Order Now
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {ordersList.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="p-6">
                  {/* Order Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg font-semibold text-gray-900">
                          Order #{order.id}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status?.status || 'New')}`}>
                          {getStatusIcon(order.status?.status || 'New')}
                          <span className="ml-1">{order.status?.status || 'New'}</span>
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {formatDate(order.orderTime)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-4 sm:mt-0">
                      <Link
                        to={`/orders/${order.id}`}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Link>
                      {order.status?.status === 'OnDelivery' && (
                        <Link
                          to={`/orders/${order.id}`}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-gradient-to-r from-orange-500 to-red-500 hover:opacity-90"
                        >
                          <MapPin className="h-4 w-4 mr-1" />
                          Track Order
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Order Content */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Restaurant Info */}
                    <div className="lg:col-span-2">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0">
                          {order.shop?.image && (
                            <img
                              src={order.shop.image}
                              alt={order.shop?.name || 'Shop'}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{order.shop?.name || 'Restaurant'}</h3>
                          <p className="text-sm text-gray-600 mb-2">{order.shop?.address || ''}</p>
                          <div className="space-y-1">
                            {order.orderMeals?.map((orderMeal) => (
                              <div key={orderMeal.meal?.id} className="flex items-center justify-between text-sm">
                                <span className="text-gray-700">
                                  {orderMeal.quantity}x {orderMeal.meal?.name || 'Item'}
                                </span>
                                <span className="text-gray-600">
                                  ${((orderMeal.meal?.price || 0) * orderMeal.quantity).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div className="text-right">
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Subtotal:</span>
                          <span>${order.totalPrice}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Delivery:</span>
                          <span>$5.00</span>
                        </div>
                        <div className="border-t pt-2 mt-2">
                          <div className="flex justify-between font-semibold">
                            <span>Total:</span>
                            <span className="text-lg">${(order.totalPrice + 5).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span className="truncate">{order.address}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="h-4 w-4 mr-1" />
                          <span>{order.paymentMethod?.method || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Man Info (if on delivery) */}
                  {order.status?.status === 'OnDelivery' && order.deliveryMan && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                            <Truck className="h-5 w-5 text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {order.deliveryMan.firstName} {order.deliveryMan.lastName}
                            </p>
                            <p className="text-sm text-gray-600">Delivery Partner</p>
                          </div>
                        </div>
                        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                          <Phone className="h-4 w-4 inline mr-1" />
                          Contact
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Order Timeline */}
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Order placed</span>
                      <span>{formatDate(order.orderTime)}</span>
                    </div>
                    {order.startPreparationTime && (
                      <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                        <span>Preparation started</span>
                        <span>{formatDate(order.startPreparationTime)}</span>
                      </div>
                    )}
                    {order.deliveredAt && (
                      <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                        <span>Delivered</span>
                        <span>{formatDate(order.deliveredAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
