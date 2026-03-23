const express = require('express');

const { requireAuth } = require('../middleware/auth');
const { createReview } = require('../controllers/reviewsController');

const router = express.Router();

router.post('/', requireAuth, createReview);

module.exports = router;

