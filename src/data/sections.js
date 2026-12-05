/**
 * Five purpose-built views — each with its own visual atmosphere, palette,
 * 3D focal object/scene, and tailored interaction model.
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
    bgColor: '#efeae0',
    textColor: '#151716',
    darkNav: false,
  },
  {
    id: 'journey',
    label: 'Journey',
    kicker: '20+ Years · 2005 to Present',
    bgColor: '#161918',
    textColor: '#f3efe6',
    darkNav: true,
  },
  {
    id: 'credentials',
    label: 'Credentials',
    kicker: 'NASSCOM · Education · Philosophy',
    bgColor: '#edf1ed',
    textColor: '#151716',
    darkNav: false,
  },
  {
    id: 'connect',
    label: 'Connect',
    kicker: 'Book a Session · Rajasthan & Virtual',
    bgColor: '#142920',
    textColor: '#f3efe6',
    darkNav: true,
  },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
