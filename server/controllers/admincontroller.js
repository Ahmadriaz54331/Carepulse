const pool = require('../config/db');

// Hospital ka dashboard stats (total users, doctors, appointments) get karne ke liye
const getAdminStats = async (req, res) => {
    try {
        const usersCount = await pool.query('SELECT COUNT(*) FROM users');
        const doctorsCount = await pool.query('SELECT COUNT(*) FROM doctors');
        const appointmentsCount = await pool.query('SELECT COUNT(*) FROM appointments');

        res.json({
            totalUsers: usersCount.rows[0].count,
            totalDoctors: doctorsCount.rows[0].count,
            totalAppointments: appointmentsCount.rows[0].count
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = { getAdminStats };