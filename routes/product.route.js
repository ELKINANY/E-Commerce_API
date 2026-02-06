const router = require("express").Router();

// Controllers
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

// Validations
const {
  createProductValidation,
  updateProductValidation,
  productIdValidation,
} = require("../utils/validation/product.validation");

// Middlewares
const { protect, allowedTo } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

// Product routes
router.post(
  "/",
  protect,
  allowedTo("admin"),
  upload.single("image"),
  createProductValidation,
  createProduct
);

router.get("/", getAllProducts);

router.get("/:id", productIdValidation, getProductById);

router.put(
  "/:id",
  protect,
  allowedTo("admin"),
  upload.single("image"),
  productIdValidation,
  updateProductValidation,
  updateProduct
);

router.delete(
  "/:id",
  protect,
  allowedTo("admin"),
  productIdValidation,
  deleteProduct
);

//review routes
router.use("/:productId/reviews", require("./review.route"));

module.exports = router;