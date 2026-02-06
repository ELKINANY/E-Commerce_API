const router = require("express").Router();

// Controllers
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");

// Validations
const {
  createCategoryValidation,
  updateCategoryValidation,
  categoryIdValidation,
} = require("../utils/validation/category.validation");

// Middlewares
const { protect, allowedTo } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

// Category routes
router.post(
  "/",
  protect,
  allowedTo("admin"),
  upload.single("image"),
  createCategoryValidation,
  createCategory
);
router.get("/", getAllCategories);
router.get("/:id", categoryIdValidation, getCategoryById);
router.put(
  "/:id",
  protect,
  allowedTo("admin"),
  upload.single("image"),
  categoryIdValidation,
  updateCategoryValidation,
  updateCategory
);
router.delete(
  "/:id",
  protect,
  allowedTo("admin"),
  categoryIdValidation,
  deleteCategory
);

module.exports = router;
