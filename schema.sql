-- ============================================
--  Bus Reservation System — MySQL Schema
--  Run this file once to set up your database
--  Usage: mysql -u root -p < schema.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS bus_reservation;
USE bus_reservation;

-- ── Buses ──────────────────────────────────
CREATE TABLE IF NOT EXISTS buses (
  id           VARCHAR(10)  PRIMARY KEY,
  from_city    VARCHAR(50)  NOT NULL,
  to_city      VARCHAR(50)  NOT NULL,
  departure    TIME         NOT NULL,
  bus_type     VARCHAR(30)  NOT NULL,
  price        DECIMAL(8,2) NOT NULL,
  total_seats  INT          NOT NULL DEFAULT 40,
  status       ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ── Bookings ───────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id              VARCHAR(10)  PRIMARY KEY,
  bus_id          VARCHAR(10)  NOT NULL,
  passenger_name  VARCHAR(100) NOT NULL,
  passenger_phone VARCHAR(20)  NOT NULL,
  passenger_email VARCHAR(100),
  travel_date     DATE         NOT NULL,
  seats           VARCHAR(100) NOT NULL,   -- comma-separated seat numbers
  total_amount    DECIMAL(8,2) NOT NULL,
  status          ENUM('Confirmed','Cancelled') NOT NULL DEFAULT 'Confirmed',
  booked_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE
);

-- ── Seed: default buses ────────────────────
INSERT IGNORE INTO buses (id, from_city, to_city, departure, bus_type, price, total_seats) VALUES
  ('BUS001', 'Hyderabad', 'Mumbai',    '22:00:00', 'AC Sleeper',     850.00, 40),
  ('BUS002', 'Hyderabad', 'Mumbai',    '09:30:00', 'Non-AC Seater',  420.00, 40),
  ('BUS003', 'Hyderabad', 'Bangalore', '06:00:00', 'AC Seater',      650.00, 36),
  ('BUS004', 'Mumbai',    'Delhi',     '19:00:00', 'AC Sleeper',    1200.00, 40),
  ('BUS005', 'Chennai',   'Bangalore', '07:30:00', 'Non-AC Seater',  380.00, 40);
