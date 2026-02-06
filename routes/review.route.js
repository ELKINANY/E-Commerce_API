const router = require("express").Router({mergeParams: true});

// Controllers
const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
} = require("../controllers/review.controller");

const { protect, allowedTo } = require("../middlewares/auth.middleware");

// Get all reviews for a product or create a new review
router.route("/")
  .get(getProductReviews)
  .post(protect, allowedTo("user") , createReview);

// Update or delete a review
router.route("/:id")
  .put(protect, allowedTo("user"), updateReview)
  .delete(protect, allowedTo("user", "admin"), deleteReview);

module.exports = router;