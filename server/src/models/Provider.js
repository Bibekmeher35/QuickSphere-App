const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // MVP: store categories the provider can do.
    skills: { type: [String], default: [] },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    // MVP: simple text-based location match (no geo indexing).
    locationText: { type: String, required: true, trim: true, index: true },
    // Optional: list of available times. Discovery can ignore/approximate for MVP.
    availableSlots: { type: [Date], default: [] },
  },
  { timestamps: true }
);

providerSchema.index({ locationText: 1, skills: 1 });

module.exports = mongoose.model('Provider', providerSchema);

