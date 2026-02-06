const router = require("express").Router();

// Controllers
const {
  getCart,
  addItemToCart,
  removeItemFromCart,
  clearCart,
  updateItemQuantity,
} = require("../controllers/cart.controller");

// middlewares
const { protect, allowedTo } = require("../middlewares/auth.middleware");

// Cart routes
router.get("/", protect, allowedTo("user"), getCart);
router.post("/add", protect, allowedTo("user"), addItemToCart);
router.delete(
  "/remove/:productId",
  protect,
  allowedTo("user"),
  removeItemFromCart
);
router.delete("/clear", protect, allowedTo("user"), clearCart);
router.put("/update/:productId", protect, allowedTo("user"), updateItemQuantity);

module.exports = router;
