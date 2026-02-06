const {body, param} = require('express-validator');
const validateRequest = require('../../middlewares/validation.middleware');

// Validation for creating a new brand
exports.createBrandValidation = [
  body('title')
    .notEmpty()
    .withMessage('Brand title is required')
    .isLength({max: 200})
    .withMessage('Brand title must not exceed 200 characters'),
    body("image").optional().isURL().withMessage("Image must be a valid URL"),
  validateRequest
];

// Validation for update brand
exports.updateBrandValidation = [
  param('id')
    .notEmpty()
    .withMessage('Brand ID is required')
    .isMongoId()
    .withMessage('Invalid brand ID format'),
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Brand title cannot be empty')
    .isLength({max: 200})
    .withMessage('Brand title must not exceed 200 characters'),
  validateRequest
];

// Validation for brand ID
exports.brandIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Brand ID is required')
    .isMongoId()
    .withMessage('Invalid brand ID format'),
  validateRequest
];