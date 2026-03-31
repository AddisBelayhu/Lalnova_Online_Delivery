const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employee.controller');
const { protect, restrictTo } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Job titles routes (public for authenticated users)
router.get('/job-titles', employeeController.getJobTitles);

// Shop management routes (for managers)
router.get('/shop/:shopId', restrictTo('manager'), employeeController.getShopEmployees);
router.post('/shop/:shopId', restrictTo('manager'), employeeController.addEmployee);
router.patch('/shop/:shopId/:employeeId', restrictTo('manager'), employeeController.updateEmployee);
router.delete('/shop/:shopId/:employeeId', restrictTo('manager'), employeeController.deleteEmployee);

// Delivery man routes
router.get('/delivery/orders', restrictTo('delivery man', 'chaser'), employeeController.getDeliveryManOrders);
router.patch('/delivery/orders/:orderId/status', restrictTo('delivery man', 'chaser'), employeeController.updateDeliveryStatus);

module.exports = router;
