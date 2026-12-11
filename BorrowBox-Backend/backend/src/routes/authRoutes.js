const express = require('express');
const controller = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegister, validateLogin, validateProfileUpdate } = require('../validators/requestValidators');

const router = express.Router();

router.post('/register', validateRegister, controller.register);
router.post('/login', validateLogin, controller.login);
router.get('/me', protect, controller.getMe);
router.put('/me', protect, validateProfileUpdate, controller.updateMe);

module.exports = router;
