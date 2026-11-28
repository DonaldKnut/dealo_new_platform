'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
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
import { useState, type FormEvent } from 'react';

import { useModal } from '@/components/modals/modal-context';
import { useAuthSession, isJobPartner, isStaffRole } from '@/hooks/use-auth-session';
import { ApiError } from '@/lib/api';
import {
  partnersApi,
  type ChannelBridgePlatform,
} from '@/lib/partners-api';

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

export function PartnersLanding() {
  const { open } = useModal();
  const { user } = useAuthSession();
  const canOpenHub = Boolean(user && (isJobPartner(user.roles) || isStaffRole(user.roles)));

  // Form state
  const [fullName, setFullName] = useState(user ? `${user.firstName} ${user.lastName}`.trim() : '');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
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
      {/* Dark Emerald Editorial Hero */}
      <section className="relative overflow-hidden bg-[#041b13] pt-28 pb-20 text-white sm:pt-36 sm:pb-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/4 h-[28rem] w-[28rem] rounded-full bg-[#10b981]/18 blur-[130px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-[#9dff6b]/10 blur-[120px]"
        />

        <div className="container-page relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#9dff6b]/30 bg-[#9dff6b]/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#9dff6b] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Dealo Partner Network &amp; Multi-Platform Bridge
            </span>

            <h1 className="display-title mt-6 text-[clamp(2.4rem,5.2vw,4.1rem)] leading-[1.03] text-white">
              Fair revenue share for partners.{' '}
              <span className="text-[#9dff6b]">Faster verified hires</span> for employers.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
              Employers pay one transparent Dealo fee with full verification and 90-day replacement cover.
              Verified Telegram, WhatsApp, and community job partners bridge roles into Dealo ATS—turning
              unpaid broadcasts into tracked CVs and real payouts.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              {canOpenHub ? (
                <Link
                  href="/dashboard/partner"
                  className="inline-flex items-center gap-2 rounded-full bg-[#9dff6b] px-6 py-3.5 text-sm font-bold text-[#051d14] shadow-lg transition hover:bg-[#b5ff91]"
                >
                  Open Partner Hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <a
                  href="#apply"
                  className="inline-flex items-center gap-2 rounded-full bg-[#9dff6b] px-6 py-3.5 text-sm font-bold text-[#051d14] shadow-lg transition hover:bg-[#b5ff91]"
                >
                  Apply as a Verified Partner
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => open('hire')}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                <BriefcaseBusiness className="h-4 w-4 text-[#9dff6b]" />
                Hire Staff Through Dealo
              </button>
            </div>
          </div>

          {/* 4-metric trust strip */}
          <div className="mx-auto mt-14 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Partner Fee Split', value: '15% – 35%', sub: 'Scaled fairly by work done' },
              { label: 'Employer Extra Cost', value: '₦0 extra', sub: 'Shared from Dealo’s fee' },
              { label: 'Replacement Window', value: '90 days', sub: 'Protected payout hold' },
              { label: 'Job Seeker Fees', value: 'Strictly ₦0', sub: 'Auto-blocked by Safety Gate' },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 text-center backdrop-blur-sm"
              >
                <p className="text-[11px] font-semibold tracking-wider text-white/55 uppercase">{m.label}</p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-[#9dff6b]">{m.value}</p>
                <p className="mt-1 text-xs text-white/65">{m.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Value Section: Employers vs Partners */}
      <section className="border-t border-border/80 py-18 sm:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">Built for both sides</p>
            <h2 className="display-title mt-3 text-3xl text-foreground sm:text-4xl">
              Why employers trust it—and why channel owners move to Dealo
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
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
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white dark:text-[#051d14]">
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
                    ? 'border-brand bg-[#062417] text-white shadow-xl'
                    : 'border-border bg-surface-elevated text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      tier.highlight ? 'bg-[#9dff6b] text-[#051d14]' : 'bg-brand-soft text-brand'
                    }`}
                  >
                    {tier.badge}
                  </span>
                  <span
                    className={`font-display text-3xl font-bold ${
                      tier.highlight ? 'text-[#9dff6b]' : 'text-brand'
                    }`}
                  >
                    {tier.pct}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl">{tier.name}</h3>
                <p className={`mt-2 text-xs leading-5 ${tier.highlight ? 'text-white/75' : 'text-muted'}`}>
                  {tier.summary}
                </p>

                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {tier.whoDoesWhat.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          tier.highlight ? 'text-[#9dff6b]' : 'text-brand'
                        }`}
                      />
                      <span className={tier.highlight ? 'text-white/90' : 'text-foreground'}>{line}</span>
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
        </div>
      </section>

      {/* Partner Verification & Onboarding Form */}
      <section id="apply" className="border-t border-border/80 bg-surface/40 py-18 sm:py-24">
        <div className="container-page max-w-4xl">
          <div className="rounded-3xl border border-border bg-surface-elevated p-6 shadow-lg sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">
                  Partner Trust Gate · 2-Minute Verification
                </p>
                <h2 className="display-title mt-2 text-2xl text-foreground sm:text-3xl">
                  Apply to become a verified Dealo Job Partner
                </h2>
                <p className="mt-2 max-w-xl text-sm text-muted">
                  Every partner is vetted before connecting a Telegram, WhatsApp, or webhook bridge. Once
                  approved, your account automatically unlocks the dedicated Partner Hub.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand">
                <BadgeCheck className="h-4 w-4" />
                24–48h review
              </span>
            </div>

            {submittedMsg ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center"
              >
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-[#9dff6b]" />
                <h3 className="mt-3 font-display text-xl text-foreground">Application submitted</h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">{submittedMsg}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/jobs" className="btn-secondary">
                    Browse live jobs
                  </Link>
                  <Link href="/dashboard" className="btn-primary">
                    Go to dashboard
                  </Link>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                {/* Identity & Contact */}
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                    1. Your identity &amp; contact
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-foreground">Full name *</label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Chinedu Okafor"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">Business / Brand name</label>
                      <input
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Lagos Career Hub Ltd (optional)"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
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
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">WhatsApp / Phone *</label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 803 000 0000"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                  </div>
                </div>

                {/* Channel Details */}
                <div className="border-t border-border pt-6">
                  <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                    2. Channel or community to bridge
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-foreground">Primary platform *</label>
                      <select
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value as ChannelBridgePlatform)}
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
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
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">Channel link or handle *</label>
                      <input
                        required
                        value={channelUrl}
                        onChange={(e) => setChannelUrl(e.target.value)}
                        placeholder="https://t.me/yourchannel or WhatsApp link"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">Estimated audience size</label>
                      <input
                        value={audienceSize}
                        onChange={(e) => setAudienceSize(e.target.value)}
                        placeholder="e.g. 12,000 members"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="text-xs font-semibold text-foreground">
                      Links to recent job posts (up to 10, one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={samplePostsRaw}
                      onChange={(e) => setSamplePostsRaw(e.target.value)}
                      placeholder="https://t.me/yourchannel/1042&#10;https://t.me/yourchannel/1045"
                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                    />
                  </div>
                </div>

                {/* KYC & Payout Details */}
                <div className="border-t border-border pt-6">
                  <h3 className="text-xs font-bold tracking-wider text-muted uppercase">
                    3. Verification ID &amp; payout bank details
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-foreground">ID / Registration type *</label>
                      <select
                        value={idType}
                        onChange={(e) =>
                          setIdType(e.target.value as 'NIN' | 'CAC' | 'DRIVERS_LICENSE' | 'PASSPORT')
                        }
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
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
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">Bank name *</label>
                      <input
                        required
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="e.g. GTBank, Access Bank, Kuda"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground">Account number *</label>
                      <input
                        required
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="0123456789"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-foreground">Account name *</label>
                      <input
                        required
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="Exact bank account name"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-brand"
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
                      Terms of Service (Section 7A: Partner Network &amp; Revenue Share)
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

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <Wallet className="h-4 w-4 text-brand" />
                    Monthly payouts via Paystack / bank transfer after 90-day hold
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold disabled:opacity-60"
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
        </div>
      </section>
    </div>
  );
}
