'use client';

import { JobAgentCta } from '@/components/marketing/job-agent-cta';
import { JobAgentDualModes } from '@/components/marketing/job-agent-dual-modes';
import { JobAgentFlow } from '@/components/marketing/job-agent-flow';
import { JobAgentHero } from '@/components/marketing/job-agent-hero';
import { JobAgentPartnerSync } from '@/components/marketing/job-agent-partner-sync';
import { JobAgentPersonas } from '@/components/marketing/job-agent-personas';
import { JobAgentStatsStrip } from '@/components/marketing/job-agent-stats';
import { JobAgentTestimonials } from '@/components/marketing/job-agent-testimonials';

export function JobAgentLanding() {
  return (
    <div className="relative isolate flex flex-col">
      <JobAgentHero />
      <JobAgentStatsStrip />
      <JobAgentDualModes />
      <JobAgentFlow />
      <JobAgentPersonas />
      <JobAgentTestimonials />
      <JobAgentPartnerSync />
      <JobAgentCta />
    </div>
  );
}
