const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const routesHealth = require('./routes/health');
const servicesRoutes = require('./routes/services');
const providersRoutes = require('./routes/providers');
const bookingsRoutes = require('./routes/bookings');
const paymentsRoutes = require('./routes/payments');
const reviewsRoutes = require('./routes/reviews');
const providerPortalRoutes = require('./routes/providerPortal');
const adminRoutes = require('./routes/admin');
const callRoutes = require('./routes/call');

function createApp() {
  const app = express();

  app.use(express.json());
  // MVP: open CORS for local development (Expo web preflights need explicit headers).
  app.use(
    cors({
      origin: process.env.NODE_ENV === 'production' 
        ? process.env.ALLOWED_ORIGINS?.split(',') || true
        : true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
      optionsSuccessStatus: 204,
    })
  );
  // NOTE: Do not add wildcard `app.options(...)` routes.
  // Express 5 + path-to-regexp can reject wildcard patterns and crash the server.
  app.use(morgan('dev'));

  app.use('/api/health', routesHealth);
  app.use('/api/auth', authRoutes);
  app.use('/api/services', servicesRoutes);
  app.use('/api/providers', providersRoutes);
  app.use('/api/bookings', bookingsRoutes);
  app.use('/api/bookings', paymentsRoutes);
  app.use('/api/reviews', reviewsRoutes);
  app.use('/api/provider', providerPortalRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/calls', callRoutes);

  // Basic 404 handler for undefined routes.
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Basic error handler.
  app.use((err, req, res, next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
  });

  return app;
}

module.exports = createApp();

