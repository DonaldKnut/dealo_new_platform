'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  KeyRound,
  Plug,
  Terminal,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { MarketingPill } from './marketing-pill';
import { MarketingSection } from './marketing-section';
import { Reveal } from './reveal';

const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(/\/api\/v1\/?$/, '');

const SAMPLE_CURL = `curl -X PUT ${API_ORIGIN}/api/v1/ats-api/jobs/sync \\
  -H "Authorization: Bearer dk_live_…" \\
  -H "Content-Type: application/json" \\
  -d '{
    "jobs": [{
      "externalId": "job-4821",
      "title": "Senior Accountant",
      "location": "Victoria Island, Lagos",
      "employmentType": "FULL_TIME",
      "mustHaves": ["5+ yrs experience", "ICAN / ACCA"],
      "salaryRange": "₦500k - ₦750k/mo"
    }]
  }'`;

const SAMPLE_WEBHOOK = `{
  "event": "candidate.matched",
  "jobId": "job-4821",
  "candidate": {
    "name": "Amaka O.",
    "matchScore": 94,
    "experience": "6 yrs",
    "verified": true,
    "cvUrl": "https://dealo.ng/cv/amaka-o.pdf"
  }
}`;

export function JobAgentPartnerSync() {
  const [tab, setTab] = useState<'sync' | 'webhook'>('sync');

  return (
    <MarketingSection id="partners" tone="plain">
      <div className="panel-atmosphere rounded-3xl p-5 min-[360px]:p-7 sm:p-10 lg:p-12">
        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          {/* Left Description Column */}
          <Reveal>
            <div className="min-w-0">
              <MarketingPill icon={Plug}>Hiring Companies & ATS Partners</MarketingPill>
              <h2 className="display-title mt-3 text-2xl text-foreground min-[360px]:text-3xl sm:text-4xl">
                Feed your openings directly to our Job Agent
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Are you an employer, job board, or ATS platform? Sync your active job openings with Dealo via our REST API. Our agents will auto-match and deliver qualified Nigerian talent straight into your pipeline.
              </p>

              <ul className="mt-6 space-y-2.5 text-xs text-foreground sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span><strong>Zero Scraping Lag:</strong> Openings go live to active candidate agents within seconds.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span><strong>Pre-Screened Candidates:</strong> You only receive applicants that pass your exact score thresholds.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span><strong>Real-time Webhook Callbacks:</strong> Get notified when top candidates are matched and dispatched.</span>
                </li>
              </ul>

              <div className="mt-8 flex flex-col gap-3 min-[360px]:flex-row min-[360px]:items-center">
                <Link href="/developers/job-agent" className="btn-primary justify-center">
                  <KeyRound className="h-4 w-4" />
                  Get Developer Keys
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`${API_ORIGIN}/api/docs`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary justify-center"
                >
                  <BookOpen className="h-4 w-4" />
                  API Documentation
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right Code Showcase Column */}
          <Reveal delay={0.15}>
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#07120c] shadow-2xl">
              {/* Tab Header Bar */}
              <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/40 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <div className="ml-3 flex gap-1 rounded-lg bg-black/40 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setTab('sync')}
                      className={`rounded px-2 py-0.5 font-mono font-medium transition ${
                        tab === 'sync' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      PUT /jobs/sync
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('webhook')}
                      className={`rounded px-2 py-0.5 font-mono font-medium transition ${
                        tab === 'webhook' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      webhook.payload
                    </button>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-zinc-500">v1.2</span>
              </div>

              {/* Code Snippet Pre */}
              <pre className="max-h-84 overflow-x-auto p-4 text-[11.5px] leading-relaxed text-[#cbf8d9] sm:text-xs">
                <code>{tab === 'sync' ? SAMPLE_CURL : SAMPLE_WEBHOOK}</code>
              </pre>
            </div>
          </Reveal>
        </div>
      </div>
    </MarketingSection>
  );
}
