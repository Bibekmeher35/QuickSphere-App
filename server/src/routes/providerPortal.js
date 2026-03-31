const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  getProfile,
  updateProfile,
  listBookings,
  getBookingById,
  updateAvailability,
  acceptBooking,
  rejectBooking,
  startWork,
  completeBooking,
  earnings,
} = require('../controllers/providerPortalController');

const router = express.Router();

router.use(requireAuth, requireRole('provider'));

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/profile/availability', updateAvailability);
router.get('/bookings', listBookings);
router.get('/bookings/:id', getBookingById);
router.post('/bookings/:id/accept', acceptBooking);
router.post('/bookings/:id/reject', rejectBooking);
router.post('/bookings/:id/start', startWork);
router.post('/bookings/:id/complete', completeBooking);
router.get('/earnings', earnings);

module.exports = router;
