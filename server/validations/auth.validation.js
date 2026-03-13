const Joi = require('joi');

const loginSchema = Joi.object({
  username: Joi.string().required().messages({
    'string.empty': 'Username is required',
    'any.required': 'Username is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  })
});

const registerSchema = Joi.object({
  firstName: Joi.string().required().messages({
    'string.empty': 'First name is required',
    'any.required': 'First name is required'
  }),
  secondName: Joi.string().optional(),
  thirdName: Joi.string().optional(),
  lastName: Joi.string().required().messages({
    'string.empty': 'Last name is required',
    'any.required': 'Last name is required'
  }),
  nationalId: Joi.string().required().messages({
    'string.empty': 'National ID is required',
    'any.required': 'National ID is required'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'string.empty': 'Email is required',
    'any.required': 'Email is required'
  }),
  phone: Joi.string().required().messages({
    'string.empty': 'Phone number is required',
    'any.required': 'Phone number is required'
  }),
  mobile: Joi.string().optional(),
  address: Joi.string().required().messages({
    'string.empty': 'Address is required',
    'any.required': 'Address is required'
  }),
  latitude: Joi.number().optional(),
  longitude: Joi.number().optional(),
  creditCard: Joi.string().optional(),
  username: Joi.string().alphanum().min(3).required().messages({
    'string.alphanum': 'Username must only contain alphanumeric characters',
    'string.min': 'Username must be at least 3 characters long',
    'string.empty': 'Username is required',
    'any.required': 'Username is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  }),
  areaId: Joi.number().integer().required().messages({
    'number.base': 'Area ID must be a number',
    'any.required': 'Area ID is required'
  })
});

const employeeRegisterSchema = Joi.object({
  firstName: Joi.string().required(),
  secondName: Joi.string().optional(),
  thirdName: Joi.string().optional(),
  lastName: Joi.string().required(),
  nationalId: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required(),
  mobile: Joi.string().optional(),
  address: Joi.string().required(),
  age: Joi.number().integer().min(18).max(65).optional(),
  gender: Joi.string().valid('MALE', 'FEMALE').optional(),
  socialStatus: Joi.string().optional(),
  username: Joi.string().alphanum().min(3).required(),
  password: Joi.string().min(6).required(),
  shopId: Joi.number().integer().required(),
  jobTitleId: Joi.number().integer().required()
});

module.exports = {
  loginSchema,
  registerSchema,
  employeeRegisterSchema
};
