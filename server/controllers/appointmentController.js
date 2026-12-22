const pool = require('../config/db');

const ALLOWED_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];

// Patient: Book a new appointment
const createAppointment = async (req, res) => {
  const doctor_id = req.body.doctor_id;
  const appointmentDate = req.body.date || req.body.appointment_date;
  const appointmentTime = req.body.time || req.body.time_slot;

  if (!doctor_id || !appointmentDate || !appointmentTime) {
    return res.status(400).json({
      message: 'doctor_id, date, and time are required.',
    });
  }

  try {
    const docResult = await pool.query(
      `SELECT d.id,
              d.user_id,
              COALESCE(d.full_name, u.name) AS doctor_name,
              d.department
       FROM doctors d
       LEFT JOIN users u ON d.user_id = u.id
       WHERE d.id = $1`,
      [doctor_id]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ message: 'Selected doctor not found.' });
    }

    const doctor = docResult.rows[0];
    const cleanTime = String(appointmentTime).trim();

    // Prevent duplicate booking for same doctor, date, and time
    const conflict = await pool.query(
      `SELECT id FROM appointments
       WHERE doctor_id = $1
         AND date = $2
         AND time = $3
         AND LOWER(COALESCE(status, '')) <> 'cancelled'`,
      [doctor.id, appointmentDate, cleanTime]
    );

    if (conflict.rows.length > 0) {
      return res.status(409).json({
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    const inserted = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, date, time, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING id, patient_id, doctor_id, date, time, status, created_at`,
      [req.user.id, doctor.id, appointmentDate, cleanTime]
    );

    return res.status(201).json({
      message: 'Appointment request submitted successfully.',
      appointment: {
        ...inserted.rows[0],
        doctor_name: doctor.doctor_name,
        department: doctor.department,
      },
    });
  } catch (err) {
    console.error('Create appointment error:', err);
    if (err?.code === '23514') {
      return res.status(400).json({
        message: 'Invalid appointment status for database check constraint.',
      });
    }
    return res.status(500).json({ message: 'Failed to book appointment.' });
  }
};

// Patient: Get logged-in patient's appointments
const getMyAppointments = async (req, res) => {
  const { status } = req.query;

  try {
    let query = `
      SELECT
        a.id,
        a.patient_id,
        a.doctor_id,
        a.date,
        a.time,
        a.status,
        a.created_at,
        COALESCE(d.full_name, u.name) AS doctor_name,
        d.department,
        d.fees
      FROM appointments a
      LEFT JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users u ON d.user_id = u.id
      WHERE a.patient_id = $1
    `;
    const params = [req.user.id];

    if (status && status.toLowerCase() !== 'all') {
      params.push(status.trim().toLowerCase());
      query += ` AND LOWER(a.status) = $${params.length}`;
    }

    query += ` ORDER BY a.date DESC, a.time DESC, a.id DESC`;

    const result = await pool.query(query, params);
    return res.json({ appointments: result.rows });
  } catch (err) {
    console.error('Get my appointments error:', err);
    return res.status(500).json({ message: 'Failed to fetch your appointments.' });
  }
};

// Patient: Cancel own appointment
const cancelMyAppointment = async (req, res) => {
  const { id } = req.params;

  try {
    const updated = await pool.query(
      `UPDATE appointments
       SET status = 'cancelled'
       WHERE id = $1 AND patient_id = $2
       RETURNING id, patient_id, doctor_id, date, time, status, created_at`,
      [id, req.user.id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    return res.json({
      message: 'Appointment cancelled.',
      appointment: updated.rows[0],
    });
  } catch (err) {
    console.error('Cancel appointment error:', err);
    return res.status(500).json({ message: 'Failed to cancel appointment.' });
  }
};

// Doctor: Get appointments assigned to logged-in doctor
const getDoctorAppointments = async (req, res) => {
  const { status } = req.query;

  try {
    const docResult = await pool.query(
      'SELECT id FROM doctors WHERE user_id = $1',
      [req.user.id]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const doctorId = docResult.rows[0].id;
    let query = `
      SELECT
        a.id,
        a.patient_id,
        a.doctor_id,
        a.date,
        a.time,
        a.status,
        a.created_at,
        u.name AS patient_name,
        u.email AS patient_email
      FROM appointments a
      LEFT JOIN users u ON a.patient_id = u.id
      WHERE a.doctor_id = $1
    `;
    const params = [doctorId];

    if (status && status.toLowerCase() !== 'all') {
      params.push(status.trim().toLowerCase());
      query += ` AND LOWER(a.status) = $${params.length}`;
    }

    query += ` ORDER BY a.date ASC, a.time ASC, a.id DESC`;

    const result = await pool.query(query, params);
    return res.json({ appointments: result.rows });
  } catch (err) {
    console.error('Get doctor appointments error:', err);
    return res.status(500).json({ message: 'Failed to fetch doctor appointments.' });
  }
};

// Doctor: Update appointment status
const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const normalizedStatus = String(req.body?.status || '').trim().toLowerCase();

  if (!normalizedStatus || !ALLOWED_STATUSES.includes(normalizedStatus)) {
    return res.status(400).json({ message: 'Invalid appointment status.' });
  }

  try {
    const docResult = await pool.query(
      'SELECT id FROM doctors WHERE user_id = $1',
      [req.user.id]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const doctorId = docResult.rows[0].id;

    const updated = await pool.query(
      `UPDATE appointments
       SET status = $1
       WHERE id = $2 AND doctor_id = $3
       RETURNING id, patient_id, doctor_id, date, time, status, created_at`,
      [normalizedStatus, id, doctorId]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found for this doctor.' });
    }

    return res.json({
      message: 'Appointment status updated successfully.',
      appointment: updated.rows[0],
    });
  } catch (err) {
    console.error('Update appointment status error:', err);
    if (err?.code === '23514') {
      return res.status(400).json({
        message: 'Database check constraint rejected status. Update appointments_status_check in PostgreSQL.',
      });
    }
    return res.status(500).json({ message: 'Failed to update appointment.' });
  }
};

// Admin: Get all appointments
const getAllAppointments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        a.id,
        a.patient_id,
        a.doctor_id,
        a.date,
        a.time,
        a.status,
        a.created_at,
        pu.name AS patient_name,
        COALESCE(d.full_name, du.name) AS doctor_name
      FROM appointments a
      LEFT JOIN users pu ON a.patient_id = pu.id
      LEFT JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      ORDER BY a.created_at DESC, a.id DESC
    `);

    return res.json({ appointments: result.rows });
  } catch (err) {
    console.error('Get all appointments error:', err);
    return res.status(500).json({ message: 'Failed to fetch appointments.' });
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelMyAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAllAppointments,
};