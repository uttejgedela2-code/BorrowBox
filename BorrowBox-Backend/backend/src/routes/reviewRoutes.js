const express = require('express');
const controller = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { validateReview } = require('../validators/requestValidators');

const router = express.Router();

router.use(protect);

router.post('/', validateReview, controller.createReview);
router.get('/user/:userId', controller.getUserReviews);

module.exports = router;
