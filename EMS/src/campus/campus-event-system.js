import { Html5Qrcode } from 'html5-qrcode';
import * as api from './campus-api.js';

/*
 * Campus Event Management System
 * --------------------------------
 * Plain HTML + Tailwind CSS + JavaScript. No React or TypeScript.
 * The <campus-event-system> custom element renders this module.
 */

const inputClass =
  'w-full rounded-2xl border border-white/15 bg-black px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#90EE90] focus:outline-none';
const labelClass =
  'mb-2 block text-xs font-bold uppercase tracking-wider text-white/65';
const smallButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors';

const pageTemplate = `
  <section id="events" class="relative w-full scroll-mt-28 border-t border-white/10 bg-black px-4 py-24 sm:px-6 md:px-10 md:py-28">
    <div class="mx-auto max-w-6xl">
      <div class="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <div class="mb-4 inline-flex items-center gap-2 rounded-full border border-[#90EE90]/25 bg-[#90EE90]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#90EE90]">
            100% free · Campus Event Management
          </div>
          <h2 class="font-bamboly text-5xl leading-none tracking-wide text-white sm:text-6xl md:text-7xl">
            BOOK. SCAN. <span class="text-[#EC612C]">SHOW UP.</span>
          </h2>
          <p class="mt-4 font-poppins text-sm leading-relaxed text-white/65 sm:text-base">
            Reserve a free student ticket, download its unique QR code, and check in at the door.
            Administrators can manage events and attendance from the secure dashboard.
          </p>
        </div>
        <div class="inline-flex w-fit items-center gap-2 rounded-full border border-white/12 bg-[#111010] px-4 py-2 text-xs font-semibold text-white/70">
          <span data-mode-dot class="size-2 rounded-full bg-white/40"></span>
          <span data-mode-label>Connecting to event database…</span>
        </div>
      </div>

      <div role="tablist" aria-label="Campus event tools" class="mb-8 grid grid-cols-2 gap-2 rounded-3xl border border-white/12 bg-[#111010] p-2 md:grid-cols-4">
        <button type="button" role="tab" data-tab="events" class="cursor-pointer rounded-2xl px-3 py-3.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors sm:text-xs">Events &amp; Free Booking</button>
        <button type="button" role="tab" data-tab="tickets" class="cursor-pointer rounded-2xl px-3 py-3.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors sm:text-xs">My QR Ticket</button>
        <button type="button" role="tab" data-tab="scanner" class="cursor-pointer rounded-2xl px-3 py-3.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors sm:text-xs">Attendance Scanner</button>
        <button type="button" role="tab" data-tab="admin" class="cursor-pointer rounded-2xl px-3 py-3.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors sm:text-xs">Admin CMS</button>
      </div>

      <div data-campus-content></div>
    </div>

    <dialog data-booking-dialog class="max-h-[92vh] w-[92%] max-w-2xl overflow-y-auto rounded-3xl border border-white/20 bg-[#111010] p-0 text-white shadow-2xl">
      <div data-booking-body></div>
    </dialog>
  </section>
`;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[character]);
}

function formatDate(value) {
  if (!value) return 'Date to be announced';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function ticketMarkup(ticket) {
  const checkedIn = ticket.status === 'checked_in';
  const qr = String(ticket.qrCodeDataUrl || '');
  const safeQr = qr.startsWith('data:image/') ? qr : '';

  return `
    <article class="overflow-hidden rounded-3xl border border-white/15 bg-black">
      <div class="grid sm:grid-cols-[190px_1fr]">
        <div class="flex items-center justify-center border-b border-white/10 bg-white p-5 sm:border-b-0 sm:border-r">
          ${
            safeQr
              ? `<img src="${safeQr}" alt="QR ticket for ${escapeHtml(ticket.studentName)}" class="size-40">`
              : '<div class="flex size-40 items-center justify-center text-center text-xs font-semibold text-black/50">QR code unavailable</div>'
          }
        </div>
        <div class="p-5 sm:p-6">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span class="rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest ${
              checkedIn ? 'bg-[#90EE90]/15 text-[#90EE90]' : 'bg-[#89CFF0]/15 text-[#89CFF0]'
            }">${checkedIn ? 'Checked in' : 'Free ticket · valid'}</span>
            <code class="break-all text-[10px] text-white/45">${escapeHtml(ticket.ticketCode)}</code>
          </div>
          <h3 class="font-bamboly text-2xl leading-tight tracking-wide text-white sm:text-3xl">${escapeHtml(ticket.eventTitle)}</h3>
          <p class="mt-2 text-xs text-white/60">${escapeHtml(formatDate(ticket.eventDate))} · ${escapeHtml(ticket.eventTime)}</p>
          <p class="mt-1 text-xs text-white/60">${escapeHtml(ticket.venue)}</p>
          <div class="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-white/15 pt-4 text-xs">
            <div><span class="block text-[10px] uppercase tracking-wider text-white/40">Student</span><span class="font-semibold text-white">${escapeHtml(ticket.studentName)}</span></div>
            <div><span class="block text-[10px] uppercase tracking-wider text-white/40">Student ID</span><span class="font-semibold text-white">${escapeHtml(ticket.studentId)}</span></div>
            <div class="col-span-2"><span class="block text-[10px] uppercase tracking-wider text-white/40">Email</span><span class="break-all font-semibold text-white">${escapeHtml(ticket.email)}</span></div>
          </div>
          ${
            safeQr
              ? `<a href="${safeQr}" download="${escapeHtml(ticket.ticketCode)}.png" class="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-black transition-colors hover:bg-[#89CFF0]">Download QR ticket</a>`
              : ''
          }
        </div>
      </div>
    </article>`;
}

class CampusEventSystem extends HTMLElement {
  connectedCallback() {
    if (this.dataset.started) return;
    this.dataset.started = 'true';
    this.innerHTML = pageTemplate;

    const savedAdmin = api.getSavedAdmin();
    this.state = {
      tab: 'events',
      events: [],
      loading: true,
      search: '',
      category: 'All',
      lookupTickets: [],
      lookupSearched: false,
      adminToken: savedAdmin.token,
      adminEmail: savedAdmin.email,
      adminLoaded: false,
      adminLoading: false,
      adminError: '',
      stats: { totalEvents: 0, totalBookings: 0, checkedIn: 0 },
      attendees: [],
      attendeeFilter: 'all',
      editingId: null,
      scanner: null,
      scannerRunning: false,
      scanBusy: false,
      scanResult: null,
      scanError: '',
    };

    this.content = this.querySelector('[data-campus-content]');
    this.bookingDialog = this.querySelector('[data-booking-dialog]');
    this.bookingBody = this.querySelector('[data-booking-body]');

    this.onClick = this.handleClick.bind(this);
    this.onSubmit = this.handleSubmit.bind(this);
    this.onInput = this.handleInput.bind(this);
    this.onChange = this.handleChange.bind(this);
    this.addEventListener('click', this.onClick);
    this.addEventListener('submit', this.onSubmit);
    this.addEventListener('input', this.onInput);
    this.addEventListener('change', this.onChange);

    this.bookingDialog.addEventListener('click', (event) => {
      if (event.target === this.bookingDialog) this.bookingDialog.close();
    });

    this.render();
    this.refreshEvents();
  }

  disconnectedCallback() {
    this.stopScanner(false);
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('submit', this.onSubmit);
    this.removeEventListener('input', this.onInput);
    this.removeEventListener('change', this.onChange);
  }

  $(selector) {
    return this.querySelector(selector);
  }

  updateModeBadge() {
    const mode = api.getDataMode();
    const label = this.$('[data-mode-label]');
    const dot = this.$('[data-mode-dot]');
    if (!label || !dot) return;

    label.textContent =
      mode === 'mysql' ? 'MySQL connected' : mode === 'demo' ? 'Browser demo data' : 'Connecting to event database…';
    dot.className = `size-2 rounded-full ${
      mode === 'mysql' ? 'bg-[#90EE90]' : mode === 'demo' ? 'bg-[#EC612C]' : 'bg-white/40'
    }`;
  }

  async refreshEvents(renderCurrent = true) {
    try {
      this.state.loadError = '';
      this.state.events = await api.getEvents();
    } catch (error) {
      this.state.events = [];
      this.state.loadError = error.message;
    } finally {
      this.state.loading = false;
      this.updateModeBadge();
      if (renderCurrent && ['events', 'admin'].includes(this.state.tab)) this.render();
    }
  }

  filteredEvents() {
    const search = this.state.search.trim().toLowerCase();
    return this.state.events.filter((event) => {
      const categoryMatch = this.state.category === 'All' || event.category === this.state.category;
      const searchMatch =
        !search ||
        event.title.toLowerCase().includes(search) ||
        event.venue.toLowerCase().includes(search) ||
        event.category.toLowerCase().includes(search);
      return categoryMatch && searchMatch;
    });
  }

  eventCards() {
    if (this.state.loading) {
      return [1, 2, 3].map(() => '<div class="h-80 animate-pulse rounded-3xl bg-white/5"></div>').join('');
    }

    const events = this.filteredEvents();
    if (!events.length) {
      return '<div class="col-span-full rounded-3xl border border-white/12 bg-[#111010] px-6 py-16 text-center"><p class="font-bamboly text-3xl text-white">NO FREE EVENTS FOUND</p><p class="mt-2 text-sm text-white/50">Try another category or search term.</p></div>';
    }

    return events.map((event) => {
      const remaining = Math.max(0, event.capacity - event.bookedCount);
      const soldOut = remaining === 0;
      return `
        <article class="flex flex-col rounded-3xl border border-white/12 bg-[#111010] p-6 transition-colors hover:border-white/30">
          <div class="mb-5 flex items-center justify-between gap-3">
            <span class="rounded-full bg-[#89CFF0]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#89CFF0]">${escapeHtml(event.category)}</span>
            <span class="text-[11px] font-bold text-white/55">${remaining} free spots left</span>
          </div>
          <h3 class="font-bamboly text-3xl leading-[1.05] tracking-wide text-white">${escapeHtml(event.title)}</h3>
          <p class="mt-3 flex-1 text-sm leading-relaxed text-white/60">${escapeHtml(event.description)}</p>
          <div class="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-white/70">
            <p>${escapeHtml(formatDate(event.eventDate))} · ${escapeHtml(event.eventTime)}</p>
            <p>${escapeHtml(event.venue)}</p>
            <p>${event.checkedInCount} checked in · ${event.bookedCount} booked</p>
          </div>
          <button type="button" data-action="book" data-id="${event.id}" ${soldOut ? 'disabled' : ''} class="mt-6 cursor-pointer rounded-full bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-black transition-colors hover:bg-[#EC612C] hover:text-white disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35">
            ${soldOut ? 'Fully booked' : 'Book free ticket'}
          </button>
        </article>`;
    }).join('');
  }

  categoryButtons() {
    const categories = ['All', ...new Set(this.state.events.map((event) => event.category))];
    return categories.map((category) => `
      <button type="button" data-action="category" data-category="${escapeHtml(category)}" class="cursor-pointer rounded-full border px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
        this.state.category === category
          ? 'border-[#EC612C] bg-[#EC612C] text-white'
          : 'border-white/15 bg-[#111010] text-white/65 hover:border-white/35 hover:text-white'
      }">${escapeHtml(category)}</button>`).join('');
  }

  eventsView() {
    return `
      <div>
        ${
          this.state.loadError
            ? `<div class="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#EC612C]/40 bg-[#EC612C]/10 px-5 py-4 text-sm text-[#ffb396] sm:flex-row sm:items-center"><span>${escapeHtml(this.state.loadError)}</span><button type="button" data-action="retry-events" class="shrink-0 cursor-pointer rounded-full bg-white px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider text-black">Retry</button></div>`
            : ''
        }
        <div class="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div data-category-list class="flex flex-wrap gap-2">${this.categoryButtons()}</div>
          <input type="search" data-search value="${escapeHtml(this.state.search)}" placeholder="Search free events or venues…" aria-label="Search free events" class="w-full rounded-full border border-white/15 bg-[#111010] px-5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#89CFF0] focus:outline-none lg:w-72">
        </div>
        <div data-event-grid class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">${this.eventCards()}</div>
      </div>`;
  }

  lookupResults() {
    if (!this.state.lookupSearched) {
      return '<div class="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#111010]/60 px-6 text-center"><p class="font-bamboly text-2xl tracking-wide text-white/80">YOUR FREE TICKETS LIVE HERE</p><p class="mt-2 max-w-sm text-sm text-white/45">Retrieve a ticket after booking, then save its QR code for event check-in.</p></div>';
    }

    if (!this.state.lookupTickets.length) {
      return '<div class="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-white/12 bg-[#111010] px-6 text-center"><p class="font-bamboly text-3xl text-white">NO FREE TICKETS FOUND</p><p class="mt-2 max-w-md text-sm text-white/50">Check that both fields match your booking, or book an event first.</p></div>';
    }

    return this.state.lookupTickets.map((ticket) => ticketMarkup(ticket)).join('');
  }

  ticketsView() {
    return `
      <div class="grid items-start gap-7 lg:grid-cols-[340px_1fr]">
        <div class="rounded-3xl border border-white/12 bg-[#111010] p-6">
          <p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#89CFF0]">Already booked?</p>
          <h3 class="mt-1 font-bamboly text-3xl tracking-wide text-white">FIND MY FREE QR TICKET</h3>
          <p class="mt-2 text-sm leading-relaxed text-white/55">Enter the same student ID and email used during booking.</p>
          <form data-form="lookup" class="mt-6 space-y-4">
            <div><label class="${labelClass}" for="lookup-student-id">Student ID</label><input id="lookup-student-id" name="studentId" required class="${inputClass}" placeholder="STU-2026-042"></div>
            <div><label class="${labelClass}" for="lookup-email">Campus email</label><input id="lookup-email" name="email" type="email" required class="${inputClass}" placeholder="maya@campus.edu"></div>
            <button class="w-full cursor-pointer rounded-full bg-white py-3.5 text-xs font-extrabold uppercase tracking-widest text-black transition-colors hover:bg-[#89CFF0]" type="submit">Retrieve free tickets</button>
          </form>
          <p data-lookup-error class="mt-3 text-xs font-semibold text-[#ffb396]"></p>
        </div>
        <div data-lookup-results class="space-y-5">${this.lookupResults()}</div>
      </div>`;
  }

  scanFeedback() {
    if (this.state.scanBusy) {
      return '<div class="rounded-2xl border border-white/12 bg-black p-4 text-sm text-white/65">Checking ticket and updating MySQL attendance…</div>';
    }
    if (this.state.scanError) {
      return `<div role="alert" class="rounded-2xl border border-[#EC612C]/40 bg-[#EC612C]/10 p-4 text-sm text-[#ffb396]">${escapeHtml(this.state.scanError)}</div>`;
    }
    if (!this.state.scanResult) return '';

    const result = this.state.scanResult;
    const success = result.result === 'success';
    return `
      <div class="rounded-3xl border p-6 ${success ? 'border-[#90EE90]/40 bg-[#90EE90]/10' : 'border-[#EC612C]/40 bg-[#EC612C]/10'}">
        <h4 class="font-bamboly text-2xl tracking-wide text-white">${success ? 'ATTENDANCE MARKED' : 'ALREADY CHECKED IN'}</h4>
        <p class="mt-1 text-xs text-white/65">${escapeHtml(result.message)}</p>
        <div class="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
          <div><span class="block text-[10px] uppercase tracking-wider text-white/40">Student</span><span class="font-semibold text-white">${escapeHtml(result.ticket.studentName)}</span></div>
          <div><span class="block text-[10px] uppercase tracking-wider text-white/40">Student ID</span><span class="font-semibold text-white">${escapeHtml(result.ticket.studentId)}</span></div>
          <div class="col-span-2"><span class="block text-[10px] uppercase tracking-wider text-white/40">Event</span><span class="font-semibold text-white">${escapeHtml(result.ticket.eventTitle)}</span></div>
        </div>
      </div>`;
  }

  scannerView() {
    if (!this.state.adminToken) {
      return `
        <div class="mx-auto max-w-xl rounded-3xl border border-white/12 bg-[#111010] p-8 text-center sm:p-10">
          <p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC612C]">Staff only</p>
          <h3 class="mt-2 font-bamboly text-4xl tracking-wide text-white">ATTENDANCE SCANNER LOCKED</h3>
          <p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/60">Sign in to the admin dashboard before scanning free tickets or marking attendance.</p>
          <button type="button" data-action="go-admin" class="mt-6 cursor-pointer rounded-full bg-white px-7 py-3.5 text-xs font-extrabold uppercase tracking-widest text-black transition-colors hover:bg-[#EC612C] hover:text-white">Open admin sign in</button>
          <p class="mt-5 text-[11px] text-white/40">${api.getDataMode() === 'demo' ? 'Browser demo: admin@campus.edu / admin123' : 'Use the admin credentials from your server .env file.'}</p>
        </div>`;
    }

    return `
      <div class="grid items-start gap-6 lg:grid-cols-2">
        <div class="rounded-3xl border border-white/12 bg-[#111010] p-6">
          <p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#89CFF0]">Option 1</p>
          <h3 class="font-bamboly text-3xl tracking-wide text-white">CAMERA SCANNER</h3>
          <div class="relative mt-5 min-h-[270px] overflow-hidden rounded-2xl border border-white/10 bg-black">
            <div id="campus-qr-reader" class="w-full"></div>
            <div data-camera-placeholder class="${this.state.scannerRunning ? 'hidden ' : ''}absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none"><p class="text-sm font-semibold text-white/65">Camera is off</p><p class="mt-1 max-w-xs text-xs text-white/40">Point your camera at the QR code on a student ticket.</p></div>
          </div>
          <button type="button" data-camera-button data-action="${this.state.scannerRunning ? 'stop-camera' : 'start-camera'}" class="mt-4 w-full cursor-pointer rounded-full py-3.5 text-xs font-extrabold uppercase tracking-widest ${this.state.scannerRunning ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-[#89CFF0] text-black hover:bg-white'}">
            ${this.state.scannerRunning ? 'Stop camera' : 'Start camera scanner'}
          </button>
          <p class="mt-3 text-center text-[10px] leading-relaxed text-white/35">Camera scanning needs permission and HTTPS or localhost. Manual entry always works.</p>
        </div>

        <div class="space-y-6">
          <div class="rounded-3xl border border-white/12 bg-[#111010] p-6">
            <p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#90EE90]">Option 2</p>
            <h3 class="font-bamboly text-3xl tracking-wide text-white">MANUAL CODE ENTRY</h3>
            <form data-form="manual-scan" class="mt-5 space-y-3">
              <label class="${labelClass}" for="manual-ticket-code">Unique ticket code or QR text</label>
              <input id="manual-ticket-code" name="code" required class="${inputClass} font-mono" placeholder="Paste ticket UUID or scanned QR text">
              <button class="w-full cursor-pointer rounded-full bg-[#90EE90] py-3.5 text-xs font-extrabold uppercase tracking-widest text-black transition-opacity hover:opacity-90" type="submit">Verify &amp; mark attendance</button>
            </form>
          </div>
          <div data-scan-feedback>${this.scanFeedback()}</div>
        </div>
      </div>`;
  }

  adminLoginView() {
    return `
      <div class="mx-auto max-w-md rounded-3xl border border-white/12 bg-[#111010] p-7 sm:p-9">
        <p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC612C]">Secure CMS</p>
        <h3 class="mt-1 font-bamboly text-4xl tracking-wide text-white">ADMIN SIGN IN</h3>
        <p class="mt-2 text-sm leading-relaxed text-white/55">Manage free events, bookings, QR tickets, and attendance.</p>
        <form data-form="admin-login" class="mt-6 space-y-4">
          <div><label class="${labelClass}" for="admin-email">Admin email</label><input id="admin-email" name="email" type="email" required autocomplete="username" value="${escapeHtml(this.state.adminEmail)}" placeholder="admin@campus.edu" class="${inputClass}"></div>
          <div><label class="${labelClass}" for="admin-password">Password</label><input id="admin-password" name="password" type="password" required autocomplete="current-password" class="${inputClass}" placeholder="Enter admin password"></div>
          <p data-login-error class="text-xs font-semibold text-[#ffb396]"></p>
          <button class="w-full cursor-pointer rounded-full bg-[#EC612C] py-3.5 text-xs font-extrabold uppercase tracking-widest text-white transition-opacity hover:opacity-90" type="submit">Sign in to dashboard</button>
        </form>
        <div class="mt-5 rounded-2xl border border-white/10 bg-black/50 p-4 text-[11px] leading-relaxed text-white/45">
          ${api.getDataMode() === 'demo' ? 'Browser demo credentials: admin@campus.edu / admin123. MySQL mode uses ADMIN_EMAIL and ADMIN_PASSWORD from server .env.' : 'Credentials are verified by the Express API and admin sessions expire after eight hours.'}
        </div>
      </div>`;
  }

  eventForm() {
    const editing = this.state.events.find((event) => event.id === this.state.editingId);
    const event = editing || {
      title: '', category: 'Workshop', description: '', eventDate: '', eventTime: '', venue: '', capacity: 50,
    };
    const categories = ['Hackathon', 'Workshop', 'Fest', 'Seminar', 'Sports', 'Culture'];
    if (!categories.includes(event.category)) categories.push(event.category);

    return `
      <form data-form="event" class="scroll-mt-32 rounded-3xl border border-white/12 bg-[#111010] p-6">
        <div class="mb-5 flex items-center justify-between gap-3">
          <div><p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC612C]">${editing ? 'Edit event' : 'Create event'}</p><h3 class="font-bamboly text-3xl tracking-wide text-white">${editing ? 'UPDATE DETAILS' : 'NEW FREE EVENT'}</h3></div>
          ${editing ? '<button type="button" data-action="cancel-edit" class="cursor-pointer rounded-full bg-white/5 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white/65 hover:text-white">Cancel</button>' : ''}
        </div>
        <div class="space-y-4">
          <div><label class="${labelClass}" for="cms-title">Event title</label><input id="cms-title" name="title" required maxlength="160" value="${escapeHtml(event.title)}" class="${inputClass}"></div>
          <div class="grid grid-cols-2 gap-3">
            <div><label class="${labelClass}" for="cms-category">Category</label><select id="cms-category" name="category" class="${inputClass}">${categories.map((category) => `<option ${category === event.category ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('')}</select></div>
            <div><label class="${labelClass}" for="cms-capacity">Free capacity</label><input id="cms-capacity" name="capacity" type="number" min="1" max="100000" required value="${event.capacity}" class="${inputClass}"></div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div><label class="${labelClass}" for="cms-date">Date</label><input id="cms-date" name="eventDate" type="date" required value="${escapeHtml(event.eventDate)}" class="${inputClass} [color-scheme:dark]"></div>
            <div><label class="${labelClass}" for="cms-time">Start time</label><input id="cms-time" name="eventTime" required maxlength="40" value="${escapeHtml(event.eventTime)}" placeholder="09:00 AM" class="${inputClass}"></div>
          </div>
          <div><label class="${labelClass}" for="cms-venue">Venue</label><input id="cms-venue" name="venue" required maxlength="160" value="${escapeHtml(event.venue)}" class="${inputClass}"></div>
          <div><label class="${labelClass}" for="cms-description">Description</label><textarea id="cms-description" name="description" required rows="3" maxlength="2000" class="${inputClass} resize-none">${escapeHtml(event.description)}</textarea></div>
          <p data-event-message class="text-xs font-semibold"></p>
          <button class="w-full cursor-pointer rounded-full bg-white py-3.5 text-xs font-extrabold uppercase tracking-widest text-black transition-colors hover:bg-[#90EE90]" type="submit">${editing ? 'Save event changes' : 'Publish free event'}</button>
        </div>
      </form>`;
  }

  adminEventList() {
    if (!this.state.events.length) {
      return '<p class="rounded-2xl border border-dashed border-white/15 py-10 text-center text-sm text-white/45">No events yet. Publish your first free event.</p>';
    }

    return this.state.events.map((event) => `
      <div class="rounded-2xl border border-white/10 bg-black p-4">
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div class="min-w-0">
            <div class="mb-1.5 flex flex-wrap items-center gap-2"><span class="rounded-full bg-[#89CFF0]/15 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-[#89CFF0]">${escapeHtml(event.category)}</span><span class="text-[10px] text-white/45">${escapeHtml(formatDate(event.eventDate))} · ${escapeHtml(event.eventTime)}</span></div>
            <h4 class="truncate text-sm font-extrabold text-white">${escapeHtml(event.title)}</h4>
            <p class="mt-1 truncate text-xs text-white/50">${escapeHtml(event.venue)}</p>
          </div>
          <div class="flex shrink-0 gap-2">
            <button type="button" data-action="edit-event" data-id="${event.id}" class="${smallButton} border border-white/15 bg-white/5 text-white/75 hover:text-white">Edit</button>
            <button type="button" data-action="delete-event" data-id="${event.id}" class="${smallButton} border border-[#EC612C]/25 bg-[#EC612C]/10 text-[#EC612C] hover:bg-[#EC612C]/20">Delete</button>
          </div>
        </div>
        <p class="mt-3 text-[10px] font-semibold text-white/50">${event.bookedCount}/${event.capacity} free tickets booked · ${event.checkedInCount} present</p>
      </div>`).join('');
  }

  attendeeRows() {
    const attendees = this.state.attendeeFilter === 'all'
      ? this.state.attendees
      : this.state.attendees.filter((ticket) => ticket.eventId === Number(this.state.attendeeFilter));

    if (!attendees.length) {
      return '<tr><td colspan="6" class="px-3 py-12 text-center text-sm text-white/40">No free bookings found for this filter.</td></tr>';
    }

    return attendees.map((ticket) => `
      <tr class="border-b border-white/5 text-white/75 last:border-0">
        <td class="px-3 py-3.5"><span class="block font-semibold text-white">${escapeHtml(ticket.studentName)}</span><span class="text-[10px] text-white/40">${escapeHtml(ticket.email)}</span></td>
        <td class="px-3 py-3.5 font-mono">${escapeHtml(ticket.studentId)}</td>
        <td class="max-w-[190px] truncate px-3 py-3.5">${escapeHtml(ticket.eventTitle)}</td>
        <td class="px-3 py-3.5 font-mono text-[10px] text-white/45">${escapeHtml(ticket.ticketCode.slice(0, 13))}…</td>
        <td class="px-3 py-3.5"><span class="inline-flex rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider ${ticket.status === 'checked_in' ? 'bg-[#90EE90]/15 text-[#90EE90]' : 'bg-[#89CFF0]/15 text-[#89CFF0]'}">${ticket.status === 'checked_in' ? 'Present' : 'Booked free'}</span></td>
        <td class="px-3 py-3.5 text-white/45">${escapeHtml(formatDateTime(ticket.checkedInAt))}</td>
      </tr>`).join('');
  }

  adminDashboardView() {
    const stats = this.state.stats;
    const rate = stats.totalBookings ? Math.round((stats.checkedIn / stats.totalBookings) * 100) : 0;
    return `
      <div class="space-y-7">
        <div class="flex flex-col justify-between gap-4 rounded-3xl border border-white/12 bg-[#111010] p-5 sm:flex-row sm:items-center">
          <div><p class="text-sm font-extrabold text-white">Admin dashboard</p><p class="text-xs text-white/50">Signed in as ${escapeHtml(this.state.adminEmail)}</p></div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-action="refresh-admin" class="${smallButton} border border-white/15 bg-white/5 text-white/75 hover:text-white">Refresh</button>
            <button type="button" data-action="admin-logout" class="${smallButton} border border-white/15 bg-white/5 text-white/75 hover:border-[#EC612C]/50 hover:text-[#EC612C]">Sign out</button>
          </div>
        </div>

        ${this.state.adminError ? `<div role="alert" class="rounded-2xl border border-[#EC612C]/40 bg-[#EC612C]/10 px-5 py-4 text-sm text-[#ffb396]">${escapeHtml(this.state.adminError)}</div>` : ''}

        <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
          ${[
            ['Free events', stats.totalEvents, '#89CFF0'],
            ['Free tickets booked', stats.totalBookings, '#EC612C'],
            ['Students present', stats.checkedIn, '#90EE90'],
            ['Attendance rate', `${rate}%`, '#FFFFFF'],
          ].map(([label, value, color]) => `<div class="rounded-3xl border border-white/12 bg-[#111010] p-5"><p class="text-3xl font-black" style="color:${color}">${value}</p><p class="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/45">${label}</p></div>`).join('')}
        </div>

        <div class="grid items-start gap-7 xl:grid-cols-[390px_1fr]">
          ${this.eventForm()}
          <div class="rounded-3xl border border-white/12 bg-[#111010] p-6">
            <div class="mb-5 flex items-center justify-between gap-3"><div><p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#89CFF0]">Dynamic content</p><h3 class="font-bamboly text-3xl tracking-wide text-white">MANAGE FREE EVENTS</h3></div><span class="text-xs font-bold text-white/45">${this.state.events.length} total</span></div>
            <div class="max-h-[650px] space-y-3 overflow-y-auto pr-1">${this.adminEventList()}</div>
          </div>
        </div>

        <div class="rounded-3xl border border-white/12 bg-[#111010] p-6">
          <div class="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div><p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#90EE90]">Live attendance register</p><h3 class="font-bamboly text-3xl tracking-wide text-white">FREE BOOKINGS &amp; CHECK-INS</h3></div>
            <div class="flex flex-wrap gap-2">
              <select data-attendee-filter aria-label="Filter attendees by event" class="rounded-full border border-white/15 bg-black px-4 py-2.5 text-xs text-white focus:border-[#90EE90] focus:outline-none">
                <option value="all">All events</option>
                ${this.state.events.map((event) => `<option value="${event.id}" ${String(event.id) === this.state.attendeeFilter ? 'selected' : ''}>${escapeHtml(event.title)}</option>`).join('')}
              </select>
              <button type="button" data-action="export-csv" class="${smallButton} bg-white text-black hover:bg-[#90EE90]">Export CSV</button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead><tr class="border-b border-white/10 text-[10px] uppercase tracking-widest text-white/40"><th class="px-3 py-3 font-semibold">Student</th><th class="px-3 py-3 font-semibold">Student ID</th><th class="px-3 py-3 font-semibold">Event</th><th class="px-3 py-3 font-semibold">Ticket</th><th class="px-3 py-3 font-semibold">Status</th><th class="px-3 py-3 font-semibold">Check-in time</th></tr></thead>
              <tbody data-attendee-body>${this.attendeeRows()}</tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  adminView() {
    if (!this.state.adminToken) return this.adminLoginView();
    if (this.state.adminLoading && !this.state.adminLoaded) {
      return '<div class="h-96 animate-pulse rounded-3xl bg-white/5"></div>';
    }
    return this.adminDashboardView();
  }

  render() {
    this.querySelectorAll('[data-tab]').forEach((button) => {
      const active = button.dataset.tab === this.state.tab;
      button.setAttribute('aria-selected', String(active));
      button.className = `cursor-pointer rounded-2xl px-3 py-3.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors sm:text-xs ${
        active ? 'bg-white text-black' : 'text-white/65 hover:bg-white/5 hover:text-white'
      }`;
    });

    if (this.state.tab === 'events') this.content.innerHTML = this.eventsView();
    if (this.state.tab === 'tickets') this.content.innerHTML = this.ticketsView();
    if (this.state.tab === 'scanner') this.content.innerHTML = this.scannerView();
    if (this.state.tab === 'admin') this.content.innerHTML = this.adminView();
  }

  async switchTab(tab) {
    if (tab === this.state.tab) return;
    if (this.state.tab === 'scanner') await this.stopScanner(false);
    this.state.tab = tab;
    this.render();

    if (tab === 'admin' && this.state.adminToken && !this.state.adminLoaded) {
      await this.loadAdminData();
    }
  }

  openBooking(eventId) {
    const event = this.state.events.find((item) => item.id === Number(eventId));
    if (!event) return;

    this.bookingBody.innerHTML = `
      <div class="p-6 sm:p-8">
        <div class="mb-5 flex items-start justify-between gap-4">
          <div><p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC612C]">Free student ticket</p><h3 class="mt-1 font-bamboly text-3xl text-white sm:text-4xl">${escapeHtml(event.title)}</h3><p class="mt-2 text-xs text-white/55">${escapeHtml(formatDate(event.eventDate))} · ${escapeHtml(event.eventTime)} · ${escapeHtml(event.venue)}</p></div>
          <button type="button" data-action="close-booking" aria-label="Close booking" class="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white/70 hover:text-white">Close</button>
        </div>
        <form data-form="booking" data-event-id="${event.id}" class="space-y-4">
          <div><label class="${labelClass}" for="booking-name">Full name</label><input id="booking-name" name="studentName" required maxlength="120" class="${inputClass}" placeholder="Maya Thompson"></div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="${labelClass}" for="booking-student-id">Student ID</label><input id="booking-student-id" name="studentId" required maxlength="60" class="${inputClass}" placeholder="STU-2026-042"></div>
            <div><label class="${labelClass}" for="booking-email">Campus email</label><input id="booking-email" name="email" type="email" required maxlength="160" class="${inputClass}" placeholder="maya@campus.edu"></div>
          </div>
          <p data-booking-error class="text-xs font-semibold text-[#ffb396]"></p>
          <button type="submit" class="w-full cursor-pointer rounded-full bg-[#EC612C] py-4 text-xs font-extrabold uppercase tracking-widest text-white transition-opacity hover:opacity-90">Confirm free booking &amp; generate QR</button>
          <p class="text-center text-[11px] text-white/40">No payment. One free ticket per student ID for each event.</p>
        </form>
      </div>`;
    this.bookingDialog.showModal();
  }

  async loadAdminData() {
    if (!this.state.adminToken) return;
    this.state.adminLoading = true;
    this.state.adminError = '';
    if (this.state.tab === 'admin') this.render();

    try {
      const [dashboard, attendees] = await Promise.all([
        api.getDashboard(this.state.adminToken),
        api.getAttendees(this.state.adminToken),
      ]);
      this.state.events = dashboard.events;
      this.state.stats = dashboard.stats;
      this.state.attendees = attendees;
      this.state.adminLoaded = true;
    } catch (error) {
      this.state.adminError = error.message;
    } finally {
      this.state.adminLoading = false;
      this.updateModeBadge();
      if (this.state.tab === 'admin') this.render();
    }
  }

  async startScanner() {
    this.state.scanError = '';
    this.updateScanFeedback();
    try {
      this.state.scanner = new Html5Qrcode('campus-qr-reader');
      await this.state.scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => this.handleScan(decodedText),
        () => {}
      );
      this.state.scannerRunning = true;
      this.updateCameraUi();
    } catch {
      this.state.scanError = 'Camera access failed. Allow camera permission and use HTTPS or localhost, or enter the ticket code manually.';
      await this.stopScanner(false);
      this.updateScanFeedback();
      this.updateCameraUi();
    }
  }

  updateCameraUi() {
    const button = this.$('[data-camera-button]');
    const placeholder = this.$('[data-camera-placeholder]');
    if (placeholder) placeholder.classList.toggle('hidden', this.state.scannerRunning);
    if (!button) return;

    button.dataset.action = this.state.scannerRunning ? 'stop-camera' : 'start-camera';
    button.textContent = this.state.scannerRunning ? 'Stop camera' : 'Start camera scanner';
    button.className = `mt-4 w-full cursor-pointer rounded-full py-3.5 text-xs font-extrabold uppercase tracking-widest ${
      this.state.scannerRunning
        ? 'bg-white/10 text-white hover:bg-white/20'
        : 'bg-[#89CFF0] text-black hover:bg-white'
    }`;
  }

  async stopScanner(shouldRender = true) {
    const scanner = this.state?.scanner;
    if (scanner) {
      try {
        if (scanner.isScanning) await scanner.stop();
        scanner.clear();
      } catch {
        // The browser may already have released the camera.
      }
    }
    if (this.state) {
      this.state.scanner = null;
      this.state.scannerRunning = false;
      if (shouldRender && this.state.tab === 'scanner') this.render();
    }
  }

  updateScanFeedback() {
    const target = this.$('[data-scan-feedback]');
    if (target) target.innerHTML = this.scanFeedback();
  }

  async handleScan(code) {
    if (!this.state.adminToken || this.state.scanBusy || !String(code).trim()) return;
    this.state.scanBusy = true;
    this.state.scanError = '';
    this.updateScanFeedback();

    try {
      this.state.scanResult = await api.scanTicket(this.state.adminToken, code);
      this.state.adminLoaded = false;
      await this.refreshEvents(false);
    } catch (error) {
      this.state.scanError = error.message;
      this.state.scanResult = null;
    } finally {
      this.state.scanBusy = false;
      this.updateScanFeedback();
    }
  }

  async handleClick(event) {
    const tabButton = event.target.closest('[data-tab]');
    if (tabButton) {
      await this.switchTab(tabButton.dataset.tab);
      return;
    }

    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    if (action === 'book') this.openBooking(button.dataset.id);
    if (action === 'retry-events') {
      this.state.loading = true;
      this.state.loadError = '';
      this.render();
      await this.refreshEvents();
    }
    if (action === 'close-booking') this.bookingDialog.close();
    if (action === 'go-admin') await this.switchTab('admin');
    if (action === 'start-camera') await this.startScanner();
    if (action === 'stop-camera') await this.stopScanner();
    if (action === 'refresh-admin') {
      this.state.adminLoaded = false;
      await this.loadAdminData();
    }
    if (action === 'admin-logout') {
      await this.stopScanner(false);
      api.clearAdmin();
      this.state.adminToken = '';
      this.state.adminEmail = '';
      this.state.adminLoaded = false;
      this.state.editingId = null;
      this.render();
    }
    if (action === 'edit-event') {
      this.state.editingId = Number(button.dataset.id);
      this.render();
      this.$('[data-form="event"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (action === 'cancel-edit') {
      this.state.editingId = null;
      this.render();
    }
    if (action === 'delete-event') {
      const eventItem = this.state.events.find((item) => item.id === Number(button.dataset.id));
      if (!eventItem || !window.confirm(`Delete “${eventItem.title}”? Its free bookings and QR tickets will also be deleted.`)) return;
      try {
        await api.deleteEvent(this.state.adminToken, eventItem.id);
        this.state.adminLoaded = false;
        await Promise.all([this.refreshEvents(false), this.loadAdminData()]);
        this.render();
      } catch (error) {
        this.state.adminError = error.message;
        this.render();
      }
    }
    if (action === 'export-csv') this.exportCsv();
    if (action === 'category') {
      this.state.category = button.dataset.category;
      this.$('[data-category-list]').innerHTML = this.categoryButtons();
      this.$('[data-event-grid]').innerHTML = this.eventCards();
    }
  }

  async handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const type = form.dataset.form;
    if (!type) return;
    event.preventDefault();

    const values = Object.fromEntries(new FormData(form));
    const submit = form.querySelector('[type="submit"]');

    if (type === 'booking') {
      submit.disabled = true;
      submit.textContent = 'Generating free QR ticket…';
      const errorTarget = form.querySelector('[data-booking-error]');
      errorTarget.textContent = '';
      try {
        const result = await api.bookFreeTicket({
          eventId: Number(form.dataset.eventId),
          studentName: values.studentName,
          studentId: values.studentId,
          email: values.email,
        });
        this.bookingBody.innerHTML = `
          <div class="space-y-5 p-6 sm:p-8">
            <div><p class="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#90EE90]">Free booking confirmed</p><h3 class="mt-1 font-bamboly text-4xl text-white">YOUR QR TICKET IS READY</h3></div>
            ${ticketMarkup(result.ticket)}
            <p class="text-center text-xs leading-relaxed text-white/55">Save this QR image. Door staff will scan it to mark attendance. Retrieve it later with your student ID and email.</p>
            <button type="button" data-action="close-booking" class="w-full cursor-pointer rounded-full bg-[#90EE90] py-3.5 text-xs font-extrabold uppercase tracking-widest text-black">Done</button>
          </div>`;
        await this.refreshEvents(false);
        if (this.state.tab === 'events') {
          this.$('[data-event-grid]').innerHTML = this.eventCards();
        }
      } catch (error) {
        errorTarget.textContent = error.message;
        submit.disabled = false;
        submit.textContent = 'Confirm free booking & generate QR';
      }
    }

    if (type === 'lookup') {
      submit.disabled = true;
      const errorTarget = this.$('[data-lookup-error]');
      errorTarget.textContent = '';
      try {
        this.state.lookupTickets = await api.findTickets(values.studentId, values.email);
        this.state.lookupSearched = true;
        const results = this.$('[data-lookup-results]');
        results.innerHTML = this.lookupResults();
      } catch (error) {
        errorTarget.textContent = error.message;
      } finally {
        submit.disabled = false;
      }
    }

    if (type === 'manual-scan') {
      await this.handleScan(values.code);
      form.reset();
    }

    if (type === 'admin-login') {
      submit.disabled = true;
      const errorTarget = form.querySelector('[data-login-error]');
      errorTarget.textContent = '';
      try {
        const session = await api.loginAdmin(values.email, values.password);
        api.saveAdmin(session);
        this.state.adminToken = session.token;
        this.state.adminEmail = session.email;
        this.state.adminLoaded = false;
        this.updateModeBadge();
        await this.loadAdminData();
      } catch (error) {
        errorTarget.textContent = error.message;
        submit.disabled = false;
      }
    }

    if (type === 'event') {
      submit.disabled = true;
      const message = form.querySelector('[data-event-message]');
      message.className = 'text-xs font-semibold text-white/60';
      message.textContent = 'Saving event…';
      try {
        await api.saveEvent(this.state.adminToken, {
          title: values.title,
          category: values.category,
          description: values.description,
          eventDate: values.eventDate,
          eventTime: values.eventTime,
          venue: values.venue,
          capacity: Number(values.capacity),
        }, this.state.editingId);
        this.state.editingId = null;
        this.state.adminLoaded = false;
        await Promise.all([this.refreshEvents(false), this.loadAdminData()]);
        this.render();
      } catch (error) {
        message.className = 'text-xs font-semibold text-[#ffb396]';
        message.textContent = error.message;
        submit.disabled = false;
      }
    }
  }

  handleInput(event) {
    if (event.target.matches('[data-search]')) {
      this.state.search = event.target.value;
      this.$('[data-event-grid]').innerHTML = this.eventCards();
    }
  }

  handleChange(event) {
    if (event.target.matches('[data-attendee-filter]')) {
      this.state.attendeeFilter = event.target.value;
      const tableBody = this.$('[data-attendee-body]');
      if (tableBody) tableBody.innerHTML = this.attendeeRows();
    }
  }

  exportCsv() {
    const attendees = this.state.attendeeFilter === 'all'
      ? this.state.attendees
      : this.state.attendees.filter((ticket) => ticket.eventId === Number(this.state.attendeeFilter));

    const rows = [
      ['Ticket Code', 'Student Name', 'Student ID', 'Email', 'Event', 'Status', 'Booked At', 'Checked In At'],
      ...attendees.map((ticket) => [
        ticket.ticketCode,
        ticket.studentName,
        ticket.studentId,
        ticket.email,
        ticket.eventTitle,
        ticket.status,
        ticket.bookedAt,
        ticket.checkedInAt || '',
      ]),
    ];

    const escapeCsv = (value) => {
      let text = String(value ?? '');
      if (/^[=+\-@]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'free-campus-attendance.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}

if (!customElements.get('campus-event-system')) {
  customElements.define('campus-event-system', CampusEventSystem);
}

// Tab buttons are handled here so the main click handler can stay focused on actions.
document.addEventListener('click', (event) => {
  const tabButton = event.target.closest('campus-event-system [data-tab]');
  if (!tabButton) return;
  const host = tabButton.closest('campus-event-system');
  host?.switchTab(tabButton.dataset.tab);
});
