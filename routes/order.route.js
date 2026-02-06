const router = require("express").Router();

const {
	createCashOrder,
	createStripeOrder,
	getAllOrders,
	getMyOrders,
	getOrderById,
	updateOrderStatus,
	deleteOrder,
	userCancelOrder
} = require("../controllers/order.controller");

const { protect, allowedTo } = require("../middlewares/auth.middleware");

// Create cash order
router.post("/cash", protect, allowedTo("user", "admin"), createCashOrder);

// Get all orders (admin only)
router.get("/", protect, allowedTo("admin"), getAllOrders);

// Get logged in user's orders
router.get("/my-orders", protect, allowedTo("user", "admin"), getMyOrders);

// Get single order by ID
router.get("/:id", protect, allowedTo("user", "admin"), getOrderById);

// Update order status (admin only)
router.put("/:id", protect, allowedTo("admin"), updateOrderStatus);

// Delete order (admin only)
router.delete("/:id", protect, allowedTo("admin"), deleteOrder);

// User cancel order
router.put("/cancel-order/:id", protect, allowedTo("user", "admin"), userCancelOrder);

module.exports = router;
