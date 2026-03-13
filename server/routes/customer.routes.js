const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Profile routes
router.get('/profile', customerController.getProfile);
router.patch('/profile', customerController.updateProfile);

// Favorites routes
router.get('/favorites', customerController.getFavorites);
router.post('/favorites', customerController.addToFavorites);
router.delete('/favorites/:mealId', customerController.removeFromFavorites);

// Reviews routes
router.post('/reviews', customerController.addReview);
router.get('/reviews', customerController.getReviews);

// Search routes
router.get('/search/meals', customerController.searchMeals);

module.exports = router;
