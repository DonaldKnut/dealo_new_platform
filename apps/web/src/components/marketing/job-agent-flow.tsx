'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  PauseCircle,
  Radar,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { MarketingPill } from './marketing-pill';
import { MarketingSection } from './marketing-section';
import { Reveal } from './reveal';

const STEPS = [
  {
    num: '01',
    icon: FileText,
    title: 'Attach or Build Your CV',
    body: 'Upload your current resume or create an ATS-friendly CV in 2 minutes with our built-in builder. Our engine extracts your core competencies, achievements, and salary expectations.',
    highlight: 'Instant AI Experience Parsing',
    accent: 'from-emerald-500 to-teal-600',
    text: 'text-emerald-700 dark:text-[#7cff4d]',
    bg: 'bg-emerald-500/10',
  },
  {
    num: '02',
    icon: Sliders,
    title: 'Set Your Custom Guardrails',
    body: 'Choose exact target roles, locations (Lagos, Abuja, Port Harcourt, or 100% Remote), minimum compensation, and maximum daily applications. You remain 100% in control.',
    highlight: 'Precise Location & Salary Filters',
    accent: 'from-sky-500 to-cyan-600',
    text: 'text-sky-700 dark:text-sky-400',
    bg: 'bg-sky-500/10',
  },
  {
    num: '03',
    icon: Radar,
    title: 'Agent Hunts & Applies 24/7',
    body: 'Your agent monitors thousands of verified Nigerian corporate boards and remote openings around the clock. Whenever a 85%+ fit role goes live, it tailors keywords and submits your application.',
    highlight: 'Overnight Autonomous Submissions',
    accent: 'from-violet-500 to-purple-600',
    text: 'text-violet-700 dark:text-violet-400',
    bg: 'bg-violet-500/10',
  },
  {
    num: '04',
    icon: Bell,
    title: 'Receive Direct Interview Alerts',
    body: 'No endless refresh cycles. When an employer shortlists your profile or requests an interview, you receive an immediate alert via email and WhatsApp to choose your interview slot.',
    highlight: 'Direct Employer Connection',
    accent: 'from-amber-500 to-orange-600',
    text: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-500/10',
  },
] as const;

const SAFETY_PILLS = [
  { icon: ShieldCheck, text: 'Zero fake jobs or fee-demanding interview scams' },
  { icon: Lock, text: 'Strict data privacy — never shared with third-party ad brokers' },
  { icon: Sliders, text: 'Custom daily application limits to maintain quality' },
  { icon: PauseCircle, text: 'One-tap pause or resume anytime you want' },
];

export function JobAgentFlow() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <MarketingSection id="process" tone="soft">
      <Reveal>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <MarketingPill icon={Radar}>How It Works</MarketingPill>
            <h2 className="display-title mt-3 text-2xl text-foreground min-[360px]:text-3xl sm:text-4xl lg:text-5xl">
              From zero effort to interview invitations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Set up once in under 3 minutes, then let your autonomous agent do the heavy lifting.
            </p>
          </div>
          <Link href="/dashboard/job-agent" className="btn-primary shrink-0 self-start md:self-end">
            Start My Setup
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>

      {/* 4 Progressive Cards Grid */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isSelected = activeStep === idx;
          return (
            <Reveal key={step.num} delay={idx * 0.08} className="h-full">
              <div
                onClick={() => setActiveStep(idx)}
                className={`group relative flex h-full cursor-pointer flex-col justify-between rounded-3xl p-5 transition-all sm:p-6 ${
                  isSelected
                    ? 'panel-atmosphere border-brand/50 shadow-lg ring-1 ring-brand/20'
                    : 'border border-border/80 bg-surface-elevated/80 hover:border-brand/35 dark:bg-[#0c1410]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black tracking-widest text-emerald-600 dark:text-[#7cff4d]">
                      STEP {step.num}
                    </span>
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${step.bg} ${step.text} transition-transform group-hover:scale-110`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-bold text-foreground sm:text-lg">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted sm:text-[13px]">
                    {step.body}
                  </p>
                </div>

                <div className="mt-5 border-t border-border/60 pt-3.5">
                  <span className={`text-[11px] font-bold ${step.text}`}>
                    ✓ {step.highlight}
                  </span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* Trust & Safety Guarantees Strip */}
      <div className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {SAFETY_PILLS.map((pill, idx) => {
          const Icon = pill.icon;
          return (
            <div
              key={idx}
              className="flex items-center gap-2.5 rounded-2xl border border-brand/25 bg-brand/5 p-3 text-xs font-medium text-foreground"
            >
              <Icon className="h-4 w-4 shrink-0 text-brand" />
              <span>{pill.text}</span>
            </div>
          );
        })}
      </div>
    </MarketingSection>
  );
}
