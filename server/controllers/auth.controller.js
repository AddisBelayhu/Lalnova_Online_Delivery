const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { loginSchema, registerSchema, employeeRegisterSchema } = require('../validations/auth.validation');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { createSendToken } = require('../middleware/auth');

const prisma = new PrismaClient();

class AuthController {
  // Customer registration
  async registerCustomer(req, res, next) {
    try {
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { email, username, password, ...customerData } = value;

      // Check if user exists
      const existingUser = await prisma.customer.findFirst({
        where: {
          OR: [
            { email },
            { username }
          ]
        }
      });

      if (existingUser) {
        return next(new AppError('Email or username already exists', 400));
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create customer
      const customer = await prisma.customer.create({
        data: {
          ...customerData,
          email,
          username,
          password: hashedPassword
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          username: true,
          phone: true,
          address: true
        }
      });

      // Generate token and send response
      createSendToken(customer, 201, res);
    } catch (error) {
      logger.error('Registration error:', error);
      next(error);
    }
  }

  // Employee registration (for managers)
  async registerEmployee(req, res, next) {
    try {
      const { error, value } = employeeRegisterSchema.validate(req.body);
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { email, username, password, ...employeeData } = value;

      // Check if user exists
      const existingUser = await prisma.employee.findFirst({
        where: {
          OR: [
            { email },
            { username }
          ]
        }
      });

      if (existingUser) {
        return next(new AppError('Email or username already exists', 400));
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create employee
      const employee = await prisma.employee.create({
        data: {
          ...employeeData,
          email,
          username,
          password: hashedPassword
        },
        include: {
          jobTitle: true,
          shop: true
        }
      });

      // Generate token
      const token = jwt.sign(
        { 
          id: employee.id, 
          role: employee.jobTitle.title.toLowerCase(),
          shopId: employee.shopId 
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      res.status(201).json({
        status: 'success',
        data: {
          user: {
            id: employee.id,
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            role: employee.jobTitle.title,
            shopId: employee.shopId,
            shopName: employee.shop.name
          },
          token
        }
      });
    } catch (error) {
      logger.error('Employee registration error:', error);
      next(error);
    }
  }

  // Employee/Manager login
  async loginEmployee(req, res, next) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { username, password } = value;

      // Find employee
      const employee = await prisma.employee.findUnique({
        where: { username },
        include: {
          jobTitle: true,
          shop: true
        }
      });

      if (!employee) {
        return next(new AppError('Invalid credentials', 401));
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, employee.password);
      if (!isValidPassword) {
        return next(new AppError('Invalid credentials', 401));
      }

      // Update logged in status
      await prisma.employee.update({
        where: { id: employee.id },
        data: { isLoggedIn: true }
      });

      // Generate token
      const token = jwt.sign(
        { 
          id: employee.id, 
          role: employee.jobTitle.title.toLowerCase(),
          shopId: employee.shopId 
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      res.json({
        status: 'success',
        data: {
          user: {
            id: employee.id,
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            role: employee.jobTitle.title,
            shopId: employee.shopId,
            shopName: employee.shop.name
          },
          token
        }
      });
    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  }

  // Customer login
  async loginCustomer(req, res, next) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return next(new AppError(error.details[0].message, 400));
      }

      const { username, password } = value;

      // Find customer
      const customer = await prisma.customer.findUnique({
        where: { username },
        include: {
          area: {
            include: { city: true }
          }
        }
      });

      if (!customer) {
        return next(new AppError('Invalid credentials', 401));
      }

      // Check if blacklisted
      if (customer.isBlacklisted) {
        return next(new AppError('Account is blocked', 403));
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, customer.password);
      if (!isValidPassword) {
        return next(new AppError('Invalid credentials', 401));
      }

      // Generate token
      const token = jwt.sign(
        { id: customer.id, role: 'customer' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        status: 'success',
        data: {
          user: {
            id: customer.id,
            firstName: customer.firstName,
            lastName: customer.lastName,
            email: customer.email,
            username: customer.username,
            phone: customer.phone,
            address: customer.address,
            area: customer.area,
            city: customer.area.city
          },
          token
        }
      });
    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  }

  // Logout
  async logout(req, res, next) {
    try {
      if (req.user.role !== 'customer') {
        await prisma.employee.update({
          where: { id: req.user.id },
          data: { isLoggedIn: false }
        });
      }

      res.json({
        status: 'success',
        message: 'Logged out successfully'
      });
    } catch (error) {
      logger.error('Logout error:', error);
      next(error);
    }
  }

  // Get current user
  async getMe(req, res, next) {
    try {
      let user;
      
      if (req.user.role === 'customer') {
        user = await prisma.customer.findUnique({
          where: { id: req.user.id },
          include: {
            area: {
              include: { city: true }
            }
          }
        });
      } else {
        user = await prisma.employee.findUnique({
          where: { id: req.user.id },
          include: {
            jobTitle: true,
            shop: true
          }
        });
      }

      res.json({
        status: 'success',
        data: { user }
      });
    } catch (error) {
      logger.error('Get me error:', error);
      next(error);
    }
  }
}

module.exports = new AuthController();
