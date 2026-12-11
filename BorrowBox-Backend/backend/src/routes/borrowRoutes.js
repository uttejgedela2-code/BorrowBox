const express = require('express');
const controller = require('../controllers/borrowController');
const { protect } = require('../middleware/authMiddleware');
const { validateBorrowRequest } = require('../validators/requestValidators');

const router = express.Router();

router.use(protect);

router.post('/', validateBorrowRequest, controller.createRequest);
router.get('/sent', controller.getSent);
router.get('/received', controller.getReceived);
router.get('/dashboard', controller.getDashboard);
router.patch('/:id/approve', controller.approve);
router.patch('/:id/reject', controller.reject);
router.patch('/:id/cancel', controller.cancel);
router.patch('/:id/return', controller.confirmReturn);

module.exports = router;
