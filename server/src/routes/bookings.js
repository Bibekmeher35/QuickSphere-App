const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { createBooking, listMyBookings, getBookingById, deleteBooking } = require('../controllers/bookingsController');

const router = express.Router();

router.post('/', requireAuth, requireRole('customer'), createBooking);
router.get('/user', requireAuth, requireRole('customer'), listMyBookings);
router.get('/:id', requireAuth, requireRole('customer'), getBookingById);
router.delete('/:id', requireAuth, requireRole('customer'), deleteBooking);

module.exports = router;

