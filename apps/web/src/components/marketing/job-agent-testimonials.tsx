'use client';

import { motion } from 'framer-motion';
import { MapPin, Quote, Star } from 'lucide-react';
import Image from 'next/image';

import { DEMO_PERSONAS } from '@/lib/demo-avatars';

import { MarketingPill } from './marketing-pill';
import { MarketingSection } from './marketing-section';
import { Reveal } from './reveal';

const REVIEWS = [
  {
    quote:
      "I was working full-time in an accounting firm in Victoria Island and simply didn't have time to apply for jobs every night. Dealo Job Agent applied to 6 curated roles while I was asleep. By Wednesday, I had an interview invite from a leading insurance firm.",
    author: DEMO_PERSONAS.tunde.name,
    role: 'Senior Finance Analyst',
    location: 'Lagos, Nigeria',
    avatar: DEMO_PERSONAS.tunde.avatar,
    hiredIn: 'Placed in 14 days',
    stars: 5,
  },
  {
    quote:
      'Assist mode is a game changer for Workday forms! Usually applying to multinational oil & gas companies takes 45 minutes of repetitive typing. Dealo pre-filled the whole 4-page form in literally 25 seconds. I just clicked submit.',
    author: DEMO_PERSONAS.blessing.name,
    role: 'Supply Chain Specialist',
    location: 'Port Harcourt',
    avatar: DEMO_PERSONAS.blessing.avatar,
    hiredIn: '2 Offers Received',
    stars: 5,
  },
  {
    quote:
      "Most job boards in Nigeria are filled with fake interview agents asking for 'registration fees'. What I love about Dealo is that every single listing is verified. Zero scam jobs. Only real corporate employers.",
    author: DEMO_PERSONAS.chukwudi.name,
    role: 'Customer Support Lead',
    location: 'Remote · Nigeria',
    avatar: DEMO_PERSONAS.chukwudi.avatar,
    hiredIn: 'Hired in 9 days',
    stars: 5,
  },
];

export function JobAgentTestimonials() {
  return (
    <MarketingSection tone="soft">
      <Reveal>
        <div className="flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <MarketingPill icon={Star} className="border-amber-500/30 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400">
              Candidate Success
            </MarketingPill>
            <h2 className="display-title mt-3 text-2xl text-foreground min-[360px]:text-3xl sm:text-4xl lg:text-5xl">
              From applied to interviewed
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              See how Nigerian professionals are landing high-paying jobs without burning out on job boards.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {REVIEWS.map((review, i) => (
          <Reveal key={review.author} delay={i * 0.1}>
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.22 }}
              className="panel-atmosphere group relative flex h-full flex-col justify-between rounded-3xl p-6 transition hover:border-brand/40 sm:p-7 [&>*]:relative [&>*]:z-10"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: review.stars }).map((_, si) => (
                      <Star key={si} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-[#7cff4d]">
                    {review.hiredIn}
                  </span>
                </div>

                <div className="relative mt-4">
                  <Quote className="absolute -top-1 -left-1 h-5 w-5 text-brand/20" />
                  <p className="relative pl-4 text-sm leading-relaxed text-foreground/90">&ldquo;{review.quote}&rdquo;</p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-border/60 pt-4">
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-2 ring-border/60">
                  <Image src={review.avatar} alt="" fill sizes="40px" className="object-cover object-top" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{review.author}</p>
                  <p className="truncate text-xs text-muted">{review.role}</p>
                  <p className="flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="h-3 w-3" /> {review.location}
                  </p>
                </div>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </MarketingSection>
  );
}
