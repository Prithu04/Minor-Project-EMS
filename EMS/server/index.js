import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import express from 'express';
import cors from 'cors';
import QRCode from 'qrcode';
import pool from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@campus.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const AUTH_SECRET = process.env.AUTH_SECRET || 'development-only-change-this-secret';
const TOKEN_LIFETIME_MS = 8 * 60 * 60 * 1000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '150kb' }));

// Keeps route handlers small: rejected promises go to the error middleware.
const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const clean = (value, maxLength = 255) => String(value ?? '').trim().slice(0, maxLength);
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const EVENT_SELECT = `
  SELECT
    e.*,
    (SELECT COUNT(*) FROM bookings b WHERE b.event_id = e.id) AS booked_count,
    (SELECT COUNT(*) FROM bookings b
      WHERE b.event_id = e.id AND b.status = 'checked_in') AS checked_in_count
  FROM events e
`;

function mapEvent(row) {
  return {
    id: Number(row.id),
    title: row.title,
    category: row.category,
    description: row.description,
    eventDate: row.event_date,
    eventTime: row.event_time,
    venue: row.venue,
    capacity: Number(row.capacity),
    bookedCount: Number(row.booked_count || 0),
    checkedInCount: Number(row.checked_in_count || 0),
  };
}

function mapTicket(row) {
  return {
    ticketCode: row.ticket_code,
    eventId: Number(row.event_id),
    eventTitle: row.title,
    eventDate: row.event_date,
    eventTime: row.event_time,
    venue: row.venue,
    studentName: row.student_name,
    studentId: row.student_id,
    email: row.email,
    status: row.status,
    bookedAt: row.booked_at,
    checkedInAt: row.checked_in_at,
  };
}

function makeQrCode(ticket) {
  const payload = {
    ticketCode: ticket.ticketCode,
    studentName: ticket.studentName,
    studentId: ticket.studentId,
    email: ticket.email,
    event: {
      id: ticket.eventId,
      title: ticket.eventTitle,
      date: ticket.eventDate,
      time: ticket.eventTime,
      venue: ticket.venue,
    },
  };

  return QRCode.toDataURL(JSON.stringify(payload), {
    errorCorrectionLevel: 'M',
    width: 320,
    margin: 1,
    color: { dark: '#111010', light: '#ffffff' },
  });
}

function safeEqual(left, right) {
  const a = createHash('sha256').update(String(left)).digest();
  const b = createHash('sha256').update(String(right)).digest();
  return timingSafeEqual(a, b);
}

function createAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_LIFETIME_MS })
  ).toString('base64url');
  const signature = createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function validAdminToken(token) {
  const [payload, signature] = String(token || '').split('.');
  if (!payload || !signature) return false;

  const expected = createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    receivedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.role === 'admin' && Number(data.exp) > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!validAdminToken(token)) {
    return res.status(401).json({ error: 'Admin sign-in required or session expired.' });
  }
  return next();
}

function extractTicketCode(rawCode) {
  const value = clean(rawCode, 2500);
  try {
    const parsed = JSON.parse(value);
    return clean(parsed.ticketCode || parsed.code || value, 100);
  } catch {
    return value;
  }
}

function readEventInput(body) {
  const input = {
    title: clean(body.title, 160),
    category: clean(body.category, 80),
    description: clean(body.description, 3000),
    eventDate: clean(body.eventDate, 10),
    eventTime: clean(body.eventTime, 40),
    venue: clean(body.venue, 160),
    capacity: Math.max(1, Math.min(100000, Number(body.capacity) || 0)),
  };

  if (
    !input.title ||
    !input.category ||
    !input.description ||
    !input.eventTime ||
    !input.venue ||
    !/^\d{4}-\d{2}-\d{2}$/.test(input.eventDate) ||
    !Number.isInteger(input.capacity)
  ) {
    return null;
  }
  return input;
}

/* ----------------------------- Public API ----------------------------- */

app.get('/api/health', asyncRoute(async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, database: 'mysql' });
}));

app.get('/api/events', asyncRoute(async (req, res) => {
  const [rows] = await pool.query(`${EVENT_SELECT} ORDER BY e.event_date ASC, e.id ASC`);
  res.json({ events: rows.map(mapEvent) });
}));

app.post('/api/bookings', asyncRoute(async (req, res) => {
  const eventId = Number(req.body.eventId);
  const studentName = clean(req.body.studentName, 120);
  const studentId = clean(req.body.studentId, 60);
  const email = clean(req.body.email, 160);

  if (!eventId || !studentName || !studentId || !validEmail(email)) {
    return res.status(400).json({
      error: 'Enter a valid event, student name, student ID, and email address.',
    });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Lock the event row while checking capacity to avoid overbooking.
    const [eventRows] = await connection.query('SELECT * FROM events WHERE id = ? FOR UPDATE', [
      eventId,
    ]);
    const event = eventRows[0];
    if (!event) {
      await connection.rollback();
      return res.status(404).json({ error: 'This event no longer exists.' });
    }

    const [countRows] = await connection.query(
      'SELECT COUNT(*) AS booked FROM bookings WHERE event_id = ?',
      [eventId]
    );
    if (Number(countRows[0].booked) >= Number(event.capacity)) {
      await connection.rollback();
      return res.status(409).json({ error: 'Sorry, this event is sold out.' });
    }

    const ticketCode = randomUUID();
    await connection.query(
      `INSERT INTO bookings (ticket_code, event_id, student_name, student_id, email)
       VALUES (?, ?, ?, ?, ?)`,
      [ticketCode, eventId, studentName, studentId, email]
    );
    await connection.commit();

    const ticket = {
      ticketCode,
      eventId,
      eventTitle: event.title,
      eventDate: event.event_date,
      eventTime: event.event_time,
      venue: event.venue,
      studentName,
      studentId,
      email,
      status: 'booked',
      bookedAt: new Date().toISOString(),
      checkedInAt: null,
    };

    res.status(201).json({
      message: 'Ticket booked successfully.',
      ticket: { ...ticket, qrCodeDataUrl: await makeQrCode(ticket) },
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'This student ID already has a ticket for the selected event.',
      });
    }
    throw error;
  } finally {
    connection.release();
  }
}));

app.post('/api/tickets/lookup', asyncRoute(async (req, res) => {
  const studentId = clean(req.body.studentId, 60);
  const email = clean(req.body.email, 160);
  if (!studentId || !validEmail(email)) {
    return res.status(400).json({ error: 'Enter the student ID and email used to book.' });
  }

  const [rows] = await pool.query(
    `SELECT b.*, e.title, e.event_date, e.event_time, e.venue
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.student_id = ? AND b.email = ?
     ORDER BY e.event_date DESC, b.id DESC`,
    [studentId, email]
  );

  const tickets = await Promise.all(
    rows.map(async (row) => {
      const ticket = mapTicket(row);
      return { ...ticket, qrCodeDataUrl: await makeQrCode(ticket) };
    })
  );

  res.json({ tickets });
}));

/* ------------------------------ Admin API ------------------------------ */

app.post('/api/admin/login', (req, res) => {
  const email = clean(req.body.email, 160);
  const password = String(req.body.password || '');

  if (!safeEqual(email.toLowerCase(), ADMIN_EMAIL.toLowerCase()) || !safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }

  res.json({ token: createAdminToken(), email: ADMIN_EMAIL });
});

app.get('/api/admin/overview', requireAdmin, asyncRoute(async (req, res) => {
  const [eventRows] = await pool.query(`${EVENT_SELECT} ORDER BY e.event_date ASC, e.id ASC`);
  const [statsRows] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM events) AS total_events,
      (SELECT COUNT(*) FROM bookings) AS total_bookings,
      (SELECT COUNT(*) FROM bookings WHERE status = 'checked_in') AS checked_in
  `);

  res.json({
    events: eventRows.map(mapEvent),
    stats: {
      totalEvents: Number(statsRows[0].total_events),
      totalBookings: Number(statsRows[0].total_bookings),
      checkedIn: Number(statsRows[0].checked_in),
    },
  });
}));

app.get('/api/admin/attendees', requireAdmin, asyncRoute(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT b.*, e.title, e.event_date, e.event_time, e.venue
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    ORDER BY b.booked_at DESC, b.id DESC
    LIMIT 1000
  `);
  res.json({ attendees: rows.map(mapTicket) });
}));

app.post('/api/admin/events', requireAdmin, asyncRoute(async (req, res) => {
  const input = readEventInput(req.body);
  if (!input) {
    return res.status(400).json({ error: 'Complete every event field with valid values.' });
  }

  const [result] = await pool.query(
    `INSERT INTO events (title, category, description, event_date, event_time, venue, capacity)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.title,
      input.category,
      input.description,
      input.eventDate,
      input.eventTime,
      input.venue,
      input.capacity,
    ]
  );

  const [rows] = await pool.query(`${EVENT_SELECT} WHERE e.id = ?`, [result.insertId]);
  res.status(201).json({ event: mapEvent(rows[0]) });
}));

app.put('/api/admin/events/:id', requireAdmin, asyncRoute(async (req, res) => {
  const input = readEventInput(req.body);
  if (!input) {
    return res.status(400).json({ error: 'Complete every event field with valid values.' });
  }

  const [result] = await pool.query(
    `UPDATE events
     SET title = ?, category = ?, description = ?, event_date = ?, event_time = ?, venue = ?, capacity = ?
     WHERE id = ?`,
    [
      input.title,
      input.category,
      input.description,
      input.eventDate,
      input.eventTime,
      input.venue,
      input.capacity,
      req.params.id,
    ]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Event not found.' });
  }

  const [rows] = await pool.query(`${EVENT_SELECT} WHERE e.id = ?`, [req.params.id]);
  res.json({ event: mapEvent(rows[0]) });
}));

app.delete('/api/admin/events/:id', requireAdmin, asyncRoute(async (req, res) => {
  const [result] = await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Event not found.' });
  }
  res.json({ message: 'Event and its tickets were deleted.' });
}));

app.post('/api/admin/attendance/scan', requireAdmin, asyncRoute(async (req, res) => {
  const ticketCode = extractTicketCode(req.body.code);
  if (!ticketCode) {
    return res.status(400).json({ error: 'Scan a QR code or enter a ticket code.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      `SELECT b.*, e.title, e.event_date, e.event_time, e.venue
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.ticket_code = ?
       FOR UPDATE`,
      [ticketCode]
    );

    if (!rows[0]) {
      await connection.rollback();
      return res.status(404).json({ error: 'Ticket not found. Check the code and try again.' });
    }

    if (rows[0].status === 'checked_in') {
      await connection.commit();
      return res.json({
        result: 'already',
        message: 'This ticket was already scanned.',
        ticket: mapTicket(rows[0]),
      });
    }

    await connection.query(
      `UPDATE bookings SET status = 'checked_in', checked_in_at = NOW() WHERE id = ?`,
      [rows[0].id]
    );
    const [updatedRows] = await connection.query(
      `SELECT b.*, e.title, e.event_date, e.event_time, e.venue
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = ?`,
      [rows[0].id]
    );
    await connection.commit();

    const ticket = mapTicket(updatedRows[0]);
    res.json({
      result: 'success',
      message: 'Attendance marked successfully.',
      ticket: { ...ticket, qrCodeDataUrl: await makeQrCode(ticket) },
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

/* ------------------------- Static site + errors ------------------------- */

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

const distPath = path.resolve(__dirname, '..', 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Server error. Check the API and MySQL connection.' });
});

app.listen(PORT, () => {
  console.log(`Campus Event API running at http://localhost:${PORT}`);
  if (!process.env.ADMIN_PASSWORD || !process.env.AUTH_SECRET) {
    console.warn('Using development admin credentials. Copy .env.example to .env before deployment.');
  }
});
