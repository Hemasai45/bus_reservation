# Bus Reservation System — Node.js + MySQL

## Project Structure
```
bus-reservation/
├── public/index.html     ← Frontend
├── routes/buses.js       ← Bus API
├── routes/bookings.js    ← Booking API (saves passenger details to MySQL)
├── db/db.js              ← MySQL connection pool
├── db/schema.sql         ← Database schema + seed data
├── server.js             ← Express server
├── .env                  ← MySQL credentials (edit this first)
└── package.json
```

## Setup

**1. Edit .env** with your MySQL credentials.

**2. Create the database:**
```bash
mysql -u root -p < db/schema.sql
```

**3. Install dependencies:**
```bash
npm install
```

**4. Start the server:**
```bash
npm start
```

**5. Open:** http://localhost:3000

## API Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/buses?from=X&to=Y | Search buses |
| POST | /api/buses | Add bus |
| PATCH | /api/buses/:id/status | Toggle status |
| GET | /api/bookings | All bookings from MySQL |
| POST | /api/bookings | Book + save passenger details |
| PATCH | /api/bookings/:id/cancel | Cancel booking |
| GET | /api/stats | Dashboard stats |
