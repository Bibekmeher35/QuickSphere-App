const crypto = require('crypto');
const Razorpay = require('razorpay');

const Booking = require('../models/Booking');

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error('Missing Razorpay keys (RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET)');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error('Missing RAZORPAY_KEY_SECRET');

  const generated = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generated === signature;
}

async function createOrder(req, res) {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const bookingId = req.params.id;
    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    if (booking.status === 'Paid' || booking.razorpay?.paymentId) {
      return res.status(409).json({ error: 'Booking is already paid' });
    }

    if (['Rejected', 'Cancelled'].includes(booking.status)) {
      return res.status(400).json({ error: 'This booking is no longer active' });
    }

    // Payment should happen while the booking is active (during creation / confirmation),
    // not after completion or other terminal states.
    if (!['Pending', 'Confirmed'].includes(booking.status)) {
      return res.status(400).json({ error: 'Payment is only allowed while the booking is active' });
    }

    const razorpay = getRazorpay();

    const amount = Math.round(Number(booking.price) * 100); // paise
    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({ error: 'Invalid booking amount (minimum ₹1)' });
    }
    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: String(booking._id),
    });

    await Booking.findByIdAndUpdate(booking._id, {
      $set: {
        'razorpay.orderId': order.id,
      },
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      bookingId: booking._id,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Razorpay create-order:', err?.message || err);
    return res.status(500).json({ error: 'Failed to create Razorpay order' });
  }
}

async function verifyPayment(req, res) {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const bookingId = req.params.id;
    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification fields' });
    }

    if (!verifyRazorpaySignature({ orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature })) {
      return res.status(400).json({ error: 'Invalid Razorpay signature' });
    }

    const storedOrderId = booking.razorpay?.orderId;
    if (storedOrderId && storedOrderId !== razorpay_order_id) {
      return res.status(400).json({ error: 'Order mismatch' });
    }

    if (booking.status === 'Paid') {
      if (booking.razorpay?.paymentId === razorpay_payment_id) {
        return res.json({ booking, alreadyVerified: true });
      }
      return res.status(409).json({ error: 'Already paid' });
    }
    if (!['Pending', 'Confirmed'].includes(booking.status)) {
      return res.status(400).json({ error: 'Payment can only be verified while the booking is active' });
    }

    const paymentAt = new Date();
    booking.status = 'Paid';
    booking.paidAt = paymentAt;
    booking.timeline.push({ status: 'Paid', at: paymentAt });
    if (!booking.razorpay) booking.razorpay = {};
    booking.razorpay.orderId = razorpay_order_id;
    booking.razorpay.paymentId = razorpay_payment_id;
    booking.razorpay.signature = razorpay_signature;

    await booking.save();

    return res.json({ booking, message: 'Payment successful' });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Razorpay verify:', err?.message || err);
    return res.status(500).json({ error: 'Failed to verify payment' });
  }
}

module.exports = { createOrder, verifyPayment };

