/**
 * Verified profile facts, distinct per-program rich palettes,
 * chronological milestones, credentials & direct booking data for Amit Bedi.
 */

export const PROFILE_META = {
  name: 'Amit Bedi',
  alternateName: 'Amith Bedi',
  headline: 'Visiting Faculty · Learning & Development Consultant',
  location: 'Rajasthan, India',
  phone: '+91 89499 96279',
  phoneRaw: '918949996279',
  whatsapp: '+91 90263 08609',
  whatsappRaw: '919026308609',
  linkedin: 'https://www.linkedin.com/in/learning-amithbedi/',
  portraitUrl: '/images/amit-portrait.jpg',
  aboutLead:
    'With over 20 years of professional experience, Amit began his career in the BPO industry with leading organizations such as IBM Daksh and Convergys, transitioning into training in 2007 as an Associate Trainer.',
  philosophy:
    'Confidence grows through practice. Every learner already has something worth saying — training should help them say it well, in real rooms with real people.',
};

export const PROGRAMS = [
  {
    id: 'prog-communication',
    eyebrow: '01 · Core Pillar',
    title: 'Communication Mastery',
    subtitle: 'Clear thinking, active listening & words that land',
    badge: 'Corporate & Campus',
    duration: '1–2 Day Workshop · Cohort',
    formats: ['Corporate Workshop', 'University Batch', '1-on-1 Coaching'],
    // Rich deep forest green cover
    coverBg: '#193d2e',
    coverFg: '#f4efe6',
    coverAccent: '#c9a66b',
    motif: 'waves',
    summary:
      'Built around real workplace conversations — helping teams and graduates structure their thoughts fast, listen actively, and speak with clarity in meetings and client calls.',
    highlights: [
      'Structured verbal framing under pressure',
      'Active listening & precision questioning',
      'Cross-functional clarity in meetings',
      'Live role-plays with practical debriefs',
    ],
    backTitle: 'Module Blueprint',
    backLines: [
      '01 · Clarity Before Speech',
      '02 · Active Listening Loops',
      '03 · Difficult Conversations',
      '04 · Next-Morning Drills',
    ],
  },
  {
    id: 'prog-personality',
    eyebrow: '02 · Core Pillar',
    title: 'Personality & Presence',
    subtitle: 'Poise, business etiquette & steady self-belief',
    badge: 'Career & Executive',
    duration: 'Modular Series · Intensive',
    formats: ['University Batch', '1-on-1 Coaching', 'Corporate Workshop'],
    // Rich warm espresso cover
    coverBg: '#3c2a21',
    coverFg: '#f6f0e8',
    coverAccent: '#d6b27c',
    motif: 'arches',
    summary:
      'Develops authentic executive presence from the inside out: grounded posture, vocal composure, professional etiquette, and natural self-belief.',
    highlights: [
      'First-impression poise & room presence',
      'Body language, tone & eye-contact habits',
      'Corporate & campus professional etiquette',
      'Step-by-step confidence routines',
    ],
    backTitle: 'Presence Framework',
    backLines: [
      '01 · Grounded Posture & Space',
      '02 · Vocal Weight & Tone',
      '03 · Professional Etiquette',
      '04 · Lasting Self-Belief',
    ],
  },
  {
    id: 'prog-speaking',
    eyebrow: '03 · Core Pillar',
    title: 'Public Speaking Craft',
    subtitle: 'Structure, voice modulation & stage command',
    badge: 'Stage & Boardroom',
    duration: 'Interactive Lab · 1-on-1',
    formats: ['1-on-1 Coaching', 'Corporate Workshop', 'University Batch'],
    // Matte obsidian charcoal cover
    coverBg: '#171918',
    coverFg: '#f5f2eb',
    coverAccent: '#7fb59b',
    motif: 'spotlight',
    summary:
      'Turns stage anxiety into repeatable craft. Learners practice opening hooks, pacing, pause control, and spontaneous Q&A handling in real rooms.',
    highlights: [
      'Compelling 30-second opening hooks',
      'Voice modulation, pacing & deliberate pauses',
      'Managing nerves in high-stakes rooms',
      'Calm, authoritative Q&A handling',
    ],
    backTitle: 'Stage Lab Drills',
    backLines: [
      '01 · Hook & Narrative Arc',
      '02 · Pause & Breath Control',
      '03 · Audience Engagement',
      '04 · Unscripted Q&A Rounds',
    ],
  },
  {
    id: 'prog-campus',
    eyebrow: '04 · Placement Prep',
    title: 'Campus to Corporate',
    subtitle: 'Interviews, group discussions & day-one readiness',
    badge: 'Universities & Colleges',
    duration: 'Semester Track · Bootcamp',
    formats: ['University Batch', 'Placement Bootcamp'],
    // Deep midnight slate cover
    coverBg: '#1e2c3a',
    coverFg: '#f3f5f8',
    coverAccent: '#d4b483',
    motif: 'steps',
    summary:
      'Informed by hands-on work as Visiting & Communication Faculty (NIIT & Neemrana University). Equips graduates to stand out in interviews and GDs.',
    highlights: [
      'Memorable introductions & HR interviews',
      'Constructive Group Discussion leadership',
      'Workplace communication & team etiquette',
      'Mock panels with individual feedback',
    ],
    backTitle: 'Placement Track',
    backLines: [
      '01 · Personal Pitch Craft',
      '02 · GD Strategy & Voice',
      '03 · Mock Interview Clinics',
      '04 · First-90-Days Habits',
    ],
  },
  {
    id: 'prog-ld',
    eyebrow: '05 · Advisory',
    title: 'Corporate L&D Delivery',
    subtitle: 'Curriculum design, e-learning & trainer coaching',
    badge: 'Enterprise & BPO',
    duration: 'Custom Engagement · Retainer',
    formats: ['Corporate L&D Retainer', 'Curriculum Design', 'Train-the-Trainer'],
    // Deep burgundy-bronze cover
    coverBg: '#462629',
    coverFg: '#f6f1ed',
    coverAccent: '#dfb984',
    motif: 'grid',
    summary:
      'Draws on 20+ years spanning IBM Daksh, Convergys, NASSCOM Master Training, and Learning & Delivery Management at vaēso to scale team capability.',
    highlights: [
      'Training needs audit & curriculum architecture',
      'E-Learning & blended training delivery',
      'Product + soft-skills program integration',
      'Train-the-Trainer facilitation calibration',
    ],
    backTitle: 'Advisory Scope',
    backLines: [
      '01 · Skill-Gap Assessment',
      '02 · Curriculum & Slide Craft',
      '03 · Blended / E-Learning',
      '04 · Trainer Calibration',
    ],
  },
];

export const MILESTONES = [
  {
    id: 'jrn-bpo',
    year: '2005',
    era: 'Foundation',
    role: 'BPO Operations Specialist',
    org: 'IBM Daksh & Convergys',
    accent: '#c9a66b',
    summary:
      'Began his career in the BPO industry with leading organizations IBM Daksh and Convergys — building a foundation in live customer communication, clarity, and vocal composure under pressure.',
    tags: ['IBM Daksh', 'Convergys', 'Voice & Communication'],
  },
  {
    id: 'jrn-associate',
    year: '2007',
    era: 'The Pivot',
    role: 'Associate Trainer',
    org: 'Product & Soft-Skills Delivery',
    accent: '#7fb59b',
    summary:
      'Transitioned formally into Learning & Development in 2007 as an Associate Trainer, delivering both product-specific instruction and soft-skills communication workshops.',
    tags: ['Associate Trainer', 'Product Training', 'Soft Skills'],
  },
  {
    id: 'jrn-nasscom',
    year: '2016–19',
    era: 'Master Certification',
    role: 'Master Trainer — Skill Development',
    org: 'NASSCOM Certified · Oct 2016 – Mar 2019',
    accent: '#d6b27c',
    summary:
      'Served 2.5 years as a Master Trainer for Skill Development programs and earned Master Trainer Certification from NASSCOM, scaling structured employability training.',
    tags: ['NASSCOM Certified', 'Skill Development', '2 yrs 6 mos'],
  },
  {
    id: 'jrn-vaeso',
    year: '2019–Now',
    era: 'L&D Leadership',
    role: 'Learning and Delivery Manager',
    org: 'vaēso · Full-time · India',
    accent: '#7fb59b',
    summary:
      'Driving end-to-end training delivery and e-learning initiatives at vaēso since April 2019 — blending instructional design with hands-on facilitation.',
    tags: ['Training Delivery', 'E-Learning', 'Program Management'],
  },
  {
    id: 'jrn-faculty',
    year: '2024–Now',
    era: 'Visiting Faculty',
    role: 'Communication Faculty & T&D Consultant',
    org: 'NIIT & Neemrana University · Rajasthan',
    accent: '#c9a66b',
    summary:
      'Mentoring students and professionals on-site in Rajasthan as Communication Faculty at NIIT (Dec 2024 – Present) and Training & Development Consultant / Visiting Faculty at Neemrana University.',
    tags: ['Neemrana University', 'NIIT', 'Rajasthan · On-site'],
  },
];

export const CREDENTIALS_DATA = {
  certification: {
    title: 'Master Trainer Certified by NASSCOM',
    subtitle: 'Verified Industry Credential · Skill Development & Training Delivery',
    description:
      'Nationally recognized Master Trainer certification reflecting mastery in structured facilitation, curriculum alignment, and learner outcomes.',
  },
  education: [
    {
      school: 'Shobhit University',
      detail: 'Bachelor of Arts (B.A.) — English Language and Literature / Letters',
    },
    {
      school: 'Tibetan Homes School, Mussoorie',
      detail: 'Foundational Education · Mussoorie',
    },
  ],
  skills: [
    { name: 'Training Delivery', badge: 'Core' },
    { name: 'E-Learning', badge: 'vaēso' },
    { name: 'Microsoft PowerPoint', badge: 'LinkedIn Assessed ✓' },
    { name: 'Communication Mastery', badge: '20+ Yrs' },
    { name: 'Public Speaking', badge: 'Stage & Campus' },
    { name: 'Personality Development', badge: 'Coaching' },
    { name: 'Relationship Building', badge: 'Corporate' },
  ],
  pillars: [
    {
      title: 'Practical Learning',
      text: 'Exercises and spoken drills in every module — zero passive theory.',
    },
    {
      title: 'Real-World Rooms',
      text: 'Interviews, team meetings, client calls, and everyday workplace moments.',
    },
    {
      title: 'Incremental Confidence',
      text: 'Small, repeated steps that make speaking up feel natural by next morning.',
    },
    {
      title: 'Career-Focused Outcomes',
      text: 'Abilities chosen specifically for placement readiness, leadership, and growth.',
    },
  ],
};
