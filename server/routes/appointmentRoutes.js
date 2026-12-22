const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authmiddleware');
const requireRole = require('../middleware/rolemiddleware');
const {
  createAppointment,
  getMyAppointments,
  cancelMyAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAllAppointments,
} = require('../controllers/appointmentController');

router.post('/', verifyToken, requireRole('patient'), createAppointment);
router.get('/my', verifyToken, requireRole('patient'), getMyAppointments);
router.patch('/:id/cancel', verifyToken, requireRole('patient'), cancelMyAppointment);

router.get('/doctor', verifyToken, requireRole('doctor'), getDoctorAppointments);
router.patch('/:id/status', verifyToken, requireRole('doctor'), updateAppointmentStatus);

router.get('/', verifyToken, requireRole('admin'), getAllAppointments);

module.exports = router;