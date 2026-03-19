import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { paymentAPI } from '../services/api';
import { Lock } from 'lucide-react';

// Lazy-load Stripe — only initialised when component mounts
let stripePromise = null;
const getStripe = async () => {
  if (!stripePromise) {
    const res = await paymentAPI.getConfig();
    stripePromise = loadStripe(res.data.data.publishableKey);
  }
  return stripePromise;
};

// Inner form — must be inside <Elements>
function CheckoutForm({ onSuccess, isSubmitting, finalTotal }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handlePay = async () => {
    if (!stripe || !elements) return;
    if (!agreed) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }
    setError('');
    setProcessing(true);

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', // don't redirect for card payments
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      onSuccess(paymentIntent.id);
    } else {
      setError('Payment was not completed. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <PaymentElement
        options={{
          layout: 'tabs',
          fields: { billingDetails: { name: 'auto' } },
        }}
      />
      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-xl">{error}</p>
      )}
      {/* Terms agreement */}
      <label className="flex items-start gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={agreed}
          onChange={e => { setAgreed(e.target.checked); if (e.target.checked) setError(''); }}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-orange-500 cursor-pointer flex-shrink-0"
        />
        <span className="text-xs text-gray-600 leading-relaxed">
          I agree to the{' '}
          <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline font-medium">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline font-medium">
            Privacy Policy
          </a>
          . I understand that my payment will be processed securely by Stripe.
        </span>
      </label>
      <button
        type="button"
        onClick={handlePay}
        disabled={!stripe || processing || isSubmitting || !agreed}
        className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold text-base"
      >
        {processing || isSubmitting ? (
          <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />{isSubmitting ? 'Placing Order...' : 'Processing...'}</>
        ) : (
          <><Lock className="h-4 w-4" /> Pay ${finalTotal.toFixed(2)}</>
        )}
      </button>
      <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1">
        <Lock className="h-3 w-3" /> Secured by Stripe · Test mode
      </p>
    </div>
  );
}

// Outer wrapper — fetches clientSecret and initialises Elements
export default function StripeCheckout({ finalTotal, onSuccess, isSubmitting, trigger }) {
  const [clientSecret, setClientSecret] = useState('');
  const [stripe, setStripe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // When trigger changes (user clicked Pay), create the intent
  useEffect(() => {
    if (!trigger) return;
    setLoading(true);
    setError('');

    Promise.all([
      paymentAPI.createIntent(finalTotal),
      getStripe(),
    ])
      .then(([res, stripeInstance]) => {
        setClientSecret(res.data.data.clientSecret);
        setStripe(stripeInstance);
      })
      .catch((err) => {
        console.error('Stripe init error:', err);
        setError(`Could not initialise payment: ${err?.response?.data?.message || err?.message || 'Check your Stripe keys and restart the server.'}`);
      })
      .finally(() => setLoading(false));
  }, [trigger, finalTotal]);

  if (!trigger) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 gap-2 text-gray-500 text-sm">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500" />
        Initialising payment...
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-xl">{error}</p>;
  }

  if (!clientSecret || !stripe) return null;

  return (
    <Elements
      stripe={stripe}
      options={{
        clientSecret,
        appearance: {
          theme: 'stripe',
          variables: {
            colorPrimary: '#f97316',
            borderRadius: '12px',
            fontFamily: 'Inter, system-ui, sans-serif',
          },
        },
      }}
    >
      <CheckoutForm
        onSuccess={onSuccess}
        isSubmitting={isSubmitting}
        finalTotal={finalTotal}
      />
    </Elements>
  );
}
