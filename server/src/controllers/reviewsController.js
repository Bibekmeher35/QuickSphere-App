const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const Review = require('../models/Review');

async function createReview(req, res) {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { bookingId, rating, comment = '' } = req.body || {};
    if (!bookingId || rating == null) {
      return res.status(400).json({ error: 'bookingId and rating are required' });
    }

    const ratingNum = Number(rating);
    if (Number.isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ error: 'rating must be between 1 and 5' });
    }

    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status !== 'Paid') {
      return res.status(400).json({ error: 'Review is only allowed after payment' });
    }

    const existing = await Review.findOne({ bookingId });
    if (existing) return res.status(409).json({ error: 'Review already submitted for this booking' });

    const review = await Review.create({ bookingId, rating: ratingNum, comment: String(comment) });

    const provider = await Provider.findById(booking.providerId);
    if (provider) {
      const oldCount = provider.ratingCount || 0;
      const oldAvg = provider.ratingAvg || 0;
      const newCount = oldCount + 1;
      const newAvg = (oldAvg * oldCount + ratingNum) / newCount;
      provider.ratingAvg = newAvg;
      provider.ratingCount = newCount;
      await provider.save();
    }

    return res.status(201).json({ review });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit review' });
  }
}

module.exports = { createReview };

