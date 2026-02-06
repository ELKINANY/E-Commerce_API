const asyncHandler = require('express-async-handler');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Cart = require('../models/cart.model');
const { createStripeOrder } = require('./order.controller');

/**
 * @desc Create Stripe checkout session
 * @route POST /api/v1/payments/checkout-session
 * @access Private
 * @method POST
 */
exports.checkoutSession = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  const totalPrice = cart.items.reduce((sum, item) => sum + item.quantity * item.product.price, 0);

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'egp',
          product_data: { name: `Order from ${req.user.username}` },
          unit_amount: totalPrice * 100,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${req.protocol}://${req.get('host')}/api/v1/orders/success`,
    cancel_url: `${req.protocol}://${req.get('host')}/api/v1/orders/cancel`,
    customer_email: req.user.email,
    client_reference_id: cart._id.toString(),
    metadata: { 
      shippingAddress: JSON.stringify(req.body.shippingAddress),
      userId: userId.toString(),
      cartId: cart._id.toString()
    },
  });

  res.status(200).json({ status: 'success', session });
});

/**
 * @desc Handle Stripe webhook
 * @route POST /api/v1/payments/webhook
 * @access Public
 * @method POST
 */
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;    
    try {
      // إنشاء الـ order
      const order = await createStripeOrder(session);
      
      // تحديث حالة الـ order لـ paid
      if (order) {
        order.status = 'paid';
        order.isPaid = true;
        order.paidAt = new Date();
        order.paymentMethod = 'card';
        // حفظ الـ checkout session ID للمرجعية
        order.checkoutSessionId = session.id;
        
        await order.save();
      }
      
    } catch (err) {
      return res.status(500).send('Webhook order creation failed');
    }
  }

  res.sendStatus(200);
};