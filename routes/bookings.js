const express = require('express');
const router  = express.Router();
const db      = require('../db/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bookings ORDER BY booked_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Booking not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

router.post('/', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { bus_id, travel_date, seats, pax_name, pax_phone, pax_email, amount } = req.body;

    if (!bus_id || !travel_date || !seats || !pax_name || !pax_phone || !amount) {
      await conn.rollback();
      return res.status(400).json({ error: 'All passenger fields are required' });
    }

    const [buses] = await conn.query('SELECT * FROM buses WHERE id = ? AND status = "Active"', [bus_id]);
    if (!buses.length) {
      await conn.rollback();
      return res.status(404).json({ error: 'Bus not found or inactive' });
    }

    const requestedSeats = seats.split(',').map(s => parseInt(s.trim()));
    const [existing] = await conn.query(
      "SELECT seats FROM bookings WHERE bus_id = ? AND travel_date = ? AND status = 'Confirmed'",
      [bus_id, travel_date]
    );
    const takenSeats = [];
    existing.forEach(r => r.seats.split(',').forEach(s => takenSeats.push(parseInt(s.trim()))));
    const conflict = requestedSeats.filter(s => takenSeats.includes(s));
    if (conflict.length) {
      await conn.rollback();
      return res.status(409).json({ error: 'Seats already booked: ' + conflict.join(', ') });
    }

    const [[{ count }]] = await conn.query('SELECT COUNT(*) as count FROM bookings');
    const bookingId = 'BK' + String(1001 + parseInt(count)).padStart(4, '0');

    await conn.query(
      'INSERT INTO bookings (id, bus_id, route, travel_date, seats, pax_name, pax_phone, pax_email, amount) VALUES (?,?,?,?,?,?,?,?,?)',
      [bookingId, bus_id, buses[0].from_city + ' to ' + buses[0].to_city, travel_date, seats, pax_name, pax_phone, pax_email || null, amount]
    );

    await conn.commit();
    res.status(201).json({ message: 'Booking confirmed', booking_id: bookingId, passenger: { pax_name, pax_phone, pax_email }, seats, amount });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create booking' });
  } finally {
    conn.release();
  }
});

router.patch('/:id/cancel', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Booking not found' });
    if (rows[0].status === 'Cancelled') return res.status(400).json({ error: 'Already cancelled' });
    await db.query('UPDATE bookings SET status = "Cancelled" WHERE id = ?', [req.params.id]);
    res.json({ message: 'Booking cancelled', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

module.exports = router;
