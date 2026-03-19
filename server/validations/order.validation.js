const Joi = require('joi');

const orderSchema = Joi.object({
  shopId: Joi.number().integer().required().messages({
    'number.base': 'Shop ID must be a number',
    'any.required': 'Shop ID is required'
  }),
  items: Joi.array().items(
    Joi.object({
      mealId: Joi.number().integer().required(),
      quantity: Joi.number().integer().min(1).required()
    })
  ).min(1).required().messages({
    'array.min': 'At least one item is required',
    'any.required': 'Items are required'
  }),
  orderType: Joi.string().valid('NOW', 'AT').default('NOW'),
  scheduledTime: Joi.when('orderType', {
    is: 'AT',
    then: Joi.date().iso().required().messages({
      'date.format': 'Scheduled time must be a valid ISO date',
      'any.required': 'Scheduled time is required for AT orders'
    }),
    otherwise: Joi.optional()
  }),
  paymentMethod: Joi.string().valid('Cash', 'CreditCard', 'Online').required(),
  address: Joi.string().required().messages({
    'string.empty': 'Delivery address is required',
    'any.required': 'Delivery address is required'
  }),
  latitude: Joi.number().optional(),
  longitude: Joi.number().optional(),
  stripePaymentId: Joi.string().optional()
});

const orderStatusUpdateSchema = Joi.object({
  status: Joi.string().valid(
    'New', 'InKitchen', 'Cooking', 'Packaging', 'OnDelivery', 'Delivered', 'NotDelivered'
  ).required(),
  deliveryManId: Joi.number().integer().optional()
});

const trackingSchema = Joi.object({
  latitude: Joi.number().required(),
  longitude: Joi.number().required()
});

module.exports = {
  orderSchema,
  orderStatusUpdateSchema,
  trackingSchema
};
