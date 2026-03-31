const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shop.controller');
const { protect, restrictTo } = require('../middleware/auth');

// Optional auth middleware — attaches user if token present, but doesn't block
const optionalAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

// Public routes (no auth required for browsing)
router.get('/', shopController.getShops);
router.get('/categories', shopController.getShopCategories);
router.get('/cities', shopController.getCities);
router.get('/:shopId', shopController.getShop);
router.get('/:shopId/meals', optionalAuth, shopController.getShopMeals);

// Protected routes
router.use(protect);

// Shop management routes
router.post('/', restrictTo('admin'), shopController.createShop);
router.patch('/:shopId', restrictTo('manager'), shopController.updateShop);
router.post('/:shopId/meals', restrictTo('manager', 'chief'), shopController.addMeal);
router.patch('/:shopId/meals/:mealId', restrictTo('manager', 'chief'), shopController.updateMeal);
router.delete('/:shopId/meals/:mealId', restrictTo('manager', 'chief'), shopController.deleteMeal);

module.exports = router;
