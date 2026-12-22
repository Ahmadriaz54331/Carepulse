const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authmiddleware');
const requireRole = require('../middleware/rolemiddleware');
const {
  getDoctors,
  createDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');

router.get('/', getDoctors);
router.post('/', verifyToken, requireRole('admin'), createDoctor);
router.delete('/:id', verifyToken, requireRole('admin'), deleteDoctor);

module.exports = router;