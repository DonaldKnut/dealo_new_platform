'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  LoaderCircle,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Webhook,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';

import { useModal } from '@/components/modals/modal-context';
import { ModalCloseButton } from '@/components/ui/modal-close-button';
import { isJobPartner, isStaffRole, useAuthSession } from '@/hooks/use-auth-session';
import { ApiError } from '@/lib/api';
import { partnersApi, type ChannelBridgePlatform } from '@/lib/partners-api';

const PLATFORMS: Array<{
  id: ChannelBridgePlatform;
  name: string;
  subtitle: string;
  icon: typeof Send;
  detail: string;
}> = [
  {
    id: 'TELEGRAM',
    name: 'Telegram Bot & Channels',
    subtitle: 'Forward or auto-sync channel posts',
    icon: Send,
    detail: 'Connect your Telegram bot webhook or forward posts straight to Dealo. Structured roles in seconds.',
  },
  {
    id: 'WHATSAPP',
    name: 'WhatsApp Business & Groups',
    subtitle: 'Cloud API webhook or 1-paste import',
    icon: MessageCircle,
    detail: 'Bridge WhatsApp Business broadcasts or paste group vacancies—applications route back to Dealo ATS.',
  },
  {
    id: 'X_TWITTER',
    name: 'X, LinkedIn & Facebook',
    subtitle: 'Social hiring pages & communities',
    icon: Globe,
    detail: 'Paste any job announcement or link from social feeds. Anti-scam checks run automatically before review.',
  },
  {
    id: 'CUSTOM_WEBHOOK',
    name: 'Any Platform Webhook',
    subtitle: 'Zapier · Make · n8n · Custom Bots',
    icon: Webhook,
    detail: 'Every connected channel receives a signed webhook endpoint so any tool or bot can push listings cleanly.',
  },
];

const TIERS = [
  {
    name: 'Starter Partner',
    pct: '15%',
    badge: 'Channel Bridge',
    summary: 'Best for Telegram & WhatsApp channel operators bridging verified roles into Dealo.',
    whoDoesWhat: [
      'You bridge verified vacancies from your channel',
      'Dealo handles full screening, ID/address vetting & interviews',
      'Dealo manages employer relationship & 90-day replacement cover',
    ],
  },
  {
    name: 'Growth Partner',
    pct: '25%',
    badge: 'Most Popular',
    highlight: true,
    summary: 'For active partners who structure roles well and help curate strong applicants.',
    whoDoesWhat: [
      'Structured listings + active applicant curation inside Partner Hub',
      '5+ verified hires with zero scam/fee violations',
      'Priority review queue & faster publishing to Dealo Job Agent',
    ],
  },
  {
    name: 'Pro Co-Managed',
    pct: '35%',
    badge: 'Top Work Share',
    summary: 'For specialist recruiters bringing verified employer briefs and pre-vetted shortlists.',
    whoDoesWhat: [
      'You bring verified employer demand & pre-vetted candidates',
      'Joint shortlist coordination with Dealo verification ops',
      'Highest share of Dealo’s collected placement fee',
    ],
  },
];

/** Bespoke theme-responsive architectural illustration of the Multi-Platform Channel Bridge. */
function BridgeArchitectureIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="relative overflow-hidden rounded-3xl border border-brand/20 bg-surface-elevated p-5 shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--brand)_28%,transparent)] sm:p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-16 h-52 w-52 rounded-full bg-brand/12 blur-3xl"
        />

        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft/70 px-2.5 py-1 text-[10px] font-bold tracking-wider text-brand uppercase">
            <Sparkles className="h-3 w-3" />
            Live Bridge Topology
          </span>
          <span className="font-mono text-[10px] font-semibold text-muted">Zero-Fee Safety Gate · Active</span>
        </div>

        <svg
          viewBox="0 0 540 310"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
          role="img"
          aria-label="Illustration of Telegram, WhatsApp, and social channels bridging through Dealo Safety Gate into verified ATS jobs and payouts"
        >
          <defs>
            <linearGradient id="bridgeLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.25" />
              <stop offset="50%" stopColor="var(--brand)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="shieldGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Subtle architectural dot grid */}
          <pattern id="partnerDots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="var(--border)" />
          </pattern>
          <rect x="0" y="0" width="540" height="310" rx="18" fill="url(#partnerDots)" opacity="0.55" />

          {/* Connecting curved data paths: Channels -> Shield */}
          <path d="M 142 62 C 195 62, 198 152, 232 152" stroke="url(#bridgeLine)" strokeWidth="2.2" strokeDasharray="5 5" />
          <path d="M 142 152 L 232 152" stroke="url(#bridgeLine)" strokeWidth="2.4" />
          <path d="M 142 242 C 195 242, 198 152, 232 152" stroke="url(#bridgeLine)" strokeWidth="2.2" strokeDasharray="5 5" />

          {/* Connecting curved data paths: Shield -> Outputs */}
          <path d="M 318 152 C 350 152, 355 82, 386 82" stroke="url(#bridgeLine)" strokeWidth="2.2" />
          <path d="M 318 152 C 350 152, 355 222, 386 222" stroke="url(#bridgeLine)" strokeWidth="2.2" />

          {/* Left Channel Nodes */}
          {/* Telegram */}
          <g>
            <rect x="16" y="34" width="126" height="56" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
            <circle cx="40" cy="62" r="13" fill="#0ea5e9" fillOpacity="0.16" />
            <path d="M 35 62 L 45 57 L 43 67 L 39.5 64 L 35 62 Z" fill="#0ea5e9" />
            <text x="60" y="58" fill="var(--foreground)" fontSize="11.5" fontWeight="700">Telegram</text>
            <text x="60" y="73" fill="var(--muted)" fontSize="9.5">Bot &amp; Forward</text>
          </g>

          {/* WhatsApp */}
          <g>
            <rect x="16" y="124" width="126" height="56" rx="14" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.6" />
            <circle cx="40" cy="152" r="13" fill="#22c55e" fillOpacity="0.18" />
            <circle cx="40" cy="152" r="6" stroke="#16a34a" strokeWidth="2" />
            <text x="60" y="148" fill="var(--foreground)" fontSize="11.5" fontWeight="700">WhatsApp</text>
            <text x="60" y="163" fill="var(--muted)" fontSize="9.5">Cloud / Paste</text>
          </g>

          {/* Any Platform */}
          <g>
            <rect x="16" y="214" width="126" height="56" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
            <circle cx="40" cy="242" r="13" fill="var(--brand)" fillOpacity="0.16" />
            <circle cx="40" cy="242" r="4" fill="var(--brand)" />
            <text x="60" y="238" fill="var(--foreground)" fontSize="11.5" fontWeight="700">X / Webhook</text>
            <text x="60" y="253" fill="var(--muted)" fontSize="9.5">Zapier · n8n</text>
          </g>

          {/* Center Hub: Dealo Safety Gate */}
          <g>
            <rect x="232" y="96" width="86" height="112" rx="22" fill="url(#shieldGlow)" stroke="var(--brand)" strokeWidth="1.8" />
            <circle cx="275" cy="136" r="19" fill="var(--brand)" />
            <path d="M 267 136 L 273 142 L 284 130" stroke="var(--on-brand)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="275" y="172" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="800">Safety Gate</text>
            <text x="275" y="187" textAnchor="middle" fill="var(--brand)" fontSize="9" fontWeight="700">0-Fee Check</text>
          </g>

          {/* Right Output 1: Live Dealo ATS + Job Agent */}
          <g>
            <rect x="386" y="34" width="138" height="96" rx="16" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.5" />
            <rect x="400" y="48" width="66" height="16" rx="8" fill="var(--brand-soft)" />
            <text x="433" y="59" textAnchor="middle" fill="var(--brand)" fontSize="8.5" fontWeight="800">DEALO ATS</text>
            <text x="400" y="82" fill="var(--foreground)" fontSize="11.5" fontWeight="700">Verified Listing</text>
            <text x="400" y="98" fill="var(--muted)" fontSize="9.5">1-Tap CVs · Job Agent</text>
            <rect x="400" y="108" width="110" height="8" rx="4" fill="var(--border)" />
            <rect x="400" y="108" width="84" height="8" rx="4" fill="var(--brand)" />
          </g>

          {/* Right Output 2: Fair Split Payout */}
          <g>
            <rect x="386" y="174" width="138" height="96" rx="16" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
            <rect x="400" y="188" width="76" height="16" rx="8" fill="var(--brand-soft)" />
            <text x="438" y="199" textAnchor="middle" fill="var(--brand)" fontSize="8.5" fontWeight="800">90-DAY HOLD</text>
            <text x="400" y="222" fill="var(--foreground)" fontSize="11.5" fontWeight="700">15–35% Payout</text>
            <text x="400" y="238" fill="var(--muted)" fontSize="9.5">Confirmed Hire Share</text>
            <circle cx="408" cy="254" r="5" fill="var(--brand)" />
            <text x="418" y="257" fill="var(--foreground)" fontSize="9.5" fontWeight="600">Employer pays 1 fee</text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/** Bespoke architectural illustration of the 1-Fee Fair Split Model. */
function FairSplitDiagram() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface-elevated p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-brand uppercase">How the money flows</p>
          <h3 className="mt-1 font-display text-xl text-foreground">One employer fee. Fairly shared by work done.</h3>
        </div>
        <span className="rounded-full border border-brand/25 bg-brand-soft/60 px-3 py-1 text-xs font-semibold text-brand">
          Zero extra charge to employers
        </span>
      </div>

      <svg
        viewBox="0 0 760 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mt-5 h-auto w-full"
        role="img"
        aria-label="Employer pays one Dealo placement fee which splits between Dealo vetting and 90-day guarantee and the Partner 15 to 35 percent share"
      >
        {/* Box 1: Employer */}
        <rect x="8" y="26" width="190" height="96" rx="18" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
        <text x="26" y="54" fill="var(--brand)" fontSize="10" fontWeight="800">STEP 1 · EMPLOYER</text>
        <text x="26" y="77" fill="var(--foreground)" fontSize="14" fontWeight="700">1 Transparent Fee</text>
        <text x="26" y="98" fill="var(--muted)" fontSize="11">Paid to Dealo on hire</text>

        {/* Arrow 1 */}
        <path d="M 206 74 L 268 74" stroke="var(--brand)" strokeWidth="2.2" />
        <path d="M 262 68 L 270 74 L 262 80" stroke="var(--brand)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Box 2: Dealo */}
        <rect x="278" y="26" width="210" height="96" rx="18" fill="var(--brand-soft)" fillOpacity="0.45" stroke="var(--brand)" strokeWidth="1.6" />
        <text x="296" y="54" fill="var(--brand)" fontSize="10" fontWeight="800">STEP 2 · DEALO OPS</text>
        <text x="296" y="77" fill="var(--foreground)" fontSize="14" fontWeight="700">65% – 85% Retained</text>
        <text x="296" y="98" fill="var(--muted)" fontSize="11">ID, address vetting &amp; 90-day cover</text>

        {/* Arrow 2 */}
        <path d="M 496 74 L 554 74" stroke="var(--brand)" strokeWidth="2.2" />
        <path d="M 548 68 L 556 74 L 548 80" stroke="var(--brand)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Box 3: Partner */}
        <rect x="564" y="26" width="188" height="96" rx="18" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.6" />
        <text x="582" y="54" fill="var(--brand)" fontSize="10" fontWeight="800">STEP 3 · PARTNER</text>
        <text x="582" y="77" fill="var(--foreground)" fontSize="14" fontWeight="700">15% – 35% Payout</text>
        <text x="582" y="98" fill="var(--muted)" fontSize="11">Released after 90-day hold</text>
      </svg>
    </div>
  );
}

export function PartnersLanding() {
  const { open } = useModal();
  const { user } = useAuthSession();
  const canOpenHub = Boolean(user && (isJobPartner(user.roles) || isStaffRole(user.roles)));

  const [applyOpen, setApplyOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Form state
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [platform, setPlatform] = useState<ChannelBridgePlatform>('TELEGRAM');
  const [channelName, setChannelName] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [audienceSize, setAudienceSize] = useState('');
  const [samplePostsRaw, setSamplePostsRaw] = useState('');
  const [idType, setIdType] = useState<'NIN' | 'CAC' | 'DRIVERS_LICENSE' | 'PASSPORT'>('NIN');
  const [idNumber, setIdNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined' && window.location.hash === '#apply') {
      setApplyOpen(true);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || `${user.firstName} ${user.lastName}`.trim());
      setEmail((prev) => prev || user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!applyOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setApplyOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [applyOpen]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!agreedToTerms) {
      setError('Please accept the Partner Terms, zero-fee rule, and candidate ownership policy.');
      return;
    }
    setSubmitting(true);
    try {
      const samplePostUrls = samplePostsRaw
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);

      const res = await partnersApi.apply({
        fullName,
        businessName: businessName || undefined,
        email,
        phone,
        platform,
        channelName,
        channelUrl,
        audienceSize: audienceSize || undefined,
        samplePostUrls,
        idType,
        idNumber,
        bankName,
        accountNumber,
        accountName,
        agreedToTerms,
      });
      setSubmittedMsg(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit application. Please check all fields.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Theme-Responsive Editorial Hero */}
      <section className="section-atmosphere relative overflow-hidden pt-28 pb-18 sm:pt-36 sm:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-[26rem] w-[26rem] rounded-full bg-brand/12 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/5 h-72 w-72 rounded-full bg-accent/10 blur-[110px]"
        />

        <div className="container-page relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft/75 px-4 py-1.5 text-[11px] font-bold tracking-[0.14em] text-brand uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Dealo Partner Network &amp; Multi-Platform Bridge
              </span>

              <h1 className="display-title mt-5 text-[clamp(2.3rem,4.8vw,3.9rem)] leading-[1.03] text-foreground">
                Fair revenue share for partners.{' '}
                <span className="text-brand">Faster verified hires</span> for employers.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
                Employers pay one transparent Dealo fee with full verification and 90-day replacement cover.
                Verified Telegram, WhatsApp, and community job partners bridge roles into Dealo ATS—turning
                unpaid broadcasts into tracked CVs and real payouts.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {canOpenHub ? (
                  <Link href="/dashboard/partner" className="btn-primary px-6 py-3.5 text-sm">
                    Open Partner Hub
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setApplyOpen(true)}
                    className="btn-primary px-6 py-3.5 text-sm"
                  >
                    Apply as a Verified Partner
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => open('hire')}
                  className="btn-secondary px-6 py-3.5 text-sm"
                >
                  <BriefcaseBusiness className="h-4 w-4 text-brand" />
                  Hire Staff Through Dealo
                </button>
              </div>
            </div>

            <BridgeArchitectureIllustration />
          </div>

          {/* 4-metric trust strip */}
          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Partner Fee Split', value: '15% – 35%', sub: 'Scaled fairly by work done' },
              { label: 'Employer Extra Cost', value: '₦0 extra', sub: 'Shared from Dealo’s fee' },
              { label: 'Replacement Window', value: '90 days', sub: 'Protected payout hold' },
              { label: 'Job Seeker Fees', value: 'Strictly ₦0', sub: 'Auto-blocked by Safety Gate' },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-border bg-surface-elevated p-4 text-center shadow-2xs"
              >
                <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">{m.label}</p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-brand">{m.value}</p>
                <p className="mt-1 text-xs text-muted">{m.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Value Section: Employers vs Partners + Money-Flow Illustration */}
      <section className="border-t border-border/80 py-18 sm:py-24">
        <div className="container-page space-y-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">Built for both sides</p>
            <h2 className="display-title mt-3 text-3xl text-foreground sm:text-4xl">
              Why employers trust it—and why channel owners move to Dealo
            </h2>
          </div>

          <FairSplitDiagram />

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Employers Card */}
            <div className="rounded-3xl border border-border bg-surface-elevated p-6 shadow-sm sm:p-8">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-2xl text-foreground">For Employers</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Reach vetted candidates across Nigeria’s most active Telegram, WhatsApp, and specialist
                hiring communities without paying multiple agencies or drowning in unscreened DMs.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-foreground">
                {[
                  'One single Dealo fee — partner share comes out of Dealo’s margin, never added on top.',
                  'Every candidate still goes through Dealo’s ID, address, background & reference checks.',
                  'Full 90-day free replacement guarantee remains 100% intact.',
                  'Your company identity stays protected during confidential searches.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Partners Card */}
            <div className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand-soft/40 via-surface-elevated to-surface-elevated p-6 shadow-sm sm:p-8">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-on-brand">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-2xl text-foreground">For Job Partners &amp; Channels</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Keep your Telegram or WhatsApp community—just bridge your posts into Dealo. Every
                application lands in your dedicated Partner Hub with CVs attached and clear payout tracking.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-foreground">
                {[
                  'Bridge Telegram, WhatsApp, X, LinkedIn, or any custom webhook in minutes.',
                  'Zero DM chaos: applicants apply with 1-tap Dealo CVs & Job Agent matching.',
                  'Dedicated Partner Hub with CVs, coarse hiring statuses, and live payout ledger.',
                  'Earn 15%–35% of Dealo’s placement fee on every confirmed hire you source.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Platform Bridge Architecture */}
      <section className="border-t border-border/80 bg-surface/50 py-18 sm:py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">Universal Channel Bridge</p>
            <h2 className="display-title mt-3 text-3xl text-foreground sm:text-4xl">
              Connect Telegram, WhatsApp, or any platform you already post on
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted sm:text-base">
              No need to abandon your audience. Every bridged post passes through our automated anti-scam
              &amp; zero-fee safety engine and staff review before going live on Dealo’s Job Board and AI Job Agent.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORMS.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="group rounded-2xl border border-border bg-surface-elevated p-5 transition hover:border-brand/40 hover:shadow-md"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand transition group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-foreground">{p.name}</h3>
                  <p className="mt-0.5 text-xs font-medium text-brand">{p.subtitle}</p>
                  <p className="mt-2.5 text-xs leading-5 text-muted">{p.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fair Work-Based Split Tiers & Guardrails */}
      <section className="border-t border-border/80 py-18 sm:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">Fair to whoever does the work</p>
            <h2 className="display-title mt-3 text-3xl text-foreground sm:text-4xl">
              Transparent revenue share tiers
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted sm:text-base">
              Your split grows automatically as you take on more curation and bring higher-retention placements.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-3xl border p-6 sm:p-7 ${
                  tier.highlight
                    ? 'border-brand bg-brand-soft/35 text-foreground shadow-lg dark:bg-[#062417] dark:text-white'
                    : 'border-border bg-surface-elevated text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${
                      tier.highlight ? 'bg-brand text-on-brand' : 'bg-brand-soft text-brand'
                    }`}
                  >
                    {tier.badge}
                  </span>
                  <span className="font-display text-3xl font-bold text-brand">{tier.pct}</span>
                </div>

                <h3 className="mt-4 font-display text-2xl">{tier.name}</h3>
                <p className="mt-2 text-xs leading-5 text-muted">{tier.summary}</p>

                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {tier.whoDoesWhat.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Guardrails strip */}
          <div className="mt-10 grid gap-4 rounded-3xl border border-border bg-surface/60 p-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-foreground">Clear candidate ownership</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Deduplicated by email &amp; phone. Dealo-first candidates stay Dealo’s; partner-sourced
                  candidates credit the partner.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-foreground">90-day guarantee hold</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Payouts clear 90 days after the confirmed hire start date, matching Dealo’s employer
                  replacement guarantee.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-foreground">Scoped privacy &amp; zero fees</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Partners only see their own listings’ applicants and coarse statuses. Any fee-charging post
                  is auto-rejected.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Verification Gate CTA Banner (opens modal) */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-brand/30 bg-surface-elevated p-6 shadow-md sm:flex-row sm:items-center sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold tracking-wider text-brand uppercase">
                <BadgeCheck className="h-3.5 w-3.5" />
                Partner Trust Gate · 24–48h Review
              </span>
              <h3 className="display-title mt-3 text-2xl text-foreground sm:text-3xl">
                Ready to bridge your Telegram or WhatsApp job channel?
              </h3>
              <p className="mt-1.5 max-w-xl text-sm text-muted">
                Complete our 2-minute verification application. Once approved, your dedicated Partner Hub
                unlocks automatically with live webhook URLs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setApplyOpen(true)}
              className="btn-primary shrink-0 px-7 py-3.5 text-sm"
            >
              Start 2-Minute Verification
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Partner Trust Gate Verification Modal */}
      {mounted
        ? createPortal(
            <AnimatePresence>
              {applyOpen ? (
                <motion.div
                  key="partner-apply-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-[190] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
                  onMouseDown={(e) => {
                    if (e.target === e.currentTarget) setApplyOpen(false);
                  }}
                >
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Partner Verification Application"
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.97 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="flex max-h-[min(92dvh,56rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border bg-surface-elevated shadow-2xl"
                  >
                    {/* Modal Header */}
                    <div className="flex items-start justify-between gap-4 border-b border-border bg-surface/60 px-5 py-4 sm:px-7 sm:py-5">
                      <div>
                        <p className="text-[11px] font-bold tracking-[0.14em] text-brand uppercase">
                          Partner Trust Gate · 2-Minute Verification
                        </p>
                        <h2 className="display-title mt-1 text-xl text-foreground sm:text-2xl">
                          Apply to become a verified Dealo Job Partner
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                          Every partner is vetted within 24–48 hours before connecting a Telegram, WhatsApp, or webhook bridge.
                        </p>
                      </div>
                      <ModalCloseButton onClose={() => setApplyOpen(false)} />
                    </div>

                    {/* Modal Scrollable Body */}
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
                      {submittedMsg ? (
                        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
                          <CheckCircle2 className="mx-auto h-10 w-10 text-brand" />
                          <h3 className="mt-3 font-display text-xl text-foreground">Application submitted</h3>
                          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{submittedMsg}</p>
                          <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => setApplyOpen(false)}
                              className="btn-secondary"
                            >
                              Back to Partner Network
                            </button>
                            <Link href="/dashboard" className="btn-primary">
                              Go to dashboard
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                          {/* 1. Identity & Contact */}
                          <div>
                            <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                              1. Your identity &amp; contact
                            </h3>
                            <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
                              <div>
                                <label className="text-xs font-semibold text-foreground">Full name *</label>
                                <input
                                  required
                                  value={fullName}
                                  onChange={(e) => setFullName(e.target.value)}
                                  placeholder="Chinedu Okafor"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Business / Brand name</label>
                                <input
                                  value={businessName}
                                  onChange={(e) => setBusinessName(e.target.value)}
                                  placeholder="Lagos Career Hub Ltd (optional)"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Email address *</label>
                                <input
                                  type="email"
                                  required
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  placeholder="you@channel.ng"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">WhatsApp / Phone *</label>
                                <input
                                  required
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  placeholder="+234 803 000 0000"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                            </div>
                          </div>

                          {/* 2. Channel Details */}
                          <div className="border-t border-border pt-5">
                            <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                              2. Channel or community to bridge
                            </h3>
                            <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
                              <div>
                                <label className="text-xs font-semibold text-foreground">Primary platform *</label>
                                <select
                                  value={platform}
                                  onChange={(e) => setPlatform(e.target.value as ChannelBridgePlatform)}
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                >
                                  <option value="TELEGRAM">Telegram Channel / Group</option>
                                  <option value="WHATSAPP">WhatsApp Channel / Group / Broadcast</option>
                                  <option value="X_TWITTER">X (Twitter) Hiring Page</option>
                                  <option value="LINKEDIN">LinkedIn Page / Newsletter</option>
                                  <option value="FACEBOOK">Facebook Group / Page</option>
                                  <option value="WEB_LINK">Job Blog / Website</option>
                                  <option value="CUSTOM_WEBHOOK">Custom Bot / Webhook</option>
                                </select>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Channel / Community name *</label>
                                <input
                                  required
                                  value={channelName}
                                  onChange={(e) => setChannelName(e.target.value)}
                                  placeholder="e.g. Lagos Verified Jobs"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Channel link or handle *</label>
                                <input
                                  required
                                  value={channelUrl}
                                  onChange={(e) => setChannelUrl(e.target.value)}
                                  placeholder="https://t.me/yourchannel or WhatsApp link"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Estimated audience size</label>
                                <input
                                  value={audienceSize}
                                  onChange={(e) => setAudienceSize(e.target.value)}
                                  placeholder="e.g. 12,000 members"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                            </div>
                            <div className="mt-3.5">
                              <label className="text-xs font-semibold text-foreground">
                                Links to recent job posts (up to 10, one per line)
                              </label>
                              <textarea
                                rows={3}
                                value={samplePostsRaw}
                                onChange={(e) => setSamplePostsRaw(e.target.value)}
                                placeholder="https://t.me/yourchannel/1042&#10;https://t.me/yourchannel/1045"
                                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                              />
                            </div>
                          </div>

                          {/* 3. KYC & Payout */}
                          <div className="border-t border-border pt-5">
                            <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                              3. Verification ID &amp; payout bank details
                            </h3>
                            <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
                              <div>
                                <label className="text-xs font-semibold text-foreground">ID / Registration type *</label>
                                <select
                                  value={idType}
                                  onChange={(e) =>
                                    setIdType(e.target.value as 'NIN' | 'CAC' | 'DRIVERS_LICENSE' | 'PASSPORT')
                                  }
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                >
                                  <option value="NIN">NIN (National Identification Number)</option>
                                  <option value="CAC">CAC Business Registration</option>
                                  <option value="DRIVERS_LICENSE">Driver’s License</option>
                                  <option value="PASSPORT">International Passport</option>
                                </select>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">ID / RC number *</label>
                                <input
                                  required
                                  value={idNumber}
                                  onChange={(e) => setIdNumber(e.target.value)}
                                  placeholder="Enter NIN or RC number"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Bank name *</label>
                                <input
                                  required
                                  value={bankName}
                                  onChange={(e) => setBankName(e.target.value)}
                                  placeholder="e.g. GTBank, Access Bank, Kuda"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground">Account number *</label>
                                <input
                                  required
                                  value={accountNumber}
                                  onChange={(e) => setAccountNumber(e.target.value)}
                                  placeholder="0123456789"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-foreground">Account name *</label>
                                <input
                                  required
                                  value={accountName}
                                  onChange={(e) => setAccountName(e.target.value)}
                                  placeholder="Exact bank account name"
                                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Agreement */}
                          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-surface/60 p-4 text-xs leading-5 text-muted">
                            <input
                              type="checkbox"
                              checked={agreedToTerms}
                              onChange={(e) => setAgreedToTerms(e.target.checked)}
                              className="mt-1 h-4 w-4 accent-brand"
                            />
                            <span>
                              I confirm that my channel never charges job seekers fees, and I agree to Dealo’s{' '}
                              <Link href="/terms" className="font-semibold text-brand underline">
                                Terms of Service (Section 7A)
                              </Link>{' '}
                              and{' '}
                              <Link href="/privacy" className="font-semibold text-brand underline">
                                Privacy Policy
                              </Link>
                              , including candidate attribution, 90-day replacement hold, and non-circumvention rules.
                            </span>
                          </label>

                          {error ? (
                            <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
                              {error}
                            </p>
                          ) : null}

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                            <p className="flex items-center gap-1.5 text-xs text-muted">
                              <Wallet className="h-4 w-4 text-brand" />
                              Monthly Paystack / bank payouts after 90-day hold
                            </p>
                            <button
                              type="submit"
                              disabled={submitting}
                              className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-sm disabled:opacity-60"
                            >
                              {submitting ? (
                                <>
                                  <LoaderCircle className="h-4 w-4 animate-spin" />
                                  Submitting…
                                </>
                              ) : (
                                <>
                                  Submit partner application
                                  <ArrowRight className="h-4 w-4" />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </div>
  );
}
