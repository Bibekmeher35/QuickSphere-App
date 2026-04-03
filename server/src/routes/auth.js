const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { 
  register, 
  registerProvider, 
  login, 
  verifyEmailOtp, 
  resendOtp, 
  forgotPassword, 
  resetPassword, 
  me 
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/register-provider', registerProvider);
router.post('/login', login);
router.post('/verify-email', verifyEmailOtp);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', requireAuth, me);

module.exports = router;

