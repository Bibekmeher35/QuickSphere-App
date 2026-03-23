require('dotenv').config();

const { connectDb } = require('../config/db');
const Service = require('../models/Service');
const Provider = require('../models/Provider');

async function seed() {
  await connectDb();

  const serviceCount = await Service.countDocuments();
  if (serviceCount === 0) {
    await Service.insertMany([
      { name: 'Electrician', category: 'electrician', basePrice: 599 },
      { name: 'Plumber', category: 'plumber', basePrice: 499 },
      { name: 'Tutor', category: 'tutor', basePrice: 399 },
      { name: 'Cleaner', category: 'cleaner', basePrice: 299 },
    ]);
    // eslint-disable-next-line no-console
    console.log('Seeded services');
  }

  const providerCount = await Provider.countDocuments();
  if (providerCount === 0) {
    await Provider.insertMany([
      {
        name: 'A1 Electric Works',
        skills: ['electrician'],
        locationText: 'XYZ College',
        ratingAvg: 4.7,
        ratingCount: 120,
      },
      {
        name: 'CityElec Services',
        skills: ['electrician'],
        locationText: 'Main Hostel',
        ratingAvg: 4.4,
        ratingCount: 65,
      },
      {
        name: 'GlowPlumb Services',
        skills: ['plumber'],
        locationText: 'XYZ College',
        ratingAvg: 4.6,
        ratingCount: 88,
      },
      {
        name: 'QuickFix Plumbers',
        skills: ['plumber'],
        locationText: 'Main Hostel',
        ratingAvg: 4.5,
        ratingCount: 54,
      },
      {
        name: 'TutorSpot',
        skills: ['tutor'],
        locationText: 'XYZ College',
        ratingAvg: 4.8,
        ratingCount: 200,
      },
      {
        name: 'CleanSweep Cleaners',
        skills: ['cleaner'],
        locationText: 'XYZ College',
        ratingAvg: 4.6,
        ratingCount: 110,
      },
    ]);
    // eslint-disable-next-line no-console
    console.log('Seeded providers');
  }

  process.exit(0);
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed:', err);
  process.exit(1);
});

