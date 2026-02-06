const router = require('express').Router();
const { getWishlist, addToWishlist, removeFromWishlist } = require('../controllers/wishlist.controller');
const { protect, allowedTo } = require('../middlewares/auth.middleware');

// Wishlist routes
router.use(protect, allowedTo('user'));
router.get('/', getWishlist);
router.post('/add', addToWishlist);
router.post('/remove', removeFromWishlist);

module.exports = router;