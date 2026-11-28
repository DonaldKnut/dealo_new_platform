'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  FileCheck2,
  FileUp,
  Sparkles,
  Target,
  UserCheck,
  UserRoundCheck,
} from 'lucide-react';
import Link from 'next/link';

import { useLocale } from '@/components/i18n/locale-context';
import { CtaBanner } from '@/components/marketing/cta-banner';
import { FeatureAdGrid } from '@/components/marketing/feature-ad-grid';
import { ProfessionalsHero } from '@/components/marketing/professionals-hero';
import { StatAdvert } from '@/components/marketing/stat-advert';

function ProfessionalPathway() {
  const { t } = useLocale();
  const reduce = useReducedMotion();

  const stages = [
    {
      num: '01',
      title: t('pro.path.1'),
      tag: 'QUICK START',
      subtitle: 'Create your digital candidate profile in ~2 minutes. Outline your role, experience level, and preferred pay.',
      telemetry: 'Instant Intake Queue · 100% Free',
      Icon: UserCheck,
      accent: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]',
      badgeText: 'Step 01 Complete in 2m',
    },
    {
      num: '02',
      title: t('pro.path.2'),
      tag: 'VERIFICATION',
      subtitle: 'Upload valid government ID (NIN/BVN) and proof of residence for physical field verification.',
      telemetry: 'Biometric Cross-Match & Field Visit',
      Icon: FileCheck2,
      accent: 'border-teal-500/25 bg-teal-500/10 text-teal-600 dark:border-teal-400/30 dark:bg-teal-400/10 dark:text-teal-400',
      badgeText: 'Bank-Grade Security',
    },
    {
      num: '03',
      title: t('pro.path.3'),
      tag: 'FAST-TRACK',
      subtitle: 'Verified profiles get curated by recruiters and matched directly into client candidate shortlists in 48 hours.',
      telemetry: 'Top 5% Priority Shortlist',
      Icon: Target,
      accent: 'border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-400',
      badgeText: 'Direct Employer Match',
    },
    {
      num: '04',
      title: t('pro.path.4'),
      tag: 'PLACEMENT',
      subtitle: 'Meet hiring managers for partner interviews, accept fair market salary offers, and complete day-one orientation.',
      telemetry: 'Prompt Monthly Pay Guaranteed',
      Icon: Briefcase,
      accent: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]',
      badgeText: 'Dealo Worker Protection',
    },
  ] as const;

  return (
    <section className="container-page py-16 sm:py-24 border-t border-border/80">
      <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
        {/* Left Column: Context, Benefits & CTAs */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]">
            <Sparkles className="h-4 w-4" />
            <span className="uppercase tracking-widest">{t('pro.band.eyebrow')}</span>
            <span className="text-emerald-500/40 dark:text-[#7cff4d]/40">·</span>
            <span className="font-medium text-foreground/85">The 4-Stage Candidate Journey</span>
          </div>

          <h2 className="display-title mt-4 text-[clamp(2.1rem,4.5vw,3.3rem)] font-bold leading-[1.08] tracking-tight text-foreground">
            {t('pro.band.title')}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {t('pro.band.body')}
          </p>

          {/* Value points */}
          <ul className="mt-6 space-y-3 text-sm text-foreground/90">
            {[
              'Zero agent cuts — you receive 100% of your agreed salary every month',
              'Physical verification builds trust so employers hire you faster',
              'Free access to AI CV builder, interview coaching & autonomous apply agent',
            ].map((perk) => (
              <li key={perk} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-[#7cff4d]" />
                <span className="leading-snug">{perk}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link href="/auth/register" className="btn-primary inline-flex items-center gap-2 shadow-xs">
              <span>{t('pro.band.cta')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/jobs" className="btn-secondary inline-flex items-center gap-2">
              <span>Explore open jobs</span>
            </Link>
          </div>

          {/* Quick metric trust strip */}
          <div className="mt-8 flex flex-wrap items-center gap-3 pt-6 border-t border-border/60 text-xs text-muted dark:border-zinc-800/80">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground/80">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 dark:bg-[#7cff4d]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-[#7cff4d]" />
              </span>
              Continuous Matching Engine
            </span>
            <span>·</span>
            <span>₦0 Worker Fees</span>
            <span>·</span>
            <span>48h Avg Shortlist Time</span>
          </div>
        </div>

        {/* Right Column: 4-Stage Timeline Stepper Cards */}
        <div className="relative">
          {/* Vertical progress connector line */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-8 top-10 bottom-10 w-0.5 bg-gradient-to-b from-emerald-500 via-teal-500 to-[#7cff4d]/40 z-0 pointer-events-none"
          />

          <div className="relative z-10 space-y-4">
            {stages.map((stage, idx) => {
              const Icon = stage.Icon;

              return (
                <motion.div
                  key={stage.title}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative overflow-hidden rounded-3xl border border-border/80 bg-surface-elevated/95 p-5 sm:p-6 shadow-xs backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-xl dark:border-zinc-800/80 dark:bg-[#0c1410] dark:hover:border-[#7cff4d]/40"
                >
                  {/* Subtle ambient bloom on hover */}
                  <div className="pointer-events-none absolute -inset-px rounded-3xl bg-gradient-to-r from-emerald-500/10 via-transparent to-teal-500/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:from-[#7cff4d]/10 dark:to-transparent" />

                  <div className="relative flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Stage Icon Pod */}
                    <div className="flex items-center sm:items-start gap-3 shrink-0">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xs transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1 ${stage.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>

                      {/* On mobile only: stage badge next to icon */}
                      <div className="sm:hidden flex flex-col">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                          {t('pro.stage')} {idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-foreground">
                          {stage.title}
                        </h3>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="hidden sm:flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:border-[#7cff4d]/25 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]">
                            {t('pro.stage')} {idx + 1}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-muted">
                            {stage.tag}
                          </span>
                        </div>
                        <span className="rounded-full border border-border/70 bg-surface/70 px-2.5 py-0.5 text-[10.5px] font-medium text-muted dark:border-zinc-800/80 dark:bg-white/[0.04]">
                          {stage.badgeText}
                        </span>
                      </div>

                      <h3 className="hidden sm:block mt-1 text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-emerald-950 dark:group-hover:text-white">
                        {stage.title}
                      </h3>
                      <p className="mt-1 sm:mt-1.5 text-xs sm:text-[13px] leading-relaxed text-muted">
                        {stage.subtitle}
                      </p>

                      {/* Telemetry pill */}
                      <div className="mt-3.5 pt-3 border-t border-border/60 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground/90">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#7cff4d]" />
                          {stage.telemetry}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-muted/80">
                          {stage.num} / 04
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ForProfessionalsPage() {
  const { t } = useLocale();

  return (
    <div>
      <ProfessionalsHero
        actions={
          <>
            <Link href="/auth/register" className="btn-primary justify-center shadow-lg shadow-black/30">
              {t('pro.register')}
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
            >
              {t('pro.signIn')}
            </Link>
          </>
        }
      />

      <StatAdvert
        items={[
          { value: t('pro.stat1v'), label: t('pro.stat1l') },
          { value: t('pro.stat2v'), label: t('pro.stat2l') },
          { value: t('pro.stat3v'), label: t('pro.stat3l') },
        ]}
      />

      <FeatureAdGrid
        eyebrow={t('pro.grid.eyebrow')}
        title={t('pro.grid.title')}
        description={t('pro.grid.body')}
        items={[
          {
            icon: UserRoundCheck,
            title: t('pro.1.title'),
            body: t('pro.1.body'),
          },
          {
            icon: FileUp,
            title: t('pro.2.title'),
            body: t('pro.2.body'),
          },
          {
            icon: Briefcase,
            title: t('pro.3.title'),
            body: t('pro.3.body'),
          },
          {
            icon: CalendarCheck2,
            title: t('pro.4.title'),
            body: t('pro.4.body'),
          },
          {
            icon: BadgeCheck,
            title: t('pro.5.title'),
            body: t('pro.5.body'),
          },
          {
            icon: Sparkles,
            title: t('pro.6.title'),
            body: t('pro.6.body'),
          },
        ]}
      />

      <ProfessionalPathway />

      <CtaBanner />
    </div>
  );
}
