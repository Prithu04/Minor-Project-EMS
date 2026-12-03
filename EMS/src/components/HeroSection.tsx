import React, { useEffect, useRef } from 'react';

const LEFT_WORDS = ['Discover', 'Register', 'Attend', 'Connect'];
const RIGHT_WORDS = ['Culture', 'Hackathons', 'Workshops', 'Fests'];

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const leftWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rightWordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const updateWordPositions = () => {
      const heroSection = heroRef.current;
      if (!heroSection) return;

      const rect = heroSection.getBoundingClientRect();
      const sectionHeight = heroSection.offsetHeight;
      const scrollableRange = sectionHeight - window.innerHeight;

      let progress = 0;
      if (scrollableRange > 0) {
        progress = Math.min(Math.max(-rect.top / scrollableRange, 0), 1);
      }

      const scaleFactor = window.innerWidth < 768 ? 0.5 : 1;
      const opacity = 0.35 + progress * 0.65;

      leftWordRefs.current.forEach((word, index) => {
        if (!word) return;
        const leftOffset = -(60 + index * 40) * scaleFactor * (1 - progress);
        word.style.transform = `translateX(${leftOffset}px)`;
        word.style.opacity = String(opacity);
      });

      rightWordRefs.current.forEach((word, index) => {
        if (!word) return;
        const rightOffset = (60 + index * 40) * scaleFactor * (1 - progress);
        word.style.transform = `translateX(${rightOffset}px)`;
        word.style.opacity = String(opacity);
      });
    };

    window.addEventListener('scroll', updateWordPositions, { passive: true });
    window.addEventListener('resize', updateWordPositions);
    updateWordPositions();

    return () => {
      window.removeEventListener('scroll', updateWordPositions);
      window.removeEventListener('resize', updateWordPositions);
    };
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative w-full overflow-hidden"
      style={{ height: '120vh', backgroundColor: '#111010' }}
    >
      {/* STICKY TEXT OVERLAY (z-index: 5) */}
      <div className="sticky top-0 h-screen w-full pointer-events-none" style={{ zIndex: 5 }}>
        {/* "Out & About" STACKED TITLE */}
        <div className="absolute inset-x-0 top-28 md:top-10 flex items-center justify-center pt-[2vh] md:pt-[3vh]">
          <div className="text-7xl sm:text-9xl md:text-9xl lg:text-[15vw] whitespace-nowrap font-bamboly relative leading-[0.85] tracking-[0.05em] select-none text-center">
            {/* Layer 0 (Back): Baby Blue #89CFF0 */}
            <h3 className="layer-blue absolute inset-0 select-none" aria-hidden="true">
              Out &amp; About
            </h3>

            {/* Layer 1: Orange #EC612C */}
            <h3 className="layer-orange absolute inset-0 select-none" aria-hidden="true">
              Out &amp; About
            </h3>

            {/* Layer 2: Neon Green #90EE90 */}
            <h3 className="layer-green absolute inset-0 select-none" aria-hidden="true">
              Out &amp; About
            </h3>

            {/* Layer 3 (Front): Pure White #FFFFFF */}
            <h1 className="layer-white relative select-none">Out &amp; About</h1>
          </div>
        </div>

        {/* SIDE WORD COLUMNS */}
        <div
          className="absolute inset-0 flex items-end justify-between px-[3vw] md:px-[6vw] pointer-events-none"
          style={{ bottom: '-8vh' }}
        >
          {/* Left Word Column */}
          <div id="left-column" className="flex flex-col gap-1 md:gap-2">
            {LEFT_WORDS.map((word, index) => (
              <span
                key={word}
                ref={(el) => {
                  leftWordRefs.current[index] = el;
                }}
                className="left-word side-word font-poppins side-word-size uppercase text-white/80 select-none transition-transform duration-[50ms] ease-linear"
              >
                {word}
              </span>
            ))}
          </div>

          {/* Right Word Column */}
          <div id="right-column" className="flex flex-col gap-1 md:gap-2 items-end">
            {RIGHT_WORDS.map((word, index) => (
              <span
                key={word}
                ref={(el) => {
                  rightWordRefs.current[index] = el;
                }}
                className="right-word side-word font-poppins side-word-size uppercase text-white/80 select-none text-right transition-transform duration-[50ms] ease-linear"
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* CHARACTER IMAGE (z-index: 10) */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
        <img
          src="https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260801_104316_80b428ea-dc99-4399-afb3-8ccb7b34b2d0.png&w=1280&q=85"
          onError={(e) => {
            const img = e.currentTarget;
            img.onerror = null;
            img.src =
              'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260801_104316_80b428ea-dc99-4399-afb3-8ccb7b34b2d0.png';
          }}
          alt="3D Character"
          className="max-h-[50vh] md:max-h-none object-contain mx-auto absolute bottom-0 left-1/2 -translate-x-1/2 w-auto max-w-none block select-none pointer-events-none"
          style={{ height: '110%', maxHeight: '90%', minHeight: '40%' }}
        />
      </div>
    </section>
  );
};
