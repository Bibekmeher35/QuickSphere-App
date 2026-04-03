const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Provider = require('../models/Provider');

async function createBooking(req, res) {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { serviceId, providerId, scheduledAt, serviceLocation } = req.body || {};
    if (!serviceId || !providerId || !scheduledAt) {
      return res.status(400).json({ error: 'serviceId, providerId, scheduledAt are required' });
    }

    const scheduledDate = new Date(String(scheduledAt));
    if (Number.isNaN(scheduledDate.getTime())) {
      return res.status(400).json({ error: 'Invalid scheduledAt' });
    }

    const [service, provider] = await Promise.all([Service.findById(serviceId), Provider.findById(providerId)]);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    if (!provider.approved) {
      return res.status(400).json({ error: 'This provider is not approved for bookings yet' });
    }

    // MVP validation: provider should advertise the service category.
    if (!provider.skills.includes(service.category)) {
      return res.status(400).json({ error: 'Provider cannot perform this service category' });
    }

    const price = service.basePrice;

    // Build service location data (from client text input or map picker)
    const locData = {};
    if (serviceLocation) {
      if (serviceLocation.address) {
        locData.address = serviceLocation.address;
      }
      if (serviceLocation.coordinates && Array.isArray(serviceLocation.coordinates) && serviceLocation.coordinates.length === 2) {
        locData.coordinates = serviceLocation.coordinates;
      }
    }

    const booking = await Booking.create({
      userId,
      providerId,
      serviceId,
      scheduledAt: scheduledDate,
      price,
      status: 'Pending',
      serviceLocation: locData,
      timeline: [{ status: 'Pending', at: new Date() }],
    });

    const updated = await Booking.findById(booking._id).lean();
    return res.status(201).json({ booking: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create booking' });
  }
}

async function listMyBookings(req, res) {
  const userId = req.user?.sub;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const bookings = await Booking.find({ userId })
    .sort({ createdAt: -1 })
    .populate('providerId', 'name locationText skills ratingAvg ratingCount')
    .populate('serviceId', 'name category basePrice');

  return res.json({ bookings });
}

async function getBookingById(req, res) {
  const userId = req.user?.sub;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const booking = await Booking.findById(req.params.id)
    .populate('providerId', 'name locationText skills ratingAvg ratingCount')
    .populate('serviceId', 'name category basePrice');

  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (String(booking.userId) !== String(userId)) return res.status(403).json({ error: 'Forbidden' });

  return res.json({ booking });
}

async function deleteBooking(req, res) {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const booking = await Booking.findOne({ _id: req.params.id, userId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    if (booking.status !== 'Pending') {
      return res.status(400).json({ error: 'Only pending bookings can be cancelled and deleted' });
    }

    await Booking.deleteOne({ _id: booking._id });
    return res.json({ message: 'Booking request cancelled successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to cancel booking request' });
  }
}

module.exports = {
  createBooking,
  listMyBookings,
  getBookingById,
  deleteBooking,
};

