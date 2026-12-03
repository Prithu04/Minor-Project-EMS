import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { FAQS } from '../data/eventsData';

export const ContactsSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section
      id="contacts"
      className="relative w-full bg-[#111010] border-t border-white/10 py-24 md:py-32 px-4 sm:px-6 md:px-10"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left: Info + FAQ */}
        <div className="lg:col-span-6 space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#89CFF0] mb-4">
              <MessageSquare className="size-3.5" />
              Help Desk &amp; Partnerships
            </div>
            <h2 className="font-bamboly text-5xl sm:text-6xl tracking-wide text-white leading-none">
              GET IN <span className="text-[#EC612C]">TOUCH</span>
            </h2>
            <p className="font-poppins text-white/65 text-sm sm:text-base mt-3">
              Sponsor a hackathon track, book a campus pop-up stall, or reach our crew on the ground.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-black p-5">
              <Mail className="size-5 text-[#EC612C] mb-3" />
              <p className="text-xs uppercase tracking-wider text-white/50">General &amp; Press</p>
              <p className="text-sm font-semibold text-white mt-1">hello@outandabout.fest</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black p-5">
              <Phone className="size-5 text-[#90EE90] mb-3" />
              <p className="text-xs uppercase tracking-wider text-white/50">Event Ops Desk</p>
              <p className="text-sm font-semibold text-white mt-1">+1 (555) 234-8910</p>
            </div>
            <div className="sm:col-span-2 rounded-2xl border border-white/10 bg-black p-5 flex items-start gap-3">
              <MapPin className="size-5 text-[#89CFF0] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50">Main Festival Grounds</p>
                <p className="text-sm font-semibold text-white mt-1">
                  Central Amphitheatre &amp; Founders Arena · 420 Creative Way, West Quad
                </p>
              </div>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/60">
              Quick Answers
            </h3>
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-white/10 bg-black overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="cursor-pointer w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white hover:bg-white/[0.03] transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-white/60 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-white/65 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSend}
            className="rounded-3xl border border-white/15 bg-black p-6 sm:p-8 space-y-5"
          >
            <h3 className="font-bamboly text-3xl text-white tracking-wide">SEND A MESSAGE</h3>
            <p className="text-xs sm:text-sm text-white/60">
              Our crew replies within a few hours during fest week.
            </p>

            {sent && (
              <div
                role="status"
                className="rounded-2xl border border-[#90EE90]/40 bg-[#90EE90]/10 px-4 py-3 text-xs sm:text-sm font-semibold text-[#90EE90]"
              >
                Message received! Our organizing team will follow up shortly.
              </div>
            )}

            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSent(false);
                }}
                placeholder="Jordan Lee"
                className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#89CFF0]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSent(false);
                }}
                placeholder="jordan@studio.io"
                className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#89CFF0]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-msg"
                className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2"
              >
                Message
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setSent(false);
                }}
                placeholder="Tell us about your team, sponsorship idea, or question..."
                className="w-full rounded-2xl bg-[#111010] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#EC612C] resize-none"
              />
            </div>

            <button
              type="submit"
              className="cursor-pointer w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black hover:bg-[#89CFF0] py-4 text-xs sm:text-sm font-extrabold uppercase tracking-widest transition-colors"
            >
              <Send className="size-4" />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
