const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { protect, restrictTo } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Customer routes
router.post('/', orderController.createOrder);
router.get('/my-orders', orderController.getCustomerOrders);
router.get('/:orderId/track', orderController.trackOrder);

// Shop employee routes
router.get('/shop/:shopId', restrictTo('manager', 'chief', 'chaser'), orderController.getShopOrders);
router.patch('/:orderId/status', restrictTo('manager', 'chief', 'chaser'), orderController.updateOrderStatus);

// Get single order (for customers and shop employees)
router.get('/:orderId', orderController.getOrder);

module.exports = router;
