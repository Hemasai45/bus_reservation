require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const path     = require('path');

const busRoutes     = require('./routes/buses');
const bookingRoutes = require('./routes/bookings');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/buses',    busRoutes);
app.use('/api/bookings', bookingRoutes);

const db = require('./db/db');
app.get('/api/stats', async (req, res) => {
  try {
    const [[{ total }]]    = await db.query("SELECT COUNT(*) as total FROM bookings WHERE status='Confirmed'");
    const [[{ revenue }]]  = await db.query("SELECT COALESCE(SUM(amount),0) as revenue FROM bookings WHERE status='Confirmed'");
    const [[{ buses }]]    = await db.query("SELECT COUNT(*) as buses FROM buses WHERE status='Active'");
    const [[{ booked }]]   = await db.query("SELECT COUNT(*) as booked FROM bookings WHERE status='Confirmed'");
    const [[{ capacity }]] = await db.query("SELECT COALESCE(SUM(total_seats),0) as capacity FROM buses");
    res.json({
      total_bookings: total,
      revenue,
      active_buses: buses,
      occupancy: capacity > 0 ? Math.round((booked / capacity) * 100) : 0,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('\n🚌  Bus Reservation System running at http://localhost:' + PORT);
  console.log('📦  MySQL DB: ' + process.env.DB_NAME + ' @ ' + process.env.DB_HOST + '\n');
});
