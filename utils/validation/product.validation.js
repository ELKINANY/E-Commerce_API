const {body, param} = require('express-validator');
const validateRequest = require('../../middlewares/validation.middleware');

// Validation rules for creating a new product
exports.createProductValidation = [
  body('name').notEmpty().withMessage('Product name is required'),
  body('description').notEmpty().withMessage('Product description is required'),
  body('price')
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({min: 0})
    .withMessage('Price must be at least 0'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Invalid category ID'),
  body('stock')
    .isNumeric()
    .withMessage('Stock must be a number')
    .isInt({min: 0})
    .withMessage('Stock must be at least 0'),
  // body('image').notEmpty().withMessage('Product image is required'),
  validateRequest,
];

// Validation rules for updating a product
exports.updateProductValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('name').optional().notEmpty().withMessage('Product name cannot be empty'),
  body('description').optional().notEmpty().withMessage('Product description cannot be empty'),
  body('price')
    .optional()
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({min: 0})
    .withMessage('Price must be at least 0'),
  body('category')
    .optional()
    .isMongoId()
    .withMessage('Invalid category ID'),
  body('stock')
    .optional()
    .isNumeric()
    .withMessage('Stock must be a number')
    .isInt({min: 0})
    .withMessage('Stock must be at least 0'),
  validateRequest,
];

// Validation rules for product ID
exports.productIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid product ID'),
  validateRequest,
];