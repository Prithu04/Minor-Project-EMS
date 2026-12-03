import React, { useEffect, useRef } from 'react';

export const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const items = footerEl.querySelectorAll('.reveal');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    items.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative w-full max-w-6xl mx-auto flex flex-col items-center justify-center rounded-t-4xl md:rounded-t-6xl border-t border-white/10 bg-[radial-gradient(35%_128px_at_50%_0%,rgba(255,255,255,0.08),transparent)] px-6 py-12 lg:py-16"
    >
      {/* Glow line */}
      <div className="absolute top-0 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/20 blur" />

      <div className="grid w-full gap-8 xl:grid-cols-3 xl:gap-8">
        {/* Brand / copyright */}
        <div
          className="reveal space-y-4"
          style={{ '--reveal-delay': '0.1s' } as React.CSSProperties}
        >
          <a href="#hero" className="inline-block font-bamboly text-3xl text-white tracking-wide">
            Out &amp; About
          </a>

          <p className="text-muted-foreground mt-8 text-sm md:mt-0" id="copyright">
            © <span id="year">{currentYear}</span> Out &amp; About . All rights reserved.
          </p>
        </div>

        {/* Link columns */}
        <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4 xl:col-span-2 xl:mt-0">
          {/* Explore */}
          <div className="reveal" style={{ '--reveal-delay': '0.2s' } as React.CSSProperties}>
            <div className="mb-6 md:mb-0">
              <h3 className="text-xs font-medium text-white">Explore</h3>
              <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
                <li>
                  <a href="#hero" className="hover:text-foreground transition-all duration-300">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#events" className="hover:text-foreground transition-all duration-300">
                    Events
                  </a>
                </li>
                <li>
                  <a href="#register" className="hover:text-foreground transition-all duration-300">
                    Register
                  </a>
                </li>
                </ul>
            </div>
          </div>

          {/* Tracks */}
          <div className="reveal" style={{ '--reveal-delay': '0.3s' } as React.CSSProperties}>
            <div className="mb-6 md:mb-0">
              <h3 className="text-xs font-medium text-white">Experiences</h3>
              <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
                <li>
                  <a href="#events" className="hover:text-foreground transition-all duration-300">
                    Fests
                  </a>
                </li>
                <li>
                  <a href="#events" className="hover:text-foreground transition-all duration-300">
                    Hackathons
                  </a>
                </li>
                <li>
                  <a href="#events" className="hover:text-foreground transition-all duration-300">
                    Workshops
                  </a>
                </li>
                <li>
                  <a href="#events" className="hover:text-foreground transition-all duration-300">
                    Culture
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Support */}
          <div className="reveal" style={{ '--reveal-delay': '0.4s' } as React.CSSProperties}>
            <div className="mb-6 md:mb-0">
              <h3 className="text-xs font-medium text-white">Support</h3>
              <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
                <li>
                  <a href="#contacts" className="hover:text-foreground transition-all duration-300">
                    Contact Desk
                  </a>
                </li>
                <li>
                  <a href="#contacts" className="hover:text-foreground transition-all duration-300">
                    FAQs
                  </a>
                </li>
                <li>
                  <a href="#register" className="hover:text-foreground transition-all duration-300">
                    Team RSVP
                  </a>
                </li>
                </ul>
            </div>
          </div>

          {/* Social Links */}
          <div className="reveal" style={{ '--reveal-delay': '0.5s' } as React.CSSProperties}>
            <div className="mb-10 md:mb-0">
              <h3 className="text-xs font-medium text-white">Social Links</h3>
              <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
                <li>
                  <a
                    href="#contacts"
                    className="hover:text-foreground inline-flex items-center transition-all duration-300"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="me-1 size-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                    Facebook
                  </a>
                </li>

                <li>
                  <a
                    href="#contacts"
                    className="hover:text-foreground inline-flex items-center transition-all duration-300"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="me-1 size-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    Instagram
                  </a>
                </li>

                <li>
                  <a
                    href="#contacts"
                    className="hover:text-foreground inline-flex items-center transition-all duration-300"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="me-1 size-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3z" />
                    </svg>
                    Youtube
                  </a>
                </li>

                <li>
                  <a
                    href="#contacts"
                    className="hover:text-foreground inline-flex items-center transition-all duration-300"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="me-1 size-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect width="4" height="12" x="2" y="9" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
