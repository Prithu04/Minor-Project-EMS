-- Campus Event Management System
-- Run once: mysql -u root -p < server/schema.sql

CREATE DATABASE IF NOT EXISTS campus_events
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_events;

CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time VARCHAR(40) NOT NULL,
  venue VARCHAR(160) NOT NULL,
  capacity INT NOT NULL DEFAULT 100,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ticket_code CHAR(36) NOT NULL UNIQUE,
  event_id INT NOT NULL,
  student_name VARCHAR(120) NOT NULL,
  student_id VARCHAR(60) NOT NULL,
  email VARCHAR(160) NOT NULL,
  status ENUM('booked', 'checked_in') NOT NULL DEFAULT 'booked',
  booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  checked_in_at TIMESTAMP NULL DEFAULT NULL,
  UNIQUE KEY unique_student_event (event_id, student_id),
  KEY index_event_status (event_id, status),
  CONSTRAINT fk_booking_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE CASCADE
) ENGINE = InnoDB;

-- Starter events use dates relative to the day the schema is imported.
-- INSERT IGNORE makes the setup script safe to run more than once.
INSERT IGNORE INTO events (id, title, category, description, event_date, event_time, venue, capacity)
VALUES
  (
    1,
    'Build Rush 24H Hackathon',
    'Hackathon',
    'Form a team, choose a track, and ship a working prototype in 24 hours. Mentors and meals are included.',
    DATE_ADD(CURDATE(), INTERVAL 7 DAY),
    '09:00 AM',
    'Founders Arena, Block C',
    160
  ),
  (
    2,
    'Kinetic Type & Motion Lab',
    'Workshop',
    'A hands-on workshop covering expressive typography, layout, and practical interface motion.',
    DATE_ADD(CURDATE(), INTERVAL 10 DAY),
    '01:00 PM',
    'Design Studio 204',
    35
  ),
  (
    3,
    'Neon Horizon Campus Fest',
    'Fest',
    'An open-air evening with student bands, creative coding installations, food stalls, and a headline set.',
    DATE_ADD(CURDATE(), INTERVAL 14 DAY),
    '05:00 PM',
    'Central Amphitheatre',
    500
  )
;
