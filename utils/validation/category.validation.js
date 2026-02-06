const {body, param} = require('express-validator');
const validateRequest = require('../../middlewares/validation.middleware');

// Validation rules for category creation
exports.createCategoryValidation = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title must not exceed 100 characters'),
  
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  
  body('image')
  .optional()
  .isURL()
  .withMessage('Image must be a valid URL'),

  validateRequest,
];

// Validation rules for category update
exports.updateCategoryValidation = [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Title must not exceed 100 characters'),
  
  body('description')
    .optional()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  
  body('image')
  .optional()
  .isURL()
  .withMessage('Image must be a valid URL'),

  validateRequest,
];

// Validation rules for category ID
exports.categoryIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Category ID is required')
    .isMongoId()
    .withMessage('Invalid Category ID format'),
  validateRequest,
];