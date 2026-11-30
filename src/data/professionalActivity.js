// Activity dates describe the event itself. Publication dates and post URLs need independent confirmation.
const lab = 'sdwan-it-ot-security-lab'
const entries = [
  {
    id: 'aisecx',
    title: 'AISecX: AI Security Community',
    kind: 'Repost',
    attribution: 'Original announcement by Sec X AI',
    categories: ['Industry Engagement'],
    status: 'Community engagement',
    featured: true,
    summary:
      'Exploring how AI changes the systems defenders have to protect, from coding agents to the tools they can access.',
    description:
      'The Sec X AI announcement brings together questions about Model Context Protocol security, AI-driven DevSecOps and responsible AI adoption. The repost reflects an interest in how industry practitioners approach these emerging risks.',
    tags: [
      'AI security',
      'MCP security',
      'Cyber defence',
      'Industry collaboration',
    ],
  },
  {
    id: 'ot-ics-introduction',
    title: 'Introduction to the World of OT/ICS',
    kind: 'Technical learning',
    attribution: 'Learning resource by TryHackMe',
    categories: ['Cybersecurity Learning', 'OT/ICS Security'],
    status: 'Completed',
    featured: true,
    summary:
      'Completed an introduction to the components of industrial control systems and the requirements of operational environments.',
    description:
      'Industrial assets connect software decisions with physical processes. Understanding how operational priorities differ from typical IT priorities gives context to the segmentation boundaries explored in the SD-WAN lab.',
    resource: {
      label: 'TryHackMe room',
      url: 'https://tryhackme.com/room/introductiontotheworldofotics',
    },
    project: lab,
    tags: [
      'Operational technology',
      'Industrial infrastructure',
      'IT/OT boundaries',
    ],
  },
  {
    id: 'industrial-incidents',
    title: 'Notable OT/ICS Cyberattacks',
    kind: 'Technical learning',
    attribution: 'Learning activity on TryHackMe',
    categories: ['Cybersecurity Learning', 'OT/ICS Security'],
    status: 'Completed',
    summary:
      'Studied industrial cybersecurity incidents through their consequences for critical infrastructure and operational continuity.',
    description:
      'Incident analysis links a technical failure to its operational impact. That perspective informs the questions worth asking about segmentation, monitoring and recovery in an industrial environment.',
    project: lab,
    tags: ['Industrial threats', 'Incident analysis', 'Operational resilience'],
  },
  {
    id: 'ot-career-pathways',
    title: 'Exploring professional OT/ICS security pathways',
    kind: 'Comment',
    attribution: 'Professional reflection on LinkedIn',
    categories: ['Professional Development', 'OT/ICS Security'],
    status: 'Reflection',
    summary:
      'A discussion about the relevance of industrial security qualifications for graduates entering the field.',
    description:
      'The career question is how foundational OT knowledge, security operations and industrial risk management fit together before choosing a qualification.',
    tags: ['Career pathways', 'Industrial risk', 'Continuous learning'],
  },
  {
    id: 'cyber-unfiltered',
    title: 'Cyber Unfiltered',
    kind: 'Event participation',
    attribution: 'Crescent Cybertronics Security Club',
    categories: ['Leadership', 'Community Events', 'Industry Engagement'],
    status: 'Completed',
    date: '2026-10-23',
    summary:
      'Helped organise a student-led event bringing industry interaction, practical cybersecurity learning and career discussions into the same programme.',
    description:
      'Event coordination connected technical education with an opportunity for students to explore cybersecurity careers and learn together.',
    tags: ['Technical education', 'Student leadership', 'Industry engagement'],
  },
  {
    id: 'aware2secure',
    title: 'Aware2Secure',
    kind: 'Event participation',
    attribution: 'Crescent Cybertronics Security Club',
    categories: ['Community Events', 'Leadership'],
    status: 'Completed',
    date: '2026-10-15',
    summary:
      'Contributed to a student cybersecurity awareness initiative focused on responsible digital practices.',
    description:
      'The initiative connected foundational security awareness with everyday decisions students make online.',
    tags: ['Awareness', 'Responsible digital behaviour', 'Student education'],
  },
  {
    id: 'sifr-27',
    title: 'SIFR ’27',
    kind: 'Event planning',
    attribution: 'Crescent Cybertronics Security Club',
    categories: ['Community Events', 'Leadership'],
    status: 'In planning',
    featured: true,
    date: '2027-01-21',
    endDate: '2027-01-22',
    summary:
      'Leading planning for a two-day inter-college cybersecurity event themed “The Art of Decoding the Unknown”.',
    description:
      'Day one is planned as a 22-hour Jeopardy-style Capture The Flag competition. A cybersecurity conference on day two will bring students, enthusiasts and industry professionals together for knowledge sharing.',
    tags: [
      'CTF planning',
      'Industry–academia engagement',
      'Community building',
    ],
  },
  {
    id: 'wi-fi-guardian',
    title: 'Wi-Fi Guardian',
    kind: 'Research update',
    attribution: 'Academic research · Portfolio update',
    categories: ['Research & Development'],
    status: 'Ongoing',
    featured: true,
    summary:
      'Exploring how a client connected to public Wi-Fi can recognise suspicious wireless behaviour using several sources of evidence.',
    description:
      'Research interests include rogue and evil-twin access points, ARP anomalies, DNS consistency and TLS indicators. The work is exploratory, with no validated detection results published.',
    tags: [
      'Wireless security',
      'Client-side monitoring',
      'Multi-signal evidence',
    ],
  },
]
export const activities = entries.map((entry) => ({
  date: null,
  endDate: null,
  published: null,
  postUrl: '',
  resource: null,
  thumbnail: null,
  gallery: [],
  featured: false,
  project: null,
  ...entry,
}))
export const categories = [
  ...new Set(activities.flatMap((item) => item.categories)),
].sort()
export const communityEvents = activities
  .filter((item) => item.categories.includes('Community Events'))
  .sort((a, b) => b.date.localeCompare(a.date))
