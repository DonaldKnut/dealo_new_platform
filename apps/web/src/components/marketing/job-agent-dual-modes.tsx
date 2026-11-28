'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  Laptop,
  Layers,
  MousePointerClick,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

import { MarketingPill } from './marketing-pill';
import { MarketingSection } from './marketing-section';
import { Reveal } from './reveal';

export function JobAgentDualModes() {
  return (
    <MarketingSection id="how-it-works" tone="plain">
      <Reveal>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <MarketingPill icon={Layers} className="border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:border-[#7cff4d]/30 dark:bg-[#7cff4d]/10 dark:text-[#7cff4d]">
              Dual Application Engine
            </MarketingPill>
            <h2 className="display-title mt-3 text-2xl text-foreground min-[360px]:text-3xl sm:text-4xl lg:text-5xl">
              Two ways it lands you interviews
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Different employers use different hiring systems. Dealo handles both with precision.
            </p>
          </div>
          <Link
            href="/dashboard/job-agent"
            className="btn-primary shrink-0 self-start md:self-end"
          >
            Configure My Modes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
        {/* Mode 1: Auto-Apply Mode */}
        <Reveal delay={0.1}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="panel-atmosphere group relative flex h-full flex-col rounded-3xl p-6 transition hover:border-brand/45 sm:p-8"
          >
            <div className="relative z-10 flex h-full flex-col">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20">
                <Send className="h-6 w-6" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
                <Sparkles className="h-3 w-3" />
                Zero Clicks Needed
              </span>
            </div>

            <h3 className="mt-5 font-display text-xl font-bold text-foreground sm:text-2xl">
              1. Direct Auto-Apply
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              For Dealo partner employers, direct careers boards, and Easy Apply links. The moment an approved role opens, your agent sends your tailored CV directly into their hiring inbox.
            </p>

            {/* Feature Checklist */}
            <ul className="mt-6 space-y-3 border-t border-border/70 pt-5 text-xs text-foreground sm:text-sm">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span><strong>Instant Submissions:</strong> Applied within minutes of job posting, beating hundreds in the queue.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span><strong>Keyword Optimization:</strong> CV highlights are prioritized based on the employer&apos;s specific must-haves.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span><strong>Strict Safety Limits:</strong> You configure your daily max (e.g. 3 to 10 applications per day).</span>
              </li>
            </ul>

            <div className="mt-auto pt-6">
              <div className="rounded-xl border border-border/80 bg-background/50 p-3 text-[11px] font-medium text-muted">
                <span className="font-semibold text-foreground">Active for:</span> Dealo Partner Companies, Career Sites, In-house Recruiter Channels.
              </div>
            </div>
            </div>
          </motion.div>
        </Reveal>

        {/* Mode 2: 60-Second Assist Mode */}
        <Reveal delay={0.2}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="panel-atmosphere group relative flex h-full flex-col rounded-3xl p-6 transition hover:border-brand/45 sm:p-8"
          >
            <div className="relative z-10 flex h-full flex-col">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20">
                <MousePointerClick className="h-6 w-6" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
                <Clock className="h-3 w-3" />
                Under 60 Seconds
              </span>
            </div>

            <h3 className="mt-5 font-display text-xl font-bold text-foreground sm:text-2xl">
              2. One-Click Assist Mode
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              For heavy enterprise career portals (Workday, Taleo, SuccessFactors, BambooHR, Greenhouse). No more spending 45 tedious minutes manually retyping education and work history.
            </p>

            <ul className="mt-6 space-y-3 border-t border-border/70 pt-5 text-xs text-foreground sm:text-sm">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span><strong>Instant Form Autofill:</strong> Dealo Assist automatically fills personal bio, phone, education, dates, and CV upload.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span><strong>Smart Questionnaire Helper:</strong> Generates suggested answers to open-ended application questions.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span><strong>Human Final Call:</strong> You review the pre-filled fields on the real employer portal and tap &quot;Submit&quot;.</span>
              </li>
            </ul>

            <div className="mt-auto pt-6">
              <div className="rounded-xl border border-border/80 bg-background/50 p-3 text-[11px] font-medium text-muted">
                <span className="font-semibold text-foreground">Active for:</span> Workday, Taleo, Greenhouse, BambooHR, Lever, SAP.
              </div>
            </div>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </MarketingSection>
  );
}
