import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Clock, 
  MapPin,
  CreditCard,
  Banknote
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCartContext } from '../context/CartContext';
import { orderAPI } from '../services/api';
import { analytics } from '../utils/analytics';
import toast from 'react-hot-toast';

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { 
    cartItems, 
    cartCount, 
    cartTotal, 
    addToCart, 
    removeFromCart, 
    removeFromCartCompletely,
    clearCart 
  } = useCartContext();
  
  const [orderType, setOrderType] = useState('NOW');
  const [scheduledTime, setScheduledTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [address, setAddress] = useState(user?.address || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryFee = 5.00;
  const tax = cartTotal * 0.1;
  const finalTotal = cartTotal + deliveryFee + tax;

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    if (!address.trim()) {
      toast.error('Please enter your delivery address');
      return;
    }

    if (orderType === 'AT' && !scheduledTime) {
      toast.error('Please select a scheduled time');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        shopId: cartItems[0].shopId,
        items: cartItems.map(item => ({
          mealId: item.id,
          quantity: item.quantity
        })),
        orderType,
        scheduledTime: orderType === 'AT' ? scheduledTime : undefined,
        paymentMethod,
        address
      };

      const response = await orderAPI.createOrder(orderData);
      
      // Track order
      analytics.trackOrderPlaced(response.data.id, finalTotal, cartCount);
      
      // Clear cart
      clearCart();
      
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (error) {
      console.error('Order creation failed:', error);
      toast.error(error.response?.data?.message || 'Failed to create order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartCount === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
            <ShoppingCart className="h-12 w-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">Add some delicious food to get started!</p>
          <Link
            to="/shops"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700"
          >
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Your Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="space-y-6">
                {cartItems.map((item) => {
                  const price = item.price - item.discountValue;
                  
                  return (
                    <div key={item.id} className="flex items-center space-x-4 pb-6 border-b last:border-0">
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0">
                        <img
                          src="/api/placeholder/80/80"
                          alt={item.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-600">{item.shopName}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div>
                            <span className="font-semibold">${price}</span>
                            {item.discountValue > 0 && (
                              <span className="ml-2 text-sm text-gray-500 line-through">
                                ${item.price}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="font-medium w-8 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => addToCart(item)}
                              className="p-1 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => removeFromCartCompletely(item.id)}
                              className="p-1 rounded-full bg-red-100 hover:bg-red-200 text-red-600 ml-2"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${cartTotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-medium">$5.00</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">${(cartTotal * 0.1).toFixed(2)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="text-xl font-bold text-primary-600">
                      ${(cartTotal + 5 + (cartTotal * 0.1)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order Type */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Order Type</h3>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="NOW"
                      checked={orderType === 'NOW'}
                      onChange={(e) => setOrderType(e.target.value)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm">Order Now (30-45 min)</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="AT"
                      checked={orderType === 'AT'}
                      onChange={(e) => setOrderType(e.target.value)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm">Schedule for later</span>
                  </label>
                </div>
                
                {orderType === 'AT' && (
                  <input
                    type="datetime-local"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="mt-3 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                )}
              </div>

              {/* Payment Method */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Payment Method</h3>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="Cash"
                      checked={paymentMethod === 'Cash'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                    />
                    <Banknote className="h-4 w-4 ml-2 text-gray-600" />
                    <span className="ml-2 text-sm">Cash on Delivery</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="CreditCard"
                      checked={paymentMethod === 'CreditCard'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                    />
                    <CreditCard className="h-4 w-4 ml-2 text-gray-600" />
                    <span className="ml-2 text-sm">Credit Card</span>
                  </label>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Delivery Address</h3>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your delivery address"
                    rows={3}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Placing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By placing this order, you agree to our Terms of Service
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
