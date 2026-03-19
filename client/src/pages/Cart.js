import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Plus, Minus, Trash2, MapPin, CreditCard, Banknote, Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCartContext } from '../context/CartContext';
import { orderAPI } from '../services/api';
import { analytics } from '../utils/analytics';
import MapPicker from '../components/MapPicker';
import StripeCheckout from '../components/StripeCheckout';
import toast from 'react-hot-toast';

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { cartItems, cartCount, cartTotal, addToCart, removeFromCart, removeFromCartCompletely, clearCart } = useCartContext();

  const [orderType, setOrderType] = useState('NOW');
  const [scheduledTime, setScheduledTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [address, setAddress] = useState(user?.address || '');
  const [location, setLocation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Stripe: incremented to trigger payment intent creation
  const [stripeTrigger, setStripeTrigger] = useState(0);

  const deliveryFee = 5.00;
  const tax = cartTotal * 0.1;
  const finalTotal = cartTotal + deliveryFee + tax;

  const buildOrderData = (stripePaymentId = null) => ({
    shopId: cartItems[0].shopId,
    items: cartItems.map(item => ({ mealId: item.id, quantity: item.quantity })),
    orderType,
    scheduledTime: orderType === 'AT' ? scheduledTime : undefined,
    paymentMethod,
    address: location?.address || address,
    latitude: location?.lat,
    longitude: location?.lng,
    ...(stripePaymentId && { stripePaymentId }),
  });

  const validate = () => {
    if (!location) { toast.error('Please select your delivery location on the map'); return false; }
    if (orderType === 'AT' && !scheduledTime) { toast.error('Please select a scheduled time'); return false; }
    return true;
  };

  // Cash flow — direct order creation
  const handleCashCheckout = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const response = await orderAPI.createOrder(buildOrderData());
      analytics.trackOrderPlaced(response.data.id, finalTotal, cartCount);
      clearCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Card flow — trigger Stripe, then create order after payment succeeds
  const handleCardCheckout = () => {
    if (!validate()) return;
    setStripeTrigger(t => t + 1); // opens Stripe form
  };

  // Called by StripeCheckout after payment succeeds
  const handlePaymentSuccess = async (stripePaymentId) => {
    setIsSubmitting(true);
    try {
      const response = await orderAPI.createOrder(buildOrderData(stripePaymentId));
      analytics.trackOrderPlaced(response.data.id, finalTotal, cartCount);
      clearCart();
      toast.success('Payment successful! Order placed.');
      navigate('/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment succeeded but order failed. Contact support.');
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
          <Link to="/" className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-xl hover:opacity-90 font-medium">
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

        {/* Row 1: Cart items + Order summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="space-y-5">
                {cartItems.map((item) => {
                  const price = item.price - (item.discountValue || 0);
                  return (
                    <div key={item.id} className="flex items-center gap-4 pb-5 border-b last:border-0">
                      <div className="w-20 h-20 bg-gray-100 rounded-xl flex-shrink-0 overflow-hidden">
                        <img src={item.image || 'https://via.placeholder.com/80'} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <div className="flex items-center justify-between mt-2">
                          <div>
                            <span className="font-bold text-gray-900">${price.toFixed(2)}</span>
                            {item.discountValue > 0 && (
                              <span className="ml-2 text-sm text-gray-400 line-through">${item.price}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => removeFromCart(item.id)} className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-semibold w-6 text-center">{item.quantity}</span>
                            <button onClick={() => addToCart(item)} className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-600 flex items-center justify-center">
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => removeFromCartCompletely(item.id)} className="w-7 h-7 rounded-full bg-red-100 hover:bg-red-200 text-red-600 flex items-center justify-center ml-1">
                              <Trash2 className="h-3.5 w-3.5" />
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

          {/* Order Summary + Options */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium">${cartTotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Delivery Fee</span><span className="font-medium">$5.00</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Tax (10%)</span><span className="font-medium">${tax.toFixed(2)}</span></div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-bold text-orange-600">${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Order Type */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Order Type</p>
                <div className="space-y-1.5">
                  {[['NOW', 'Order Now (30–45 min)'], ['AT', 'Schedule for later']].map(([val, label]) => (
                    <label key={val} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" value={val} checked={orderType === val} onChange={e => setOrderType(e.target.value)} className="h-4 w-4 text-orange-500" />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
                {orderType === 'AT' && (
                  <input type="datetime-local" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)}
                    className="mt-2 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    min={new Date().toISOString().slice(0, 16)} />
                )}
              </div>

              {/* Payment Method */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Payment Method</p>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="Cash" checked={paymentMethod === 'Cash'} onChange={e => { setPaymentMethod(e.target.value); setStripeTrigger(0); }} className="h-4 w-4 text-orange-500" />
                    <Banknote className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">Cash on Delivery</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="CreditCard" checked={paymentMethod === 'CreditCard'} onChange={e => { setPaymentMethod(e.target.value); setStripeTrigger(0); }} className="h-4 w-4 text-orange-500" />
                    <CreditCard className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">Credit Card (Stripe)</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Map */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-orange-500" /> Delivery Location
          </h2>
          <MapPicker onLocationSelect={(loc) => { setLocation(loc); setAddress(loc.address); }} />
        </div>

        {/* Row 3: Place Order / Stripe */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          {!location && (
            <p className="text-sm text-orange-600 text-center mb-3">Please select your delivery location on the map above</p>
          )}

          {paymentMethod === 'Cash' ? (
            /* ── Cash flow ── */
            <>
              <button
                onClick={handleCashCheckout}
                disabled={isSubmitting || !location}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-semibold text-base"
              >
                {isSubmitting
                  ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />Placing Order...</>
                  : 'Place Order'}
              </button>
              <p className="text-xs text-gray-400 text-center mt-3">By placing this order, you agree to our Terms of Service</p>
            </>
          ) : (
            /* ── Card flow ── */
            <div className="space-y-4">
              {/* Test card hint */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700 space-y-0.5">
                <p className="font-semibold">Test Mode — use these card details:</p>
                <p>Card number: <span className="font-mono font-bold">4242 4242 4242 4242</span></p>
                <p>Expiry: any future date &nbsp;·&nbsp; CVV: any 3 digits &nbsp;·&nbsp; ZIP: any 5 digits</p>
              </div>

              {/* Show Stripe form only after clicking "Proceed to Pay" */}
              {!stripeTrigger ? (
                <button
                  onClick={handleCardCheckout}
                  disabled={!location}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold text-base"
                >
                  <Lock className="h-4 w-4" /> Proceed to Pay ${finalTotal.toFixed(2)}
                </button>
              ) : (
                <StripeCheckout
                  finalTotal={finalTotal}
                  trigger={stripeTrigger}
                  onSuccess={handlePaymentSuccess}
                  isSubmitting={isSubmitting}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
