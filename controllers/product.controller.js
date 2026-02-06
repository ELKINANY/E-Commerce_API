const Product = require("../models/product.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");
const uploadToCloudinary = require("../utils/uploadImage");

/**
 * @desc Create a new product
 * @route POST /api/v1/products
 * @access private (admin only)
 * @method POST
 */
exports.createProduct = asyncHandler(async (req, res, next) => {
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
  const product = await Product.create(req.body);
  res.status(201).json({
    status: "success",
    data: {
      product,
    },
  });
});

/**
 * @desc Get all products
 * @route GET /api/v1/products
 * @access public
 * @method GET
 */
exports.getAllProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find().populate("category").populate("brand");
  res.status(200).json({
    status: "success",
    data: {
      products,
    },
  });
});

/**
 * @desc Get a single product by ID
 * @route GET /api/v1/products/:id
 * @access public
 * @method GET
 */
exports.getProductById = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate("category");
  if (!product) {
    return next(new apiError("Product not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: {
      product,
    },
  });
});

/**
 * @desc Update a product by ID
 * @route PUT /api/v1/products/:id
 * @access private (admin only)
 * @method PUT
 */
exports.updateProduct = asyncHandler(async (req, res, next) => {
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
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return next(new apiError("Product not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      product,
    },
  });
});

/**
 * @desc Delete a product by ID
 * @route DELETE /api/v1/products/:id
 * @access private (admin only)
 * @method DELETE
 */
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new apiError("Product not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: null,
  });
});
