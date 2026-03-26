const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { protect, restrictTo } = require('../middleware/auth');
const AppError = require('../utils/AppError');

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/contact — public, anyone can send a message
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return next(new AppError('Name, email and message are required', 400));
    }
    const contact = await prisma.contactMessage.create({
      data: { name, email, phone: phone || null, subject: subject || null, message },
    });
    res.status(201).json({ status: 'success', data: { contact } });
  } catch (err) {
    next(err);
  }
});

// GET /api/contact — manager only
router.get('/', protect, restrictTo('manager'), async (req, res, next) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ status: 'success', data: messages });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/contact/:id/read — manager only
router.patch('/:id/read', protect, restrictTo('manager'), async (req, res, next) => {
  try {
    const msg = await prisma.contactMessage.update({
      where: { id: parseInt(req.params.id) },
      data: { isRead: true },
    });
    res.json({ status: 'success', data: { msg } });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/contact/:id — manager only
router.delete('/:id', protect, restrictTo('manager'), async (req, res, next) => {
  try {
    await prisma.contactMessage.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ status: 'success', message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
