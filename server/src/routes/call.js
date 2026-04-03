const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { handleIncomingCall, getCallDetails } = require('../controllers/callController');

const router = express.Router();

/**
 * Handle incoming calls from Exotel (Standard Webhook)
 * Publicly accessible by Exotel services.
 */
router.post('/webhook', handleIncomingCall);
router.get('/webhook', handleIncomingCall); // Some providers use GET

/**
 * Get virtual number details for a specific booking.
 */
router.get('/:bookingId', requireAuth, getCallDetails);

module.exports = router;
