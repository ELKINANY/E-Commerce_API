const Brand = require("../models/brand.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");
const uploadToCloudinary = require("../utils/uploadImage");

/**
 * @desc Create a new brand
 * @route POST /api/v1/brands
 * @access private (admin only)
 * @method POST
 */
exports.createBrand = asyncHandler(async (req, res, next) => {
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
  const brand = await Brand.create(req.body);
  res.status(201).json({
    status: "success",
    data: {
      brand,
    },
  });
});

/**
 * @desc Get all brands
 * @route GET /api/v1/brands
 * @access public
 * @method GET
 */
exports.getAllBrands = asyncHandler(async (req, res, next) => {
  const brands = await Brand.find();
  res.status(200).json({
    status: "success",
    data: {
      brands,
    },
  });
});

/**
 * @desc Get a single brand by ID
 * @route GET /api/v1/brands/:id
 * @access public
 * @method GET
 */
exports.getBrandById = asyncHandler(async (req, res, next) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    return next(new apiError("Brand not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: {
      brand,
    },
  });
});

/**
 * @desc Update a brand by ID
 * @route PUT /api/v1/brands/:id
 * @access private (admin only)
 * @method PUT
 */
exports.updateBrand = asyncHandler(async (req, res, next) => {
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
  const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!brand) {
    return next(new apiError("Brand not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: {
      brand,
    },
  });
});

/**
 * @desc Delete a brand by ID
 * @route DELETE /api/v1/brands/:id
 * @access private (admin only)
 * @method DELETE
 */
exports.deleteBrand = asyncHandler(async (req, res, next) => {
  const brand = await Brand.findByIdAndDelete(req.params.id);
  if (!brand) {
    return next(new apiError("Brand not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: null,
  });
});
