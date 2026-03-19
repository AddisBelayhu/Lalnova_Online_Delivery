import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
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
  ArrowLeft,
  Star
} from 'lucide-react';
import { orderAPI, customerAPI } from '../services/api';
import toast from 'react-hot-toast';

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

  // API response is wrapped: axios → body → data field
  const orderData = order?.data?.data;

  // Review state
  const qc = useQueryClient();
  const [reviewMealId, setReviewMealId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const submitReview = useMutation(
    (data) => customerAPI.addReview(data),
    {
      onSuccess: () => {
        toast.success('Review submitted!');
        setReviewMealId(null);
        setReviewComment('');
        setReviewRating(5);
        qc.invalidateQueries('customerReviews');
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Could not submit review'),
    }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return 'bg-red-100 text-red-800';
      case 'InKitchen': return 'bg-orange-100 text-orange-800';
      case 'Cooking': return 'bg-yellow-100 text-yellow-800';
      case 'Packaging': return 'bg-blue-100 text-blue-800';
      case 'OnDelivery': return 'bg-purple-100 text-purple-800';
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'NotDelivered': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'New': return <Package className="h-5 w-5" />;
      case 'InKitchen':
      case 'Cooking': return <Clock className="h-5 w-5" />;
      case 'Packaging': return <Package className="h-5 w-5" />;
      case 'OnDelivery': return <Truck className="h-5 w-5" />;
      case 'Delivered': return <CheckCircle className="h-5 w-5" />;
      case 'NotDelivered': return <XCircle className="h-5 w-5" />;
      default: return <Package className="h-5 w-5" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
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

  if (!orderData) {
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

  const currentStatus = orderData?.status?.status;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/orders" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Order #{orderData?.id}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDate(orderData?.orderTime)}
              </p>
            </div>
            {currentStatus && (
              <div className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium ${getStatusColor(currentStatus)}`}>
                {getStatusIcon(currentStatus)}
                <span className="ml-2">{currentStatus}</span>
              </div>
            )}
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

          <div className="p-6">
            {activeTab === 'details' && (
              <div className="space-y-6">
                {/* Restaurant Info */}
                {orderData?.shop && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Restaurant</h3>
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0">
                        <img
                          src={orderData.shop.image || '/api/placeholder/64/64'}
                          alt={orderData.shop.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{orderData.shop.name}</h4>
                        <p className="text-gray-600">{orderData.shop.address}</p>
                        <p className="text-gray-600">{orderData.shop.phone}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Items */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h3>
                  <div className="space-y-3">
                    {orderData?.orderMeals?.map((orderMeal, idx) => (
                      <div key={orderMeal.meal?.id ?? idx} className="flex items-center justify-between py-3 border-b">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-lg">
                            <img
                              src={orderMeal.meal?.image || '/api/placeholder/48/48'}
                              alt={orderMeal.meal?.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{orderMeal.meal?.name}</h4>
                            <p className="text-sm text-gray-600">{orderMeal.meal?.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{orderMeal.quantity}x</p>
                          <p className="text-gray-600">
                            ${((orderMeal.meal?.price ?? 0) * orderMeal.quantity).toFixed(2)}
                          </p>
                          {currentStatus === 'Delivered' && (
                            <button
                              onClick={() => setReviewMealId(reviewMealId === orderMeal.meal?.id ? null : orderMeal.meal?.id)}
                              className="text-xs text-orange-500 hover:text-orange-600 font-medium mt-1 flex items-center gap-0.5"
                            >
                              <Star className="h-3 w-3" /> Rate
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Inline review form */}
                  {reviewMealId && currentStatus === 'Delivered' && (
                    <div className="mt-4 bg-orange-50 rounded-xl p-4 border border-orange-100">
                      <p className="text-sm font-semibold text-gray-800 mb-3">Leave a review</p>
                      <div className="flex items-center gap-1 mb-3">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} onClick={() => setReviewRating(s)}>
                            <Star className={`h-6 w-6 ${s <= reviewRating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={reviewComment}
                        onChange={e => setReviewComment(e.target.value)}
                        placeholder="Share your experience (optional)..."
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none mb-3"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => submitReview.mutate({ mealId: reviewMealId, rating: reviewRating, comment: reviewComment })}
                          disabled={submitReview.isLoading}
                          className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium py-2 rounded-xl hover:opacity-90 disabled:opacity-50"
                        >
                          Submit Review
                        </button>
                        <button
                          onClick={() => setReviewMealId(null)}
                          className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Summary */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal</span>
                        <span>${orderData?.totalPrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Delivery Fee</span>
                        <span>$5.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax</span>
                        <span>${((orderData?.totalPrice ?? 0) * 0.1).toFixed(2)}</span>
                      </div>
                      <div className="border-t pt-2 mt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total</span>
                          <span className="text-lg">
                            ${((orderData?.totalPrice ?? 0) + 5 + ((orderData?.totalPrice ?? 0) * 0.1)).toFixed(2)}
                          </span>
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
                        <span>{orderData?.address}</span>
                      </div>
                    </div>
                    {orderData?.paymentMethod && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Payment Method</h4>
                        <div className="flex items-center gap-2 text-gray-600">
                          {orderData.paymentMethod.method === 'Cash' ? (
                            <Banknote className="h-5 w-5" />
                          ) : (
                            <CreditCard className="h-5 w-5" />
                          )}
                          <span>{orderData.paymentMethod.method}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Man Info */}
                {orderData?.deliveryMan && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Partner</h3>
                    <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                          <Truck className="h-6 w-6 text-primary-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {orderData.deliveryMan.firstName} {orderData.deliveryMan.lastName}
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
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
                  <div className="space-y-4">
                    {[
                      { status: 'New', label: 'Order Placed', time: orderData?.orderTime },
                      { status: 'InKitchen', label: 'Order Confirmed', time: orderData?.startPreparationTime },
                      { status: 'Cooking', label: 'Preparing', time: orderData?.startPreparationTime },
                      { status: 'Packaging', label: 'Ready for Pickup', time: null },
                      { status: 'OnDelivery', label: 'Out for Delivery', time: null },
                      { status: 'Delivered', label: 'Delivered', time: orderData?.deliveredAt }
                    ].map((step, index) => {
                      const statusOrder = ['New', 'InKitchen', 'Cooking', 'Packaging', 'OnDelivery', 'Delivered'];
                      const currentIdx = statusOrder.indexOf(currentStatus);
                      const stepIdx = statusOrder.indexOf(step.status);
                      const isCompleted = stepIdx <= currentIdx;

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
                              <p className="text-sm text-gray-600">{formatDate(step.time)}</p>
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

                {currentStatus === 'OnDelivery' && (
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

                {tracking?.data?.data?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Tracking History</h3>
                    <div className="space-y-3">
                      {tracking.data.data.map((point, index) => (
                        <div key={index} className="flex items-center gap-3 text-sm">
                          <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                          <div>
                            <p className="text-gray-600">
                              Location updated at {formatDate(point.timestamp)}
                            </p>
                            <p className="text-gray-500">
                              Lat: {point.latitude?.toFixed(6)}, Lng: {point.longitude?.toFixed(6)}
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
