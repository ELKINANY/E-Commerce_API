const Review = require("../models/review.model");
const Product = require("../models/product.model");
const apiError = require("../utils/apiError");

/**
 * @desc    Add new review to a product
 * @route   POST /api/v1/products/:productId/reviews
 * @access  Private (only logged-in users)
 * @method  POST
 */
exports.createReview = async (req, res, next) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return next(new apiError("Product not found", 404));
  }

  try {
    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating:Number(rating),
      comment,
    });

    // Update product's reviews, numReviews, and averageRating
    const product = await Product.findById(productId).populate("reviews");
    product.reviews.push(review._id);

    product.numReviews = product.reviews.length;
    product.averageRating =
      product.reviews.reduce((acc, r) => acc + r.rating, 0) /
      product.reviews.length;

    await product.save({ validateBeforeSave: false });

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all reviews for a specific product
 * @route   GET /api/v1/products/:productId/reviews
 * @access  Public
 * @method  GET
 */
exports.getProductReviews = async (req, res, next) => {
  const { productId } = req.params;
  const reviews = await Review.find({ product: productId })
    .populate("user", "name"); // نجيب اسم اليوزر بس

  res.status(200).json({ success: true, count: reviews.length, data: reviews });
};

/**
 * @desc    Update a review
 * @route   PUT /api/v1/products/:productId/reviews/:id
 * @access  Private (admin or the user who created the review)
 * @method  PUT
 */
exports.updateReview = async (req, res, next) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return next(new apiError("Review not found", 404));
  }

  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return next(new apiError("Not authorized to update this review", 403));
  }

  review.rating = req.body.rating || review.rating;
  review.comment = req.body.comment || review.comment;
  await review.save();

  res.status(200).json({ success: true, data: review });
};

/**
 * @desc    Delete a review
 * @route   DELETE /api/v1/products/:productId/reviews/:id
 * @access  Private (admin or the user who created the review)
 * @method  DELETE
 */
exports.deleteReview = async (req, res, next) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return next(new apiError("Review not found", 404));
  }

  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return next(new apiError("Not authorized to delete this review", 403));
  }

  await review.deleteOne();

  // تحديث بيانات المنتج
  const product = await Product.findById(review.product).populate("reviews");
  product.numReviews = product.reviews.length;
  product.averageRating =
    product.reviews.length > 0
      ? product.reviews.reduce((acc, r) => acc + r.rating, 0) /
        product.reviews.length
      : 0;

  await product.save();

  res.status(200).json({ success: true, message: "Review deleted" });
};
