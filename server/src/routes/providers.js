const express = require('express');
const { listProviders } = require('../controllers/providersController');

const router = express.Router();

router.get('/', listProviders);

module.exports = router;

