const router = require("express").Router();

// Controllers
const {
  register,
  login,
  forgotPassword,
  verifyResetCode,
  resetPassword,
  updateProfile,
  getProfile,
  deleteMe,
} = require("../controllers/auth.controller");

const {
  getAllUsers,
  getSingleUser,
  deleteUser,
} = require("../controllers/user.controller");

// Validations
const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  updateProfileValidation,
} = require("../utils/validation/auth.validation");

// Middlewares
const { protect, allowedTo } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

// Auth routes
router.post("/register", upload.single("image"), registerValidation, register);
router.post("/login", loginValidation, login);
router.post("/forgot-password", forgotPasswordValidation, forgotPassword);
router.post("/verify-reset-code", verifyResetCode);
router.post("/reset-password", resetPasswordValidation, resetPassword);

// Protected user routes
router.put(
  "/update-profile",
  protect,
  allowedTo("user", "admin"),
  upload.single("image"),
  updateProfileValidation,
  updateProfile
);
router.get("/profile", protect, allowedTo("user", "admin"), getProfile);
router.delete("/delete-me", protect, allowedTo("user", "admin"), deleteMe);

// Admin routes
router.get("/admin/users", protect, allowedTo("admin"), getAllUsers);
router.get("/admin/users/:id", protect, allowedTo("admin"), getSingleUser);
router.delete("/admin/users/:id", protect, allowedTo("admin"), deleteUser);

module.exports = router;
