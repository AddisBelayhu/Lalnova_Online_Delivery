const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const { protect } = require('../middleware/auth');
const AppError = require('../utils/AppError');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/payments/create-intent
// Creates a PaymentIntent for the given amount (in cents)
router.post('/create-intent', protect, async (req, res, next) => {
  try {
    const { amount } = req.body; // amount in dollars from client

    if (!amount || amount <= 0) {
      return next(new AppError('Invalid amount', 400));
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe uses cents
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: {
        customerId: String(req.user.id),
      },
    });

    res.json({
      status: 'success',
      data: {
        clientSecret: paymentIntent.client_secret,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/payments/config — returns publishable key to client
router.get('/config', (req, res) => {
  res.json({
    status: 'success',
    data: {
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    },
  });
});

module.exports = router;
