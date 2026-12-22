const pool = require('../config/db');

const getAllDepartments = async (req, res) => {
    try {
        const departments = await pool.query('SELECT * FROM departments');
        res.json(departments.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = { getAllDepartments };