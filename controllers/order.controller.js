const Order = require('../models/order.model');
const asyncHandler = require('express-async-handler');
const apiError = require('../utils/apiError');
const Cart = require('../models/cart.model');
const sendEmail = require('../utils/sendEmail');
const User = require('../models/user.model');

/**
 * @desc Create a new order
 * @route POST /api/v1/orders
 * @access Private
 * @method POST
 */
exports.createCashOrder = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;

  // Get the user's cart
  const cart = await Cart.findOne({ user: userId }).populate('items.product', 'name price');
  if (!cart || cart.items.length === 0) {
    return next(new apiError('Cart is empty', 400));
  }

  // Calculate total price
  const totalPrice = cart.items.reduce((total, item) => {
    return total + item.quantity * item.product.price;
  }, 0);

  // Create order items from cart items
  const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
    }));

  const order = await Order.create({
    user: userId,
    items: orderItems,
    totalPrice,
    paymentMethod: 'cash',
    shippingAddress: req.body.shippingAddress,
  });

  // Send order confirmation email
  try {
    const user = await User.findById(userId);
    await sendEmail({
      email: user.email,
      subject: 'Order Confirmation',
      message: `Your order with ID ${order._id} has been placed successfully to your shipping address ${req.body.shippingAddress}.`,
    });
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
  }

  cart.items = [];
  await cart.save();

  res.status(201).json({
    status: 'success',
    data: {
      order,
    },
  });
});

/**
 * @desc Create order from Stripe session
 * @route POST /api/v1/orders/stripe-order
 * @access Private
 * @method POST
 */
exports.createStripeOrder = asyncHandler(async (session) => {
  const cartId = session.client_reference_id;
  const shippingAddress = JSON.parse(session.metadata.shippingAddress);
  const userEmail = session.customer_email;

  // Find the user by email
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw new apiError('User not found', 404);
  }

  // Get the cart by ID
  const cart = await Cart.findById(cartId).populate('items.product', 'name price');
  if (!cart || cart.items.length === 0) {
    throw new apiError('Cart is empty', 400);
  }

  // Calculate total price
  const totalPrice = cart.items.reduce((total, item) => {
    return total + item.quantity * item.product.price;
  }, 0);

  // Create order items from cart items
  const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
    }));

  // Create the order
  const order = await Order.create({
    user: user._id,
    items: orderItems,
    totalPrice,
    paymentMethod: 'card',
    isPaid: true,
    paidAt: Date.now(),
    shippingAddress,
  });

  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  // Send order confirmation email
  try {
    await sendEmail({
      email: user.email,
      subject: 'Order Confirmation',
      message: `Your order with ID ${order._id} has been placed successfully to your shipping address ${JSON.stringify(shippingAddress)}.`,
    });
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
  }

  return order;
});

/**
 * @desc Get all orders (admin only)
 * @route GET /api/v1/orders
 * @access Private/Admin
 * @method GET
 */
exports.getAllOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.find().populate('user', 'firstName lastName email').populate('items.product', 'name price');
  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: {
      orders,
    },
  });
});

/**
 * @desc Get logged in user's orders
 * @route GET /api/v1/orders/my-orders
 * @access Private
 * @method GET
 */
exports.getMyOrders = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const orders = await Order.find({ user: userId }).populate('items.product', 'name price');
  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: {
      orders,
    },
  });
});

/**
 * @desc Get single order by ID
 * @route GET /api/v1/orders/:id
 * @access Private
 * @method GET
 */
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const orderId = req.params.id;
  const order = await Order.findById(orderId).populate('user', 'firstName lastName email').populate('items.product', 'name price');
  if (!order) {
    return next(new apiError('Order not found', 404));
  }
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new apiError('Not authorized to view this order', 403));
  }
  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});

/**
 * @desc Update order status (admin only)
 * @route PUT /api/v1/orders/:id
 * @access Private/Admin
 * @method PUT
 */
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const orderId = req.params.id;
  const { status, isPaid } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    return next(new apiError('Order not found', 404));
  }
  order.status = status || order.status;
  if (isPaid && !order.isPaid) {
    order.isPaid = true;
    order.paidAt = Date.now();
  }
  await order.save();
  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});

/**
 * @desc Delete an order (admin only)
 * @route DELETE /api/v1/orders/:id
 * @access Private/Admin
 * @method DELETE
 */
exports.deleteOrder = asyncHandler(async (req, res, next) => {
  const orderId = req.params.id;
  const order = await Order.findByIdAndDelete(orderId);
  if (!order) {
    return next(new apiError('Order not found', 404));
  }
  res.status(200).json({
    status: 'success',
    message: 'Order deleted successfully',
    data: null,
  });
});

/**
 * @desc user cancel order
 * @route PUT /api/v1/orders/cancel-order/:id
 * @access Private
 * @method PUT
 */
exports.userCancelOrder = asyncHandler(async (req, res, next) => {
  const orderId = req.params.id;
  const order = await Order.findById(orderId);
  if (!order) {
    return next(new apiError('Order not found', 404));
  }
  if (order.user.toString() !== req.user._id.toString()) {
    return next(new apiError('Not authorized to cancel this order', 403));
  }
  if (order.status === 'delivered') {
    return next(new apiError('Delivered orders cannot be canceled', 400));
  }
  order.status = 'cancelled';
  await order.save();

  //send email to user
  await sendEmail({
    email: req.user.email,
    subject: 'Order Cancelled',
    message: `Your order with ID ${order._id} has been canceled successfully.`,
  });

  res.status(200).json({
    status: 'success',
    message: 'Order canceled successfully',
    data: {
      order,
    },
  });
});