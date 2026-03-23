const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { createOrder, verifyPayment } = require('../controllers/paymentsController');

const router = express.Router();

router.post('/:id/pay/create-order', requireAuth, createOrder);
router.post('/:id/pay/verify', requireAuth, verifyPayment);

module.exports = router;

