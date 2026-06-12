const express = require('express');
const router  = express.Router();
const db      = require('../db/db');

// GET all buses (optionally filter by from/to)
router.get('/', async (req, res) => {
  try {
    const { from, to } = req.query;
    let sql    = 'SELECT * FROM buses WHERE status = "Active"';
    const params = [];
    if (from && to) {
      sql += ' AND from_city = ? AND to_city = ?';
      params.push(from, to);
    }
    sql += ' ORDER BY departure';
    const [rows] = await db.query(sql, params);

    for (const bus of rows) {
      const [seats] = await db.query(
        "SELECT seats FROM bookings WHERE bus_id = ? AND status = 'Confirmed'",
        [bus.id]
      );
      const bookedSeats = [];
      seats.forEach(r => {
        r.seats.split(',').forEach(s => {
          const n = parseInt(s.trim());
          if (!isNaN(n)) bookedSeats.push(n);
        });
      });
      bus.bookedSeats = bookedSeats;
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch buses' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM buses WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Bus not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bus' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { id, from_city, to_city, departure, bus_type, price, total_seats } = req.body;
    if (!id || !from_city || !to_city || !departure || !bus_type || !price) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    await db.query(
      'INSERT INTO buses (id, from_city, to_city, departure, bus_type, price, total_seats) VALUES (?,?,?,?,?,?,?)',
      [id, from_city, to_city, departure, bus_type, price, total_seats || 40]
    );
    res.status(201).json({ message: 'Bus added successfully', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add bus' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT status FROM buses WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Bus not found' });
    const newStatus = rows[0].status === 'Active' ? 'Inactive' : 'Active';
    await db.query('UPDATE buses SET status = ? WHERE id = ?', [newStatus, req.params.id]);
    res.json({ message: 'Status updated', status: newStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;
