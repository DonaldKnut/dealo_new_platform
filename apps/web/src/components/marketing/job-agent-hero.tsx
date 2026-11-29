'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Filter,
  MapPin,
  Pause,
  Play,
  Radar,
  Sparkles,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { DEMO_PERSONAS } from '@/lib/demo-avatars';

import { MarketingPill } from './marketing-pill';

interface MockJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  matchScore: number;
  mode: 'AUTO' | 'ASSIST';
  tags: string[];
}

const MOCK_JOBS: MockJob[] = [
  {
    id: 'j1',
    title: 'Senior Financial Analyst',
    company: 'Leadway Assurance',
    location: 'Victoria Island, Lagos',
    salary: '₦600k – ₦850k/mo',
    matchScore: 96,
    mode: 'AUTO',
    tags: ['ICAN / ACCA', 'Financial Modeling', 'Hybrid'],
  },
  {
    id: 'j2',
    title: 'Customer Operations Specialist',
    company: 'Moniepoint',
    location: 'Remote · Nigeria',
    salary: '₦400k – ₦550k/mo',
    matchScore: 92,
    mode: 'AUTO',
    tags: ['Zendesk', 'SLA Mgmt', 'Full-time'],
  },
  {
    id: 'j3',
    title: 'Logistics & Supply Officer',
    company: 'Dangote Group',
    location: 'Ikeja, Lagos',
    salary: '₦450k – ₦650k/mo',
    matchScore: 89,
    mode: 'ASSIST',
    tags: ['SAP ERP', 'Inventory', 'On-site'],
  },
  {
    id: 'j4',
    title: 'Compliance & Tax Officer',
    company: 'Flutterwave',
    location: 'Lekki, Lagos / Remote',
    salary: '₦700k – ₦950k/mo',
    matchScore: 94,
    mode: 'AUTO',
    tags: ['FIRS Compliance', 'Auditing', 'Fintech'],
  },
];

export function JobAgentHero() {
  const reduceMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [scanState, setScanState] = useState<'hunting' | 'tailoring' | 'submitted'>('submitted');

  useEffect(() => {
    if (reduceMotion || isPaused) return;

    const interval = window.setInterval(() => {
      setScanState('hunting');
      window.setTimeout(() => setScanState('tailoring'), 1000);
      window.setTimeout(() => {
        setScanState('submitted');
        setActiveIdx((prev) => (prev + 1) % MOCK_JOBS.length);
      }, 2200);
    }, 5500);

    return () => window.clearInterval(interval);
  }, [reduceMotion, isPaused]);

  const activeJob = MOCK_JOBS[activeIdx];

  return (
    <section className="section-atmosphere relative overflow-hidden pt-24 pb-14 min-[360px]:pt-28 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <div className="container-page relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          {/* Left Column: Headline & Value Prop */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-center text-center lg:items-start lg:text-left"
          >
            <MarketingPill icon={Sparkles} className="border-emerald-600/30 bg-emerald-50 text-emerald-700 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]">
              Autonomous AI Job Hunter
            </MarketingPill>

            <h1 className="display-title mt-4 text-[2.1rem] leading-[1.08] text-foreground min-[360px]:text-4xl sm:text-5xl lg:text-[3.6rem]">
              Your job search, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent dark:from-[#7cff4d] dark:via-emerald-400 dark:to-teal-300">
                running on autopilot.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base sm:leading-relaxed lg:text-lg">
              Dealo Job Agent scans verified Nigerian corporate and remote job boards 24/7. It auto-applies to your best matches and pre-fills complex career forms — while you sleep.
            </p>

            {/* Key Value Prop Checkmarks */}
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-foreground sm:text-sm lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-[#7cff4d]" />
                Zero scam / fee-demanding roles
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-[#7cff4d]" />
                Tailored CV per application
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-[#7cff4d]" />
                Lagos, Abuja & Global Remote
              </span>
            </div>

            {/* CTA Buttons */}
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/dashboard/job-agent"
                className="btn-primary group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg shadow-emerald-600/20 sm:h-13 sm:text-base"
              >
                <Radar className="h-4 w-4 transition group-hover:rotate-45" />
                Start My Job Agent Free
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>

              <a
                href="#how-it-works"
                className="btn-secondary inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold sm:h-13 sm:text-base"
              >
                See How It Works
              </a>
            </div>

            {/* Social Trust Micro-Bar */}
            <div className="mt-8 flex items-center gap-3 text-xs text-muted">
              <div className="flex -space-x-2">
                {[
                  DEMO_PERSONAS.adaeze,
                  DEMO_PERSONAS.tunde,
                  DEMO_PERSONAS.zainab,
                  DEMO_PERSONAS.chiamaka,
                ].map((person) => (
                  <span
                    key={person.name}
                    className="relative inline-flex h-7 w-7 overflow-hidden rounded-full ring-2 ring-background"
                  >
                    <Image
                      src={person.avatar}
                      alt={person.name}
                      fill
                      sizes="28px"
                      className="object-cover object-top"
                    />
                  </span>
                ))}
              </div>
              <p>
                <strong className="text-foreground">1,400+ candidates</strong> received interview invites this month
              </p>
            </div>
          </motion.div>

          {/* Right Column: Live Radar Simulation Dashboard Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="relative"
          >
            <div className="relative rounded-2xl border-2 border-[#0f766e]/25 bg-[#f8fffc] p-4 shadow-[0_20px_50px_-24px_rgba(15,118,110,0.45)] dark:border-[#7cff4d]/35 dark:bg-[#0a1610] min-[360px]:p-5 sm:rounded-3xl sm:p-6">
              {/* Header Bar */}
              <div className="flex items-center justify-between gap-3 border-b-2 border-[#0f766e]/15 pb-4 dark:border-[#7cff4d]/20">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0f766e] text-white shadow-md dark:bg-[#7cff4d] dark:text-[#071f14]">
                    <Bot className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#f8fffc] bg-emerald-500 dark:border-[#0a1610]" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-[15px] font-bold tracking-tight text-[#06241f] dark:text-[#eaffdf] sm:text-base">
                        Dealo Autonomous Agent
                      </p>
                      <span className="rounded-full bg-[#0f766e] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white dark:bg-[#7cff4d] dark:text-[#071f14]">
                        Live
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#0f766e] dark:text-[#9dff6b]">
                      <Radar className="h-3.5 w-3.5 shrink-0 animate-spin" />
                      <span className="truncate">Searching 3,420+ Nigerian &amp; Global listings</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-[#0f766e]/25 bg-white px-2.5 py-1.5 text-xs font-bold text-[#06241f] transition hover:border-[#0f766e] hover:bg-[#0f766e]/5 dark:border-[#7cff4d]/30 dark:bg-[#123825] dark:text-[#eaffdf] dark:hover:border-[#7cff4d]"
                  title={isPaused ? 'Resume live simulation' : 'Pause simulation'}
                >
                  {isPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-[#0f766e] dark:text-[#7cff4d]" />
                      <span className="hidden min-[400px]:inline">Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span className="hidden min-[400px]:inline">Pause</span>
                    </>
                  )}
                </button>
              </div>

              {/* Filter Criteria */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0f766e] px-2 py-1 text-[11px] font-bold text-white dark:bg-[#7cff4d] dark:text-[#071f14]">
                  <Filter className="h-3 w-3" />
                  Rules
                </span>
                <span className="rounded-md border border-[#0f766e]/20 bg-white px-2 py-1 text-[11px] font-semibold text-[#0b1f1e] dark:border-[#7cff4d]/25 dark:bg-[#123825] dark:text-[#eaffdf]">
                  Lagos · Abuja · Remote
                </span>
                <span className="rounded-md border border-[#0f766e]/20 bg-white px-2 py-1 text-[11px] font-semibold text-[#0b1f1e] dark:border-[#7cff4d]/25 dark:bg-[#123825] dark:text-[#eaffdf]">
                  Min ₦400k/mo
                </span>
                <span className="rounded-md border-2 border-[#0f766e] bg-[#0f766e]/10 px-2 py-1 text-[11px] font-black text-[#0d5f59] dark:border-[#7cff4d] dark:bg-[#7cff4d]/15 dark:text-[#7cff4d]">
                  Fit ≥ 85%
                </span>
              </div>

              {/* Active Match Featured Card */}
              <div className="mt-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeJob.id}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.35 }}
                    className="rounded-2xl border-2 border-[#0f766e]/30 bg-white p-4 shadow-sm dark:border-[#7cff4d]/30 dark:bg-[#0f2418]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0f766e] text-xs font-black text-white dark:bg-[#7cff4d] dark:text-[#071f14]">
                          {activeJob.company.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-display text-[15px] font-bold leading-snug text-[#06241f] dark:text-[#eaffdf] sm:text-base">
                            {activeJob.title}
                          </h4>
                          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-[#3d5c57] dark:text-[#b7d4b4]">
                            <span className="inline-flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5 text-[#0f766e] dark:text-[#7cff4d]" />
                              {activeJob.company}
                            </span>
                            <span className="text-[#0f766e]/40 dark:text-[#7cff4d]/40">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#0f766e] dark:text-[#7cff4d]" />
                              {activeJob.location}
                            </span>
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0f766e] px-2.5 py-1 text-xs font-black text-white dark:bg-[#7cff4d] dark:text-[#071f14]">
                        <Sparkles className="h-3 w-3" />
                        {activeJob.matchScore}%
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#0f766e]/10 pt-3 dark:border-[#7cff4d]/15">
                      <span className="text-sm font-bold text-[#06241f] dark:text-[#eaffdf]">{activeJob.salary}</span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#0f766e]/10 px-2 py-1 text-[11px] font-bold text-[#0d5f59] dark:bg-[#7cff4d]/15 dark:text-[#7cff4d]">
                        <Zap className="h-3.5 w-3.5" />
                        {activeJob.mode === 'AUTO' ? 'Auto-Sent via Partner ATS' : 'Assisted 60-Sec Fill'}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {activeJob.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-[#0f766e]/20 bg-[#f4faf9] px-2 py-1 text-[11px] font-semibold text-[#0b1f1e] dark:border-[#7cff4d]/25 dark:bg-[#123825] dark:text-[#eaffdf]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3.5 rounded-xl border-2 border-[#0f766e]/20 bg-[#f4faf9] p-3 dark:border-[#7cff4d]/25 dark:bg-[#123825]">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#06241f] dark:text-[#eaffdf]">
                          {scanState === 'hunting' && 'Matching requirements…'}
                          {scanState === 'tailoring' && 'Auto-tailoring CV bullets…'}
                          {scanState === 'submitted' && 'Application successfully lodged'}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-bold text-[#0f766e] dark:text-[#9dff6b]">Just now</span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#0f766e]/15 dark:bg-[#7cff4d]/20">
                        <motion.div
                          className="h-full rounded-full bg-[#0f766e] dark:bg-[#7cff4d]"
                          initial={{ width: '15%' }}
                          animate={{
                            width: scanState === 'hunting' ? '35%' : scanState === 'tailoring' ? '75%' : '100%',
                          }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#0f766e] dark:text-[#7cff4d]">
                  Recently Auto-Submitted Today
                </p>
                {MOCK_JOBS.filter((_, i) => i !== activeIdx)
                  .slice(0, 2)
                  .map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#0f766e]/20 bg-white px-3 py-2.5 dark:border-[#7cff4d]/20 dark:bg-[#0f2418]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0f766e] dark:text-[#7cff4d]" />
                        <span className="truncate text-xs font-bold text-[#06241f] dark:text-[#eaffdf]">{job.title}</span>
                        <span className="hidden truncate text-xs font-semibold text-[#3d5c57] min-[420px]:inline dark:text-[#b7d4b4]">
                          · {job.company}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#0f766e]/10 px-1.5 py-0.5 font-mono text-[11px] font-black text-[#0d5f59] dark:bg-[#7cff4d]/15 dark:text-[#7cff4d]">
                        {job.matchScore}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
