const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// Get all doctors (supports ?department=... and ?search=...)
const getDoctors = async (req, res) => {
  const { department, search } = req.query;

  try {
    let query = `
      SELECT
        d.id,
        d.user_id,
        COALESCE(d.full_name, u.name) AS full_name,
        COALESCE(d.full_name, u.name) AS name,
        d.department,
        d.fees,
        d.bio,
        u.email
      FROM doctors d
      LEFT JOIN users u ON d.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (department && department.trim() && department.toLowerCase() !== 'all') {
      params.push(department.trim());
      query += ` AND LOWER(COALESCE(d.department, '')) = LOWER($${params.length})`;
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      query += ` AND (
        LOWER(COALESCE(d.full_name, u.name, '')) LIKE LOWER($${params.length})
        OR LOWER(COALESCE(d.department, '')) LIKE LOWER($${params.length})
      )`;
    }

    query += ` ORDER BY d.id ASC`;

    const result = await pool.query(query, params);
    return res.json({ doctors: result.rows });
  } catch (err) {
    console.error('Get doctors error:', err);
    return res.status(500).json({ message: 'Failed to fetch doctors.' });
  }
};

// Admin: Create a new doctor (also creates a doctor user login if email & password provided)
const createDoctor = async (req, res) => {
  const {
    name,
    email,
    password,
    department,
    fees = 0,
    bio = '',
  } = req.body;

  if (!name || !department) {
    return res.status(400).json({ message: 'Doctor name and department are required.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let userId = null;

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = await client.query('SELECT id FROM users WHERE email = $1', [
        normalizedEmail,
      ]);

      if (existingUser.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({ message: 'A user with this email already exists.' });
      }

      const rawPassword = password || 'Doctor@123';
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(rawPassword, salt);

      const newUser = await client.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'doctor')
         RETURNING id`,
        [name.trim(), normalizedEmail, passwordHash]
      );
      userId = newUser.rows[0].id;
    }

    const doctorResult = await client.query(
      `INSERT INTO doctors (
         user_id,
         full_name,
         department,
         fees,
         bio
       )
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, full_name AS name, department, fees, bio`,
      [
        userId,
        name.trim(),
        department.trim(),
        Number(fees) || 0,
        bio.trim(),
      ]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Doctor added successfully.',
      doctor: doctorResult.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Create doctor error:', err);
    return res.status(500).json({ message: 'Failed to create doctor.' });
  } finally {
    client.release();
  }
};

// Admin: Delete a doctor
const deleteDoctor = async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await pool.query(
      'DELETE FROM doctors WHERE id = $1 RETURNING id',
      [id]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    return res.json({ message: 'Doctor removed successfully.' });
  } catch (err) {
    console.error('Delete doctor error:', err);
    return res.status(500).json({ message: 'Failed to delete doctor.' });
  }
};

module.exports = {
  getDoctors,
  createDoctor,
  deleteDoctor,
};