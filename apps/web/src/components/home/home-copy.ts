import type { Locale } from '@/components/i18n/dictionaries';

/**
 * Homepage copy. Plain words, short sentences: a busy business owner should get it in five seconds.
 * English is the source; other languages fall back to English for any line not translated yet.
 */
const en = {
  heroPill: 'Verified office staff and skilled trades',
  heroTitleA: 'Hire people',
  heroTitleB: 'you can trust.',
  heroBody:
    'Dealo helps Nigerian companies hire office workers and skilled trades after manual verification — identity, address, background, and training where needed. Shortlists in under 48 hours.',
  heroHire: 'Hire talent',
  heroWork: 'Find work',
  heroFacts: ['Shortlist in 48 hours', 'Free replacement for 90 days', 'Clear processing fee upfront'],
  sampleLabel: 'Verified profiles',
  verifiedLabel: 'Verified by Dealo',
  perMonth: '/mo',
  perMonthLong: 'per month',
  badges: { id: 'ID', address: 'Address', medical: 'Medical', refs: 'References', trained: 'Trained' },

  checksEyebrow: 'Our checks',
  checksTitle: 'Every person is checked by our team',
  checksBody:
    'Software helps us sort applications fast. Real people do the checks that matter, many of them in person.',
  checks: [
    { title: 'Interview and skills test', body: 'We talk to every person and test them on the actual work.' },
    { title: 'ID check', body: 'We confirm each person is who they say they are, using a government ID.' },
    { title: 'Home address visit', body: 'We confirm where they live, so you always know how to reach them.' },
    { title: 'Medical check', body: 'A health check, so they are fit for the job.' },
    { title: 'Past jobs and guarantors', body: 'We call past employers and guarantors before we put anyone forward.' },
    { title: 'Training before day one', body: 'Short training on work habits, safety and customer care.' },
  ],
  checksInPerson: 'Done by our team',

  rolesEyebrow: 'Who we place',
  rolesTitle: 'Two kinds of workers. Done well.',
  rolesBody: 'We only place office staff and skilled trades, so we know these jobs inside out.',
  rolesOffice: 'Office staff',
  rolesOfficeList: ['Admin officer', 'Front desk', 'Accountant', 'Sales rep', 'Customer service', 'HR assistant', 'Operations', 'Personal assistant'],
  rolesTrades: 'Skilled trades',
  rolesTradesList: ['Electrician', 'Plumber', 'Welder', 'Carpenter', 'Mason', 'AC technician', 'Painter', 'Tiler'],
  rolesCta: 'Ask for a role',

  howEyebrow: 'How it works',
  howTitle: 'Hiring in three steps',
  how: [
    { title: 'Tell us the job', body: 'Fill a short form or chat with us on WhatsApp. It takes about 3 minutes.' },
    { title: 'Meet checked people', body: 'In 48 hours you get a shortlist of people who passed every check.' },
    { title: 'Hire and relax', body: 'Pick who you like. If it does not work out in 90 days, we replace them free.' },
  ],
  waysTitle: 'Choose how you hire',
  ways: [
    {
      title: 'Hire them yourself',
      body: 'They join your staff. You pay us a one-time fee after they start.',
      href: '/services/direct-recruitment',
      link: 'About direct hiring',
    },
    {
      title: 'Let Dealo manage them',
      body: 'We handle pay, HR and replacements. You get one simple monthly bill.',
      href: '/services/managed-staffing',
      link: 'About managed staff',
    },
    {
      title: 'Daily workers',
      body: 'Need hands for a day or a short project? Book checked workers at a clear daily rate.',
      href: '/services/contract-cover',
      link: 'About daily workers',
    },
  ],

  promiseTitle: 'Our promise',
  promiseBody: 'If your hire leaves or does not work out within 90 days, we find you someone new at no extra cost.',

  seekEyebrow: 'Looking for work?',
  seekTitle: 'Get verified once. Get seen by real employers.',
  seekBody:
    'Join free and go through our checks. Verified people are the first we send to companies. You never pay us to get a job.',
  seekCta: 'Join free',
  seekTools: [
    { title: 'Jobs', body: 'Office and trade jobs across Nigeria.', href: '/jobs' },
    { title: 'CV builder', body: 'Free CV. Premium templates if you want them.', href: '/resume-builder' },
    { title: 'Interview practice', body: 'Practise real questions and get tips.', href: '/dashboard/career-coach' },
    { title: 'Job Agent', body: 'Finds jobs that fit you and helps you apply.', href: '/job-agent' },
  ],
};

export type HomeCopy = typeof en;

type DeepPartial<T> = { [K in keyof T]?: T[K] };

const fr: DeepPartial<HomeCopy> = {
  heroPill: 'Personnel de bureau et artisans vérifiés',
  heroTitleA: 'Recrutez des gens',
  heroTitleB: 'de confiance.',
  heroBody:
    'Nous trouvons du personnel de bureau et des artisans pour votre entreprise. Avant de vous les présenter, notre équipe vérifie leur identité, leur adresse, leur santé et leurs anciens emplois, et les forme au poste.',
  heroHire: 'Recruter',
  heroWork: 'Trouver un emploi',
  heroFacts: ['Liste courte en 48 heures', 'Remplacement gratuit pendant 90 jours', 'Rien à payer d’avance'],
  sampleLabel: 'Profils vérifiés',
  verifiedLabel: 'Vérifié par Dealo',
  perMonth: '/mois',
  perMonthLong: 'par mois',
  badges: { id: 'Identité', address: 'Adresse', medical: 'Médical', refs: 'Références', trained: 'Formé' },
  checksEyebrow: 'Nos vérifications',
  checksTitle: 'Chaque personne est vérifiée par notre équipe',
  checksBody:
    'Le logiciel nous aide à trier vite. De vraies personnes font les vérifications importantes, souvent sur place.',
  checks: [
    { title: 'Entretien et test', body: 'Nous parlons à chaque candidat et le testons sur le vrai travail.' },
    { title: 'Contrôle d’identité', body: 'Nous confirmons l’identité avec une pièce officielle.' },
    { title: 'Visite du domicile', body: 'Nous confirmons l’adresse pour que vous puissiez toujours joindre la personne.' },
    { title: 'Contrôle médical', body: 'Un bilan de santé pour être apte au poste.' },
    { title: 'Anciens emplois et garants', body: 'Nous appelons les anciens employeurs et les garants.' },
    { title: 'Formation avant le début', body: 'Courte formation sur les habitudes de travail, la sécurité et le service client.' },
  ],
  checksInPerson: 'Fait par notre équipe',
  rolesEyebrow: 'Qui nous plaçons',
  rolesTitle: 'Deux types de profils. Bien faits.',
  rolesBody: 'Nous plaçons seulement du personnel de bureau et des artisans.',
  rolesOffice: 'Personnel de bureau',
  rolesTrades: 'Métiers qualifiés',
  rolesCta: 'Demander un profil',
  howEyebrow: 'Comment ça marche',
  howTitle: 'Recruter en trois étapes',
  how: [
    { title: 'Décrivez le poste', body: 'Un court formulaire ou WhatsApp. Environ 3 minutes.' },
    { title: 'Rencontrez des gens vérifiés', body: 'En 48 heures, une liste de personnes qui ont passé chaque contrôle.' },
    { title: 'Recrutez sereinement', body: 'Si ça ne marche pas sous 90 jours, nous remplaçons gratuitement.' },
  ],
  waysTitle: 'Choisissez votre façon de recruter',
  promiseTitle: 'Notre promesse',
  promiseBody: 'Si la recrue part ou ne convient pas sous 90 jours, nous trouvons quelqu’un d’autre sans frais.',
  seekEyebrow: 'Vous cherchez un emploi ?',
  seekTitle: 'Faites-vous vérifier une fois. Soyez vu par de vrais employeurs.',
  seekBody: 'Inscription gratuite. Les personnes vérifiées sont proposées en premier. Vous ne payez jamais pour un emploi.',
  seekCta: 'S’inscrire gratuitement',
};

const OTHER: Partial<Record<Locale, DeepPartial<HomeCopy>>> = { fr };

export function homeCopy(locale: Locale): HomeCopy {
  return { ...en, ...(OTHER[locale] ?? {}) } as HomeCopy;
}
