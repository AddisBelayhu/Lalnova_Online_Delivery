import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle,
  MapPin, 
  Phone, 
  Truck,
  CreditCard,
  Banknote,
  User,
  Store,
  ArrowLeft
} from 'lucide-react';
import { orderAPI } from '../services/api';

const OrderDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('details');

  const { data: order, isLoading } = useQuery(
    ['order', id],
    () => orderAPI.getOrder(id),
    { enabled: !!id }
  );

  const { data: tracking } = useQuery(
    ['orderTracking', id],
    () => orderAPI.trackOrder(id),
    { enabled: !!id }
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
        return <Package className="h-5 w-5" />;
      case 'InKitchen':
      case 'Cooking':
        return <Clock className="h-5 w-5" />;
      case 'Packaging':
        return <Package className="h-5 w-5" />;
      case 'OnDelivery':
        return <Truck className="h-5 w-5" />;
      case 'Delivered':
        return <CheckCircle className="h-5 w-5" />;
      case 'NotDelivered':
        return <XCircle className="h-5 w-5" />;
      default:
        return <Package className="h-5 w-5" />;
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="h-4 bg-gray-300 rounded w-1/3 mb-4"></div>
              <div className="h-3 bg-gray-300 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-300 rounded w-1/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
          <Link to="/orders" className="text-primary-600 hover:text-primary-700">
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/orders"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Order #{order.data.id}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDate(order.data.orderTime)}
              </p>
            </div>
            <div className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium ${getStatusColor(order.data.status.status)}`}>
              {getStatusIcon(order.data.status.status)}
              <span className="ml-2">{order.data.status.status}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {['details', 'tracking'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-6 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab === 'details' ? 'Order Details' : 'Tracking'}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'details' && (
              <div className="space-y-6">
                {/* Restaurant Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Restaurant</h3>
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0">
                      <img
                        src={order.data.shop.image || '/api/placeholder/64/64'}
                        alt={order.data.shop.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{order.data.shop.name}</h4>
                      <p className="text-gray-600">{order.data.shop.address}</p>
                      <p className="text-gray-600">{order.data.shop.phone}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h3>
                  <div className="space-y-3">
                    {order.data.orderMeals.map((orderMeal) => (
                      <div key={orderMeal.meal.id} className="flex items-center justify-between py-3 border-b">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-lg">
                            <img
                              src={orderMeal.meal.image || '/api/placeholder/48/48'}
                              alt={orderMeal.meal.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{orderMeal.meal.name}</h4>
                            <p className="text-sm text-gray-600">{orderMeal.meal.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{orderMeal.quantity}x</p>
                          <p className="text-gray-600">
                            ${(orderMeal.meal.price * orderMeal.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal</span>
                        <span>${order.data.totalPrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Delivery Fee</span>
                        <span>$5.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax</span>
                        <span>${(order.data.totalPrice * 0.1).toFixed(2)}</span>
                      </div>
                      <div className="border-t pt-2 mt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total</span>
                          <span className="text-lg">${(order.data.totalPrice + 5 + (order.data.totalPrice * 0.1)).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Delivery Address</h4>
                      <div className="flex items-start gap-2 text-gray-600">
                        <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0" />
                        <span>{order.data.address}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Payment Method</h4>
                      <div className="flex items-center gap-2 text-gray-600">
                        {order.data.paymentMethod.method === 'Cash' ? (
                          <Banknote className="h-5 w-5" />
                        ) : (
                          <CreditCard className="h-5 w-5" />
                        )}
                        <span>{order.data.paymentMethod.method}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Man Info */}
                {order.data.deliveryMan && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Partner</h3>
                    <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                          <Truck className="h-6 w-6 text-primary-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {order.data.deliveryMan.firstName} {order.data.deliveryMan.lastName}
                          </h4>
                          <p className="text-sm text-gray-600">Delivery Partner</p>
                        </div>
                      </div>
                      <button className="text-primary-600 hover:text-primary-700 font-medium">
                        <Phone className="h-4 w-4 inline mr-1" />
                        Contact
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tracking' && (
              <div className="space-y-6">
                {/* Status Timeline */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
                  <div className="space-y-4">
                    {[
                      { status: 'New', label: 'Order Placed', time: order.data.orderTime },
                      { status: 'InKitchen', label: 'Order Confirmed', time: order.data.startPreparationTime },
                      { status: 'Cooking', label: 'Preparing', time: order.data.startPreparationTime },
                      { status: 'Packaging', label: 'Ready for Pickup', time: null },
                      { status: 'OnDelivery', label: 'Out for Delivery', time: null },
                      { status: 'Delivered', label: 'Delivered', time: order.data.deliveredAt }
                    ].map((step, index) => {
                      const isCompleted = step.status === order.data.status.status || 
                        ['Delivered', 'OnDelivery'].includes(order.data.status.status) && 
                        ['Delivered', 'OnDelivery', 'Packaging', 'Cooking', 'InKitchen', 'New'].includes(step.status);
                      
                      return (
                        <div key={step.status} className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isCompleted ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-400'
                          }`}>
                            {getStatusIcon(step.status)}
                          </div>
                          <div className="flex-1">
                            <h4 className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                              {step.label}
                            </h4>
                            {step.time && (
                              <p className="text-sm text-gray-600">
                                {formatDate(step.time)}
                              </p>
                            )}
                          </div>
                          {index < 5 && (
                            <div className={`w-0.5 h-8 ${isCompleted ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Tracking */}
                {order.data.status.status === 'OnDelivery' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Tracking</h3>
                    <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Truck className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600">Live tracking map would be displayed here</p>
                        <p className="text-sm text-gray-500">Integration with mapping service required</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tracking History */}
                {tracking?.data?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Tracking History</h3>
                    <div className="space-y-3">
                      {tracking.data.map((point, index) => (
                        <div key={index} className="flex items-center gap-3 text-sm">
                          <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                          <div>
                            <p className="text-gray-600">
                              Location updated at {formatDate(point.timestamp)}
                            </p>
                            <p className="text-gray-500">
                              Lat: {point.latitude.toFixed(6)}, Lng: {point.longitude.toFixed(6)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
