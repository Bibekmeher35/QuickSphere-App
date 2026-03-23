const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { createBooking, listMyBookings, getBookingById } = require('../controllers/bookingsController');

const router = express.Router();

router.post('/', requireAuth, createBooking);
router.get('/user', requireAuth, listMyBookings);
router.get('/:id', requireAuth, getBookingById);

module.exports = router;

