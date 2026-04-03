const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const CallMapping = require('../models/CallMapping');
const { assignNumber } = require('./callController');

async function getProviderForUser(userId) {
  return Provider.findOne({ userId });
}

async function getProfile(req, res) {
  const userId = req.user?.sub;
  const p = await getProviderForUser(userId);
  if (!p) return res.status(404).json({ error: 'Provider profile not found' });
  return res.json({ provider: p });
}

async function listBookings(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const bookings = await Booking.find({ providerId: provider._id })
    .sort({ scheduledAt: -1 })
    .populate('userId', 'name email phone')
    .populate('serviceId', 'name category basePrice');

  return res.json({ bookings, provider });
}

async function getBookingById(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const booking = await Booking.findOne({ _id: req.params.id, providerId: provider._id })
    .populate('userId', 'name email phone')
    .populate('serviceId', 'name category basePrice');
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  return res.json({ booking });
}

async function updateProfile(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const { locationText, skills, locationCoordinates } = req.body;
  if (typeof locationText !== 'undefined') {
    if (typeof locationText !== 'string' || !locationText.trim()) {
      return res.status(400).json({ error: 'Location text must be a valid string' });
    }
    provider.locationText = locationText.trim();
  }

  if (typeof skills !== 'undefined') {
    let parsedSkills = [];
    if (Array.isArray(skills)) {
      parsedSkills = skills.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof skills === 'string') {
      parsedSkills = skills.split(',').map((s) => s.trim()).filter(Boolean);
    }
    provider.skills = parsedSkills;
  }

  // Accept GPS coordinates from map picker
  if (Array.isArray(locationCoordinates) && locationCoordinates.length === 2) {
    provider.locationCoordinates = locationCoordinates;
  }

  await provider.save();
  return res.json({ provider });
}

async function updateAvailability(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const { available } = req.body;
  if (typeof available !== 'boolean') {
    return res.status(400).json({ error: '"available" must be a boolean' });
  }
  provider.available = available;
  await provider.save();
  return res.json({ provider });
}

async function acceptBooking(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const booking = await Booking.findOne({ _id: req.params.id, providerId: provider._id });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'Pending') {
    return res.status(400).json({ error: 'Only pending bookings can be accepted' });
  }

  booking.status = 'Accepted';
  booking.timeline.push({ status: 'Accepted', at: new Date() });
  await booking.save();

  // Initialize call masking when provider accepts
  try {
    await assignNumber(booking._id);
  } catch (err) {
    console.error('Call masking assignment failed:', err);
    // We don't fail the booking acceptance if call masking fails, but we log it.
  }

  const populated = await Booking.findById(booking._id)
    .populate('userId', 'name email phone')
    .populate('serviceId', 'name category basePrice');
  return res.json({ booking: populated });
}

async function rejectBooking(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const booking = await Booking.findOne({ _id: req.params.id, providerId: provider._id });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'Pending') {
    return res.status(400).json({ error: 'Only pending bookings can be rejected' });
  }

  booking.status = 'Rejected';
  booking.timeline.push({ status: 'Rejected', at: new Date() });
  await booking.save();

  const populated = await Booking.findById(booking._id)
    .populate('userId', 'name email phone')
    .populate('serviceId', 'name category basePrice');
  return res.json({ booking: populated });
}

async function startWork(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const booking = await Booking.findOne({ _id: req.params.id, providerId: provider._id });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'Accepted') {
    return res.status(400).json({ error: 'Only accepted bookings can be started' });
  }

  booking.status = 'Active';
  booking.timeline.push({ status: 'Active', at: new Date() });
  await booking.save();

  const populated = await Booking.findById(booking._id)
    .populate('userId', 'name email phone')
    .populate('serviceId', 'name category basePrice');
  return res.json({ booking: populated });
}

async function completeBooking(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const booking = await Booking.findOne({ _id: req.params.id, providerId: provider._id });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.status !== 'Active' && booking.status !== 'Accepted') {
    return res.status(400).json({ error: 'Only active bookings can be marked completed' });
  }

  booking.status = 'Completed';
  booking.timeline.push({ status: 'Completed', at: new Date() });
  await booking.save();

  // Expire call masking when booking is completed
  try {
    await CallMapping.findOneAndUpdate(
      { bookingId: booking._id },
      { active: false, expiresAt: new Date() } // Immediate expiry for security
    );
  } catch (err) {
    console.error('Failed to expire call mapping:', err);
  }

  const populated = await Booking.findById(booking._id)
    .populate('userId', 'name email phone')
    .populate('serviceId', 'name category basePrice');
  return res.json({ booking: populated });
}

async function earnings(req, res) {
  const userId = req.user?.sub;
  const provider = await getProviderForUser(userId);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });

  const agg = await Booking.aggregate([
    { $match: { providerId: provider._id, status: 'Paid' } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$price' },
        paidJobs: { $sum: 1 },
      },
    },
  ]);

  const pendingPay = await Booking.countDocuments({
    providerId: provider._id,
    status: 'Completed',
  });

  const pendingJobs = await Booking.countDocuments({
    providerId: provider._id,
    status: 'Pending',
  });

  const summary = agg[0] || { totalRevenue: 0, paidJobs: 0 };
  return res.json({
    ...summary,
    awaitingPayment: pendingPay,
    pendingJobs,
    providerId: provider._id,
  });
}

module.exports = {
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
};
