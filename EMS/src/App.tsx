import { createElement, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeSection } from './components/MarqueeSection';
import { RegisterSection } from './components/RegisterSection';
import { ContactsSection } from './components/ContactsSection';
import { Footer } from './components/Footer';
import './campus/campus-event-system.js';
import { EVENTS } from './data/eventsData';

export function App() {
  const [selectedEventId, setSelectedEventId] = useState<string>(EVENTS[0].id);

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#EC612C] selection:text-white">
      <Navbar />

      <main>
        <HeroSection />
        <MarqueeSection />
        {/* Vanilla HTML/Tailwind/JavaScript module, backed by the MySQL API. */}
        {createElement('campus-event-system')}
        <RegisterSection
          selectedEventId={selectedEventId}
          onSelectEventId={setSelectedEventId}
        />
        <ContactsSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
