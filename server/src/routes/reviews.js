const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { createReview } = require('../controllers/reviewsController');

const router = express.Router();

router.post('/', requireAuth, requireRole('customer'), createReview);

module.exports = router;

