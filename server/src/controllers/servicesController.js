const Service = require('../models/Service');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeCategory(category) {
  return String(category || '').trim();
}

async function listServices(req, res) {
  const category = normalizeCategory(req.query.category);
  const filter = category ? { category: new RegExp(escapeRegex(category), 'i') } : {};

  const [services, categories] = await Promise.all([
    Service.find(filter).sort({ basePrice: 1 }),
    Service.distinct('category'),
  ]);

  return res.json({ categories, services });
}

module.exports = { listServices };

