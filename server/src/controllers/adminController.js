const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const User = require('../models/User');

async function listUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 }).select('-passwordHash').lean();
  return res.json({ users });
}

async function listProviders(req, res) {
  const providers = await Provider.find().sort({ createdAt: -1 }).populate('userId', 'name email phone').lean();
  return res.json({ providers });
}

async function approveProvider(req, res) {
  const p = await Provider.findByIdAndUpdate(req.params.id, { $set: { approved: true } }, { new: true });
  if (!p) return res.status(404).json({ error: 'Provider not found' });
  return res.json({ provider: p });
}

async function listBookings(req, res) {
  const bookings = await Booking.find()
    .sort({ createdAt: -1 })
    .populate('userId', 'name email phone')
    .populate('providerId', 'name locationText approved')
    .populate('serviceId', 'name category basePrice')
    .lean();
  return res.json({ bookings });
}

async function revenueStats(req, res) {
  const paid = await Booking.aggregate([
    { $match: { status: 'Paid' } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$price' },
        paidBookings: { $sum: 1 },
      },
    },
  ]);

  const byStatus = await Booking.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const userCounts = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);

  const summary = paid[0] || { totalRevenue: 0, paidBookings: 0 };
  return res.json({
    revenue: summary,
    bookingsByStatus: byStatus,
    usersByRole: userCounts,
  });
}

module.exports = {
  listUsers,
  listProviders,
  approveProvider,
  listBookings,
  revenueStats,
};
