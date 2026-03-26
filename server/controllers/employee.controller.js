const { PrismaClient } = require('@prisma/client');
const { employeeRegisterSchema } = require('../validations/auth.validation');
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

class EmployeeController {
  // Get shop employees (for manager)
  async getShopEmployees(req, res, next) {
    try {
      const { shopId } = req.params;

      // Check if user is manager of this shop
      if (req.user.role === 'manager' && req.user.shopId !== parseInt(shopId)) {
        return next(new AppError('You can only view employees of your own shop', 403));
      }

      const employees = await prisma.employee.findMany({
        where: { shopId: parseInt(shopId) },
        include: {
          jobTitle: true,
          assignedOrders: {
            where: {
              status: {
                status: {
                  in: ['OnDelivery', 'Packaging']
                }
              }
            },
            include: {
              customer: {
                select: {
                  firstName: true,
                  lastName: true,
                  phone: true,
                  address: true
                }
              }
            }
          }
        },
        orderBy: { firstName: 'asc' }
      });

      res.json({
        status: 'success',
        data: employees
      });
    } catch (error) {
      logger.error('Get shop employees error:', error);
      next(error);
    }
  }

  // Add employee (for manager)
  async addEmployee(req, res, next) {
    try {
      const { shopId } = req.params;

      // Inject shopId into body before validation so schema doesn't require it from client
      const bodyWithShop = { ...req.body, shopId: parseInt(shopId) };
      const { error, value } = employeeRegisterSchema.validate(bodyWithShop);
      
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      // Check if user is manager of this shop
      if (req.user.role === 'manager' && req.user.shopId !== parseInt(shopId)) {
        return next(new AppError('You can only add employees to your own shop', 403));
      }

      const { email, username, password, jobTitleId, ...employeeData } = value;

      // Check if employee exists
      const existingEmployee = await prisma.employee.findFirst({
        where: {
          OR: [
            { email },
            { username }
          ]
        }
      });

      if (existingEmployee) {
        return next(new AppError('Employee with this email or username already exists', 400));
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      const employee = await prisma.employee.create({
        data: {
          ...employeeData,
          email,
          username,
          password: hashedPassword,
          shopId: parseInt(shopId),
          jobTitleId: parseInt(jobTitleId)
        },
        include: {
          jobTitle: true
        }
      });

      res.status(201).json({
        status: 'success',
        data: employee
      });
    } catch (error) {
      logger.error('Add employee error:', error);
      next(error);
    }
  }

  // Update employee (for manager)
  async updateEmployee(req, res, next) {
    try {
      const { shopId, employeeId } = req.params;

      // Pick only safe scalar fields — ignore nested relations sent from client
      const {
        firstName, secondName, thirdName, lastName,
        nationalId, email, phone, mobile, address,
        age, gender, socialStatus, username, password,
        jobTitleId
      } = req.body;

      const userRole = req.user.jobTitle?.title?.toLowerCase();

      // Check if user is manager of this shop
      if (userRole === 'manager' && req.user.shopId !== parseInt(shopId)) {
        return next(new AppError('You can only update employees in your own shop', 403));
      }

      // Verify employee belongs to this shop
      const employee = await prisma.employee.findFirst({
        where: {
          id: parseInt(employeeId),
          shopId: parseInt(shopId)
        }
      });

      if (!employee) {
        return next(new AppError('Employee not found in this shop', 404));
      }

      // Build update payload with only defined fields
      const updateData = {};
      if (firstName   !== undefined) updateData.firstName   = firstName;
      if (secondName  !== undefined) updateData.secondName  = secondName;
      if (thirdName   !== undefined) updateData.thirdName   = thirdName;
      if (lastName    !== undefined) updateData.lastName    = lastName;
      if (nationalId  !== undefined) updateData.nationalId  = nationalId;
      if (email       !== undefined) updateData.email       = email;
      if (phone       !== undefined) updateData.phone       = phone;
      if (mobile      !== undefined) updateData.mobile      = mobile;
      if (address     !== undefined) updateData.address     = address;
      if (age         !== undefined) updateData.age         = age;
      if (gender      !== undefined) updateData.gender      = gender;
      if (socialStatus!== undefined) updateData.socialStatus= socialStatus;
      if (username    !== undefined) updateData.username    = username;
      if (jobTitleId  !== undefined) updateData.jobTitleId  = parseInt(jobTitleId);

      // Hash password only if provided and non-empty
      if (password) {
        updateData.password = await bcrypt.hash(password, 12);
      }

      const updatedEmployee = await prisma.employee.update({
        where: { id: parseInt(employeeId) },
        data: updateData,
        include: { jobTitle: true }
      });

      res.json({
        status: 'success',
        data: updatedEmployee
      });
    } catch (error) {
      logger.error('Update employee error:', error);
      next(error);
    }
  }

  // Delete employee (for manager)
  async deleteEmployee(req, res, next) {
    try {
      const { shopId, employeeId } = req.params;

      // Check if user is manager of this shop
      if (req.user.role === 'manager' && req.user.shopId !== parseInt(shopId)) {
        return next(new AppError('You can only delete employees from your own shop', 403));
      }

      // Verify employee belongs to this shop
      const employee = await prisma.employee.findFirst({
        where: {
          id: parseInt(employeeId),
          shopId: parseInt(shopId)
        }
      });

      if (!employee) {
        return next(new AppError('Employee not found in this shop', 404));
      }

      // Cannot delete if employee has active orders
      const activeOrders = await prisma.order.findMany({
        where: {
          deliveryManId: parseInt(employeeId),
          status: {
            status: {
              in: ['OnDelivery', 'Packaging']
            }
          }
        }
      });

      if (activeOrders.length > 0) {
        return next(new AppError('Cannot delete employee with active orders', 400));
      }

      await prisma.employee.delete({
        where: { id: parseInt(employeeId) }
      });

      res.json({
        status: 'success',
        message: 'Employee deleted successfully'
      });
    } catch (error) {
      logger.error('Delete employee error:', error);
      next(error);
    }
  }

  // Get job titles
  async getJobTitles(req, res, next) {
    try {
      const { categoryId } = req.query;
      
      const where = {};
      if (categoryId) {
        where.categoryId = parseInt(categoryId);
      }

      const jobTitles = await prisma.jobTitle.findMany({
        where,
        include: {
          category: true,
          _count: {
            select: { employees: true }
          }
        },
        orderBy: { title: 'asc' }
      });

      res.json({
        status: 'success',
        data: jobTitles
      });
    } catch (error) {
      logger.error('Get job titles error:', error);
      next(error);
    }
  }

  // Get delivery man orders
  async getDeliveryManOrders(req, res, next) {
    try {
      const employeeId = req.user.id;

      const orders = await prisma.order.findMany({
        where: {
          deliveryManId: employeeId,
          status: {
            status: {
              in: ['Packaging', 'OnDelivery']
            }
          }
        },
        include: {
          customer: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
              address: true
            }
          },
          shop: {
            select: {
              name: true,
              phone: true,
              address: true
            }
          },
          orderMeals: {
            include: {
              meal: true
            }
          },
          tracking: {
            orderBy: { timestamp: 'desc' },
            take: 10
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
      logger.error('Get delivery man orders error:', error);
      next(error);
    }
  }

  // Update order status (for delivery man)
  async updateDeliveryStatus(req, res, next) {
    try {
      const { orderId } = req.params;
      const { status } = req.body;

      // Verify order is assigned to this delivery man
      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(orderId),
          deliveryManId: req.user.id
        }
      });

      if (!order) {
        return next(new AppError('Order not found or not assigned to you', 404));
      }

      const statusRecord = await prisma.orderStatus.findUnique({
        where: { status }
      });

      if (!statusRecord) {
        return next(new AppError('Invalid status', 400));
      }

      const updateData = { statusId: statusRecord.id };

      // If delivered
      if (status === 'Delivered') {
        updateData.deliveredAt = new Date();
      }

      const updatedOrder = await prisma.order.update({
        where: { id: parseInt(orderId) },
        data: updateData,
        include: {
          status: true,
          customer: true,
          shop: true
        }
      });

      res.json({
        status: 'success',
        data: updatedOrder
      });
    } catch (error) {
      logger.error('Update delivery status error:', error);
      next(error);
    }
  }
}

module.exports = new EmployeeController();
