const User = require("../models/user.model");
const asyncHandler = require("express-async-handler");
const apiError = require("../utils/apiError");

/**
 * @desc get all users
 * @route GET /api/v1/users
 * @access private ( admin only )
 * @method GET
 */
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find();
  res.status(200).json({
    status: "success",
    data: users,
  });
});

/**
 * @desc get single user
 * @route GET /api/v1/users/:id
 * @access private ( admin only )
 * @method GET
 */
exports.getSingleUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new apiError("User not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: user,
  });
});

/**
 * @desc delete user
 * @route DELETE /api/v1/users/:id
 * @access private ( admin only )
 * @method DELETE
 */
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return next(new apiError("User not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: null,
  });
});