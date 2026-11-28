'use client';

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { BadgeCheck, Quote, Star } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';

import { DEMO_PERSONAS } from '@/lib/demo-avatars';

type Testimonial = {
  id: string;
  quote: string;
  role: string;
  place: string;
  rating: number;
  persona: (typeof DEMO_PERSONAS)[keyof typeof DEMO_PERSONAS];
  side: 'hire' | 'work';
};

const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    persona: DEMO_PERSONAS.chiamaka,
    role: 'Finance Manager, Lagos retailer',
    place: 'Hired via Dealo',
    rating: 5,
    side: 'hire',
    quote:
      'We shortlisted three accountants in two days. Every candidate already had ID, address and reference checks done — we just interviewed and hired.',
  },
  {
    id: 't2',
    persona: DEMO_PERSONAS.ibrahim,
    role: 'Lead Electrician',
    place: 'Placed in Abuja',
    rating: 5,
    side: 'work',
    quote:
      'They visited my house, checked my papers, and put me on a real site test. Within a week I was working for a facilities company that pays on time.',
  },
  {
    id: 't3',
    persona: DEMO_PERSONAS.funke,
    role: 'Ops Lead, fintech',
    place: 'Hired admin team',
    rating: 5,
    side: 'hire',
    quote:
      'Our front-desk and EA hires arrived trained and calm under pressure. The 90-day replacement promise made the decision easy.',
  },
  {
    id: 't4',
    persona: DEMO_PERSONAS.tunde,
    role: 'Sales Representative',
    place: 'Placed in Lagos',
    rating: 5,
    side: 'work',
    quote:
      'Job Agent kept applying while I ran deliveries. I woke up to interview invites from companies I would never have reached alone.',
  },
  {
    id: 't5',
    persona: DEMO_PERSONAS.zainab,
    role: 'HR Lead, logistics firm',
    place: 'Hired trades crew',
    rating: 5,
    side: 'hire',
    quote:
      'Electricians and welders came with practical test scores and guarantors already called. Site supervisors finally stopped guessing.',
  },
  {
    id: 't6',
    persona: DEMO_PERSONAS.kunle,
    role: 'Plumbing Technician',
    place: 'Placed in Ogun',
    rating: 5,
    side: 'work',
    quote:
      'Dealo did not ask me for money. They verified me, trained me on safety, and connected me to estate work that lasts.',
  },
  {
    id: 't7',
    persona: DEMO_PERSONAS.adaeze,
    role: 'Founder, boutique hotel',
    place: 'Hired hospitality staff',
    rating: 5,
    side: 'hire',
    quote:
      'From WhatsApp brief to a vetted shortlist took under 48 hours. Guests noticed the difference in how the team handled check-in.',
  },
  {
    id: 't8',
    persona: DEMO_PERSONAS.amina,
    role: 'Executive Assistant',
    place: 'Placed in VI',
    rating: 5,
    side: 'work',
    quote:
      'My CV from Dealo’s builder got past ATS filters. The career coach questions felt like the real interview — I was ready.',
  },
];

const VISIBLE = 3;
const CYCLE_MS = 4200;

function Stars({ n }: { n: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < n ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-border'}`}
        />
      ))}
    </div>
  );
}

function TestimonialCard({ item, live }: { item: Testimonial; live: boolean }) {
  return (
    <article
      className={`panel-atmosphere relative flex h-full flex-col justify-between rounded-3xl p-5 sm:p-6 ${
        live ? 'border-brand/45 shadow-[0_24px_55px_-28px_color-mix(in_srgb,var(--brand)_40%,transparent)]' : ''
      }`}
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
              item.side === 'hire'
                ? 'border-brand/25 bg-brand/10 text-brand'
                : 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300'
            }`}
          >
            {item.side === 'hire' ? 'Employer' : 'Talent'}
          </span>
          <Stars n={item.rating} />
        </div>

        <Quote className="mt-4 h-5 w-5 text-brand/45" />
        <p className="mt-2 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">&ldquo;{item.quote}&rdquo;</p>
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-border/60 pt-4 dark:border-zinc-800/80">
        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl ring-2 ring-brand/25">
          <Image src={item.persona.avatar} alt="" fill sizes="44px" className="object-cover object-top" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-sm font-bold text-foreground">
            {item.persona.name}
            <BadgeCheck className="h-4 w-4 shrink-0 text-brand" />
          </p>
          <p className="truncate text-xs text-foreground/70">{item.role}</p>
          <p className="truncate text-[11px] font-medium text-brand/80">{item.place}</p>
        </div>
      </div>
    </article>
  );
}

export function HomeTestimonials() {
  const reduce = useReducedMotion();
  const [cursor, setCursor] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px 0px' });

  useEffect(() => {
    if (!inView || paused || reduce) return;
    const id = window.setInterval(() => setCursor((c) => (c + 1) % TESTIMONIALS.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [inView, paused, reduce]);

  const visible = useMemo(
    () => Array.from({ length: VISIBLE }, (_, i) => TESTIMONIALS[(cursor + i) % TESTIMONIALS.length]!),
    [cursor],
  );

  return (
    <section className="section-atmosphere-soft border-t border-border/80">
      <div className="container-page relative z-10 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <motion.p
            className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Real employers · Real talent
          </motion.p>
          <motion.h2
            className="display-title mt-4 text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.08] tracking-tight text-foreground"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: reduce ? 0 : 0.05 }}
          >
            Stories from people who hired — and people who got hired
          </motion.h2>
          <motion.p
            className="mt-4 text-base leading-relaxed text-foreground/75 sm:text-lg"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: reduce ? 0 : 0.1 }}
          >
            Field-vetted placements across Lagos, Abuja and beyond. No placement fees for workers. Shortlists that show up
            ready.
          </motion.p>
        </div>

        <div
          ref={ref}
          className="relative mt-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((item, slot) => (
                <motion.div
                  key={`${item.id}-${cursor}-${slot}`}
                  layout
                  initial={reduce ? false : { opacity: 0, x: 48, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={reduce ? undefined : { opacity: 0, x: -40, filter: 'blur(3px)' }}
                  transition={{
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                    delay: reduce ? 0 : slot * 0.05,
                  }}
                  className="h-full"
                >
                  <TestimonialCard item={item} live={slot === 0} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center justify-center gap-1.5" aria-hidden>
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-label={`Show testimonial from ${t.persona.firstName}`}
                onClick={() => setCursor(i)}
                className="relative h-1.5 overflow-hidden rounded-full transition-all"
                style={{ width: i === cursor ? 28 : 8 }}
              >
                <span className="absolute inset-0 rounded-full bg-border" />
                {i === cursor ? (
                  <motion.span
                    key={`dot-${i}-${cursor}`}
                    className="absolute inset-y-0 left-0 rounded-full bg-brand"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: CYCLE_MS / 1000, ease: 'linear' }}
                  />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
