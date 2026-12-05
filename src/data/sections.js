/**
 * Five purpose-built views inside ONE unified, daylight architectural studio.
 * Subtle warm neutral tone shifts + distinct 3D objects per tab keep transitions
 * seamless and professional with zero jarring dark/black flashes.
 */

export const SECTIONS = [
  {
    id: 'studio',
    label: 'Studio',
    kicker: 'Visiting Faculty · L&D Consultant',
    bgColor: '#f5f1e8',
    textColor: '#151716',
    darkNav: false,
  },
  {
    id: 'programs',
    label: 'Programs',
    kicker: 'Signature Workshops & Coaching',
    bgColor: '#f1ece2',
    textColor: '#151716',
    darkNav: false,
  },
  {
    id: 'journey',
    label: 'Journey',
    kicker: '20+ Years · 2005 to Present',
    bgColor: '#ede7db',
    textColor: '#151716',
    darkNav: false,
  },
  {
    id: 'credentials',
    label: 'Credentials',
    kicker: 'NASSCOM · Education · Philosophy',
    bgColor: '#edf1ec',
    textColor: '#151716',
    darkNav: false,
  },
  {
    id: 'connect',
    label: 'Connect',
    kicker: 'Book a Session · Rajasthan & Virtual',
    bgColor: '#f2eee5',
    textColor: '#151716',
    darkNav: false,
  },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
