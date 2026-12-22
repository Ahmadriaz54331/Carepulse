const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
require('dotenv').config();

require('./config/db'); // DB connection check

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Hospital API running'));

// Yahan path theek kar diya hai: './routes/authRoutes'
app.use('/api/auth', require('./routes/authRoutes'));


app.use('/api/doctors', require('./routes/doctorRoutes'));

app.use('/api/appointments', require('./routes/appointmentRoutes'));

app.use('/api/departments', require('./routes/departmentRoutes'));

app.use('/api/availability', require('./routes/availabilityRoutes'));

app.use('/api/messages', require('./routes/messageRoutes'));

app.use('/api/admin', require('./routes/adminRoutes'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
// require('./socket/chatSocket')(io);  // chat ke waqt uncomment karenge

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));