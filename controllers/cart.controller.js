const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");

/**
 * @desc Get the current user's cart
 * @route GET /api/v1/cart
 * @access private (user only)
 * @method GET
 */
exports.getCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product"
  );
  if (!cart) {
    return next(new apiError("Cart not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: { cart },
  });
});

/**
 * @desc Add item to cart
 * @route POST /api/v1/cart
 * @access private (user only)
 * @method POST
 */
exports.addItemToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity < 1) {
    return next(
      new apiError("Product ID and valid quantity are required", 400)
    );
  }

  const product = await Product.findById(productId).populate("name");
  if (!product) {
    return next(new apiError("Product not found", 404));
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
      totalPrice: 0,
    });
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex > -1) {
    cart.items[itemIndex].quantity += Number(quantity);
  } else {
    cart.items.push({
      product: productId,
      quantity,
      productName: product.name,
      price: product.price,
    });
  }

  cart.totalPrice += product.price * quantity;
  await cart.save();

  res.status(200).json({
    status: "success",
    data: { cart },
  });
});

/**
 * @desc Remove item from cart
 * @route DELETE /api/v1/cart/:productId
 * @access private (user only)
 * @method DELETE
 */
exports.removeItemFromCart = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new apiError("Cart not found", 404));
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex === -1) {
    return next(new apiError("Product not found in cart", 404));
  }

  const product = await Product.findById(productId);
  if (product) {
    cart.totalPrice -= product.price * cart.items[itemIndex].quantity;
  }

  cart.items.splice(itemIndex, 1);
  await cart.save();

  res.status(200).json({
    status: "success",
    data: { cart },
  });
});

/**
 * @desc Clear the cart
 * @route DELETE /api/v1/cart
 * @access private (user only)
 * @method DELETE
 */
exports.clearCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new apiError("Cart not found", 404));
  }

  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(200).json({
    status: "success",
    data: { cart },
  });
});

/**
 * @desc Update item quantity in cart
 * @route PUT /api/v1/cart
 * @access private (user only)
 * @method PUT
 */
exports.updateItemQuantity = asyncHandler(async (req, res, next) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  if (!productId || !quantity || quantity < 1) {
    return next(
      new apiError("Product ID and valid quantity are required", 400)
    );
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new apiError("Cart not found", 404));
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex === -1) {
    return next(new apiError("Product not found in cart", 404));
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new apiError("Product not found", 404));
  }

  const oldQuantity = cart.items[itemIndex].quantity;
  cart.items[itemIndex].quantity = quantity;
  cart.totalPrice += product.price * (quantity - oldQuantity);
  await cart.save();

  res.status(200).json({
    status: "success",
    data: { cart },
  });
});
