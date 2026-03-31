const { PrismaClient } = require('@prisma/client');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

class ShopController {
  // Get all shops (for customers)
  async getShops(req, res, next) {
    try {
      const { categoryId, areaId, search } = req.query;
      
      const where = { isActive: true };
      
      if (categoryId) {
        where.categoryId = parseInt(categoryId);
      }
      
      if (areaId) {
        where.areaId = parseInt(areaId);
      }
      
      if (search) {
        where.name = {
          contains: search,
          mode: 'insensitive'
        };
      }

      const shops = await prisma.shop.findMany({
        where,
        include: {
          category: true,
          area: {
            include: { city: true }
          },
          meals: {
            where: { isAvailable: true },
            take: 5,
            orderBy: { rankCounter: 'desc' }
          }
        },
        orderBy: { name: 'asc' }
      });

      res.json({
        status: 'success',
        data: shops
      });
    } catch (error) {
      logger.error('Get shops error:', error);
      next(error);
    }
  }

  // Get single shop with menu
  async getShop(req, res, next) {
    try {
      const { shopId } = req.params;

      const shop = await prisma.shop.findUnique({
        where: { 
          id: parseInt(shopId),
          isActive: true
        },
        include: {
          category: true,
          area: {
            include: { city: true }
          },
          meals: {
            include: {
              foodCategory: true,
              menuCategory: true,
              reviews: {
                select: {
                  rating: true,
                  comment: true,
                  customer: {
                    select: {
                      firstName: true,
                      lastName: true
                    }
                  }
                },
                orderBy: { createdAt: 'desc' },
                take: 10
              }
            },
            orderBy: { name: 'asc' }
          },
          services: {
            include: { service: true }
          }
        }
      });

      if (!shop) {
        return next(new AppError('Shop not found', 404));
      }

      res.json({
        status: 'success',
        data: shop
      });
    } catch (error) {
      logger.error('Get shop error:', error);
      next(error);
    }
  }

  // Get shop categories
  async getShopCategories(req, res, next) {
    try {
      const categories = await prisma.shopCategory.findMany({
        include: {
          _count: {
            select: { shops: true }
          }
        },
        orderBy: { name: 'asc' }
      });

      res.json({
        status: 'success',
        data: categories
      });
    } catch (error) {
      logger.error('Get shop categories error:', error);
      next(error);
    }
  }

  // Get cities and areas
  async getCities(req, res, next) {
    try {
      const cities = await prisma.city.findMany({
        include: {
          areas: {
            orderBy: { name: 'asc' }
          }
        },
        orderBy: { name: 'asc' }
      });

      res.json({
        status: 'success',
        data: cities
      });
    } catch (error) {
      logger.error('Get cities error:', error);
      next(error);
    }
  }

  // Create shop (for system admin)
  async createShop(req, res, next) {
    try {
      const { name, email, phone, address, areaId, categoryId, ...shopData } = req.body;

      // Check if shop exists
      const existingShop = await prisma.shop.findFirst({
        where: {
          OR: [
            { email },
            { phone }
          ]
        }
      });

      if (existingShop) {
        return next(new AppError('Shop with this email or phone already exists', 400));
      }

      const shop = await prisma.shop.create({
        data: {
          name,
          email,
          phone,
          address,
          areaId: parseInt(areaId),
          categoryId: parseInt(categoryId),
          ...shopData
        },
        include: {
          category: true,
          area: {
            include: { city: true }
          }
        }
      });

      res.status(201).json({
        status: 'success',
        data: shop
      });
    } catch (error) {
      logger.error('Create shop error:', error);
      next(error);
    }
  }

  // Update shop (for manager)
  async updateShop(req, res, next) {
    try {
      const { shopId } = req.params;
      const { areaId, categoryId, ...updateData } = req.body;

      // Check if user is manager of this shop
      const userRole = req.user.jobTitle?.title?.toLowerCase();
      if (userRole === 'manager' && req.user.shopId !== parseInt(shopId)) {
        return next(new AppError('You can only update your own shop', 403));
      }

      const shop = await prisma.shop.update({
        where: { id: parseInt(shopId) },
        data: {
          ...updateData,
          ...(areaId && { areaId: parseInt(areaId) }),
          ...(categoryId && { categoryId: parseInt(categoryId) })
        },
        include: {
          category: true,
          area: {
            include: { city: true }
          }
        }
      });

      res.json({
        status: 'success',
        data: shop
      });
    } catch (error) {
      logger.error('Update shop error:', error);
      next(error);
    }
  }

  // Get shop meals
  async getShopMeals(req, res, next) {
    try {
      const { shopId } = req.params;
      const { categoryId, menuCategoryId } = req.query;

      const where = { shopId: parseInt(shopId) };
      
      // Only show available meals to customers; employees see all
      const isEmployee = req.user && req.user.role !== 'customer';
      if (!isEmployee) {
        where.isAvailable = true;
      }
      
      if (categoryId) {
        where.foodCategoryId = parseInt(categoryId);
      }
      
      if (menuCategoryId) {
        where.menuCategoryId = parseInt(menuCategoryId);
      }

      const meals = await prisma.meal.findMany({
        where,
        include: {
          foodCategory: true,
          menuCategory: true,
          reviews: {
            select: { rating: true }
          }
        },
        orderBy: { name: 'asc' }
      });

      // Calculate average rating for each meal
      const mealsWithRating = meals.map(meal => {
        const avgRating = meal.reviews.length > 0
          ? meal.reviews.reduce((sum, review) => sum + review.rating, 0) / meal.reviews.length
          : 0;
        
        return {
          ...meal,
          averageRating: parseFloat(avgRating.toFixed(1)),
          reviewCount: meal.reviews.length
        };
      });

      res.json({
        status: 'success',
        data: mealsWithRating
      });
    } catch (error) {
      logger.error('Get shop meals error:', error);
      next(error);
    }
  }

  // Add meal to shop (for manager/chief)
  async addMeal(req, res, next) {
    try {
      const { shopId } = req.params;
      const { name, description, price, foodCategoryId, menuCategoryId, ...mealData } = req.body;

      // Check if user is manager or chief of this shop
      const userRole = req.user.jobTitle?.title?.toLowerCase();
      if (!['manager', 'chief'].includes(userRole)) {
        return next(new AppError('You do not have permission to add meals', 403));
      }

      const meal = await prisma.meal.create({
        data: {
          name,
          description,
          price: parseFloat(price),
          foodCategoryId: parseInt(foodCategoryId),
          menuCategoryId: parseInt(menuCategoryId),
          shopId: parseInt(shopId),
          ...mealData
        },
        include: {
          foodCategory: true,
          menuCategory: true
        }
      });

      res.status(201).json({
        status: 'success',
        data: meal
      });
    } catch (error) {
      logger.error('Add meal error:', error);
      next(error);
    }
  }

  // Update meal (for manager/chief)
  async updateMeal(req, res, next) {
    try {
      const { shopId, mealId } = req.params;
      const { foodCategoryId, menuCategoryId, ...updateData } = req.body;

      // Check if user is manager or chief of this shop
      const userRole = req.user.jobTitle?.title?.toLowerCase();
      if (!['manager', 'chief'].includes(userRole)) {
        return next(new AppError('You do not have permission to update meals', 403));
      }

      // Verify meal belongs to this shop
      const meal = await prisma.meal.findFirst({
        where: {
          id: parseInt(mealId),
          shopId: parseInt(shopId)
        }
      });

      if (!meal) {
        return next(new AppError('Meal not found in this shop', 404));
      }

      const updatedMeal = await prisma.meal.update({
        where: { id: parseInt(mealId) },
        data: {
          ...updateData,
          ...(foodCategoryId && { foodCategoryId: parseInt(foodCategoryId) }),
          ...(menuCategoryId && { menuCategoryId: parseInt(menuCategoryId) })
        },
        include: {
          foodCategory: true,
          menuCategory: true
        }
      });

      res.json({
        status: 'success',
        data: updatedMeal
      });
    } catch (error) {
      logger.error('Update meal error:', error);
      next(error);
    }
  }

  // Delete meal (for manager/chief)
  async deleteMeal(req, res, next) {
    try {
      const { shopId, mealId } = req.params;

      const userRole = req.user.jobTitle?.title?.toLowerCase();
      if (!['manager', 'chief'].includes(userRole)) {
        return next(new AppError('You do not have permission to delete meals', 403));
      }

      const meal = await prisma.meal.findFirst({
        where: { id: parseInt(mealId), shopId: parseInt(shopId) }
      });

      if (!meal) {
        return next(new AppError('Meal not found in this shop', 404));
      }

      await prisma.meal.delete({ where: { id: parseInt(mealId) } });

      res.json({ status: 'success', message: 'Meal deleted successfully' });
    } catch (error) {
      logger.error('Delete meal error:', error);
      next(error);
    }
  }
}

module.exports = new ShopController();
