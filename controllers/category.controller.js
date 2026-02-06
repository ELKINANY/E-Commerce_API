const Category = require("../models/category.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");
const uploadToCloudinary = require("../utils/uploadImage");

/**
 * @desc Create a new category
 * @route POST /api/v1/categories
 * @access private (admin only)
 * @method POST
 */
exports.createCategory = asyncHandler(async (req, res, next) => {
  // If there's an image file in the request, upload it to Cloudinary
  if (req.file) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        `users/${Date.now()}_${req.file.originalname}`
      );
      req.body.image = result.secure_url;
    } catch (error) {
      return next(new apiError("Image upload failed", 500));
    }
  }
  const category = await Category.create(req.body);
  res.status(201).json({
    status: "success",
    data: {
      category,
    },
  });
});

/**
 * @desc Get all categories
 * @route GET /api/v1/categories
 * @access public
 * @method GET
 */
exports.getAllCategories = asyncHandler(async (req, res, next) => {
  const categories = await Category.find();
  res.status(200).json({
    status: "success",
    data: {
      categories,
    },
  });
});

/**
 * @desc Get a single category by ID
 * @route GET /api/v1/categories/:id
 * @access public
 * @method GET
 */
exports.getCategoryById = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new apiError("Category not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: {
      category,
    },
  });
});

/**
 * @desc Update a category by ID
 * @route PUT /api/v1/categories/:id
 * @access private (admin only)
 * @method PUT
 */
exports.updateCategory = asyncHandler(async (req, res, next) => {
  // If there's an image file in the request, upload it to Cloudinary
  if (req.file) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        `users/${Date.now()}_${req.file.originalname}`
      );
      req.body.image = result.secure_url;
    } catch (error) {
      return next(new apiError("Image upload failed", 500));
    }
  }
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    return next(new apiError("Category not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: {
      category,
    },
  });
});

/**
 * @desc Delete a category by ID
 * @route DELETE /api/v1/categories/:id
 * @access private (admin only)
 * @method DELETE
 */
exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return next(new apiError("Category not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: null,
  });
});
