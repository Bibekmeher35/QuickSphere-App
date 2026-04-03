const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema(
  {
    // Linked User account (role: provider). Seed/demo rows may omit this.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', sparse: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    // MVP: store categories the provider can do.
    skills: { type: [String], default: [] },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    // Admin must approve before customers can book this provider.
    approved: { type: Boolean, default: false, index: true },
    // Provider can toggle their availability online/offline.
    available: { type: Boolean, default: true, index: true },
    // MVP: simple text-based location match (no geo indexing).
    locationText: { type: String, required: true, trim: true, index: true },
    // Optional: GPS coordinates from map picker [longitude, latitude].
    locationCoordinates: { type: [Number], default: [] },
    // Optional: list of available times. Discovery can ignore/approximate for MVP.
    availableSlots: { type: [Date], default: [] },
  },
  { timestamps: true }
);

providerSchema.index({ locationText: 1, skills: 1 });

module.exports = mongoose.model('Provider', providerSchema);

