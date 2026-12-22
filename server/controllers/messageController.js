const pool = require('../config/db');

// Do users ki chat history get karne ke liye
const getMessages = async (req, res) => {
    try {
        const { sender_id, receiver_id } = req.query;
        const messages = await pool.query(
            `SELECT * FROM messages 
             WHERE (sender_id = $1 AND receiver_id = $2) 
                OR (sender_id = $2 AND receiver_id = $1) 
             ORDER BY timestamp ASC`,
            [sender_id, receiver_id]
        );
        res.json(messages.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Message save karne ke liye
const sendMessage = async (req, res) => {
    try {
        const { sender_id, receiver_id, message_text } = req.body;
        const newMessage = await pool.query(
            `INSERT INTO messages (sender_id, receiver_id, message_text) 
             VALUES ($1, $2, $3) RETURNING *`,
            [sender_id, receiver_id, message_text]
        );
        res.status(201).json(newMessage.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = { getMessages, sendMessage };