const Service = require('../models/Service');
const Provider = require('../models/Provider');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listProviders(req, res) {
  const serviceId = req.query.serviceId;
  const location = req.query.location ? String(req.query.location).trim() : '';
  // scheduledAt is accepted for MVP but not strictly enforced yet.
  const scheduledAt = req.query.scheduledAt ? new Date(String(req.query.scheduledAt)) : null;

  if (!serviceId) {
    return res.status(400).json({ error: 'serviceId is required' });
  }

  const service = await Service.findById(serviceId);
  if (!service) return res.status(404).json({ error: 'Service not found' });

  const skillFilter = { skills: service.category };

  let locationFilter = {};
  if (location) {
    locationFilter = { locationText: new RegExp(escapeRegex(location), 'i') };
  }

  // MVP availability: show all providers (slots are not strictly enforced in MVP).
  const availabilityFilter = {};

  const query = { ...skillFilter, ...locationFilter, ...availabilityFilter, approved: true };

  const providers = await Provider.find(query)
    .sort({ ratingAvg: -1, ratingCount: -1 })
    .lean();

  return res.json({ providers, service });
}

module.exports = { listProviders };

