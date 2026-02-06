const Wishlist = require("../models/wishlist.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");

/**
 * @desc Get the user's wishlist (create if not exists)
 * @route GET /api/v1/wishlist
 * @access private (user only)
 * @method GET
 */
exports.getWishlist = asyncHandler(async (req, res, next) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }
  res.status(200).json({
    status: "success",
    data: { wishlist },
  });
});

/**
 * @desc Add product to wishlist
 * @route POST /api/v1/wishlist/add
 * @access private (user only)
 * @method POST
 */
exports.addToWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
  } else {
    if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
      await wishlist.save();
    }
  }
  await wishlist.populate("products");
  res.status(200).json({
    status: "success",
    data: { wishlist },
  });
});

/**
 * @desc Remove product from wishlist
 * @route POST /api/v1/wishlist/remove
 * @access private (user only)
 * @method POST
 */
exports.removeFromWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.body;
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    return next(new apiError("Wishlist not found", 404));
  }
  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );
  await wishlist.save();
  res.status(200).json({
    status: "success",
    data: { 
      wishlist
    },
  });
});