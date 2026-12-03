import React, { useEffect, useState } from 'react';
import { CheckCircle2, QrCode, Sparkles } from 'lucide-react';
import { EVENTS } from '../data/eventsData';

interface RegisterSectionProps {
  selectedEventId: string;
  onSelectEventId: (id: string) => void;
}

interface RegistrationReceipt {
  confirmationCode: string;
  fullName: string;
  email: string;
  eventTitle: string;
  eventDate: string;
  eventVenue: string;
  track: string;
  teamSize: string;
}

export const RegisterSection: React.FC<RegisterSectionProps> = ({
  selectedEventId,
  onSelectEventId,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState('Builder / Hacker');
  const [teamSize, setTeamSize] = useState('Solo');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);

  const selectedEvent = EVENTS.find((e) => e.id === selectedEventId) ?? EVENTS[0];

  useEffect(() => {
    setError('');
  }, [selectedEventId, fullName, email]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !email.includes('@')) {
      setError('Please enter your full name and a valid email address.');
      return;
    }

    const confirmationCode = `OA-${Math.floor(100000 + Math.random() * 900000)}`;
    setReceipt({
      confirmationCode,
      fullName: fullName.trim(),
      email: email.trim(),
      eventTitle: selectedEvent.title,
      eventDate: selectedEvent.date,
      eventVenue: selectedEvent.venue,
      track,
      teamSize,
    });
  };

  return (
    <section
      id="register"
      className="relative w-full bg-[#111010] py-24 md:py-32 px-4 sm:px-6 md:px-10"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: Editorial pitch + live RSVP preview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#90EE90]">
            <Sparkles className="size-3.5" />
            Instant Digital RSVP
          </div>

          <h2 className="font-bamboly text-5xl sm:text-6xl md:text-7xl tracking-wide text-white leading-none">
            LOCK YOUR <span className="text-[#90EE90]">SPOT</span>
          </h2>

          <p className="font-poppins text-white/65 text-sm sm:text-base leading-relaxed">
            Register in under 30 seconds to claim your free seat for workshops, hackathons, or cultural showcases. Your confirmation code is all you need at the venue.
          </p>

          {/* Live / confirmed free RSVP preview */}
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-black p-6 shadow-2xl">
            <div
              className="absolute -right-10 -top-10 size-40 rounded-full blur-3xl opacity-25 pointer-events-none"
              style={{ backgroundColor: selectedEvent.accent }}
            />

            <div className="flex items-center justify-between border-b border-dashed border-white/15 pb-4 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/50">
                  OUT &amp; ABOUT · FREE DIGITAL RSVP
                </span>
                <p className="font-bamboly text-2xl text-white mt-1">
                  {receipt ? receipt.eventTitle : selectedEvent.title}
                </p>
              </div>
              <QrCode className="size-10 text-white/80 shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-white/45 uppercase tracking-wider text-[10px]">Attendee</span>
                <span className="font-semibold text-white">
                  {receipt ? receipt.fullName : fullName.trim() || 'Your Name'}
                </span>
              </div>
              <div>
                <span className="block text-white/45 uppercase tracking-wider text-[10px]">Track</span>
                <span className="font-semibold text-white">{receipt ? receipt.track : track}</span>
              </div>
              <div>
                <span className="block text-white/45 uppercase tracking-wider text-[10px]">Date</span>
                <span className="font-semibold text-[#89CFF0]">
                  {receipt ? receipt.eventDate : selectedEvent.date}
                </span>
              </div>
              <div>
                <span className="block text-white/45 uppercase tracking-wider text-[10px]">RSVP Code</span>
                <span className="font-mono font-bold text-[#EC612C]">
                  {receipt ? receipt.confirmationCode : 'OA-PENDING'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Registration Form or Receipt */}
        <div className="lg:col-span-7">
          {receipt ? (
            <div className="rounded-3xl border border-[#90EE90]/40 bg-black p-8 sm:p-10 text-center space-y-5">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#90EE90]/15 text-[#90EE90]">
                <CheckCircle2 className="size-8" />
              </div>

              <h3 className="font-bamboly text-4xl sm:text-5xl text-white tracking-wide">
                YOU&apos;RE ON THE LIST!
              </h3>

              <p className="text-sm sm:text-base text-white/70 max-w-md mx-auto">
                Confirmation sent to <span className="text-white font-semibold">{receipt.email}</span>. Show code{' '}
                <span className="font-mono font-bold text-[#EC612C]">{receipt.confirmationCode}</span> at{' '}
                <span className="text-white">{receipt.eventVenue}</span>.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="cursor-pointer rounded-full border border-white/20 bg-white/5 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-white/10 transition-colors"
                >
                  Register Another Event
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-white/15 bg-black p-6 sm:p-8 space-y-5"
            >
              <div>
                <label
                  htmlFor="reg-event"
                  className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
                >
                  Select Event
                </label>
                <select
                  id="reg-event"
                  value={selectedEventId}
                  onChange={(e) => onSelectEventId(e.target.value)}
                  className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#EC612C]"
                >
                  {EVENTS.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.date} · {ev.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#89CFF0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@campus.edu"
                    className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#89CFF0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-track"
                    className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
                  >
                    Attendee Role
                  </label>
                  <select
                    id="reg-track"
                    value={track}
                    onChange={(e) => setTrack(e.target.value)}
                    className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#90EE90]"
                  >
                    <option>Builder / Hacker</option>
                    <option>Designer / Creative</option>
                    <option>Artist / Performer</option>
                    <option>Fest Explorer</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reg-team"
                    className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
                  >
                    Group Size
                  </label>
                  <select
                    id="reg-team"
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#90EE90]"
                  >
                    <option>Solo</option>
                    <option>Duo (2)</option>
                    <option>Squad (3–4)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-notes"
                  className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
                >
                  Workshop / Accessibility Notes (Optional)
                </label>
                <input
                  id="reg-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary needs, squad name, or gear requests..."
                  className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white/40"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#EC612C]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="cursor-pointer w-full rounded-full bg-[#EC612C] hover:bg-[#f26f3d] py-4 text-sm font-extrabold uppercase tracking-widest text-white transition-all active:scale-[0.99] shadow-lg shadow-[#EC612C]/25"
              >
                Confirm Free RSVP
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
