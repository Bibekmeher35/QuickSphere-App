const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  listUsers,
  listProviders,
  approveProvider,
  listBookings,
  revenueStats,
} = require('../controllers/adminController');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/users', listUsers);
router.get('/providers', listProviders);
router.patch('/providers/:id/approve', approveProvider);
router.get('/bookings', listBookings);
router.get('/analytics', revenueStats);

module.exports = router;
