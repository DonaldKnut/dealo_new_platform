'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Globe,
  Layers,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Wallet,
  Webhook,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useModal } from '@/components/modals/modal-context';

type BridgeFeedItem = {
  id: string;
  platform: string;
  handle: string;
  icon: typeof Send;
  accent: string;
  rawSnippet: string;
  parsedRole: string;
  location: string;
  salary: string;
  applicants: number;
  safetyScore: number;
};

const BRIDGE_FEEDS: BridgeFeedItem[] = [
  {
    id: 'telegram',
    platform: 'Telegram',
    handle: '@LagosTechJobsNG · 48k members',
    icon: Send,
    accent: 'from-sky-400/20 to-cyan-500/10 text-sky-300 border-sky-400/30',
    rawSnippet: 'URGENT HIRING: Senior Accountant — Victoria Island, Lagos. ₦450k–₦600k/mo. ICAN preferred.',
    parsedRole: 'Senior Accountant',
    location: 'Victoria Island, Lagos · Onsite',
    salary: '₦450k – ₦600k / mo',
    applicants: 19,
    safetyScore: 98,
  },
  {
    id: 'whatsapp',
    platform: 'WhatsApp',
    handle: 'Abuja Careers Broadcast · 22k reach',
    icon: MessageCircle,
    accent: 'from-emerald-400/20 to-green-500/10 text-emerald-300 border-emerald-400/30',
    rawSnippet: 'Hiring: Facilities Electrician (3+ yrs). Wuse II, Abuja. ₦280k + HMO. Verified employer.',
    parsedRole: 'Facilities Electrician',
    location: 'Wuse II, Abuja · Onsite',
    salary: '₦280k / mo + HMO',
    applicants: 14,
    safetyScore: 96,
  },
  {
    id: 'social',
    platform: 'X / LinkedIn',
    handle: 'Naija Remote Talent · Verified Partner',
    icon: Globe,
    accent: 'from-violet-400/20 to-indigo-500/10 text-violet-300 border-violet-400/30',
    rawSnippet: 'Role: Customer Success Lead (Remote, Nigeria). ₦380k/mo. SaaS support experience required.',
    parsedRole: 'Customer Success Lead',
    location: 'Remote (Nigeria)',
    salary: '₦380k / mo',
    applicants: 27,
    safetyScore: 99,
  },
  {
    id: 'webhook',
    platform: 'Any Platform',
    handle: 'Custom Bot / Zapier / n8n Webhook',
    icon: Webhook,
    accent: 'from-amber-400/20 to-orange-500/10 text-amber-300 border-amber-400/30',
    rawSnippet: 'POST /partners/bridge/webhooks/generic — Operations Supervisor, Ikeja. ₦320k/mo.',
    parsedRole: 'Operations Supervisor',
    location: 'Ikeja, Lagos · Hybrid',
    salary: '₦320k / mo',
    applicants: 11,
    safetyScore: 97,
  },
];

const FAIR_TIERS = [
  {
    id: 'starter',
    name: 'Starter',
    partnerPct: 15,
    dealoPct: 85,
    workSplit: 'Partner bridges verified listings; Dealo runs full vetting, interviews & employer management.',
    exampleFee: '₦70,000',
    partnerEarns: '₦10,500',
  },
  {
    id: 'growth',
    name: 'Growth',
    partnerPct: 25,
    dealoPct: 75,
    workSplit: 'Partner supplies structured roles + curates top applicants; Dealo verifies ID, address & closes hire.',
    exampleFee: '₦70,000',
    partnerEarns: '₦17,500',
  },
  {
    id: 'pro',
    name: 'Pro',
    partnerPct: 35,
    dealoPct: 65,
    workSplit: 'Co-managed partner brings verified employer brief + pre-vetted shortlist with high 90-day retention.',
    exampleFee: '₦70,000',
    partnerEarns: '₦24,500',
  },
] as const;

export function HomePartnerNetwork() {
  const { open } = useModal();
  const reduce = useReducedMotion();
  const [feedIdx, setFeedIdx] = useState(0);
  const [tierIdx, setTierIdx] = useState(1); // Default to Growth (25%)

  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => {
      setFeedIdx((prev) => (prev + 1) % BRIDGE_FEEDS.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [reduce]);

  const activeFeed = BRIDGE_FEEDS[feedIdx]!;
  const ActiveIcon = activeFeed.icon;
  const activeTier = FAIR_TIERS[tierIdx]!;

  return (
    <section className="relative overflow-hidden border-t border-border/80 bg-[#041b13] text-white">
      {/* Ambient architectural glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#10b981]/15 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 right-1/5 h-96 w-96 rounded-full bg-[#9dff6b]/10 blur-[130px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="container-page relative z-10 py-18 sm:py-26">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          {/* Left editorial column */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#9dff6b]/25 bg-[#9dff6b]/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#9dff6b] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Partner Network · Employers &amp; Channel Operators
            </div>

            <h2 className="display-title mt-5 text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.04] text-white">
              One Dealo fee.{' '}
              <span className="text-[#9dff6b]">Wider vetted reach</span> across Telegram, WhatsApp &amp; beyond.
            </h2>

            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Employers still pay one transparent Dealo placement fee with manual verification and our{' '}
              <strong className="font-semibold text-white">90-day free replacement guarantee</strong>. Behind
              the scenes, Dealo shares a fair 15%–35% cut with verified job channels and recruiters who help
              source and curate top candidates—so every role fills faster with zero DM chaos.
            </p>

            {/* Interactive Fair-Split Meter */}
            <div className="mt-7 rounded-2xl border border-white/12 bg-white/[0.04] p-4 backdrop-blur-md sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                  Fair work-based fee split
                </p>
                <div className="inline-flex rounded-full border border-white/12 bg-black/30 p-0.5">
                  {FAIR_TIERS.map((t, i) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTierIdx(i)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        tierIdx === i
                          ? 'bg-[#9dff6b] text-[#051d14] shadow-sm'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {t.name} ({t.partnerPct}%)
                    </button>
                  ))}
                </div>
              </div>

              {/* Split bar */}
              <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="bg-[#9dff6b]"
                  animate={{ width: `${activeTier.partnerPct}%` }}
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                />
                <motion.div
                  className="bg-emerald-500/55"
                  animate={{ width: `${activeTier.dealoPct}%` }}
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#9dff6b]">
                  <span className="h-2 w-2 rounded-full bg-[#9dff6b]" />
                  Partner share: {activeTier.partnerPct}% ({activeTier.partnerEarns} on {activeTier.exampleFee} fee)
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/70">
                  <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                  Dealo vetting, ATS &amp; 90-day cover: {activeTier.dealoPct}%
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-white/65">{activeTier.workSplit}</p>
            </div>

            {/* Trust bullets */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, text: 'Every bridged post passes anti-scam & zero-fee checks' },
                { icon: Layers, text: 'All CVs land in Dealo ATS — zero WhatsApp DM clutter' },
                { icon: BadgeCheck, text: 'Employer relationship & candidate privacy stay protected' },
                { icon: Wallet, text: 'Payouts release cleanly after the 90-day replacement window' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.text} className="flex items-start gap-2.5 text-xs leading-5 text-white/80">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#9dff6b]" />
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/partners"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#9dff6b] px-6 py-3 text-sm font-bold text-[#051d14] shadow-[0_14px_34px_-12px_rgba(157,255,107,0.55)] transition hover:bg-[#b5ff91]"
              >
                Explore Partner Network
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => open('hire')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                <BriefcaseBusiness className="h-4 w-4 text-[#9dff6b]" />
                Hire verified staff
              </button>
            </div>
          </div>

          {/* Right interactive Multi-Platform Bridge Visualizer */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#07261b]/95 p-4 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.75)] sm:p-6">
              {/* Top platform switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#9dff6b] uppercase">
                    Live Channel Bridge
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">
                    Telegram · WhatsApp · X · LinkedIn · Any Webhook
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9dff6b]/30 bg-[#9dff6b]/12 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#9dff6b] uppercase">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9dff6b]" />
                  Verified Sync
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {BRIDGE_FEEDS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === feedIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFeedIdx(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-[#9dff6b]/50 bg-[#9dff6b]/15 text-[#9dff6b]'
                          : 'border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.platform}
                    </button>
                  );
                })}
              </div>

              {/* Animated bridge pipeline */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFeed.id}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 space-y-3.5"
                >
                  {/* Step 1: Incoming raw channel post */}
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border bg-gradient-to-r px-2.5 py-0.5 text-[11px] font-semibold ${activeFeed.accent}`}
                      >
                        <ActiveIcon className="h-3 w-3" />
                        {activeFeed.platform}
                      </span>
                      <span className="truncate text-[11px] text-white/55">{activeFeed.handle}</span>
                    </div>
                    <p className="mt-2.5 font-mono text-xs leading-relaxed text-white/80">
                      “{activeFeed.rawSnippet}”
                    </p>
                  </div>

                  {/* Step 2: Automated Verification Gate */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-2.5 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-200">
                      <ShieldCheck className="h-4 w-4 text-[#9dff6b]" />
                      Safety Gate Passed · {activeFeed.safetyScore}/100
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-emerald-200/80">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-[#9dff6b]" />
                        Zero applicant fees
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-[#9dff6b]" />
                        Job Agent indexed
                      </span>
                    </div>
                  </div>

                  {/* Step 3: Live Dealo ATS & Job Board Output */}
                  <div className="rounded-2xl border border-[#9dff6b]/25 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold tracking-wider text-[#9dff6b] uppercase">
                          Live on Dealo Job Board &amp; ATS
                        </p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-white">
                          {activeFeed.parsedRole}
                        </h3>
                        <p className="mt-0.5 text-xs text-white/65">{activeFeed.location}</p>
                      </div>
                      <span className="rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-xs font-semibold text-white">
                        {activeFeed.salary}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                      <div className="rounded-xl bg-black/25 px-2 py-2">
                        <p className="text-sm font-bold text-white">{activeFeed.applicants}</p>
                        <p className="text-[10px] text-white/55">CVs in ATS</p>
                      </div>
                      <div className="rounded-xl bg-black/25 px-2 py-2">
                        <p className="text-sm font-bold text-[#9dff6b]">90 days</p>
                        <p className="text-[10px] text-white/55">Replacement cover</p>
                      </div>
                      <div className="rounded-xl bg-black/25 px-2 py-2">
                        <p className="text-sm font-bold text-white">{activeTier.partnerPct}%</p>
                        <p className="text-[10px] text-white/55">Partner split</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
