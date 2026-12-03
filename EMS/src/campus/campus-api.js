import QRCode from 'qrcode';

/*
 * Small data layer for the campus module.
 * MySQL is used whenever the Express API is available.
 * The local adapter only keeps the static design preview usable.
 */
const API_URL = import.meta.env.VITE_API_URL || '/api';
const HAS_EXPLICIT_API = Boolean(import.meta.env.VITE_API_URL);
const EVENTS_KEY = 'free_campus_events_v1';
const TICKETS_KEY = 'free_campus_tickets_v1';
const ADMIN_EMAIL = 'admin@campus.edu';
const ADMIN_PASSWORD = 'admin123';
const LOCAL_TOKEN = 'local-admin-token';

let dataMode = 'unknown';

class ApiError extends Error {}

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function demoEvents() {
  const saved = read(EVENTS_KEY, null);
  if (saved) return saved;
  const starter = [
    {
      id: 1,
      title: 'Build Rush 24H Hackathon',
      category: 'Hackathon',
      description: 'Form a team and ship a working prototype in 24 hours. Mentors and meals are included free.',
      eventDate: futureDate(7),
      eventTime: '09:00 AM',
      venue: 'Founders Arena, Block C',
      capacity: 160,
    },
    {
      id: 2,
      title: 'Kinetic Type & Motion Lab',
      category: 'Workshop',
      description: 'A free hands-on workshop covering expressive typography, layout, and practical interface motion.',
      eventDate: futureDate(10),
      eventTime: '01:00 PM',
      venue: 'Design Studio 204',
      capacity: 35,
    },
    {
      id: 3,
      title: 'Neon Horizon Campus Fest',
      category: 'Fest',
      description: 'A free open-air evening with student bands, creative coding installations, and food stalls.',
      eventDate: futureDate(14),
      eventTime: '05:00 PM',
      venue: 'Central Amphitheatre',
      capacity: 500,
    },
  ];
  write(EVENTS_KEY, starter);
  return starter;
}

function demoTickets() {
  return read(TICKETS_KEY, []);
}

function withCounts(event, tickets) {
  const eventTickets = tickets.filter((ticket) => ticket.eventId === event.id);
  return {
    ...event,
    bookedCount: eventTickets.length,
    checkedInCount: eventTickets.filter((ticket) => ticket.status === 'checked_in').length,
  };
}

function allDemoEvents() {
  const tickets = demoTickets();
  return demoEvents().map((event) => withCounts(event, tickets));
}

function attachEvent(ticket, events) {
  const event = events.find((item) => item.id === ticket.eventId);
  return {
    ...ticket,
    eventTitle: event?.title || 'Deleted event',
    eventDate: event?.eventDate || '',
    eventTime: event?.eventTime || '',
    venue: event?.venue || 'Venue unavailable',
  };
}

function ticketPayload(ticket) {
  return JSON.stringify({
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
  });
}

async function addQrCode(ticket) {
  return {
    ...ticket,
    qrCodeDataUrl: await QRCode.toDataURL(ticketPayload(ticket), {
      errorCorrectionLevel: 'M',
      width: 320,
      margin: 1,
      color: { dark: '#111010', light: '#ffffff' },
    }),
  };
}

function newCode() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `TKT-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function extractCode(raw) {
  const value = String(raw || '').trim();
  try {
    const parsed = JSON.parse(value);
    return String(parsed.ticketCode || parsed.code || value);
  } catch {
    return value;
  }
}

async function remote(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Campus API unavailable');
  }

  if (!response.ok) throw new ApiError(data.error || `Request failed (${response.status})`);
  return data;
}

async function request(path, options, fallback) {
  try {
    const result = await remote(path, options);
    dataMode = 'mysql';
    return result;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (HAS_EXPLICIT_API) {
      throw new Error('Cannot reach the campus API. Start the Express/MySQL server.');
    }
    dataMode = 'demo';
    return fallback();
  }
}

function adminHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

function checkLocalToken(token) {
  if (token !== LOCAL_TOKEN) throw new Error('Your admin session expired. Please sign in again.');
}

export function getDataMode() {
  return dataMode;
}

export function getSavedAdmin() {
  return {
    token: sessionStorage.getItem('campus_admin_token') || '',
    email: sessionStorage.getItem('campus_admin_email') || '',
  };
}

export function saveAdmin(session) {
  sessionStorage.setItem('campus_admin_token', session.token);
  sessionStorage.setItem('campus_admin_email', session.email);
}

export function clearAdmin() {
  sessionStorage.removeItem('campus_admin_token');
  sessionStorage.removeItem('campus_admin_email');
}

export async function getEvents() {
  const data = await request('/events', {}, () => ({ events: allDemoEvents() }));
  return data.events;
}

export async function bookFreeTicket(input) {
  return request('/bookings', { method: 'POST', body: JSON.stringify(input) }, async () => {
    const events = demoEvents();
    const event = events.find((item) => item.id === Number(input.eventId));
    if (!event) throw new Error('This event no longer exists.');

    const tickets = demoTickets();
    const duplicate = tickets.some(
      (ticket) =>
        ticket.eventId === event.id &&
        ticket.studentId.toLowerCase() === input.studentId.trim().toLowerCase()
    );
    if (duplicate) throw new Error('This student ID already has a free ticket for this event.');

    const count = tickets.filter((ticket) => ticket.eventId === event.id).length;
    if (count >= event.capacity) throw new Error('Sorry, this free event is fully booked.');

    const stored = {
      ticketCode: newCode(),
      eventId: event.id,
      studentName: input.studentName.trim(),
      studentId: input.studentId.trim(),
      email: input.email.trim(),
      status: 'booked',
      bookedAt: new Date().toISOString(),
      checkedInAt: null,
    };
    tickets.push(stored);
    write(TICKETS_KEY, tickets);
    return {
      message: 'Free ticket booked successfully.',
      ticket: await addQrCode(attachEvent(stored, events)),
    };
  });
}

export async function findTickets(studentId, email) {
  const data = await request(
    '/tickets/lookup',
    { method: 'POST', body: JSON.stringify({ studentId, email }) },
    async () => {
      const events = demoEvents();
      const matches = demoTickets().filter(
        (ticket) =>
          ticket.studentId.toLowerCase() === studentId.trim().toLowerCase() &&
          ticket.email.toLowerCase() === email.trim().toLowerCase()
      );
      return {
        tickets: await Promise.all(
          matches.map((ticket) => addQrCode(attachEvent(ticket, events)))
        ),
      };
    }
  );
  return data.tickets;
}

export async function loginAdmin(email, password) {
  return request('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, () => {
    if (email.trim().toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      throw new Error('Invalid admin email or password.');
    }
    return { token: LOCAL_TOKEN, email: ADMIN_EMAIL };
  });
}

export async function getDashboard(token) {
  return request('/admin/overview', { headers: adminHeaders(token) }, () => {
    checkLocalToken(token);
    const events = allDemoEvents();
    const tickets = demoTickets();
    return {
      events,
      stats: {
        totalEvents: events.length,
        totalBookings: tickets.length,
        checkedIn: tickets.filter((ticket) => ticket.status === 'checked_in').length,
      },
    };
  });
}

export async function getAttendees(token) {
  const data = await request('/admin/attendees', { headers: adminHeaders(token) }, () => {
    checkLocalToken(token);
    const events = demoEvents();
    return {
      attendees: demoTickets()
        .slice()
        .reverse()
        .map((ticket) => attachEvent(ticket, events)),
    };
  });
  return data.attendees;
}

export async function saveEvent(token, input, eventId) {
  const path = eventId ? `/admin/events/${eventId}` : '/admin/events';
  const method = eventId ? 'PUT' : 'POST';

  return request(path, {
    method,
    headers: adminHeaders(token),
    body: JSON.stringify(input),
  }, () => {
    checkLocalToken(token);
    const events = demoEvents();
    let saved;

    if (eventId) {
      const index = events.findIndex((event) => event.id === eventId);
      if (index < 0) throw new Error('Event not found.');
      events[index] = { ...input, id: eventId };
      saved = events[index];
    } else {
      saved = {
        ...input,
        id: events.reduce((largest, event) => Math.max(largest, event.id), 0) + 1,
      };
      events.push(saved);
    }

    write(EVENTS_KEY, events);
    return { event: withCounts(saved, demoTickets()) };
  });
}

export async function deleteEvent(token, eventId) {
  return request(`/admin/events/${eventId}`, {
    method: 'DELETE',
    headers: adminHeaders(token),
  }, () => {
    checkLocalToken(token);
    write(EVENTS_KEY, demoEvents().filter((event) => event.id !== eventId));
    write(TICKETS_KEY, demoTickets().filter((ticket) => ticket.eventId !== eventId));
    return { message: 'Event and its free tickets were deleted.' };
  });
}

export async function scanTicket(token, rawCode) {
  return request('/admin/attendance/scan', {
    method: 'POST',
    headers: adminHeaders(token),
    body: JSON.stringify({ code: rawCode }),
  }, async () => {
    checkLocalToken(token);
    const code = extractCode(rawCode);
    const tickets = demoTickets();
    const index = tickets.findIndex((ticket) => ticket.ticketCode === code);
    if (index < 0) throw new Error('Ticket not found. Check the code and try again.');

    const events = demoEvents();
    if (tickets[index].status === 'checked_in') {
      return {
        result: 'already',
        message: 'This free ticket was already scanned.',
        ticket: attachEvent(tickets[index], events),
      };
    }

    tickets[index] = {
      ...tickets[index],
      status: 'checked_in',
      checkedInAt: new Date().toISOString(),
    };
    write(TICKETS_KEY, tickets);
    return {
      result: 'success',
      message: 'Attendance marked successfully.',
      ticket: await addQrCode(attachEvent(tickets[index], events)),
    };
  });
}
