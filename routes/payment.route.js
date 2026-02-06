const express = require("express");
const router = express.Router();
const { checkoutSession } = require("../controllers/payment.controller");
const { protect, allowedTo } = require("../middlewares/auth.middleware");

// checkout
router.post(
  "/checkout-session",
  protect,
  allowedTo("user", "admin"),
  checkoutSession
);

module.exports = router;
