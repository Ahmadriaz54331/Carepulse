const express = require('express');
const router = express.Router();
const { getAdminStats } = require('../controllers/admincontroller');

router.get('/stats', getAdminStats);

module.exports = router;