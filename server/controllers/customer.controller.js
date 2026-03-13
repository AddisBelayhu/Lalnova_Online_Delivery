const { PrismaClient } = require('@prisma/client');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

class CustomerController {
  // Get customer profile
  async getProfile(req, res, next) {
    try {
      const customerId = req.user.id;

      const customer = await prisma.customer.findUnique({
        where: { id: customerId },
        include: {
          area: {
            include: { city: true }
          },
          favorites: {
            include: {
              meal: {
                include: {
                  shop: {
                    select: {
                      id: true,
                      name: true,
                      image: true
                    }
                  }
                }
              }
            },
            orderBy: { orderedCount: 'desc' },
            take: 20
          },
          reviews: {
            include: {
              meal: {
                select: {
                  id: true,
                  name: true,
                  image: true
                }
              }
            },
            orderBy: { createdAt: 'desc' },
            take: 10
          }
        }
      });

      res.json({
        status: 'success',
        data: customer
      });
    } catch (error) {
      logger.error('Get customer profile error:', error);
      next(error);
    }
  }

  // Update customer profile
  async updateProfile(req, res, next) {
    try {
      const customerId = req.user.id;
      const { areaId, ...updateData } = req.body;

      const customer = await prisma.customer.update({
        where: { id: customerId },
        data: {
          ...updateData,
          ...(areaId && { areaId: parseInt(areaId) })
        },
        include: {
          area: {
            include: { city: true }
          }
        }
      });

      res.json({
        status: 'success',
        data: customer
      });
    } catch (error) {
      logger.error('Update customer profile error:', error);
      next(error);
    }
  }

  // Add to favorites
  async addToFavorites(req, res, next) {
    try {
      const customerId = req.user.id;
      const { mealId } = req.body;

      const favorite = await prisma.favorite.upsert({
        where: {
          customerId_mealId: {
            customerId,
            mealId: parseInt(mealId)
          }
        },
        update: {
          orderedCount: { increment: 1 }
        },
        create: {
          customerId,
          mealId: parseInt(mealId),
          orderedCount: 1
        },
        include: {
          meal: {
            include: {
              shop: {
                select: {
                  id: true,
                  name: true,
                  image: true
                }
              }
            }
          }
        }
      });

      res.status(201).json({
        status: 'success',
        data: favorite
      });
    } catch (error) {
      logger.error('Add to favorites error:', error);
      next(error);
    }
  }

  // Remove from favorites
  async removeFromFavorites(req, res, next) {
    try {
      const customerId = req.user.id;
      const { mealId } = req.params;

      await prisma.favorite.delete({
        where: {
          customerId_mealId: {
            customerId,
            mealId: parseInt(mealId)
          }
        }
      });

      res.json({
        status: 'success',
        message: 'Removed from favorites'
      });
    } catch (error) {
      logger.error('Remove from favorites error:', error);
      next(error);
    }
  }

  // Get favorites
  async getFavorites(req, res, next) {
    try {
      const customerId = req.user.id;

      const favorites = await prisma.favorite.findMany({
        where: { customerId },
        include: {
          meal: {
            include: {
              shop: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  address: true,
                  area: {
                    select: {
                      name: true,
                      city: {
                        select: { name: true }
                      }
                    }
                  }
                }
              },
              reviews: {
                select: { rating: true }
              }
            }
          }
        },
        orderBy: { orderedCount: 'desc' }
      });

      // Calculate average rating for each meal
      const favoritesWithRating = favorites.map(favorite => {
        const avgRating = favorite.meal.reviews.length > 0
          ? favorite.meal.reviews.reduce((sum, review) => sum + review.rating, 0) / favorite.meal.reviews.length
          : 0;
        
        return {
          ...favorite,
          meal: {
            ...favorite.meal,
            averageRating: parseFloat(avgRating.toFixed(1)),
            reviewCount: favorite.meal.reviews.length
          }
        };
      });

      res.json({
        status: 'success',
        data: favoritesWithRating
      });
    } catch (error) {
      logger.error('Get favorites error:', error);
      next(error);
    }
  }

  // Add review
  async addReview(req, res, next) {
    try {
      const customerId = req.user.id;
      const { mealId, rating, comment } = req.body;

      // Check if customer has ordered this meal
      const hasOrdered = await prisma.orderMeal.findFirst({
        where: {
          mealId: parseInt(mealId),
          order: {
            customerId,
            status: {
              status: 'Delivered'
            }
          }
        }
      });

      if (!hasOrdered) {
        return next(new AppError('You can only review meals you have ordered', 400));
      }

      // Check if already reviewed
      const existingReview = await prisma.review.findUnique({
        where: {
          customerId_mealId: {
            customerId,
            mealId: parseInt(mealId)
          }
        }
      });

      if (existingReview) {
        return next(new AppError('You have already reviewed this meal', 400));
      }

      const review = await prisma.review.create({
        data: {
          customerId,
          mealId: parseInt(mealId),
          rating: parseInt(rating),
          comment
        },
        include: {
          customer: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          meal: {
            select: {
              id: true,
              name: true,
              image: true
            }
          }
        }
      });

      // Update meal rating
      await this.updateMealRating(parseInt(mealId));

      res.status(201).json({
        status: 'success',
        data: review
      });
    } catch (error) {
      logger.error('Add review error:', error);
      next(error);
    }
  }

  // Update meal rating (helper method)
  async updateMealRating(mealId) {
    const reviews = await prisma.review.findMany({
      where: { mealId },
      select: { rating: true }
    });

    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const avgRating = totalRating / reviews.length;

      await prisma.meal.update({
        where: { id: mealId },
        data: {
          accumulativeRank: avgRating,
          rankCounter: reviews.length
        }
      });
    }
  }

  // Get customer reviews
  async getReviews(req, res, next) {
    try {
      const customerId = req.user.id;

      const reviews = await prisma.review.findMany({
        where: { customerId },
        include: {
          meal: {
            include: {
              shop: {
                select: {
                  id: true,
                  name: true,
                  image: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json({
        status: 'success',
        data: reviews
      });
    } catch (error) {
      logger.error('Get customer reviews error:', error);
      next(error);
    }
  }

  // Search meals
  async searchMeals(req, res, next) {
    try {
      const { query, categoryId, minPrice, maxPrice, rating } = req.query;
      
      const where = { isAvailable: true };
      
      if (query) {
        where.name = {
          contains: query,
          mode: 'insensitive'
        };
      }
      
      if (categoryId) {
        where.foodCategoryId = parseInt(categoryId);
      }
      
      if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = parseFloat(minPrice);
        if (maxPrice) where.price.lte = parseFloat(maxPrice);
      }

      const meals = await prisma.meal.findMany({
        where,
        include: {
          foodCategory: true,
          menuCategory: true,
          shop: {
            select: {
              id: true,
              name: true,
              image: true,
              address: true,
              area: {
                select: {
                  name: true,
                  city: {
                    select: { name: true }
                  }
                }
              }
            }
          },
          reviews: {
            select: { rating: true }
          }
        },
        orderBy: { name: 'asc' }
      });

      // Calculate average rating and filter by rating if specified
      let filteredMeals = meals.map(meal => {
        const avgRating = meal.reviews.length > 0
          ? meal.reviews.reduce((sum, review) => sum + review.rating, 0) / meal.reviews.length
          : 0;
        
        return {
          ...meal,
          averageRating: parseFloat(avgRating.toFixed(1)),
          reviewCount: meal.reviews.length
        };
      });

      if (rating) {
        filteredMeals = filteredMeals.filter(meal => meal.averageRating >= parseFloat(rating));
      }

      res.json({
        status: 'success',
        data: filteredMeals
      });
    } catch (error) {
      logger.error('Search meals error:', error);
      next(error);
    }
  }
}

module.exports = new CustomerController();
