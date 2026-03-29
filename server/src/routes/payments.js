const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { createOrder, verifyPayment } = require('../controllers/paymentsController');

const router = express.Router();

router.post('/:id/pay/create-order', requireAuth, requireRole('customer'), createOrder);
router.post('/:id/pay/verify', requireAuth, requireRole('customer'), verifyPayment);

module.exports = router;

