# Out & About — Free Campus Event Management

The landing page is entirely non-profit: every event and ticket is free.

The **Campus Event Management System** appears directly above the **“Lock Your Spot” / Instant Digital RSVP** section. The module itself is written with:

- Plain HTML templates
- Tailwind CSS
- Vanilla JavaScript (a `<campus-event-system>` custom element)
- A JavaScript Express API
- MySQL for events, free bookings, QR ticket codes, and attendance

The small React landing-page shell only creates the custom element; the campus module contains no React or TypeScript.

## Features

### Free ticket booking and QR generation
- Students choose a free event and enter their name, student ID, and email.
- Every booking receives a unique ticket code.
- The QR payload contains the ticket code plus student and event details.
- Tickets can be downloaded as PNG images and retrieved later using student ID + email.
- Capacity limits and a `(event_id, student_id)` database constraint prevent overbooking and duplicate bookings.

### Attendance scanner
- Admins can scan QR codes with a device camera or paste a ticket code manually.
- A successful scan updates the MySQL booking from `booked` to `checked_in`.
- Duplicate scans are reported without overwriting the original check-in time.
- Camera scanning requires browser permission and HTTPS or localhost. Manual entry works without a camera.

### Secure CMS admin dashboard
- Signed, expiring admin tokens protect all management and attendance routes.
- Create, edit, and delete free events dynamically.
- View booking and attendance totals.
- Filter attendees by event and export the attendance register as CSV.

## Quick preview without MySQL

The static preview uses a clearly labelled **Browser demo data** adapter backed by `localStorage`, so the interface can be demonstrated in environments without MySQL. It is not a replacement for MySQL in the real system; same-origin API errors are shown instead of silently switching to demo data.

Demo admin login:

```text
Email:    admin@campus.edu
Password: admin123
```

## Run the real system with MySQL

### 1. Requirements

- Node.js 20+
- MySQL 8+ or a compatible MariaDB version

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campus_events

ADMIN_EMAIL=admin@campus.edu
ADMIN_PASSWORD=use_a_strong_password
AUTH_SECRET=use_a_long_random_secret
```

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are the CMS and scanner credentials. Change the development defaults before deployment.

### 4. Create the MySQL database

Using the included JavaScript setup script:

```bash
npm run setup:db
```

Or import the schema directly:

```bash
mysql -u root -p < server/schema.sql
```

This creates the `campus_events` database, the `events` and `bookings` tables, and three free starter events.

### 5. Build and start

```bash
npm run build
npm start
```

Open **http://localhost:3001**. Express serves both the built landing page and `/api` routes. Leave `VITE_API_URL` unset for this same-origin setup.

The campus module’s status badge should read **MySQL connected**.

## Optional Vite development mode

Terminal 1 — API and MySQL:

```bash
npm run server
```

Terminal 2 — Vite:

```bash
npm run dev
```

Create `.env.development.local`:

```env
VITE_API_URL=http://localhost:3001/api
```

If an explicit API URL is configured, API outages are shown as errors rather than silently saving data in browser demo mode.

## Project structure

```text
server/
  index.js          Express API, QR generation, admin auth, attendance scans
  db.js             MySQL connection pool
  schema.sql        MySQL tables, constraints, and free starter events
  setup-db.js       One-command database setup

src/campus/
  campus-event-system.js   Plain HTML/Tailwind/JavaScript custom element
  campus-api.js            JavaScript API client + preview-only local adapter
```

The existing landing-page sections remain in their original components. `src/App.tsx` places `<campus-event-system>` immediately before the `#register` (“Lock Your Spot”) section.

## Main API routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/events` | Public | List free events with booking/check-in counts |
| POST | `/api/bookings` | Public | Book a free ticket and generate its QR code |
| POST | `/api/tickets/lookup` | Student ID + email | Retrieve free QR tickets |
| POST | `/api/admin/login` | Admin credentials | Receive an 8-hour signed token |
| GET | `/api/admin/overview` | Admin | Event list and dashboard totals |
| GET | `/api/admin/attendees` | Admin | Free booking and attendance register |
| POST | `/api/admin/events` | Admin | Create a free event |
| PUT | `/api/admin/events/:id` | Admin | Update an event |
| DELETE | `/api/admin/events/:id` | Admin | Delete an event and its bookings |
| POST | `/api/admin/attendance/scan` | Admin | Verify a QR/code and mark MySQL attendance |

## Straightforward security notes

- SQL values use `?` placeholders instead of string concatenation.
- Booking transactions lock the event while checking capacity.
- Attendance scans run in a transaction and preserve the first check-in time.
- Admin tokens are HMAC-signed and expire after eight hours.
- CSV cells are escaped and protected against spreadsheet-formula injection.
- For production, use HTTPS, strong environment secrets, a restricted MySQL user, and normal reverse-proxy rate limiting.
