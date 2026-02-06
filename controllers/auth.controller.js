const User = require("../models/user.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");
const { generateToken } = require("../config/JWT_config");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const uploadToCloudinary = require("../utils/uploadImage");

/**
 * @desc Register a new user
 * @route POST /api/v1/auth/register
 * @access Public
 * @method POST
 */
exports.register = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  // Check if user already exists
  const existingUser = await User.findone({ email });
  if (existingUser) {
    return next(new apiError("User already exists", 400));
  }

  // If there's an image file in the request, upload it to Cloudinary
  if (req.file) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        `users/${Date.now()}_${req.file.originalname}`
      );
      req.body.image = result.secure_url;
    } catch (error) {
      return next(new apiError("Image upload failed", 500));
    }
  }

  //create token
  const token = generateToken({ email });
  const user = await User.create(req.body);
  res.status(201).json({
    status: "success",
    data: {
      user,
      token,
    },
  });
});

/**
 * @desc Login user
 * @route POST /api/v1/auth/login
 * @access Public
 * @method POST
 */
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new apiError("Invalid credentials", 401));
  }
  if (!(await user.comparePassword(password, user.password))) {
    return next(new apiError("Invalid credentials", 401));
  }

  const token = generateToken({ id: user._id });

  res.status(200).json({
    status: "success",
    data: {
      user,
      token,
    },
  });
});

/**
 * @desc forgot password
 * @route POST /api/v1/auth/forgot-password
 * @access Public
 * @method POST
 */
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  // Check if email is provided
  if (!email) {
    return next(new apiError("Please provide your email", 400));
  }

  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    return next(new apiError("No user found with this email", 404));
  }

  // Generate password reset code and set expiration
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedResetCode = crypto
    .createHash("sha256")
    .update(resetCode)
    .digest("hex");
  user.passwordResetCode = hashedResetCode;
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  user.passwordResetVerified = false;
  const message = `Hi ${user.name},\n We received a request to reset the password on your Account. \n ${resetCode} \n Enter this code to complete the reset. \n Thanks for helping us keep your account secure.\n Mohamed Elkinany`;
  try {
    await sendEmail({
      email: user.email,
      subject: "Your password reset code (valid for 10 min)",
      message,
    });
  } catch (err) {
    user.passwordResetCode = undefined;
    user.passwordResetExpires = undefined;
    user.passwordResetVerified = undefined;

    return next(new apiError("There is an error in sending email", 500));
  }

  await user.save();
  res.status(200).json({
    status: "success",
    message: "Password reset code sent to your email",
  });
});

/**
 * @desc Verify reset code
 * @route POST /api/v1/auth/verify-reset-code
 * @access Public
 * @method POST
 */
exports.verifyResetCode = asyncHandler(async (req, res, next) => {
  const { resetCode } = req.body;

  // Check if reset code is provided
  if (!resetCode) {
    return next(new apiError("Please provide reset code", 400));
  }

  // Hash the reset code to match stored value
  const hashedResetCode = crypto
    .createHash("sha256")
    .update(resetCode)
    .digest("hex");

  // Find user by hashed reset code and check expiration
  const user = await User.findOne({
    passwordResetCode: hashedResetCode,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new apiError("Invalid or expired reset code", 400));
  }

  user.passwordResetVerified = true;
  await user.save();

  res.status(200).json({
    status: "success",
    message: "Reset code is valid",
  });
});

/**
 * @desc Reset password
 * @route POST /api/v1/auth/reset-password
 * @access Public
 * @method POST
 */
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const { newPassword } = req.body;

  // Check if new password is provided
  if (!newPassword) {
    return next(new apiError("Please provide new password", 400));
  }

  // Find user who has verified reset code and not expired
  const user = await User.findOne({
    passwordResetVerified: true,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new apiError("No user found or reset code expired", 400));
  }

  // Update user's password
  user.password = newPassword;
  user.passwordResetCode = undefined;
  user.passwordResetExpires = undefined;
  user.passwordResetVerified = undefined;
  await user.save();

  res.status(200).json({
    status: "success",
    message: "Password has been reset successfully",
  });
});

/**
 * @desc Update user profile
 * @route PUT /api/v1/auth/update-profile
 * @access Private
 * @method PUT
 */
exports.updateProfile = asyncHandler(async (req, res, next) => {
  if (req.file) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        `users/${Date.now()}_${req.file.originalname}`
      );
      req.body.image = result.secure_url;
    } catch (error) {
      return next(new apiError("Image upload failed", 500));
    }
  }
  const user = await User.findByIdAndUpdate(req.user._id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: "success",
    data: user,
  });
});

/**
 * @desc Get user profile
 * @route GET /api/v1/auth/profile
 * @access Private
 * @method GET
 */
exports.getProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id).select("-password");

  if (!user) {
    return next(new apiError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: user,
  });
});

/**
 * @desc delete me
 * @route POST /api/v1/auth/delete-me
 * @access Private
 * @method POST
 */
exports.deleteMe = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.user._id);

  if (!user) {
    return next(new apiError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: null,
  });
});
