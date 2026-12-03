export type EventCategory = 'All' | 'Fests' | 'Hackathons' | 'Workshops' | 'Culture';

export interface OutEvent {
  id: string;
  title: string;
  category: Exclude<EventCategory, 'All'>;
  date: string;
  time: string;
  venue: string;
  spotsLeft: number;
  capacity: number;
  accent: '#EC612C' | '#89CFF0' | '#90EE90';
  tagline: string;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export const EVENTS: OutEvent[] = [
  {
    id: 'neon-horizon-fest',
    title: 'NEON HORIZON FEST',
    category: 'Fests',
    date: 'OCT 18',
    time: '5:00 PM – 11:30 PM',
    venue: 'Central Amphitheatre & Grounds',
    spotsLeft: 42,
    capacity: 500,
    accent: '#EC612C',
    tagline: 'Live indie headliners, projection art, and late-night street food.',
    description:
      'Our flagship open-air cultural carnival blending live synth-pop sets, interactive LED installations, vinyl pop-ups, and midnight culinary stalls.',
    highlights: ['3 Live Stages', 'Interactive Light Tunnel', 'Artisan Night Market'],
    featured: true,
  },
  {
    id: 'build-rush-24',
    title: 'BUILD RUSH 24H HACKATHON',
    category: 'Hackathons',
    date: 'OCT 19 – 20',
    time: '9:00 AM – 9:00 AM',
    venue: 'Founders Arena, Block C',
    spotsLeft: 18,
    capacity: 160,
    accent: '#89CFF0',
    tagline: '24 hours to ship real AI, civic, or creative-tech prototypes.',
    description:
      'Form a squad of 2–4 builders, pick a surprise track at kickoff, and pitch live to engineers and founders for community awards and hardware kits.',
    highlights: ['Community Awards', '1-on-1 Mentor Hours', 'Midnight Espresso Bar'],
    featured: true,
  },
  {
    id: 'type-and-motion-lab',
    title: 'KINETIC TYPE & MOTION LAB',
    category: 'Workshops',
    date: 'OCT 18',
    time: '1:00 PM – 4:00 PM',
    venue: 'Studio Lab 204',
    spotsLeft: 9,
    capacity: 35,
    accent: '#90EE90',
    tagline: 'Hands-on retro poster typography, shaders, and micro-interactions.',
    description:
      'Learn layered brutalist typography, variable fonts, and buttery CSS/WebGL motion systems from practicing creative directors.',
    highlights: ['Take-Home Asset Kit', 'Live Critique Session', 'Bring Your Laptop'],
  },
  {
    id: 'street-canvas-jam',
    title: 'STREET CANVAS & CYPHER',
    category: 'Culture',
    date: 'OCT 19',
    time: '3:00 PM – 7:30 PM',
    venue: 'West Courtyard',
    spotsLeft: 27,
    capacity: 120,
    accent: '#EC612C',
    tagline: 'Live mural battle, freestyle dance cypher, and analog zine swap.',
    description:
      'Watch eight muralists transform 12-foot panels in real time while DJs spin breaks for an open-floor dance cypher and indie print fair.',
    highlights: ['Live Muralists', 'Open Dance Cypher', 'Zine & Print Swap'],
  },
  {
    id: 'hardware-synth-sprint',
    title: 'POCKET SYNTH SOLDER LAB',
    category: 'Workshops',
    date: 'OCT 20',
    time: '11:00 AM – 2:30 PM',
    venue: 'Makerspace Garage',
    spotsLeft: 6,
    capacity: 25,
    accent: '#89CFF0',
    tagline: 'Build, solder, and jam on your own pocket analog synthesizer.',
    description:
      'Zero soldering experience required. Assemble a custom 8-step mini noise synth and plug straight into our communal jam rig.',
    highlights: ['Keep Your Synth', 'All Parts Provided', 'Live Patch Jam'],
  },
  {
    id: 'civic-ai-designathon',
    title: 'CIVIC PULSE DESIGNATHON',
    category: 'Hackathons',
    date: 'OCT 20',
    time: '10:00 AM – 6:00 PM',
    venue: 'Glass Atrium',
    spotsLeft: 14,
    capacity: 80,
    accent: '#90EE90',
    tagline: 'Rapid product design sprint tackling urban transit & campus life.',
    description:
      'Pair up with researchers, designers, and engineers for an 8-hour sprint crafting humane urban tools and transit experiences.',
    highlights: ['Rapid Prototyping', 'Figma & Code Tracks', 'Jury Showcase'],
  },
];

export const FAQS = [
  {
    q: 'Do I need a separate ticket if I register for a Hackathon?',
    a: 'No. Every campus event is completely free. Your confirmed registration covers the selected hackathon or designathon activities.',
  },
  {
    q: 'Can I switch workshops after I register?',
    a: 'Yes — open your confirmation code or contact our desk at least 12 hours before kickoff and we will swap your seat based on live capacity.',
  },
  {
    q: 'Are laptops and gear provided for workshops?',
    a: 'All hardware components (like synth PCBs and soldering stations) are provided on-site. For coding and typography labs, please bring your own laptop.',
  },
];
