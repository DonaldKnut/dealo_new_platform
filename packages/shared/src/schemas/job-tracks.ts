/** Curated career tracks for the jobs browse grid — shared by API filters and the web UI. */

export const JOB_TRACKS = [
  {
    id: 'internship',
    name: 'Internships',
    blurb: 'Paid and structured intern roles for students and early starters.',
    coverImage:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Young professionals collaborating in a bright office',
    employmentTypes: ['INTERNSHIP'] as const,
    keywords: ['intern', 'internship', 'industrial training', 'student placement', 'siwes'],
  },
  {
    id: 'graduate-trainee',
    name: 'Graduate trainees',
    blurb: 'Graduate schemes and trainee programmes that hire cohorts.',
    coverImage:
      'https://res.cloudinary.com/dyaetoldv/image/upload/f_auto,q_auto,w_1200/v1794675588/Professionals_standing_together___ea17387a_2K_mhujvl.jpg',
    coverAlt: 'Graduate trainees and young professionals standing together',
    employmentTypes: [] as const,
    keywords: ['graduate trainee', 'graduate scheme', 'management trainee', 'entry level', 'trainee programme', 'nysc'],
  },
  {
    id: 'software-engineering',
    name: 'Software engineering',
    blurb: 'Developers, engineers, and product technologists.',
    coverImage:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Laptop with code on screen',
    employmentTypes: [] as const,
    keywords: ['software', 'developer', 'engineer', 'frontend', 'backend', 'full stack', 'devops', 'mobile developer', 'react', 'python'],
  },
  {
    id: 'law',
    name: 'Law',
    blurb: 'Legal officers, counsel, and chambers support.',
    coverImage:
      'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Law books and gavel on a desk',
    employmentTypes: [] as const,
    keywords: ['lawyer', 'legal', 'counsel', 'solicitor', 'barrister', 'compliance officer', 'company secretary'],
  },
  {
    id: 'civil-engineering',
    name: 'Civil & construction',
    blurb: 'Civil engineers, site roles, and built-environment work.',
    coverImage:
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Construction site with crane and workers',
    employmentTypes: [] as const,
    keywords: ['civil engineer', 'civil engineering', 'quantity surveyor', 'site engineer', 'structural', 'construction', 'architect'],
  },
  {
    id: 'accounting',
    name: 'Accounting & finance',
    blurb: 'Accountants, auditors, and finance analysts.',
    coverImage:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Desk with calculator and financial documents',
    employmentTypes: [] as const,
    keywords: ['accountant', 'accounting', 'finance', 'auditor', 'ican', 'acca', 'treasury', 'financial analyst'],
  },
  {
    id: 'nursing',
    name: 'Nursing & clinical',
    blurb: 'Nurses, midwives, and clinical support.',
    coverImage:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Healthcare professional in a clinical setting',
    employmentTypes: [] as const,
    keywords: ['nurse', 'nursing', 'midwife', 'clinical', 'hospital', 'patient care'],
  },
  {
    id: 'admin',
    name: 'Admin & office',
    blurb: 'Reception, EA, and office operations.',
    coverImage:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Modern office workspace',
    employmentTypes: [] as const,
    keywords: ['admin', 'administrator', 'receptionist', 'executive assistant', 'office assistant', 'secretary'],
  },
  {
    id: 'customer-service',
    name: 'Customer service',
    blurb: 'Support, call centre, and client success.',
    coverImage:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Headset support agent at a desk',
    employmentTypes: [] as const,
    keywords: ['customer service', 'call centre', 'call center', 'support agent', 'client success', 'helpdesk'],
  },
  {
    id: 'skilled-trades',
    name: 'Skilled trades',
    blurb: 'Electricians, welders, and site crafts.',
    coverImage:
      'https://res.cloudinary.com/dyaetoldv/image/upload/f_auto,q_auto,w_1200/v1794675588/Trade_and_office_workers_standing_2447b7b9_2K_a5nud0.jpg',
    coverAlt: 'Skilled trades and site workers ready for placement',
    employmentTypes: [] as const,
    keywords: ['electrician', 'welder', 'plumber', 'technician', 'artisan', 'mechanic', 'hvac'],
  },
] as const;

export type JobTrackId = (typeof JOB_TRACKS)[number]['id'];
export const JOB_TRACK_IDS = JOB_TRACKS.map((t) => t.id) as [JobTrackId, ...JobTrackId[]];

export function jobTrack(id: string) {
  return JOB_TRACKS.find((t) => t.id === id) ?? null;
}
