const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class OrderAlgorithm {
  // Main scheduling algorithm from the documentation
  async scheduleOrder({ shopId, orderType, scheduledTime, preparationTimes, totalPreparationTime }) {
    const now = new Date();
    
    if (orderType === 'NOW') {
      return await this.scheduleNowOrder(shopId, preparationTimes, totalPreparationTime, now);
    } else {
      return await this.scheduleAtOrder(shopId, scheduledTime, preparationTimes, totalPreparationTime, now);
    }
  }

  async scheduleNowOrder(shopId, preparationTimes, totalPreparationTime, now) {
    // Get current orders in kitchen
    const cookingStatus = await prisma.orderStatus.findUnique({
      where: { status: 'InKitchen' }
    });

    const cookingOrders = await prisma.order.findMany({
      where: {
        shopId,
        statusId: cookingStatus.id,
        orderType: 'NOW'
      },
      orderBy: {
        startPreparationTime: 'asc'
      }
    });

    let startTime;
    
    if (cookingOrders.length === 0) {
      // No orders in kitchen, start now
      startTime = now;
    } else {
      // Get last order's completion time
      const lastOrder = cookingOrders[cookingOrders.length - 1];
      const lastOrderCompletion = new Date(lastOrder.startPreparationTime);
      lastOrderCompletion.setMinutes(
        lastOrderCompletion.getMinutes() + lastOrder.totalPreparationTime
      );
      
      startTime = lastOrderCompletion;
    }

    // Check for AT orders that might need to be prioritized
    const atStatus = await prisma.orderStatus.findUnique({
      where: { status: 'New' }
    });

    const atOrders = await prisma.order.findMany({
      where: {
        shopId,
        statusId: atStatus.id,
        orderType: 'AT',
        criticalTime: {
          not: null
        }
      },
      orderBy: {
        criticalTime: 'asc'
      }
    });

    let finalStartTime = startTime;
    let isUrgent = false;

    if (atOrders.length > 0) {
      const nearestAtOrder = atOrders[0];
      const timeDiff = (nearestAtOrder.criticalTime - startTime) / (1000 * 60); // in minutes

      if (timeDiff < 30 && timeDiff > -30) {
        // Conflict detected, apply prioritization
        if (timeDiff < 0) {
          // AT order is more urgent
          finalStartTime = nearestAtOrder.criticalTime;
          isUrgent = true;
          
          // Update the AT order to urgent
          await prisma.order.update({
            where: { id: nearestAtOrder.id },
            data: { isUrgent: true }
          });
        }
      }
    }

    return {
      startTime: finalStartTime,
      totalTime: totalPreparationTime,
      isUrgent
    };
  }

  async scheduleAtOrder(shopId, scheduledTime, preparationTimes, totalPreparationTime, now) {
    const criticalTime = new Date(scheduledTime);
    criticalTime.setMinutes(criticalTime.getMinutes() - totalPreparationTime);

    // Check if critical time is in the past
    if (criticalTime < now) {
      throw new Error('Scheduled time must be at least preparation time from now');
    }

    // Get shop closing time
    const shop = await prisma.shop.findUnique({
      where: { id: shopId }
    });

    const [closeHour, closeMinute] = shop.closeTime.split(':').map(Number);
    const closeTime = new Date(scheduledTime);
    closeTime.setHours(closeHour, closeMinute, 0, 0);

    if (scheduledTime > closeTime) {
      throw new Error('Scheduled time is after closing time');
    }

    // Get all orders around this time
    const orderStatus = await prisma.orderStatus.findMany({
      where: {
        status: {
          in: ['New', 'InKitchen', 'Cooking']
        }
      }
    });

    const statusIds = orderStatus.map(s => s.id);

    const existingOrders = await prisma.order.findMany({
      where: {
        shopId,
        statusId: { in: statusIds },
        OR: [
          {
            orderType: 'NOW',
            startPreparationTime: {
              gte: new Date(criticalTime.getTime() - 2 * 60 * 60 * 1000) // 2 hours before
            }
          },
          {
            orderType: 'AT',
            criticalTime: {
              gte: new Date(criticalTime.getTime() - 2 * 60 * 60 * 1000)
            }
          }
        ]
      },
      orderBy: [
        { orderType: 'asc' },
        { criticalTime: 'asc' },
        { startPreparationTime: 'asc' }
      ]
    });

    // Find available slot
    let availableSlot = this.findAvailableSlot(existingOrders, criticalTime, totalPreparationTime, shop);

    return {
      startTime: availableSlot,
      totalTime: totalPreparationTime,
      criticalTime,
      isUrgent: false
    };
  }

  findAvailableSlot(existingOrders, desiredTime, prepTime, shop) {
    const [openHour, openMinute] = shop.openTime.split(':').map(Number);
    const [closeHour, closeMinute] = shop.closeTime.split(':').map(Number);
    
    const openTime = new Date(desiredTime);
    openTime.setHours(openHour, openMinute, 0, 0);
    
    const closeTime = new Date(desiredTime);
    closeTime.setHours(closeHour, closeMinute, 0, 0);

    // Sort orders by start time
    const sortedOrders = existingOrders.sort((a, b) => {
      const timeA = a.orderType === 'AT' ? a.criticalTime : a.startPreparationTime;
      const timeB = b.orderType === 'AT' ? b.criticalTime : b.startPreparationTime;
      return timeA - timeB;
    });

    let currentTime = desiredTime > openTime ? desiredTime : openTime;

    for (const order of sortedOrders) {
      const orderStart = order.orderType === 'AT' ? order.criticalTime : order.startPreparationTime;
      const orderEnd = new Date(orderStart);
      orderEnd.setMinutes(orderEnd.getMinutes() + order.totalPreparationTime);

      // Check if we can fit before this order
      if (currentTime + prepTime * 60 * 1000 <= orderStart) {
        return currentTime;
      }

      // Move to after this order
      if (currentTime < orderEnd) {
        currentTime = orderEnd;
      }
    }

    // Check if we can fit after all orders
    if (currentTime + prepTime * 60 * 1000 <= closeTime) {
      return currentTime;
    }

    throw new Error('No available time slot found for the requested time');
  }

  // Prioritize orders based on urgency and type
  prioritizeOrders(orders) {
    return orders.sort((a, b) => {
      // AT orders come first
      if (a.orderType === 'AT' && b.orderType === 'NOW') return -1;
      if (a.orderType === 'NOW' && b.orderType === 'AT') return 1;

      // Urgent orders come first
      if (a.isUrgent && !b.isUrgent) return -1;
      if (!a.isUrgent && b.isUrgent) return 1;

      // For AT orders, sort by critical time
      if (a.orderType === 'AT' && b.orderType === 'AT') {
        return new Date(a.criticalTime) - new Date(b.criticalTime);
      }

      // For NOW orders, sort by start preparation time
      return new Date(a.startPreparationTime) - new Date(b.startPreparationTime);
    });
  }

  // Calculate optimal delivery route for multiple orders
  calculateDeliveryRoute(orders, driverLocation) {
    if (orders.length === 0) return [];
    if (orders.length === 1) return [orders[0]];

    // Simple nearest neighbor algorithm
    const unvisited = [...orders];
    const route = [];
    let currentLocation = driverLocation;

    while (unvisited.length > 0) {
      let nearestIndex = 0;
      let minDistance = this.calculateDistance(
        currentLocation,
        { lat: unvisited[0].latitude, lng: unvisited[0].longitude }
      );

      for (let i = 1; i < unvisited.length; i++) {
        const distance = this.calculateDistance(
          currentLocation,
          { lat: unvisited[i].latitude, lng: unvisited[i].longitude }
        );
        if (distance < minDistance) {
          minDistance = distance;
          nearestIndex = i;
        }
      }

      const nextOrder = unvisited.splice(nearestIndex, 1)[0];
      route.push(nextOrder);
      currentLocation = { lat: nextOrder.latitude, lng: nextOrder.longitude };
    }

    return route;
  }

  // Calculate distance between two points (Haversine formula)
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

module.exports = new OrderAlgorithm();
