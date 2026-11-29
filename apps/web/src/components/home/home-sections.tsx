'use client';

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Bot,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Fingerprint,
  GraduationCap,
  HardHat,
  HeartHandshake,
  HeartPulse,
  Home,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Mic,
  Phone,
  PhoneCall,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useLocale } from '@/components/i18n/locale-context';
import { useModal } from '@/components/modals/modal-context';

import { DEMO_PERSONAS } from '@/lib/demo-avatars';

import { homeCopy, type HomeCopy } from './home-copy';

function useCopy(): HomeCopy {
  const { locale } = useLocale();
  return homeCopy(locale);
}

function Section({ id, children, tone = 'plain' }: { id?: string; children: ReactNode; tone?: 'plain' | 'soft' }) {
  return (
    <section id={id} className={`border-t border-border/80 ${tone === 'soft' ? 'section-atmosphere-soft' : 'section-atmosphere'}`}>
      <div className="container-page relative z-10 py-16 sm:py-24">{children}</div>
    </section>
  );
}

function Heading({ eyebrow, title, body, center }: { eyebrow?: string; title: string; body?: string; center?: boolean }) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow ? <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">{eyebrow}</p> : null}
      <h2 className="display-title mt-3 text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] text-foreground">{title}</h2>
      {body ? <p className="mt-4 text-base leading-7 text-muted sm:text-lg">{body}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------- Hero

const SAMPLES = [
  {
    initials: 'CO',
    name: DEMO_PERSONAS.chiamaka.name,
    role: 'Accountant',
    place: 'Lagos',
    years: 6,
    rate: '₦450k',
    tone: 'from-teal-500 to-emerald-600',
    avatar: DEMO_PERSONAS.chiamaka.avatar,
  },
  {
    initials: 'IS',
    name: DEMO_PERSONAS.ibrahim.name,
    role: 'Electrician',
    place: 'Abuja',
    years: 9,
    rate: '₦280k',
    tone: 'from-amber-500 to-orange-600',
    avatar: DEMO_PERSONAS.ibrahim.avatar,
  },
  {
    initials: 'FA',
    name: DEMO_PERSONAS.funke.name,
    role: 'Admin officer',
    place: 'Ibadan',
    years: 4,
    rate: '₦220k',
    tone: 'from-sky-500 to-indigo-600',
    avatar: DEMO_PERSONAS.funke.avatar,
  },
  {
    initials: 'TB',
    name: DEMO_PERSONAS.tunde.name,
    role: 'Sales rep',
    place: 'Lagos',
    years: 5,
    rate: '₦300k',
    tone: 'from-violet-500 to-fuchsia-600',
    avatar: DEMO_PERSONAS.tunde.avatar,
  },
  {
    initials: 'ZM',
    name: DEMO_PERSONAS.zainab.name,
    role: 'HR assistant',
    place: 'Port Harcourt',
    years: 7,
    rate: '₦260k',
    tone: 'from-rose-500 to-orange-500',
    avatar: DEMO_PERSONAS.zainab.avatar,
  },
  {
    initials: 'KE',
    name: DEMO_PERSONAS.kunle.name,
    role: 'Plumber',
    place: 'Abeokuta',
    years: 8,
    rate: '₦240k',
    tone: 'from-cyan-500 to-blue-600',
    avatar: DEMO_PERSONAS.kunle.avatar,
  },
] as const;

type SampleProfile = (typeof SAMPLES)[number];

const VISIBLE_SLOTS = 3;
const CYCLE_MS = 4800;
const SLOT_OFFSET = ['', '', ''] as const;

function ProfileCard({ sample, copy }: { sample: SampleProfile; copy: HomeCopy }) {
  const checks = [
    { label: copy.badges.id, Icon: Fingerprint },
    { label: copy.badges.address, Icon: Home },
    { label: copy.badges.medical, Icon: HeartPulse },
    { label: copy.badges.refs, Icon: PhoneCall },
    { label: copy.badges.trained, Icon: GraduationCap },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-brand/25 bg-surface-elevated shadow-[inset_0_1px_0_color-mix(in_srgb,white_50%,transparent),0_14px_34px_color-mix(in_srgb,var(--brand)_8%,transparent)] transition-all hover:border-brand/45 hover:shadow-md dark:border-brand/30 dark:bg-[#111914] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_36px_rgba(0,0,0,0.35)]">
      {/* Top Profile Header */}
      <div className="flex items-center gap-3 p-3.5 sm:gap-3.5 sm:p-4 sm:px-5">
        <div className="relative">
          <span
            className={`relative flex h-11 w-11 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br text-sm font-bold tracking-tight text-white shadow-xs ring-1 ring-brand/20 sm:h-12 sm:w-12 ${sample.tone}`}
          >
            <Image src={sample.avatar} alt="" fill sizes="48px" className="object-cover object-top" aria-hidden />
          </span>
          <span className="absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-brand text-on-brand ring-2 ring-surface-elevated">
            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
          </span>
        </div>

        {/* Name, Role & Location */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm sm:text-[15px] font-bold tracking-tight text-foreground">
              {sample.name}
            </p>
            <BadgeCheck className="h-4 w-4 shrink-0 text-brand" aria-label={copy.verifiedLabel} />
          </div>
          <p className="mt-0.5 truncate text-xs text-muted">
            <span className="font-semibold text-foreground/90">{sample.role}</span>
            <span className="mx-1 text-muted/50">·</span>
            <span>{sample.place}</span>
            <span className="mx-1 text-muted/50">·</span>
            <span>{sample.years} yrs exp</span>
          </p>
        </div>

        {/* Rate Box */}
        <div className="shrink-0 rounded-xl border border-brand/25 bg-surface/80 px-2.5 py-1.5 text-right shadow-[inset_0_1px_0_color-mix(in_srgb,white_45%,transparent)] sm:px-3 dark:border-brand/30 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <p className="font-display text-sm sm:text-[15px] font-bold text-foreground tabular-nums leading-tight">
            {sample.rate}
          </p>
          <p className="text-[10px] font-medium text-muted leading-tight mt-0.5">
            {copy.perMonth}
          </p>
        </div>
      </div>

      {/* Vetting Badges Bar — bordered cells */}
      <div className="border-t border-brand/15 bg-surface/40 px-3 py-2.5 sm:px-4 dark:border-brand/20 dark:bg-black/25">
        <div className="flex items-center gap-2">
          <span className="hidden shrink-0 items-center gap-1.5 text-[10.5px] font-semibold text-muted sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-brand" />
            Verified
          </span>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 min-[380px]:grid-cols-3 sm:grid-cols-5">
            {checks.map(({ label }) => (
              <span
                key={label}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-brand/20 bg-surface-elevated/90 px-1.5 py-1 text-[10px] font-medium text-foreground/85 shadow-[inset_0_1px_0_color-mix(in_srgb,white_40%,transparent)] transition hover:border-brand/40 dark:border-brand/25 dark:bg-white/[0.03] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:text-[10.5px]"
              >
                <Check className="h-3 w-3 shrink-0 text-brand" strokeWidth={2.5} />
                <span className="truncate">{label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileCardStack({ copy }: { copy: HomeCopy }) {
  const reduce = useReducedMotion();
  const [cursor, setCursor] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => setCursor((c) => (c + 1) % SAMPLES.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [reduce, paused]);

  const visible = useMemo(
    () => Array.from({ length: VISIBLE_SLOTS }, (_, slot) => SAMPLES[(cursor + slot) % SAMPLES.length]),
    [cursor],
  );

  return (
    <div
      className="relative min-w-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <p className="mb-3 text-right text-[11px] font-semibold tracking-wide text-muted uppercase">{copy.sampleLabel}</p>
      <div className="grid grid-cols-1 gap-3">
        {visible.map((sample, slot) => (
          <div key={`slot-${slot}`} className={`relative overflow-hidden ${SLOT_OFFSET[slot] ?? ''}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={sample.name}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5, delay: reduce ? 0 : slot * 0.08, ease: [0.16, 1, 0.3, 1] },
                }}
                exit={
                  reduce
                    ? undefined
                    : {
                      opacity: 0,
                      y: -14,
                      transition: { duration: 0.38, delay: slot * 0.04, ease: [0.36, 0, 0.66, -0.56] },
                    }
                }
              >
                <ProfileCard sample={sample} copy={copy} />
              </motion.div>
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeHero() {
  const copy = useCopy();
  const { open } = useModal();
  const reduce = useReducedMotion();

  return (
    <section className="section-atmosphere relative isolate pt-[var(--safe-top)]">
      <div className="container-page relative z-10 grid items-center gap-12 pt-28 pb-16 sm:pt-36 sm:pb-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="min-w-0">
          <motion.p
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-brand" />
            {copy.heroPill}
          </motion.p>
          <motion.h1
            className="display-title mt-6 text-[clamp(2.6rem,6vw,5rem)] leading-[0.98] tracking-tight text-foreground"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            {copy.heroTitleA} <span className="text-brand">{copy.heroTitleB}</span>
          </motion.h1>
          <motion.p
            className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : 0.08 }}
          >
            {copy.heroBody}
          </motion.p>
          <motion.div
            className="mt-8 flex flex-col gap-3 min-[420px]:flex-row"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : 0.14 }}
          >
            <button type="button" className="btn-primary min-h-12 px-7" onClick={() => open('hire')}>
              {copy.heroHire}
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link href="/jobs" className="btn-secondary min-h-12 px-7">
              {copy.heroWork}
            </Link>
          </motion.div>
          <ul className="mt-8 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:flex-wrap sm:gap-x-6">
            {copy.heroFacts.map((f) => (
              <li key={f} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-brand" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <ProfileCardStack copy={copy} />
      </div>
    </section>
  );
}

// -------------------------------------------------------------- Checks

const CHECK_DETAILS = [
  {
    step: '01',
    category: 'Practical Audit',
    metric: 'Work simulation & practical task',
    tag: 'Live Evaluation',
    detail: '1-on-1 interview + real-world scenario testing',
    Icon: MessagesSquare,
  },
  {
    step: '02',
    category: 'Biometrics',
    metric: 'NIN / BVN Biometric match',
    tag: 'Official Identity',
    detail: 'Government biometric database cross-match',
    Icon: Fingerprint,
  },
  {
    step: '03',
    category: 'Field Inspection',
    metric: 'GPS geo-tagged residence audit',
    tag: 'Physical Visit',
    detail: 'Physical home visit & landlord/community validation',
    Icon: MapPin,
  },
  {
    step: '04',
    category: 'Clinical Screen',
    metric: 'Fitness-to-work medical panel',
    tag: 'Medical Clearance',
    detail: 'Health check & certified clinic practitioner clearance',
    Icon: HeartPulse,
  },
  {
    step: '05',
    category: 'Guarantor Bond',
    metric: '2 signed guarantors + past employer calls',
    tag: 'Background Audit',
    detail: 'Direct employer reference calls + 2 vetted community guarantors',
    Icon: PhoneCall,
  },
  {
    step: '06',
    category: 'Readiness Academy',
    metric: 'Workplace ethics & safety accredited',
    tag: 'Pre-Deployment',
    detail: 'Work habits, punctuality, safety standards & client care induction',
    Icon: GraduationCap,
  },
] as const;

export function HomeChecks() {
  const copy = useCopy();
  const { open } = useModal();

  return (
    <Section id="checks" tone="soft">
      {/* Top Header with Trust Badge & Metrics Ribbon */}
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand">
          <ShieldCheck className="h-4 w-4" />
          <span className="uppercase tracking-widest">{copy.checksEyebrow}</span>
          <span className="text-brand/40">·</span>
          <span className="font-medium text-foreground/85">6-Point Field Verification Protocol</span>
        </div>

        <h2 className="display-title mt-4 text-[clamp(2.1rem,4.5vw,3.3rem)] font-bold leading-[1.08] tracking-tight text-foreground">
          {copy.checksTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">
          {copy.checksBody}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
          {[
            '100% In-Person Inspected',
            'Zero Synthetic Resumes',
            'Physical Home Visited',
            '2 Verified Guarantors',
            '90-Day Free Replacement',
          ].map((pill) => (
            <span
              key={pill}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-elevated/95 px-3 py-1.5 text-xs font-semibold text-foreground shadow-xs backdrop-blur-sm dark:border-zinc-800/80 dark:bg-[#111914]"
            >
              <Check className="h-3.5 w-3.5 text-brand" strokeWidth={2.5} />
              {pill}
            </span>
          ))}
        </div>
      </div>

      <ol className="mt-12 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {copy.checks.map((c, i) => {
          const meta = CHECK_DETAILS[i] ?? {
            step: `0${i + 1}`,
            category: 'Verification',
            metric: 'In-person check verified',
            tag: 'Field Vetted',
            detail: c.body,
            Icon: ShieldCheck,
          };
          const Icon = meta.Icon;

          return (
            <li
              key={c.title}
              className="panel-atmosphere group relative flex flex-col justify-between rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/45 sm:p-8"
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand shadow-xs transition duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white dark:group-hover:text-[#062417]">
                    <Icon className="h-5 w-5" />
                  </span>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-brand uppercase">
                      {meta.tag}
                    </span>
                    <span className="font-mono text-xs font-bold text-foreground/55 group-hover:text-foreground">
                      {meta.step}
                    </span>
                  </div>
                </div>

                <h3 className="mt-6 text-lg font-bold tracking-tight text-foreground sm:text-[19px]">{c.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-foreground/75">{c.body}</p>

                <div className="mt-6 rounded-2xl border border-border/80 bg-background/55 p-3.5 sm:p-4 dark:border-zinc-800/80 dark:bg-black/35">
                  <div className="flex items-start gap-2 text-[12.5px] font-semibold leading-snug text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{meta.metric}</span>
                  </div>
                  <p className="mt-2 pl-6 text-[12px] leading-relaxed text-foreground/70">{meta.detail}</p>
                </div>
              </div>

              <div className="relative z-10 mt-7 flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs dark:border-zinc-800/80">
                <div className="inline-flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand/70 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
                  </span>
                  <span className="font-semibold text-brand">{copy.checksInPerson}</span>
                </div>
                <span className="rounded-md border border-border/70 bg-surface px-2.5 py-1 text-[10.5px] font-medium text-foreground/70 dark:bg-white/[0.04]">
                  {meta.category}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="panel-atmosphere mt-10 rounded-3xl p-6 sm:p-8 lg:p-9">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md dark:text-[#062417]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  Dealo 90-Day Free Replacement Warranty
                </h3>
                <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-brand uppercase">
                  Zero Risk
                </span>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-foreground/70">
                Every worker is vetted before day one. If any candidate we place leaves or does not meet your performance expectations within the first 90 days, we assign a qualified replacement at zero additional fee.
              </p>
            </div>
          </div>
          <button type="button" onClick={() => open('hire')} className="btn-primary inline-flex shrink-0 items-center gap-2 shadow-xs">
            <span>Request verified staff</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Section>
  );
}

// --------------------------------------------------------------- Roles

export function HomeRoles() {
  const copy = useCopy();
  const { open } = useModal();
  const reduce = useReducedMotion();

  const verticals = [
    {
      id: 'office',
      title: copy.rolesOffice,
      category: 'Corporate & Administrative',
      tagline: 'Vetted office professionals screened for software literacy, numeracy, confidentiality and poise.',
      list: copy.rolesOfficeList,
      Icon: Briefcase,
      bgImage:
        'https://res.cloudinary.com/dyaetoldv/image/upload/f_auto,q_auto,w_1400/v1794675588/Professionals_standing_together___ea17387a_2K_mhujvl.jpg',
      bgAlt: 'Office professionals standing together',
      pulseColor: 'bg-[#7cff4d]',
      statusText: 'Active Pipeline · Shortlist in 48h',
      standards: ['Software & Literacy Tested', 'Guarantors & References Called', 'Confidentiality Vetted'],
      ctaLabel: 'Hire office staff',
    },
    {
      id: 'trades',
      title: copy.rolesTrades,
      category: 'Certified Blue-Collar & Trades',
      tagline: 'Master technicians and site-ready artisans tested on actual equipment before they step on your premises.',
      list: copy.rolesTradesList,
      Icon: HardHat,
      bgImage:
        'https://res.cloudinary.com/dyaetoldv/image/upload/f_auto,q_auto,w_1400/v1794675588/Workers_standing_together_in_attire_afab3476_2K_y5sfrc.jpg',
      bgAlt: 'Skilled trades workers in work attire',
      pulseColor: 'bg-amber-400',
      statusText: 'Workshop Tested · Safety Certified',
      standards: ['In-Person Practical Test', 'Home Address Visited', 'Medical & Drug Screened'],
      ctaLabel: 'Hire skilled trades',
    },
  ] as const;

  return (
    <Section id="roles">
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand">
          <Building2 className="h-4 w-4" />
          <span className="uppercase tracking-widest">{copy.rolesEyebrow}</span>
          <span className="text-brand/40">·</span>
          <span className="font-medium text-foreground/85">Two lanes only</span>
        </div>

        <h2 className="display-title mt-4 text-[clamp(2.1rem,4.5vw,3.3rem)] font-bold leading-[1.08] tracking-tight text-foreground">
          {copy.rolesTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{copy.rolesBody}</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-7">
        {verticals.map((vert, idx) => {
          const Icon = vert.Icon;

          return (
            <motion.article
              key={vert.id}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, delay: reduce ? 0 : idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex min-h-[34rem] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_28px_60px_-28px_rgba(4,47,46,0.55)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 sm:min-h-[36rem]"
            >
              <Image
                src={vert.bgImage}
                alt={vert.bgAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition duration-700 ease-out group-hover:scale-[1.05]"
                priority={idx === 0}
              />

              {/* Photo stays visible; dark layers keep copy readable */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/62 to-black/35" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--brand)_28%,transparent),transparent_55%)] mix-blend-soft-light" />
              <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-black/40 opacity-80" />

              <div className="relative z-10 flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white shadow-xs backdrop-blur-md transition duration-300 group-hover:border-brand/40 group-hover:bg-brand group-hover:text-white dark:group-hover:text-[#062417]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-white/65 uppercase">{vert.category}</p>
                      <h3 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm">{vert.title}</h3>
                    </div>
                  </div>

                  <div className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:inline-flex">
                    <span className="relative flex h-2 w-2">
                      <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${vert.pulseColor}`} />
                      <span className={`relative inline-flex h-2 w-2 rounded-full ${vert.pulseColor}`} />
                    </span>
                    <span>{vert.statusText}</span>
                  </div>
                </div>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-[15px]">{vert.tagline}</p>

                <div className="mt-6">
                  <p className="mb-3 text-xs font-bold tracking-wider text-white/55 uppercase">
                    Available roles ({vert.list.length}) · Click to request
                  </p>
                  <ul className="flex flex-wrap gap-2 sm:gap-2.5">
                    {vert.list.map((role) => (
                      <li key={role}>
                        <motion.button
                          type="button"
                          onClick={() => open('hire')}
                          whileHover={reduce ? undefined : { scale: 1.03, y: -1 }}
                          whileTap={reduce ? undefined : { scale: 0.97 }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/35 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:border-brand/50 hover:bg-brand/90 hover:text-white sm:text-[13px] dark:hover:text-[#062417]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#7cff4d]" />
                          <span>{role}</span>
                        </motion.button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-7">
                  <div className="rounded-2xl border border-white/15 bg-black/40 p-3.5 backdrop-blur-md sm:p-4">
                    <p className="mb-2 text-[11px] font-bold tracking-wider text-white/55 uppercase">
                      Vetting standards included
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                      {vert.standards.map((std) => (
                        <span key={std} className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90">
                          <Check className="h-3 w-3 text-[#7cff4d]" strokeWidth={2.5} />
                          {std}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                    <span className="text-xs font-medium text-white/60">Ready candidates on standby</span>
                    <button
                      type="button"
                      onClick={() => open('hire')}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#7cff4d] transition hover:text-white"
                    >
                      <span>{vert.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, delay: reduce ? 0 : 0.15 }}
        className="panel-atmosphere mt-8 rounded-[1.75rem] p-6 sm:p-8"
      >
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h4 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                Need a specialized or custom role?
              </h4>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                From facility managers and warehouse leads to specialized technical trades, we source, test, and
                field-vet custom briefs in 72 hours.
              </p>
            </div>
          </div>
          <button type="button" onClick={() => open('hire')} className="btn-secondary inline-flex shrink-0 items-center gap-2">
            <span>{copy.rolesCta}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </Section>
  );
}

// ----------------------------------------------------------------- How

export function HomeHow() {
  const copy = useCopy();
  const { open } = useModal();
  const reduce = useReducedMotion();

  const stepMeta = [
    {
      num: '01',
      tag: '~3 MINUTE BRIEF',
      pill: 'Instant Kickoff',
      highlight: 'WhatsApp or short online brief',
      Icon: MessageCircle,
      accent: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]',
    },
    {
      num: '02',
      tag: '48-HOUR TIMELINE',
      pill: 'Quality Assured',
      highlight: '100% field-vetted shortlist',
      Icon: Users,
      accent: 'border-teal-500/25 bg-teal-500/10 text-teal-600 dark:border-teal-400/30 dark:bg-teal-400/10 dark:text-teal-400',
    },
    {
      num: '03',
      tag: '90-DAY GUARANTEE',
      pill: 'Zero Risk',
      highlight: 'Free replacement warranty',
      Icon: HeartHandshake,
      accent: 'border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400',
    },
  ] as const;

  const waysMeta = [
    {
      id: 'direct',
      tier: 'TIER 01 · DIRECT HIRE',
      badge: 'Permanent Staff',
      tagline: 'Direct Hire · Verified Employers',
      pricingHighlight: '₦100,000 / yr verification',
      pricingSub: 'Valid 12 months · covers company & 6-point vetting + hire fee on placement',
      popular: false,
      Icon: Building2,
      accentGradient: 'from-emerald-500/15 via-teal-500/5 to-transparent',
      hoverBorder: 'hover:border-emerald-500/50 dark:hover:border-[#7cff4d]/40',
      iconBox: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]',
      bestFor: 'Core office staff & permanent team leads',
      perks: [
        '12-month verified employer pass across all permanent roles',
        'Candidate joins your company payroll directly',
        'Complete 6-point ID, address & guarantor verification included',
        '90-day unconditional free replacement warranty',
      ],
      telemetry: '₦100k Annual Verification · 90-Day Guarantee',
      ctaText: 'About direct hiring',
      contractHref: '/contracts/direct-recruitment',
    },
    {
      id: 'managed',
      tier: 'TIER 02 · FULL EOR',
      badge: 'Full HR & Payroll',
      tagline: 'Dealo Managed Staffing',
      pricingHighlight: '₦70,000 / yr verification',
      pricingSub: 'Valid 12 months · covers EOR setup + 1 consolidated monthly invoice',
      popular: true,
      popularLabel: 'Best Value for Businesses',
      Icon: ShieldCheck,
      accentGradient: 'from-emerald-500/25 via-teal-500/15 to-emerald-950/20',
      hoverBorder: 'border-emerald-500/60 shadow-[0_24px_70px_-20px_rgba(16,185,129,0.3)] dark:border-[#7cff4d]/60 dark:shadow-[0_24px_70px_-20px_rgba(124,255,77,0.25)]',
      iconBox: 'border-emerald-500/35 bg-emerald-600 text-white dark:bg-[#7cff4d] dark:text-[#062417] shadow-md',
      bestFor: 'Growing companies & distributed teams',
      perks: [
        '12-month verified EOR employer onboarding across unlimited hires',
        'We employ them: payroll, pensions & PAYE handled',
        'Single consolidated monthly invoice for your books',
        'Guaranteed instant candidate replacements free',
      ],
      telemetry: '₦70k Annual Verification · 100% Tax & Pension Compliant',
      ctaText: 'About managed staff',
      contractHref: '/contracts/managed-staffing',
    },
    {
      id: 'contract',
      tier: 'TIER 03 · ON-DEMAND',
      badge: 'On-Demand & Daily Cover',
      tagline: 'Flexible Project Dispatch',
      pricingHighlight: 'Flat, transparent daily rate',
      pricingSub: 'Book by the day or project week — quote confirmed before dispatch',
      popular: false,
      Icon: Clock,
      accentGradient: 'from-amber-500/15 via-emerald-500/5 to-transparent',
      hoverBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/40',
      iconBox: 'border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400',
      bestFor: 'Seasonal surges, events & emergency trades',
      perks: [
        'Clear, all-inclusive flat daily rates with zero surprises',
        'Rapid dispatch to your premises in under 24 hours',
        'Fully pre-screened & workshop safety certified',
        'No long-term commitments or retainers required',
      ],
      telemetry: '< 24h Deployment · Flat Daily Rates',
      ctaText: 'About daily workers',
      contractHref: null,
    },
  ] as const;

  return (
    <Section id="how" tone="soft">
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand">
          <Clock className="h-4 w-4" />
          <span className="uppercase tracking-widest">{copy.howEyebrow}</span>
          <span className="text-brand/40">·</span>
          <span className="font-medium text-foreground/85">Three clear steps</span>
        </div>

        <h2 className="display-title mt-4 text-[clamp(2.1rem,4.5vw,3.3rem)] font-bold leading-[1.08] tracking-tight text-foreground">
          {copy.howTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">
          No endless resume skimming or unvetted interviews. A structured, predictable journey from your job brief to a
          verified hire on day one.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
          {[
            '12-Month Verified Access',
            '48-Hour Shortlist Delivery',
            'Physical Field Vetting',
            '90-Day Free Replacement',
          ].map((pill) => (
            <span
              key={pill}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-elevated/95 px-3 py-1.5 text-xs font-semibold text-foreground shadow-xs dark:border-zinc-800/80 dark:bg-[#111914]"
            >
              <Check className="h-3.5 w-3.5 text-brand" strokeWidth={2.5} />
              {pill}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-12">
        <div
          aria-hidden
          className="pointer-events-none absolute top-14 right-[12%] left-[12%] z-0 hidden h-px bg-gradient-to-r from-brand/25 via-brand/40 to-accent/30 lg:block"
        />

        <ol className="relative z-10 grid gap-5 md:grid-cols-3 md:gap-6">
          {copy.how.map((s, i) => {
            const meta = stepMeta[i] ?? stepMeta[0]!;
            const Icon = meta.Icon;

            return (
              <motion.li
                key={s.title}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: reduce ? 0 : i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="panel-atmosphere group relative flex flex-col justify-between rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/45 sm:p-7"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand shadow-xs transition duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white dark:group-hover:text-[#062417]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-border/70 bg-background/50 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-foreground/70 uppercase dark:border-zinc-800/80">
                        {meta.tag}
                      </span>
                      <span className="font-mono text-sm font-bold text-foreground/45 group-hover:text-foreground/70">
                        {meta.num}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/75">{s.body}</p>
                </div>

                <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs dark:border-zinc-800/80">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-foreground/85">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand" />
                    {meta.highlight}
                  </span>
                  <span className="font-semibold text-brand">{meta.pill}</span>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>

      <div className="mt-20 sm:mt-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">Engagement models</p>
          <h3 className="display-title mt-3 text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-tight text-foreground">
            {copy.waysTitle}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-foreground/75 sm:text-base">
            Select the engagement structure that aligns with your company&apos;s payroll and operational needs.
          </p>
          <button
            type="button"
            onClick={() => open('hire')}
            className="btn-secondary mt-5 inline-flex items-center gap-2"
          >
            <span>Ask for a role</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3 lg:gap-6">
          {copy.ways.map((w, idx) => {
            const meta = waysMeta[idx] ?? waysMeta[0]!;
            const Icon = meta.Icon;
            const featured = Boolean(meta.popular);

            return (
              <motion.article
                key={w.title}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: reduce ? 0 : idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={
                  featured
                    ? 'panel-atmosphere relative flex flex-col rounded-[1.75rem] p-7 sm:p-8 lg:-mt-3 lg:mb-[-0.75rem] lg:p-9'
                    : 'panel-atmosphere relative flex flex-col rounded-[1.75rem] p-7 transition duration-300 hover:border-brand/45 sm:p-8'
                }
              >
                {featured && 'popularLabel' in meta ? (
                  <span className="absolute top-5 right-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-brand uppercase">
                    <Sparkles className="h-3 w-3" />
                    {meta.popularLabel}
                  </span>
                ) : null}

                <div className="relative z-10 flex flex-1 flex-col">
                  <div className="flex items-center gap-3">
                    <span
                      className={
                        featured
                          ? 'flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-md dark:text-[#062417]'
                          : 'flex h-11 w-11 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand'
                      }
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-bold tracking-widest text-foreground/75">{meta.tier}</p>
                      <p className="text-xs font-semibold text-foreground/90">{meta.badge}</p>
                    </div>
                  </div>

                  <h4 className="mt-6 font-display text-[1.45rem] font-bold leading-tight tracking-tight text-foreground sm:text-[1.6rem]">
                    {w.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">{w.body}</p>

                  <div className="mt-6 rounded-2xl border border-border/80 bg-background/65 px-4 py-3.5 dark:border-zinc-700/80 dark:bg-black/35">
                    <p className="font-display text-xl font-bold tracking-tight text-foreground">{meta.pricingHighlight}</p>
                    <p className="mt-0.5 text-xs font-medium text-foreground/80">{meta.pricingSub}</p>
                  </div>

                  <p className="mt-6 text-[11px] font-bold tracking-[0.12em] text-brand uppercase">Best for</p>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">{meta.bestFor}</p>

                  <ul className="mt-5 flex-1 space-y-3 border-t border-border/60 pt-5 dark:border-zinc-800/70">
                    {meta.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5 text-sm leading-snug text-foreground/90">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-5 text-xs font-semibold text-foreground/75">{meta.telemetry}</p>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <Link
                      href={w.href}
                      className={
                        featured
                          ? 'btn-primary inline-flex w-full items-center justify-center gap-2 py-3 text-sm shadow-lg shadow-brand/20'
                          : 'btn-secondary inline-flex w-full items-center justify-center gap-2 py-3 text-sm'
                      }
                    >
                      <span>{w.link}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    {meta.contractHref ? (
                      <Link
                        href={meta.contractHref}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-surface/70 px-3 py-2 text-xs font-semibold text-foreground/85 transition hover:border-brand hover:text-brand"
                      >
                        <FileText className="h-3.5 w-3.5 text-brand" />
                        Read service agreement (PDF)
                      </Link>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="panel-atmosphere mt-14 rounded-[1.75rem] p-7 sm:p-9 lg:p-10"
      >
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md dark:text-[#062417]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-brand uppercase">90-day protection</p>
              <h3 className="mt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{copy.promiseTitle}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-[15px]">
                {copy.promiseBody} If they leave or fall short, we re-verify and replace at no extra fee.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-foreground/80">
                {['0% replacement fees', '48h shortlists', 'In-person vetted'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-brand" strokeWidth={2.75} />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button type="button" onClick={() => open('hire')} className="btn-primary shrink-0 px-6 py-3.5 text-sm shadow-lg shadow-brand/25">
            Start hiring risk-free
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </Section>
  );
}

// ---------------------------------------------------------- Job seekers

const SEEKER_TOOL_META = [
  {
    badge: 'Office & Trades',
    liveText: '500+ Live Roles',
    pulseColor: 'bg-emerald-500 dark:bg-[#7cff4d]',
    accentGradient: 'from-emerald-500/15 via-teal-500/5 to-transparent',
    borderHover: 'hover:border-emerald-500/40 dark:hover:border-[#7cff4d]/40',
    iconBox: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]',
    Icon: Briefcase,
    tags: ['Verified Employers', 'Salary Transparent'],
    actionLabel: 'Browse open roles',
  },
  {
    badge: 'ATS Optimized',
    liveText: 'ATS 94 Score',
    pulseColor: 'bg-teal-500 dark:bg-teal-400',
    accentGradient: 'from-teal-500/15 via-cyan-500/5 to-transparent',
    borderHover: 'hover:border-teal-500/40 dark:hover:border-teal-400/40',
    iconBox: 'border-teal-500/25 bg-teal-500/10 text-teal-600 dark:border-teal-400/30 dark:bg-teal-400/10 dark:text-teal-400',
    Icon: FileText,
    tags: ['1-Click AI Tailor', 'PDF Export Ready'],
    actionLabel: 'Build your CV free',
  },
  {
    badge: 'Career Coach',
    liveText: 'Instant AI Rubric',
    pulseColor: 'bg-violet-500 dark:bg-violet-400',
    accentGradient: 'from-violet-500/15 via-indigo-500/5 to-transparent',
    borderHover: 'hover:border-violet-500/40 dark:hover:border-violet-400/40',
    iconBox: 'border-violet-500/25 bg-violet-500/10 text-violet-600 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-400',
    Icon: Mic,
    tags: ['Mock Questions', 'Salary Negotiation'],
    actionLabel: 'Start mock interview',
  },
  {
    badge: 'Autonomous AI',
    liveText: 'Hunting 24/7',
    pulseColor: 'bg-emerald-400 dark:bg-[#7cff4d]',
    accentGradient: 'from-emerald-400/20 via-teal-500/10 to-transparent',
    borderHover: 'hover:border-emerald-500/50 dark:hover:border-[#7cff4d]/50',
    iconBox: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]',
    Icon: Bot,
    tags: ['Auto-Apply Engine', 'Match Scoring'],
    actionLabel: 'Activate Job Agent',
  },
] as const;

export function HomeSeekers() {
  const copy = useCopy();
  const reduce = useReducedMotion();
  return (
    <Section id="seekers">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        {/* Left Column: Proposition */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand">
            <BadgeCheck className="h-4 w-4" />
            <span className="uppercase tracking-widest">{copy.seekEyebrow}</span>
            <span className="text-brand/40">·</span>
            <span className="font-medium text-foreground/85">100% Free for Seekers</span>
          </div>

          <h2 className="display-title mt-4 text-[clamp(2.1rem,4.5vw,3.3rem)] font-bold leading-[1.08] tracking-tight text-foreground">
            {copy.seekTitle}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/75 sm:text-lg">
            {copy.seekBody}
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-foreground/90">
            {[
              'Zero placement fees — employers pay us, you never pay for a job',
              'Verified profiles get priority shortlisting to vetted companies in 48h',
              'Free suite of AI career tools: ATS CV builder, interview coaching & auto-apply agent',
            ].map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span className="leading-snug">{benefit}</span>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link href="/auth/register" className="btn-primary inline-flex items-center gap-2 shadow-xs">
              <span>{copy.seekCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/jobs" className="btn-secondary inline-flex items-center gap-2">
              <span>Browse open jobs</span>
            </Link>
          </div>

          {/* Trust Metric Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border/60 pt-6 text-xs text-foreground/70 dark:border-zinc-800/80">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground/85">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand/70 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              Direct Employer Placement
            </span>
            <span>·</span>
            <span>₦0 Worker Placement Fee</span>
            <span>·</span>
            <span>48h Avg Fast-Track</span>
          </div>
        </div>

        {/* Right Column: 4 Matching Equal-Height/Width Tool Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch auto-rows-fr">
          {copy.seekTools.map((tool, i) => {
            const meta = SEEKER_TOOL_META[i] ?? SEEKER_TOOL_META[0];
            const Icon = meta.Icon;

            return (
              <motion.div
                key={tool.title}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ delay: reduce ? 0 : i * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full w-full"
              >
                <Link
                  href={tool.href}
                  className="panel-atmosphere group relative flex h-full w-full flex-col justify-between rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:border-brand/45 sm:p-6"
                >
                  <div className="relative z-10 flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand shadow-xs transition duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white dark:group-hover:text-[#062417]">
                          <Icon className="h-5 w-5" />
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/55 px-2.5 py-0.5 text-[10.5px] font-semibold text-foreground/85 dark:border-zinc-800/80">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand/70 opacity-75" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
                          </span>
                          <span>{meta.liveText}</span>
                        </span>
                      </div>

                      <div className="mt-4">
                        <p className="text-[10.5px] font-bold tracking-wider text-brand uppercase">{meta.badge}</p>
                        <h3 className="mt-1 text-lg font-bold tracking-tight text-foreground">{tool.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-foreground/75 sm:text-[13px]">
                          {tool.body}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {meta.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border/70 bg-background/50 px-2 py-0.5 text-[10px] font-medium text-foreground/70 dark:border-zinc-800/80"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 flex items-center justify-between border-t border-border/70 pt-3.5 dark:border-zinc-800/80">
                    <span className="text-xs font-semibold text-brand">{meta.actionLabel}</span>
                    <ArrowRight className="h-4 w-4 text-brand transition-transform group-hover:translate-x-1.5" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

// ---------------------------------------------------- Resume builder promo

type HomeCvTemplate = {
  id: string;
  label: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  name: string;
  role: string;
  location: string;
  avatar: string;
  summary: string;
  experience: { title: string; company: string; period: string; metric: string; bullets: string[] }[];
  skills: string[];
  credential: string;
  education: string;
};

const HOME_CV_TEMPLATES: HomeCvTemplate[] = [
  {
    id: 'finance',
    label: 'Finance',
    accent: '#0f766e',
    accentSoft: '#f0fdfa',
    accentText: '#0f766e',
    name: 'Chiamaka Okafor',
    role: 'Senior Accountant · ICAN',
    location: 'Victoria Island, Lagos',
    avatar: DEMO_PERSONAS.chiamaka.avatar,
    summary:
      'Finance professional with 6 years across audit, management reporting and FIRS compliance for high-growth Nigerian teams.',
    experience: [
      {
        title: 'Senior Accountant',
        company: 'Leadway Assurance',
        period: '2021 — Present',
        metric: 'Close in 4 days',
        bullets: [
          'Owned month-end close for 3 entities and cut reporting lag from 9 days to 4',
          'Built management packs used by leadership for weekly cash decisions',
        ],
      },
      {
        title: 'Audit Associate',
        company: 'Deloitte Nigeria',
        period: '2018 — 2021',
        metric: '12 client audits',
        bullets: ['Led fieldwork on banking and FMCG engagements across Lagos and Abuja'],
      },
    ],
    skills: ['IFRS', 'Excel / Power BI', 'FIRS Compliance', 'ERP / SAP'],
    credential: 'ICAN ACA · Member',
    education: 'B.Sc. Accounting · University of Lagos',
  },
  {
    id: 'ops',
    label: 'Operations',
    accent: '#1e3a8a',
    accentSoft: '#eff6ff',
    accentText: '#1e40af',
    name: 'Tunde Balogun',
    role: 'Operations Lead',
    location: 'Ikeja, Lagos',
    avatar: DEMO_PERSONAS.tunde.avatar,
    summary:
      'Operations leader focused on SLA discipline, field coordination and process systems for multi-site Nigerian businesses.',
    experience: [
      {
        title: 'Operations Manager',
        company: 'Helios Logistics',
        period: '2020 — Present',
        metric: '+38% efficiency',
        bullets: [
          'Scaled dispatch workflows across 8 hubs and lifted on-time delivery by 38%',
          'Built contractor scorecards that cut failed deliveries by 22%',
        ],
      },
      {
        title: 'Ops Specialist',
        company: 'Kora Network',
        period: '2017 — 2020',
        metric: '99.4% SLA',
        bullets: ['Coordinated site rollouts and vendor SLAs for West Africa deployments'],
      },
    ],
    skills: ['SLA Management', 'Process Design', 'Vendor Ops', 'Reporting'],
    credential: 'PMP® Certified',
    education: 'B.Sc. Systems Eng. · UNILAG',
  },
  {
    id: 'trades',
    label: 'Trades',
    accent: '#b45309',
    accentSoft: '#fef3c7',
    accentText: '#92400e',
    name: 'Ibrahim Suleiman',
    role: 'Lead Electrician',
    location: 'Abuja, FCT',
    avatar: DEMO_PERSONAS.ibrahim.avatar,
    summary:
      'Site-ready electrician with 9 years on commercial installs, fault finding and safety-led crew supervision.',
    experience: [
      {
        title: 'Lead Electrician',
        company: 'Brightline Facilities',
        period: '2019 — Present',
        metric: 'Zero major incidents',
        bullets: [
          'Supervised wiring and commissioning for multi-storey commercial sites in Abuja',
          'Ran isolation and lockout drills that kept incident rate at zero for 18 months',
        ],
      },
      {
        title: 'Electrical Technician',
        company: 'Prime Power Services',
        period: '2015 — 2019',
        metric: '40% less rework',
        bullets: ['Standardized panel labeling and reduced rework across estate projects'],
      },
    ],
    skills: ['Wiring', 'Panels', 'HSE', 'Crew Lead'],
    credential: 'COREN Technician',
    education: 'ND Electrical · Fed Poly Nasarawa',
  },
];

const CV_TEMPLATE_CYCLE_MS = 4200;

function HomeCvDocument({ template, reduce }: { template: HomeCvTemplate; reduce: boolean | null }) {
  return (
    <motion.div
      key={template.id}
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, y: -16, scale: 0.985 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-full w-full overflow-hidden rounded-2xl bg-white text-slate-900 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/10"
    >
      <div className="h-2.5 w-full" style={{ backgroundColor: template.accent }} />

      <div className="flex h-[calc(100%-0.625rem)] flex-col justify-between p-4 text-left min-[380px]:p-5 sm:p-6">
        <div className="border-b border-slate-100 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 pr-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-bold tracking-tight text-slate-950 min-[380px]:text-base sm:text-lg">
                  {template.name}
                </h3>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-semibold sm:text-xs" style={{ color: template.accent }}>
                {template.role}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9px] text-slate-500 min-[380px]:text-[10px] sm:text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5 text-slate-400" />
                  {template.location}
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-2.5 w-2.5 text-slate-400" />
                  {template.name.toLowerCase().replace(/\s+/g, '.')}@email.com
                </span>
              </div>
            </div>
            <motion.div
              className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl shadow-sm ring-2 ring-white sm:h-12 sm:w-12"
              animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Image src={template.avatar} alt="" fill sizes="48px" className="object-cover object-top" aria-hidden />
            </motion.div>
          </div>
          <p className="mt-2.5 rounded-lg bg-slate-50/90 p-2 text-[9.5px] leading-relaxed text-slate-600 sm:p-2.5 sm:text-[11px]">
            {template.summary}
          </p>
        </div>

        <div className="my-2.5 flex-1 space-y-2 sm:my-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1">
            <span className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-slate-800 uppercase sm:text-[11px]">
              <Briefcase className="h-3 w-3" style={{ color: template.accent }} />
              Work Experience
            </span>
            <span className="text-[9px] font-medium text-slate-400 sm:text-[10px]">Relevant History</span>
          </div>
          <div className="space-y-2 sm:space-y-2.5">
            {template.experience.map((job, idx) => (
              <motion.div
                key={job.company}
                initial={reduce ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: reduce ? 0 : 0.08 + idx * 0.08 }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10px] font-bold text-slate-900 sm:text-xs">{job.title}</span>
                  <span className="shrink-0 text-[8.5px] font-medium text-slate-400 sm:text-[9.5px]">{job.period}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9px] font-medium text-slate-500 sm:text-[10px]">
                  <span>{job.company}</span>
                  <span
                    className="rounded px-1 py-0.5 text-[8px] font-semibold sm:text-[9px]"
                    style={{ backgroundColor: template.accentSoft, color: template.accentText }}
                  >
                    ★ {job.metric}
                  </span>
                </div>
                <ul className="mt-1 space-y-0.5 text-[8.5px] leading-snug text-slate-600 sm:text-[10px]">
                  {job.bullets.slice(0, idx === 0 ? 2 : 1).map((bullet) => (
                    <li key={bullet} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: template.accent }} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-2 sm:pt-2.5">
          <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
            <div>
              <p className="text-[9px] font-bold tracking-wider text-slate-700 uppercase sm:text-[10px]">Core Competencies</p>
              <div className="mt-1.5 flex flex-wrap gap-1 sm:gap-1.5">
                {template.skills.map((skill, i) => (
                  <motion.span
                    key={skill}
                    initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: reduce ? 0 : 0.2 + i * 0.04 }}
                    className="rounded-md px-1.5 py-0.5 text-[8px] font-medium sm:text-[9px]"
                    style={{ backgroundColor: template.accentSoft, color: template.accentText }}
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[9px] font-bold tracking-wider text-slate-700 uppercase sm:text-[10px]">
                <Award className="h-2.5 w-2.5 text-amber-600" /> Credentials & Education
              </p>
              <div className="mt-1 space-y-0.5 text-[8px] text-slate-600 sm:text-[9px]">
                <p className="truncate font-semibold text-slate-800">{template.credential}</p>
                <p className="truncate text-slate-500">{template.education}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-slate-100/80 pt-1.5 text-[7.5px] font-medium text-slate-400 sm:text-[8.5px]">
          <span>Page 1 of 1 · ATS Formatted</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-2.5 w-2.5 text-emerald-600" /> Dealo Standard Resume
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function HomeResumePromo() {
  const reduce = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px 0px' });
  const template = HOME_CV_TEMPLATES[activeIdx]!;

  useEffect(() => {
    if (!inView || paused || reduce) return;
    const id = window.setInterval(() => setActiveIdx((i) => (i + 1) % HOME_CV_TEMPLATES.length), CV_TEMPLATE_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [inView, paused, reduce]);

  return (
    <Section id="resume-builder" tone="soft">
      <div ref={ref} className="panel-atmosphere rounded-[2rem] p-5 sm:p-8 lg:p-10">
        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 xl:gap-14">
          <div>
            <motion.p
              className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <FileText className="h-3.5 w-3.5" />
              Free CV & cover letter builder
            </motion.p>

            <motion.h2
              className="display-title mt-4 text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.08] tracking-tight text-foreground"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduce ? 0 : 0.05 }}
            >
              Build a job-ready resume in minutes
            </motion.h2>

            <motion.p
              className="mt-4 max-w-xl text-base leading-relaxed text-foreground/75 sm:text-lg"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduce ? 0 : 0.1 }}
            >
              Write a clean CV once, then tailor bullets for each role. Export PDF, sync with Job Agent, and stay ready for
              verified Nigerian employers.
            </motion.p>

            <ul className="mt-6 space-y-3">
              {[
                { icon: BadgeCheck, text: 'ATS-friendly templates built for Nigerian & remote roles' },
                { icon: Sparkles, text: 'AI suggestions for experience bullets and cover letters' },
                { icon: Layers, text: 'Save multiple versions for office, trades, and graduate tracks' },
              ].map((item, i) => (
                <motion.li
                  key={item.text}
                  className="flex items-center gap-3 text-sm font-medium text-foreground"
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: reduce ? 0 : 0.14 + i * 0.07 }}
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-surface-elevated text-brand shadow-xs">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span>{item.text}</span>
                </motion.li>
              ))}
            </ul>

            <motion.div
              className="mt-8 flex flex-col gap-3 min-[420px]:flex-row"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduce ? 0 : 0.22 }}
            >
              <Link href="/resume-builder" className="btn-primary group inline-flex items-center justify-center gap-2 shadow-md shadow-brand/20">
                Open resume builder
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link href="/dashboard/resumes/new" className="btn-secondary inline-flex items-center justify-center gap-2">
                Start a new CV
              </Link>
            </motion.div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/60 pt-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#7cff4d]" /> ATS readable
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#7cff4d]" /> Instant PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#7cff4d]" /> Free to build
              </span>
            </div>
          </div>

          <motion.div
            className="relative mx-auto w-full max-w-[22rem] min-[420px]:max-w-[26rem] sm:max-w-[30rem] lg:max-w-none"
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-border/70 bg-surface-elevated/90 p-1 shadow-sm backdrop-blur-sm">
                {HOME_CV_TEMPLATES.map((tpl, i) => {
                  const on = activeIdx === i;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${on ? 'bg-foreground text-background shadow-sm' : 'text-muted hover:bg-surface hover:text-foreground'
                        }`}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tpl.accent }} />
                      <span>{tpl.label}</span>
                    </button>
                  );
                })}
              </div>
              <span className="hidden items-center gap-1 text-[11px] font-medium text-muted min-[380px]:inline-flex">
                <Layers className="h-3.5 w-3.5 text-brand" /> Live preview
              </span>
            </div>

            <div className="relative aspect-[210/288] w-full">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-3 -bottom-3 top-6 rounded-2xl bg-white/80 shadow-md ring-1 ring-black/5 dark:bg-slate-900/70"
                style={{ transform: 'rotate(-3deg)' }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-1.5 -bottom-1.5 top-3 rounded-2xl bg-white/90 shadow-lg ring-1 ring-black/5 dark:bg-slate-900/85"
                style={{ transform: 'rotate(2.2deg)' }}
              />

              <AnimatePresence mode="wait">
                <HomeCvDocument template={template} reduce={reduce} />
              </AnimatePresence>

              <motion.div
                className="absolute top-3 -right-2 z-20 flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-elevated/95 px-3 py-1.5 text-[11px] font-bold text-foreground shadow-xl backdrop-blur-md sm:-right-3"
                animate={reduce ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <CheckCircle2 className="h-3 w-3" />
                </span>
                ATS Score: 98%
              </motion.div>

              <motion.div
                className="absolute right-0 bottom-20 z-20 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xl sm:-right-3"
                animate={reduce ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 3.7, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
              >
                <Download className="h-3.5 w-3.5" />
                Instant PDF
              </motion.div>

              <motion.div
                className="absolute -bottom-2 left-2 z-20 hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 px-3 py-1 text-[10px] font-bold text-amber-950 shadow-lg min-[360px]:flex"
                animate={reduce ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              >
                <Sparkles className="h-3 w-3" />
                AI Bullet Polish
              </motion.div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-1.5" aria-hidden>
              {HOME_CV_TEMPLATES.map((tpl, i) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className="relative h-1.5 overflow-hidden rounded-full transition-all"
                  style={{ width: activeIdx === i ? 28 : 8 }}
                  aria-label={`Show ${tpl.label} template`}
                >
                  <span className="absolute inset-0 rounded-full bg-border" />
                  {activeIdx === i ? (
                    <motion.span
                      key={`cv-dot-${tpl.id}-${activeIdx}`}
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ backgroundColor: tpl.accent }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: CV_TEMPLATE_CYCLE_MS / 1000, ease: 'linear' }}
                    />
                  ) : null}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}

// ---------------------------------------------------- Job Agent promo

const AGENT_STATES = [
  { label: 'Scanning boards…', width: '28%' },
  { label: 'Tailoring CV…', width: '64%' },
  { label: 'Application lodged', width: '100%' },
] as const;

const AGENT_MATCHES = [
  {
    name: DEMO_PERSONAS.chiamaka.name,
    role: 'Financial Analyst',
    company: 'Leadway',
    score: 96,
    avatar: DEMO_PERSONAS.chiamaka.avatar,
  },
  {
    name: DEMO_PERSONAS.ibrahim.name,
    role: 'Site Electrician',
    company: 'Brightline',
    score: 93,
    avatar: DEMO_PERSONAS.ibrahim.avatar,
  },
  {
    name: DEMO_PERSONAS.funke.name,
    role: 'Admin Officer',
    company: 'Moniepoint',
    score: 91,
    avatar: DEMO_PERSONAS.funke.avatar,
  },
  {
    name: DEMO_PERSONAS.tunde.name,
    role: 'Sales Rep',
    company: 'Dangote',
    score: 89,
    avatar: DEMO_PERSONAS.tunde.avatar,
  },
  {
    name: DEMO_PERSONAS.zainab.name,
    role: 'HR Assistant',
    company: 'Flutterwave',
    score: 88,
    avatar: DEMO_PERSONAS.zainab.avatar,
  },
  {
    name: DEMO_PERSONAS.kunle.name,
    role: 'Plumber',
    company: 'Estate Ops',
    score: 86,
    avatar: DEMO_PERSONAS.kunle.avatar,
  },
] as const;

export function HomeJobAgentPromo() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [activeRow, setActiveRow] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px 0px' });

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % AGENT_STATES.length);
      setActiveRow((r) => (r + 1) % AGENT_MATCHES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const state = AGENT_STATES[step]!;
  const visibleRows = [
    AGENT_MATCHES[activeRow]!,
    AGENT_MATCHES[(activeRow + 1) % AGENT_MATCHES.length]!,
    AGENT_MATCHES[(activeRow + 2) % AGENT_MATCHES.length]!,
  ];

  return (
    <Section id="job-agent">
      <div ref={ref} className="panel-atmosphere rounded-[2rem] p-5 sm:p-8 lg:p-10">
        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-14">
          <div>
            <motion.p
              className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Bot className="h-3.5 w-3.5" />
              Autonomous apply agents
            </motion.p>
            <motion.h2
              className="display-title mt-4 text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.08] tracking-tight text-foreground"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduce ? 0 : 0.05 }}
            >
              Your agents apply while you do other things
            </motion.h2>
            <motion.p
              className="mt-4 max-w-xl text-base leading-relaxed text-foreground/75 sm:text-lg"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduce ? 0 : 0.1 }}
            >
              Set your rules once. Dealo Job Agent scans Dealo jobs and trusted boards, tailors your CV, and auto-applies
              to strong matches — including Easy Apply on roles posted through our ATS.
            </motion.p>

            <ul className="mt-6 space-y-2.5 text-sm text-foreground/90">
              {[
                'Auto-apply to Dealo Easy Apply jobs without lifting a finger',
                'Email & partner ATS adapters for many external listings',
                'Apply Copilot helps fill complex career-site forms when needed',
              ].map((item, i) => (
                <motion.li
                  key={item}
                  className="flex items-start gap-2.5"
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: reduce ? 0 : 0.14 + i * 0.06 }}
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>

            <motion.div
              className="mt-8 flex flex-col gap-3 min-[420px]:flex-row"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduce ? 0 : 0.2 }}
            >
              <Link href="/job-agent" className="btn-primary inline-flex items-center justify-center gap-2">
                Meet Job Agent
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/dashboard/job-agent" className="btn-secondary inline-flex items-center justify-center gap-2">
                Open my agent
              </Link>
            </motion.div>
          </div>

          <motion.div
            className="relative overflow-hidden rounded-3xl border border-brand/30 bg-[#062417] p-4 text-white shadow-[0_28px_70px_-30px_color-mix(in_srgb,var(--brand)_45%,transparent)] sm:p-5"
            initial={reduce ? false : { opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <div className="pointer-events-none absolute -top-16 right-0 h-48 w-48 rounded-full bg-brand/25 blur-3xl" />

            <div className="relative flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-on-brand">
                  <Bot className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#062417] bg-brand" />
                  </span>
                </span>
                <div>
                  <p className="text-sm font-bold">Dealo Job Agent</p>
                  <p className="flex items-center gap-1.5 text-xs text-brand/80">
                    <Radar className="h-3.5 w-3.5 animate-spin" />
                    Hunting while you work
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-black tracking-wide text-on-brand uppercase">
                Live
              </span>
            </div>

            <div className="relative mt-4 overflow-hidden rounded-2xl border border-brand/35 bg-black/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div className="grid grid-cols-[1.4fr_1fr_auto] border-b border-brand/25 bg-white/[0.06] text-[10px] font-bold tracking-wider text-white/50 uppercase">
                <span className="border-r border-white/10 px-3 py-2.5">Candidate</span>
                <span className="border-r border-white/10 px-3 py-2.5">Role</span>
                <span className="px-3 py-2.5">Fit</span>
              </div>

              <div className="divide-y divide-brand/15">
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleRows.map((row, i) => {
                    const live = i === 0;
                    return (
                      <motion.div
                        key={`${row.name}-${activeRow}-${i}`}
                        layout
                        initial={reduce ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -14 }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        className={`grid grid-cols-[1.4fr_1fr_auto] items-stretch ${live ? 'bg-brand/15' : 'bg-transparent'
                          }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5 border-r border-white/10 px-3 py-2.5">
                          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-brand/35">
                            <Image src={row.avatar} alt="" fill sizes="32px" className="object-cover object-top" aria-hidden />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white sm:text-sm">{row.name}</p>
                            <p className="truncate text-[10px] text-white/55">
                              {live ? state.label : 'Queued match'}
                            </p>
                          </div>
                        </div>
                        <div className="min-w-0 border-r border-white/10 px-3 py-2.5">
                          <p className="truncate text-[11px] font-medium text-white/90 sm:text-xs">{row.role}</p>
                          <p className="truncate text-[10px] text-white/45">{row.company}</p>
                        </div>
                        <div className="flex items-center px-3 py-2.5">
                          <span className="rounded-md border border-brand/35 bg-brand/15 px-2 py-0.5 font-mono text-[11px] font-bold text-brand shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                            {row.score}%
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            <div className="relative mt-4 rounded-2xl border border-brand/20 bg-black/20 p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white/90">{state.label}</span>
                <Zap className="h-3.5 w-3.5 text-brand" />
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-brand"
                  animate={{ width: state.width }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
