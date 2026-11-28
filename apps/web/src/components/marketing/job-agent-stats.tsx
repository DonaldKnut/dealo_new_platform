'use client';

import { motion } from 'framer-motion';
import { Clock3, FileCheck2, ShieldCheck, TrendingUp, Users } from 'lucide-react';

import { Reveal } from './reveal';

const STATS = [
  {
    icon: FileCheck2,
    value: '18,500+',
    label: 'Applications sent on autopilot',
    sub: 'Without candidates lifting a finger',
    color: 'text-emerald-600 dark:text-[#7cff4d]',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: TrendingUp,
    value: '4.6×',
    label: 'Higher interview callback rate',
    sub: 'Matching exact role keywords',
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-500/10',
  },
  {
    icon: ShieldCheck,
    value: '100%',
    label: 'Scam & fee-free guarantee',
    sub: 'Fake job posters blocked instantly',
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-500/10',
  },
  {
    icon: Clock3,
    value: '< 60s',
    label: 'Workday & Taleo form fills',
    sub: 'Assist handles long 50-field forms',
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-500/10',
  },
] as const;

export function JobAgentStatsStrip() {
  return (
    <section className="section-atmosphere-soft relative border-y border-border/80">
      <div className="container-page relative z-10 py-10 min-[360px]:py-12 sm:py-14">
        <div className="grid grid-cols-2 gap-3 min-[360px]:gap-4 sm:gap-5 lg:grid-cols-4">
          {STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Reveal key={stat.label} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  transition={{ duration: 0.22 }}
                  className="panel-atmosphere group relative flex flex-col gap-3 rounded-2xl p-4 transition-all hover:border-brand/40 min-[360px]:p-5 [&>*]:relative [&>*]:z-10"
                >
                  <span
                    className={`inline-flex h-9.5 w-9.5 items-center justify-center rounded-xl ${stat.bg} ${stat.color} ring-1 ring-inset ring-current/10 transition-transform group-hover:scale-110`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>

                  <div>
                    <p
                      className={`font-display text-2xl font-black tracking-tight ${stat.color} min-[360px]:text-3xl sm:text-4xl`}
                    >
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-bold text-foreground min-[360px]:text-sm">
                      {stat.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">
                      {stat.sub}
                    </p>
                  </div>

                  <div
                    className={`absolute bottom-0 left-0 h-0.5 w-0 rounded-full transition-all duration-500 group-hover:w-full ${stat.bg.replace('/10', '/50')}`}
                  />
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
