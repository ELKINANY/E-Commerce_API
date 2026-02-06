const { body } = require('express-validator');
const validateRequest = require('../../middlewares/validation.middleware');

// Validation rules for user registration
exports.registerValidation = [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Invalid email format'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body("image").optional().isURL().withMessage("Image must be a valid URL"),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('address').notEmpty().withMessage('Address is required'),
  validateRequest,
];

// Validation rules for user login
exports.loginValidation = [
  body('email').isEmail().withMessage('Invalid email format'),
  body('password').notEmpty().withMessage('Password is required'),
  validateRequest,
];

// Validation rules for forgot password
exports.forgotPasswordValidation = [
  body('email').isEmail().withMessage('Invalid email format'),
  validateRequest,
];

// Validation rules for reset password
exports.resetPasswordValidation = [
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  validateRequest,
];

// Validation rules for update user profile
exports.updateProfileValidation = [
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
  body('phone').optional().notEmpty().withMessage('Phone number cannot be empty'),
  body('address').optional().notEmpty().withMessage('Address cannot be empty'),
  validateRequest,
];