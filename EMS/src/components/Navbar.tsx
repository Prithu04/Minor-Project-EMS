import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface NavItem {
  label: string;
  targetId: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'HOME', targetId: 'hero' },
  { label: 'EVENTS', targetId: 'events' },
  { label: 'REGISTER', targetId: 'register' },
  { label: 'CONTACTS', targetId: 'contacts' },
];

export const Navbar: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const shellRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLLIElement>(null);
  const tabRefs = useRef<(HTMLLIElement | null)[]>([]);
  const isManualScrollRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  const placeCursor = useCallback((index: number, animate = true) => {
    const cursor = cursorRef.current;
    const el = tabRefs.current[index];
    if (!cursor || !el) return;

    if (!animate) {
      cursor.style.transition = 'none';
    }

    cursor.style.left = `${el.offsetLeft}px`;
    cursor.style.top = `${el.offsetTop}px`;
    cursor.style.width = `${el.offsetWidth}px`;
    cursor.style.height = `${el.offsetHeight}px`;

    if (!animate) {
      void cursor.offsetWidth;
      cursor.style.transition = '';
    }
  }, []);

  const handleSelectTab = (index: number) => {
    setActiveIndex(index);
    placeCursor(index, true);

    const target = document.getElementById(NAV_ITEMS[index].targetId);
    if (target) {
      isManualScrollRef.current = true;
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      scrollTimeoutRef.current = window.setTimeout(() => {
        isManualScrollRef.current = false;
      }, 850);
    }

    if (window.matchMedia('(max-width: 767.98px)').matches) {
      setMenuOpen(false);
    }
  };

  useEffect(() => {
    placeCursor(activeIndex, false);
  }, [activeIndex, placeCursor]);

  useEffect(() => {
    let raf = 0;
    const realign = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => placeCursor(activeIndex, false));
    };

    const mq = window.matchMedia('(max-width: 767.98px)');
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        setMenuOpen(false);
      }
      realign();
    };

    window.addEventListener('resize', realign);
    window.addEventListener('load', realign);
    mq.addEventListener('change', onMediaChange);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(realign);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', realign);
      window.removeEventListener('load', realign);
      mq.removeEventListener('change', onMediaChange);
    };
  }, [activeIndex, placeCursor]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => placeCursor(activeIndex, false));
    return () => cancelAnimationFrame(raf);
  }, [menuOpen, activeIndex, placeCursor]);

  // Scroll spy to sync active tab with visible section
  useEffect(() => {
    const onScroll = () => {
      if (isManualScrollRef.current) return;
      const scrollMarker = window.scrollY + window.innerHeight * 0.35;

      // Sections are not necessarily in nav order (Events sits above the footer),
      // so sort them by their real position on the page before scroll-spying.
      const sections = NAV_ITEMS.map((item, index) => ({
        index,
        element: document.getElementById(item.targetId),
      }))
        .filter((item): item is { index: number; element: HTMLElement } => Boolean(item.element))
        .sort((a, b) => a.element.offsetTop - b.element.offsetTop);

      let matched = sections[0]?.index ?? 0;
      for (const section of sections) {
        if (scrollMarker < section.element.offsetTop) break;
        matched = section.index;
      }

      setActiveIndex((prev) => {
        if (prev !== matched) {
          placeCursor(matched, true);
          return matched;
        }
        return prev;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [placeCursor]);

  return (
    <header className="fixed top-4 sm:top-6 left-0 w-full z-50 flex justify-center px-4 pointer-events-none">
      <nav
        id="navShell"
        ref={shellRef}
        className={`w-full md:w-fit pointer-events-auto ${menuOpen ? 'open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="flex flex-col md:flex-row md:items-center bg-black/50 backdrop-blur-md border border-white/20 rounded-[28px] md:rounded-full shadow-2xl">
          {/* Mobile top bar */}
          <div className="flex md:hidden items-center justify-between gap-6 px-5 py-3">
            <span className="text-sm font-extrabold tracking-[0.25em] text-white">MENU</span>

            <button
              id="menuBtn"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="navList"
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`relative flex h-8 w-8 cursor-pointer flex-col items-center justify-center gap-[5px] ${
                menuOpen ? 'is-open' : ''
              }`}
            >
              <span className="block h-0.5 w-6 rounded-full bg-white transition-all duration-300" />
              <span className="block h-0.5 w-6 rounded-full bg-white transition-all duration-300" />
              <span className="block h-0.5 w-6 rounded-full bg-white transition-all duration-300" />
            </button>
          </div>

          {/* Nav list */}
          <ul
            id="navList"
            className="relative flex md:flex-row md:items-center md:gap-2 md:px-3 md:py-2"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li
                  key={item.targetId}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  onClick={() => handleSelectTab(idx)}
                  aria-current={isActive ? 'page' : 'false'}
                  className={`tab relative z-10 block w-full md:w-auto cursor-pointer whitespace-nowrap rounded-full px-5 py-3 text-center text-sm md:px-6 md:text-base font-extrabold tracking-wider transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.label}
                </li>
              );
            })}

            {/* Sliding cursor pill */}
            <li
              id="cursor"
              ref={cursorRef}
              aria-hidden="true"
              className="absolute z-0 rounded-full bg-white/20 pointer-events-none"
            />
          </ul>
        </div>
      </nav>
    </header>
  );
};
