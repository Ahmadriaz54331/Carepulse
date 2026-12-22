const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authmiddleware');
const requireRole = require('../middleware/rolemiddleware');
const {
  getMyAvailability,
  getDoctorAvailability,
  addAvailability,
  deleteAvailability,
} = require('../controllers/availabilityController');

// Public / authenticated read for patient booking form
router.get('/doctor/:doctorId', getDoctorAvailability);

// Doctor-only routes
router.get('/my', verifyToken, requireRole('doctor'), getMyAvailability);
router.post('/', verifyToken, requireRole('doctor'), addAvailability);
router.delete('/:id', verifyToken, requireRole('doctor'), deleteAvailability);

module.exports = router;