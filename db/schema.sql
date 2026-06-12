-- Run this file once to set up the database
-- mysql -u root -p < db/schema.sql

CREATE DATABASE IF NOT EXISTS bus_reservation;
USE bus_reservation;

CREATE TABLE IF NOT EXISTS buses (
  id          VARCHAR(10)  PRIMARY KEY,
  from_city   VARCHAR(50)  NOT NULL,
  to_city     VARCHAR(50)  NOT NULL,
  departure   VARCHAR(10)  NOT NULL,
  bus_type    VARCHAR(50)  NOT NULL,
  price       INT          NOT NULL,
  total_seats INT          NOT NULL DEFAULT 40,
  status      ENUM('Active','Inactive') DEFAULT 'Active',
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
  id           VARCHAR(10)  PRIMARY KEY,
  bus_id       VARCHAR(10)  NOT NULL,
  route        VARCHAR(100) NOT NULL,
  travel_date  DATE         NOT NULL,
  seats        VARCHAR(100) NOT NULL,
  pax_name     VARCHAR(100) NOT NULL,
  pax_phone    VARCHAR(20)  NOT NULL,
  pax_email    VARCHAR(100),
  amount       INT          NOT NULL,
  status       ENUM('Confirmed','Cancelled') DEFAULT 'Confirmed',
  booked_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id) REFERENCES buses(id)
);

-- Seed buses
INSERT IGNORE INTO buses VALUES
  ('BUS001','Hyderabad','Mumbai',   '22:00','AC Sleeper',    850, 40,'Active',NOW()),
  ('BUS002','Hyderabad','Mumbai',   '09:30','Non-AC Seater', 420, 40,'Active',NOW()),
  ('BUS003','Hyderabad','Bangalore','06:00','AC Seater',     650, 36,'Active',NOW()),
  ('BUS004','Mumbai',   'Delhi',    '19:00','AC Sleeper',   1200, 40,'Active',NOW()),
  ('BUS005','Chennai',  'Bangalore','07:30','Non-AC Seater', 380, 40,'Active',NOW());
