const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/register/customer', authController.registerCustomer);
router.post('/register/employee', authController.registerEmployee);
router.post('/login/customer', authController.loginCustomer);
router.post('/login/employee', authController.loginEmployee);

// Protected routes
router.use(protect);
router.get('/me', authController.getMe);
router.post('/logout', authController.logout);

module.exports = router;
