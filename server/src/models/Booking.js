const mongoose = require('mongoose');

const bookingStatuses = ['Pending', 'Accepted', 'Confirmed', 'Active', 'Completed', 'Paid', 'Rejected', 'Cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true, index: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true, index: true },

    status: { type: String, enum: bookingStatuses, default: 'Pending', index: true },
    scheduledAt: { type: Date, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    paidAt: { type: Date },

    // Used for payment verification.
    razorpay: {
      orderId: { type: String, default: '' },
      paymentId: { type: String, default: '' },
      signature: { type: String, default: '' },
    },

    // Customer's chosen service location (from map picker).
    serviceLocation: {
      coordinates: { type: [Number], default: [] }, // [longitude, latitude]
      address: { type: String, default: '' },
    },

    // Timeline used for the customer UI.
    timeline: [
      {
        status: { type: String, enum: bookingStatuses, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);

