const router = require("express").Router();

// Controllers
const {
  createBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
} = require("../controllers/brand.controller");

// Validations
const {
  createBrandValidation,
  updateBrandValidation,
  brandIdValidation,
} = require("../utils/validation/brand.validation");

// Middlewares
const { protect, allowedTo } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

// Brand routes
router.post(
  "/",
  protect,
  allowedTo("admin"),
  upload.single("image"),
  createBrandValidation,
  createBrand
);
router.get("/", getAllBrands);
router.get("/:id", brandIdValidation, getBrandById);
router.put(
  "/:id",
  protect,
  allowedTo("admin"),
  upload.single("image"),
  brandIdValidation,
  updateBrandValidation,
  updateBrand
);
router.delete(
  "/:id",
  protect,
  allowedTo("admin"),
  brandIdValidation,
  deleteBrand
);

module.exports = router;
