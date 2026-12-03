import React from 'react';

const MARQUEE_TEXT =
  'FEST · WORKSHOP · Hackathons · Culture · Discover · Attend · Connect · Register · ';

export const MarqueeSection: React.FC = () => {
  return (
    <section
      aria-label="Event highlights marquee"
      className="w-full px-4 md:px-8 flex justify-between items-end bg-white overflow-hidden py-6 md:py-8"
    >
      <div className="marquee-track">
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} className="shrink-0 flex items-center">
            <span className="font-bamboly uppercase text-[#EC612C] marquee-text-size select-none pr-[0.25em]">
              {MARQUEE_TEXT}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
