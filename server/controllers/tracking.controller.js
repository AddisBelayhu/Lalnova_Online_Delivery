const { PrismaClient } = require('@prisma/client');
const { trackingSchema } = require('../validations/order.validation');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

class TrackingController {
  // Add tracking point
  async addTrackingPoint(req, res, next) {
    try {
      const { orderId } = req.params;
      const { error, value } = trackingSchema.validate(req.body);
      
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { latitude, longitude } = value;

      // Verify order exists and is assigned to this delivery man
      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(orderId),
          deliveryManId: req.user.id,
          status: {
            status: {
              in: ['OnDelivery', 'Packaging']
            }
          }
        }
      });

      if (!order) {
        return next(new AppError('Order not found or not available for tracking', 404));
      }

      const tracking = await prisma.orderTracking.create({
        data: {
          orderId: parseInt(orderId),
          latitude,
          longitude
        }
      });

      res.status(201).json({
        status: 'success',
        data: tracking
      });
    } catch (error) {
      logger.error('Add tracking point error:', error);
      next(error);
    }
  }

  // Get order tracking
  async getOrderTracking(req, res, next) {
    try {
      const { orderId } = req.params;

      // Verify order belongs to customer or is assigned to delivery man
      let order;
      if (req.user.role === 'customer') {
        order = await prisma.order.findFirst({
          where: {
            id: parseInt(orderId),
            customerId: req.user.id
          }
        });
      } else if (req.user.role === 'delivery man') {
        order = await prisma.order.findFirst({
          where: {
            id: parseInt(orderId),
            deliveryManId: req.user.id
          }
        });
      } else {
        // Managers can track orders from their shop
        order = await prisma.order.findFirst({
          where: {
            id: parseInt(orderId),
            shopId: req.user.shopId
          }
        });
      }

      if (!order) {
        return next(new AppError('Order not found', 404));
      }

      const tracking = await prisma.orderTracking.findMany({
        where: { orderId: parseInt(orderId) },
        orderBy: { timestamp: 'desc' },
        take: 50
      });

      res.json({
        status: 'success',
        data: tracking
      });
    } catch (error) {
      logger.error('Get order tracking error:', error);
      next(error);
    }
  }

  // Get live location of delivery man
  async getDeliveryManLocation(req, res, next) {
    try {
      const { orderId } = req.params;

      // Verify order belongs to customer
      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(orderId),
          customerId: req.user.id,
          status: {
            status: 'OnDelivery'
          }
        },
        include: {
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

      if (!order) {
        return next(new AppError('Order not found or not in delivery', 404));
      }

      // Get latest tracking point
      const latestTracking = await prisma.orderTracking.findFirst({
        where: { orderId: parseInt(orderId) },
        orderBy: { timestamp: 'desc' }
      });

      res.json({
        status: 'success',
        data: {
          deliveryMan: order.deliveryMan,
          location: latestTracking,
          lastUpdate: latestTracking?.timestamp
        }
      });
    } catch (error) {
      logger.error('Get delivery man location error:', error);
      next(error);
    }
  }

  // Get all active deliveries for a delivery man
  async getActiveDeliveries(req, res, next) {
    try {
      const deliveryManId = req.user.id;

      const orders = await prisma.order.findMany({
        where: {
          deliveryManId,
          status: {
            status: 'OnDelivery'
          }
        },
        include: {
          customer: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
              address: true,
              latitude: true,
              longitude: true
            }
          },
          shop: {
            select: {
              name: true,
              address: true,
              latitude: true,
              longitude: true
            }
          },
          tracking: {
            orderBy: { timestamp: 'desc' },
            take: 1
          }
        }
      });

      res.json({
        status: 'success',
        data: orders
      });
    } catch (error) {
      logger.error('Get active deliveries error:', error);
      next(error);
    }
  }

  // Calculate delivery route
  async getDeliveryRoute(req, res, next) {
    try {
      const deliveryManId = req.user.id;

      // Get current location of delivery man
      const latestTracking = await prisma.orderTracking.findFirst({
        where: {
          order: {
            deliveryManId
          }
        },
        orderBy: { timestamp: 'desc' }
      });

      const currentLocation = latestTracking 
        ? { lat: latestTracking.latitude, lng: latestTracking.longitude }
        : { lat: 0, lng: 0 }; // Default location

      // Get all pending deliveries
      const pendingOrders = await prisma.order.findMany({
        where: {
          deliveryManId,
          status: {
            status: {
              in: ['Packaging', 'OnDelivery']
            }
          }
        },
        include: {
          customer: {
            select: {
              address: true,
              latitude: true,
              longitude: true,
              firstName: true,
              lastName: true,
              phone: true
            }
          },
          shop: {
            select: {
              name: true,
              address: true,
              latitude: true,
              longitude: true
            }
          }
        },
        orderBy: {
          orderTime: 'asc'
        }
      });

      // Simple route calculation (could be enhanced with proper routing algorithm)
      const route = this.calculateOptimalRoute(currentLocation, pendingOrders);

      res.json({
        status: 'success',
        data: {
          currentLocation,
          route
        }
      });
    } catch (error) {
      logger.error('Get delivery route error:', error);
      next(error);
    }
  }

  // Simple route calculation helper
  calculateOptimalRoute(currentLocation, orders) {
    if (orders.length === 0) return [];

    const unvisited = [...orders];
    const route = [];
    let currentPos = currentLocation;

    while (unvisited.length > 0) {
      let nearestIndex = 0;
      let minDistance = this.calculateDistance(
        currentPos,
        { lat: unvisited[0].customer.latitude || 0, lng: unvisited[0].customer.longitude || 0 }
      );

      for (let i = 1; i < unvisited.length; i++) {
        const distance = this.calculateDistance(
          currentPos,
          { lat: unvisited[i].customer.latitude || 0, lng: unvisited[i].customer.longitude || 0 }
        );
        if (distance < minDistance) {
          minDistance = distance;
          nearestIndex = i;
        }
      }

      const nextOrder = unvisited.splice(nearestIndex, 1)[0];
      route.push(nextOrder);
      currentPos = { 
        lat: nextOrder.customer.latitude || 0, 
        lng: nextOrder.customer.longitude || 0 
      };
    }

    return route;
  }

  // Calculate distance between two points
  calculateDistance(point1, point2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(point2.lat - point1.lat);
    const dLng = this.toRad(point2.lng - point1.lng);
    const lat1 = this.toRad(point1.lat);
    const lat2 = this.toRad(point2.lat);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  toRad(deg) {
    return deg * (Math.PI / 180);
  }
}

module.exports = new TrackingController();
