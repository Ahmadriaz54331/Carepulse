const pool = require('../config/db');

// Helper: Get doctor.id for the logged-in user
const getDoctorIdByUserId = async (userId) => {
  const result = await pool.query(
    'SELECT id FROM doctors WHERE user_id = $1',
    [userId]
  );
  return result.rows[0]?.id || null;
};

// Doctor: Get own availability slots
const getMyAvailability = async (req, res) => {
  try {
    const doctorId = await getDoctorIdByUserId(req.user.id);
    if (!doctorId) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const result = await pool.query(
      `SELECT id, doctor_id, day, start_time, end_time
       FROM availability
       WHERE doctor_id = $1
       ORDER BY id DESC`,
      [doctorId]
    );

    return res.json({
      slots: result.rows,
      availability: result.rows,
    });
  } catch (err) {
    console.error('Get my availability error:', err);
    return res.status(500).json({ message: 'Failed to load availability.' });
  }
};

// Doctor: Add a new availability slot
const addAvailability = async (req, res) => {
  const day = req.body.day || req.body.day_of_week;
  const start_time = req.body.start_time;
  const end_time = req.body.end_time;

  if (!day || !start_time || !end_time) {
    return res.status(400).json({
      message: 'day, start_time, and end_time are required.',
    });
  }

  try {
    const doctorId = await getDoctorIdByUserId(req.user.id);
    if (!doctorId) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const duplicate = await pool.query(
      `SELECT id
       FROM availability
       WHERE doctor_id = $1
         AND LOWER(day) = LOWER($2)
         AND start_time = $3
         AND end_time = $4`,
      [doctorId, String(day).trim(), start_time, end_time]
    );

    if (duplicate.rows.length > 0) {
      return res.status(409).json({
        message: 'This availability slot already exists.',
      });
    }

    const inserted = await pool.query(
      `INSERT INTO availability (doctor_id, day, start_time, end_time)
       VALUES ($1, $2, $3, $4)
       RETURNING id, doctor_id, day, start_time, end_time`,
      [doctorId, String(day).trim(), start_time, end_time]
    );

    return res.status(201).json({
      message: 'Availability slot added.',
      slot: inserted.rows[0],
    });
  } catch (err) {
    console.error('Add availability error:', err);
    return res.status(500).json({ message: 'Failed to save availability.' });
  }
};

// Doctor: Delete an availability slot
const deleteAvailability = async (req, res) => {
  const { id } = req.params;

  try {
    const doctorId = await getDoctorIdByUserId(req.user.id);
    if (!doctorId) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const deleted = await pool.query(
      `DELETE FROM availability
       WHERE id = $1 AND doctor_id = $2
       RETURNING id`,
      [id, doctorId]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: 'Availability slot not found.' });
    }

    return res.json({ message: 'Availability slot removed.' });
  } catch (err) {
    console.error('Delete availability error:', err);
    return res.status(500).json({ message: 'Failed to delete availability slot.' });
  }
};

// Patient / Public: Get availability for a specific doctor
const getDoctorAvailability = async (req, res) => {
  const { doctorId } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, doctor_id, day, start_time, end_time
       FROM availability
       WHERE doctor_id = $1
       ORDER BY id ASC`,
      [doctorId]
    );

    return res.json({
      slots: result.rows,
      availability: result.rows,
    });
  } catch (err) {
    console.error('Get doctor availability error:', err);
    return res.status(500).json({ message: 'Failed to load doctor availability.' });
  }
};

module.exports = {
  getMyAvailability,
  addAvailability,
  deleteAvailability,
  getDoctorAvailability,
};