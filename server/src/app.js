const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const routesHealth = require('./routes/health');

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cors()); // MVP: open CORS. Lock down later for production.
  app.use(morgan('dev'));

  app.use('/api/health', routesHealth);
  app.use('/api/auth', authRoutes);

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

