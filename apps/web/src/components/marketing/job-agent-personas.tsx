'use client';

import { motion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  GraduationCap,
  Laptop,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

import { MarketingPill } from './marketing-pill';
import { MarketingSection } from './marketing-section';
import { Reveal } from './reveal';

const PERSONAS = [
  {
    icon: Briefcase,
    title: 'Employed Professionals',
    badge: 'Discreet Search',
    body: 'Already in a demanding full-time job? Avoid burnout. Let your agent scan and apply to premium roles quietly while you focus on your current responsibilities.',
    benefits: ['Zero workplace footprint', 'Applies during business hours', 'High salary filter threshold'],
    accent: 'text-emerald-600 dark:text-[#7cff4d]',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: GraduationCap,
    title: 'Fresh Graduates & NYSC',
    badge: 'Fast Placement',
    body: 'Don’t waste 4 hours every evening typing the same personal details into 30 different portals. Broaden your reach across verified graduate trainee programs.',
    benefits: ['Cast a 10× wider net', 'Entry-level keyword matching', 'Auto-tailored CV summaries'],
    accent: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-500/10',
  },
  {
    icon: Laptop,
    title: 'Remote-Ready Specialists',
    badge: 'USD & Remote',
    body: 'Developers, designers, finance analysts, and customer success pros looking for high-paying remote roles from global companies hiring across Africa.',
    benefits: ['Watches international feeds', 'Timezone-matched listings', 'Remote compensation filters'],
    accent: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-500/10',
  },
  {
    icon: Wrench,
    title: 'Corporate & Field Operations',
    badge: 'Verified Roles',
    body: 'Accountants, logistics managers, facility operators, and sales executives wanting verified, high-paying jobs in Lagos, Abuja, Port Harcourt, and Ibadan.',
    benefits: ['Lagos & regional city filters', 'Direct employer placements', 'Instant interview scheduling'],
    accent: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-500/10',
  },
] as const;

export function JobAgentPersonas() {
  return (
    <MarketingSection tone="plain">
      <Reveal>
        <div className="max-w-2xl">
          <MarketingPill icon={Users}>Built For You</MarketingPill>
          <h2 className="display-title mt-3 text-2xl text-foreground min-[360px]:text-3xl sm:text-4xl lg:text-5xl">
            Built for serious Nigerian job seekers
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Whether you want a discreet career step or your first break after university, Job Agent adapts to your exact goals.
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PERSONAS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.title} delay={idx * 0.08} className="h-full">
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22 }}
                className="panel-atmosphere group relative flex h-full flex-col justify-between rounded-3xl p-5 transition hover:border-brand/40 sm:p-6 [&>*]:relative [&>*]:z-10"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.accent} transition-transform group-hover:scale-110`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10.5px] font-bold text-muted ring-1 ring-border">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-bold text-foreground sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted sm:text-[13px]">
                    {item.body}
                  </p>
                </div>

                <div className="mt-6 border-t border-border/60 pt-4">
                  <ul className="space-y-1.5 text-xs text-foreground/90">
                    {item.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-1.5 text-[11.5px]">
                        <span className={`h-1.5 w-1.5 rounded-full ${item.bg.replace('/10', '')}`} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </Reveal>
          );
        })}
      </div>
    </MarketingSection>
  );
}
