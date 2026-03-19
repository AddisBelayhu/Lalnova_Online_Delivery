const { PrismaClient } = require('@prisma/client');
const { orderSchema, orderStatusUpdateSchema } = require('../validations/order.validation');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const orderAlgorithm = require('../utils/orderAlgorithm');

const prisma = new PrismaClient();

class OrderController {
  // Create new order
  async createOrder(req, res, next) {
    try {
      const { error, value } = orderSchema.validate(req.body);
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { items, orderType, scheduledTime, paymentMethod, address, stripePaymentId, ...orderData } = value;
      const customerId = req.user.id;

      // Get customer details for blacklist check
      const customer = await prisma.customer.findUnique({
        where: { id: customerId }
      });

      if (customer.isBlacklisted) {
        return next(new AppError('Cannot place order. Account is blocked.', 403));
      }

      // Get shop details
      const shop = await prisma.shop.findUnique({
        where: { id: orderData.shopId },
        include: { meals: true }
      });

      if (!shop.isActive) {
        return next(new AppError('Shop is currently closed', 400));
      }

      // Calculate total price and validate items
      let totalPrice = 0;
      const orderItems = [];

      for (const item of items) {
        const meal = shop.meals.find(m => m.id === item.mealId);
        if (!meal) {
          return next(new AppError(`Meal with ID ${item.mealId} not found`, 404));
        }

        if (!meal.isAvailable) {
          return next(new AppError(`Meal ${meal.name} is not available`, 400));
        }

        const itemPrice = meal.price * item.quantity;
        const discount = meal.discountValue * item.quantity;
        totalPrice += itemPrice - discount;

        orderItems.push({
          mealId: meal.id,
          quantity: item.quantity,
          price: meal.price,
          discount: meal.discountValue
        });
      }

      // Apply shop discount if applicable
      if (shop.discountPercent > 0 && totalPrice >= shop.discountStartLimit) {
        totalPrice = totalPrice * (1 - shop.discountPercent / 100);
      }

      // Add delivery fee
      totalPrice += shop.deliveryFee;

      // Check minimum charge
      if (totalPrice < shop.minimumCharge) {
        return next(new AppError(`Minimum order amount is $${shop.minimumCharge}`, 400));
      }

      // Get order status ID
      const newStatus = await prisma.orderStatus.findUnique({
        where: { status: 'New' }
      });

      const paymentMethodRecord = await prisma.paymentMethod.findUnique({
        where: { method: paymentMethod }
      });

      // Calculate preparation times and schedule using algorithm
      const preparationTimes = orderItems.map(item => {
        const meal = shop.meals.find(m => m.id === item.mealId);
        return meal.preparationTime * item.quantity;
      });

      const scheduling = await orderAlgorithm.scheduleOrder({
        shopId: shop.id,
        orderType,
        scheduledTime,
        preparationTimes,
        totalPreparationTime: preparationTimes.reduce((a, b) => a + b, 0)
      });

      // Create order
      const order = await prisma.order.create({
        data: {
          customerId,
          shopId: shop.id,
          statusId: newStatus.id,
          paymentMethodId: paymentMethodRecord.id,
          orderType,
          totalPrice,
          address,
          latitude: orderData.latitude,
          longitude: orderData.longitude,
          criticalTime: scheduling.criticalTime,
          startPreparationTime: scheduling.startTime,
          totalPreparationTime: scheduling.totalTime,
          isUrgent: scheduling.isUrgent,
          ...(stripePaymentId && { stripePaymentId }),
          orderMeals: {
            create: orderItems.map(item => ({
              mealId: item.mealId,
              quantity: item.quantity
            }))
          }
        },
        include: {
          orderMeals: {
            include: {
              meal: true
            }
          },
          customer: true,
          shop: true,
          status: true
        }
      });

      // Update favorites
      for (const item of items) {
        await prisma.favorite.upsert({
          where: {
            customerId_mealId: {
              customerId,
              mealId: item.mealId
            }
          },
          update: {
            orderedCount: { increment: 1 }
          },
          create: {
            customerId,
            mealId: item.mealId,
            orderedCount: 1
          }
        });
      }

      res.status(201).json({
        status: 'success',
        data: order
      });
    } catch (error) {
      logger.error('Create order error:', error);
      next(error);
    }
  }

  // Get shop orders (for manager/chief)
  async getShopOrders(req, res, next) {
    try {
      const { shopId } = req.params;
      const { status, date } = req.query;

      const where = { shopId: parseInt(shopId) };
      
      if (status) {
        const statusRecord = await prisma.orderStatus.findUnique({
          where: { status }
        });
        if (statusRecord) {
          where.statusId = statusRecord.id;
        }
      }

      if (date) {
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        
        where.orderTime = {
          gte: startDate,
          lte: endDate
        };
      }

      const orders = await prisma.order.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              address: true
            }
          },
          status: true,
          paymentMethod: true,
          deliveryMan: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          orderMeals: {
            include: {
              meal: true
            }
          }
        },
        orderBy: {
          orderTime: 'desc'
        }
      });

      // Apply order algorithm to prioritize orders
      const prioritizedOrders = orderAlgorithm.prioritizeOrders(orders);

      res.json({
        status: 'success',
        data: prioritizedOrders
      });
    } catch (error) {
      logger.error('Get shop orders error:', error);
      next(error);
    }
  }

  // Update order status
  async updateOrderStatus(req, res, next) {
    try {
      const { orderId } = req.params;
      const { error, value } = orderStatusUpdateSchema.validate(req.body);
      
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { status, deliveryManId } = value;

      const statusRecord = await prisma.orderStatus.findUnique({
        where: { status }
      });

      if (!statusRecord) {
        return next(new AppError('Invalid status', 400));
      }

      const updateData = {
        statusId: statusRecord.id
      };

      // If assigning to delivery man
      if (deliveryManId) {
        updateData.deliveryManId = deliveryManId;
      }

      // If delivered
      if (status === 'Delivered') {
        updateData.deliveredAt = new Date();
      }

      const order = await prisma.order.update({
        where: { id: parseInt(orderId) },
        data: updateData,
        include: {
          status: true,
          customer: true,
          shop: true,
          deliveryMan: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true
            }
          }
        }
      });

      res.json({
        status: 'success',
        data: order
      });
    } catch (error) {
      logger.error('Update order status error:', error);
      next(error);
    }
  }

  // Get customer orders
  async getCustomerOrders(req, res, next) {
    try {
      const customerId = req.user.id;

      const orders = await prisma.order.findMany({
        where: { customerId },
        include: {
          shop: {
            select: {
              id: true,
              name: true,
              image: true
            }
          },
          status: true,
          orderMeals: {
            include: {
              meal: true
            }
          }
        },
        orderBy: {
          orderTime: 'desc'
        }
      });

      res.json({
        status: 'success',
        data: orders
      });
    } catch (error) {
      logger.error('Get customer orders error:', error);
      next(error);
    }
  }

  // Track order
  async trackOrder(req, res, next) {
    try {
      const { orderId } = req.params;

      const tracking = await prisma.orderTracking.findMany({
        where: { orderId: parseInt(orderId) },
        orderBy: {
          timestamp: 'desc'
        },
        take: 50
      });

      const order = await prisma.order.findUnique({
        where: { id: parseInt(orderId) },
        include: {
          status: true,
          deliveryMan: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true
            }
          }
        }
      });

      res.json({
        status: 'success',
        data: {
          order,
          tracking
        }
      });
    } catch (error) {
      logger.error('Track order error:', error);
      next(error);
    }
  }

  // Get single order
  async getOrder(req, res, next) {
    try {
      const { orderId } = req.params;

      const order = await prisma.order.findUnique({
        where: { id: parseInt(orderId) },
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              address: true
            }
          },
          shop: {
            select: {
              id: true,
              name: true,
              phone: true,
              address: true
            }
          },
          status: true,
          paymentMethod: true,
          deliveryMan: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true
            }
          },
          orderMeals: {
            include: {
              meal: true
            }
          }
        }
      });

      if (!order) {
        return next(new AppError('Order not found', 404));
      }

      res.json({
        status: 'success',
        data: order
      });
    } catch (error) {
      logger.error('Get order error:', error);
      next(error);
    }
  }
}

module.exports = new OrderController();
