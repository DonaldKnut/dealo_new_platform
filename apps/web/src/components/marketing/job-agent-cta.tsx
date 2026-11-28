'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Check, FileText, Radar, Sparkles } from 'lucide-react';
import Link from 'next/link';

import { MarketingPill } from './marketing-pill';
import { MarketingSection } from './marketing-section';
import { Reveal } from './reveal';

export function JobAgentCta() {
  return (
    <MarketingSection pad="tight" tone="soft" className="pb-20 sm:pb-28">
      <Reveal>
        <motion.div
          className="panel-atmosphere relative rounded-[2rem] px-6 py-12 sm:rounded-[2.5rem] sm:px-12 sm:py-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
        >
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <MarketingPill icon={Sparkles} className="border-brand/40">
              Free To Get Started
            </MarketingPill>

            <h2 className="display-title mt-4 text-2xl font-bold leading-tight text-foreground min-[360px]:text-3xl sm:text-4xl lg:text-5xl">
              Ready to let your agent hunt while you sleep?
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Attach your CV, choose your dream cities and roles, and switch it on. Wake up to real interview invites from
              verified employers.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-foreground/80 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand" /> 100% Free early access
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand" /> No credit card needed
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand" /> Pause or adjust anytime
              </span>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                href="/dashboard/job-agent"
                className="btn-primary group inline-flex h-12 items-center justify-center gap-2 px-6 text-sm shadow-lg shadow-brand/25 sm:h-13 sm:text-base"
              >
                <Radar className="h-4 w-4 transition group-hover:rotate-45" />
                Start My Job Agent Free
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4 border-t border-border/70 pt-6 text-xs text-muted">
              <span>Explore companion tools:</span>
              <Link
                href="/resume-builder"
                className="inline-flex items-center gap-1 text-foreground underline-offset-2 transition hover:text-brand hover:underline"
              >
                <FileText className="h-3.5 w-3.5" /> Free CV Builder
              </Link>
              <span>·</span>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1 text-foreground underline-offset-2 transition hover:text-brand hover:underline"
              >
                <Briefcase className="h-3.5 w-3.5" /> Browse Job Board
              </Link>
            </div>
          </div>
        </motion.div>
      </Reveal>
    </MarketingSection>
  );
}
