const mongoose = require('mongoose');

const callMappingSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    customerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    providerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    
    // Real phone numbers (encrypted in production, but plaintext for MVP)
    customerPhone: { type: String, required: true },
    providerPhone: { type: String, required: true },
    
    // The Exotel virtual number assigned
    virtualNumber: { type: String, required: true, index: true },
    
    // Expiry for the mapping (e.g. 24h after completion)
    expiresAt: { type: Date, required: true, index: true },
    
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CallMapping', callMappingSchema);
