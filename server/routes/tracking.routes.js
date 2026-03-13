const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/tracking.controller');
const { protect, restrictTo } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Delivery man routes
router.post('/orders/:orderId', restrictTo('delivery man'), trackingController.addTrackingPoint);
router.get('/orders/:orderId', trackingController.getOrderTracking);
router.get('/active-deliveries', restrictTo('delivery man'), trackingController.getActiveDeliveries);
router.get('/route', restrictTo('delivery man'), trackingController.getDeliveryRoute);

// Customer routes
router.get('/orders/:orderId/location', restrictTo('customer'), trackingController.getDeliveryManLocation);

module.exports = router;
