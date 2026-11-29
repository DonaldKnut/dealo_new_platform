'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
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
import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { z } from 'zod';

import { useLocale } from '@/components/i18n/locale-context';
import type { Locale } from '@/components/i18n/dictionaries';
import { useModal } from '@/components/modals/modal-context';
import { CacRegistrationCallout } from '@/components/shared/cac-registration-callout';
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

const EMPLOYER_BENEFITS = [
  {
    icon: Wallet,
    title: 'One single Dealo fee',
    desc: 'Partner share comes out of Dealo’s margin—never added on top of your invoice.',
  },
  {
    icon: ShieldCheck,
    title: 'Full 6-point field verification',
    desc: 'Every candidate still passes ID, physical home address, medical & guarantor checks.',
  },
  {
    icon: Clock,
    title: '90-day free replacement intact',
    desc: 'If a hire doesn’t work out within 90 days, Dealo replaces them at zero extra cost.',
  },
  {
    icon: Lock,
    title: 'Confidential company protection',
    desc: 'Your brand identity stays shielded behind Dealo during sensitive executive or team searches.',
  },
];

const PARTNER_BENEFITS = [
  {
    icon: Webhook,
    title: 'Multi-platform bridge in minutes',
    desc: 'Connect Telegram, WhatsApp, X, LinkedIn, or any custom webhook without leaving your audience.',
  },
  {
    icon: Layers,
    title: 'Zero DM chaos',
    desc: 'Applicants apply with 1-tap Dealo CVs & Job Agent matching—every CV lands neatly in one place.',
  },
  {
    icon: FileCheck2,
    title: 'Dedicated Partner Hub',
    desc: 'Track CVs, coarse hiring progress (Applied → Hired), and your live 90-day payout ledger.',
  },
  {
    icon: Sparkles,
    title: 'Fair 15%–35% placement share',
    desc: 'Earn a transparent cut of Dealo’s placement fee on every confirmed hire you source.',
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

          <pattern id="partnerDots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="var(--border)" />
          </pattern>
          <rect x="0" y="0" width="540" height="310" rx="18" fill="url(#partnerDots)" opacity="0.55" />

          <path d="M 142 62 C 195 62, 198 152, 232 152" stroke="url(#bridgeLine)" strokeWidth="2.2" strokeDasharray="5 5" />
          <path d="M 142 152 L 232 152" stroke="url(#bridgeLine)" strokeWidth="2.4" />
          <path d="M 142 242 C 195 242, 198 152, 232 152" stroke="url(#bridgeLine)" strokeWidth="2.2" strokeDasharray="5 5" />

          <path d="M 318 152 C 350 152, 355 82, 386 82" stroke="url(#bridgeLine)" strokeWidth="2.2" />
          <path d="M 318 152 C 350 152, 355 222, 386 222" stroke="url(#bridgeLine)" strokeWidth="2.2" />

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

          {/* Right Output 1 */}
          <g>
            <rect x="386" y="34" width="138" height="96" rx="16" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.5" />
            <rect x="400" y="48" width="66" height="16" rx="8" fill="var(--brand-soft)" />
            <text x="433" y="59" textAnchor="middle" fill="var(--brand)" fontSize="8.5" fontWeight="800">DEALO ATS</text>
            <text x="400" y="82" fill="var(--foreground)" fontSize="11.5" fontWeight="700">Verified Listing</text>
            <text x="400" y="98" fill="var(--muted)" fontSize="9.5">1-Tap CVs · Job Agent</text>
            <rect x="400" y="108" width="110" height="8" rx="4" fill="var(--border)" />
            <rect x="400" y="108" width="84" height="8" rx="4" fill="var(--brand)" />
          </g>

          {/* Right Output 2 */}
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

/** Animated, ultra-premium 3-Step Money Flow Showcase. */
function FairSplitDiagram() {
  const reduce = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setActiveStep((s) => (s + 1) % 3), 3200);
    return () => window.clearInterval(id);
  }, [reduce]);

  const steps = [
    {
      step: 'STEP 01 · EMPLOYER',
      title: '1 Transparent Fee',
      metric: '100% single invoice',
      desc: 'Paid to Dealo only when a verified candidate joins. Never a double agency charge.',
      icon: Building2,
      pill: 'No markup added',
    },
    {
      step: 'STEP 02 · DEALO OPS',
      title: '65% – 85% Retained',
      metric: 'Vetting & 90-day cover',
      desc: 'Funds in-person ID, physical address audits, guarantors, ATS, and the 90-day replacement guarantee.',
      icon: ShieldCheck,
      pill: 'Full risk covered',
    },
    {
      step: 'STEP 03 · PARTNER',
      title: '15% – 35% Payout',
      metric: 'Released after 90 days',
      desc: 'Paid monthly via Paystack or bank transfer once the 90-day retention window clears.',
      icon: Wallet,
      pill: 'Scales with work',
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-brand/25 bg-surface-elevated p-5 shadow-[0_24px_60px_-28px_color-mix(in_srgb,var(--brand)_22%,transparent)] sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-brand/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-brand uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            How the money flows
          </p>
          <h3 className="display-title mt-1 text-2xl text-foreground sm:text-3xl">
            One employer fee. Fairly shared by work done.
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft/80 px-3.5 py-1.5 text-xs font-bold text-brand">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Zero extra charge to employers
        </span>
      </div>

      {/* Animated 3-Step Cards with Flowing Connectors */}
      <div className="relative mt-7 grid gap-4 lg:grid-cols-3 lg:gap-6">
        {/* Desktop animated flow beam behind cards */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-12 left-12 hidden h-0.5 -translate-y-1/2 overflow-hidden bg-border lg:block"
        >
          {!reduce ? (
            <motion.div
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-brand to-transparent"
              animate={{ x: ['-100%', '350%'] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
            />
          ) : null}
        </div>

        {steps.map((item, idx) => {
          const Icon = item.icon;
          const isActive = activeStep === idx;
          return (
            <motion.div
              key={item.step}
              onMouseEnter={() => setActiveStep(idx)}
              whileHover={reduce ? undefined : { y: -4 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className={`relative z-10 flex flex-col justify-between rounded-2xl border p-5 transition-colors duration-300 ${
                isActive
                  ? 'border-brand bg-gradient-to-b from-brand-soft/45 via-surface-elevated to-surface-elevated shadow-[0_16px_40px_-20px_color-mix(in_srgb,var(--brand)_45%,transparent)]'
                  : 'border-border bg-surface/70 hover:border-brand/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-bold tracking-wider text-brand uppercase">
                    {item.step}
                  </span>
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                      isActive ? 'bg-brand text-on-brand shadow-sm' : 'bg-brand-soft text-brand'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                </div>

                <h4 className="mt-4 font-display text-xl font-semibold text-foreground sm:text-2xl">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs font-semibold text-brand">{item.metric}</p>
                <p className="mt-2.5 text-xs leading-5 text-muted">{item.desc}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isActive ? 'animate-pulse bg-brand' : 'bg-border'
                    }`}
                  />
                  {item.pill}
                </span>
                <span className="font-mono text-[10px] text-muted">0{idx + 1} / 03</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

const WIZARD_STEPS = [
  { id: 1, title: 'Identity', subtitle: 'Who you are' },
  { id: 2, title: 'Channel', subtitle: 'Where you post' },
  { id: 3, title: 'Verify', subtitle: 'ID & agreement' },
] as const;

const PARTNER_HERO_COPY: Record<
  Locale,
  { eyebrow: string; titleA: string; titleB: string; titleC: string; body: string; applyCta: string; hireCta: string }
> = {
  en: {
    eyebrow: 'Dealo Partner Network & Multi-Platform Bridge',
    titleA: 'Fair revenue share for partners.',
    titleB: 'Faster verified hires',
    titleC: 'for employers.',
    body: 'Employers pay one transparent Dealo fee with full verification and 90-day replacement cover. Verified Telegram, WhatsApp, and community job partners bridge roles into Dealo ATS—turning unpaid broadcasts into tracked CVs and real payouts.',
    applyCta: 'Apply as a Verified Partner',
    hireCta: 'Hire Staff Through Dealo',
  },
  fr: {
    eyebrow: 'Réseau Partenaires Dealo & Pont Multi-Plateforme',
    titleA: 'Partage équitable pour les partenaires.',
    titleB: 'Recrutements vérifiés plus rapides',
    titleC: 'pour les employeurs.',
    body: 'Les employeurs paient un seul tarif Dealo transparent avec vérification complète et garantie de remplacement de 90 jours. Les chaînes Telegram et WhatsApp vérifiées connectent leurs offres à Dealo ATS.',
    applyCta: 'Devenir Partenaire Vérifié',
    hireCta: 'Recruter avec Dealo',
  },
  zh: {
    eyebrow: 'Dealo 合作伙伴网络与多平台职位桥接',
    titleA: '合作伙伴享公平分成。',
    titleB: '更快速的认证招聘',
    titleC: '助力企业用人。',
    body: '雇主只需支付一份透明的 Dealo 费用，享受完整背调与 90 天免费替补保障。认证 Telegram、WhatsApp 招聘频道将岗位接入 Dealo ATS，把免费转发转化为可追踪简历与真实收益。',
    applyCta: '申请成为认证合作伙伴',
    hireCta: '通过 Dealo 招聘员工',
  },
  ko: {
    eyebrow: 'Dealo 파트너 네트워크 & 멀티 플랫폼 브리지',
    titleA: '파트너에게는 공정한 수익 배분.',
    titleB: '고용주에게는 더 빠른 검증 채용',
    titleC: '을 제공합니다.',
    body: '고용주는 90일 무료 교체 보장이 포함된 단일 Dealo 수수료만 지불합니다. 검증된 Telegram·WhatsApp 채용 채널은 공고를 Dealo ATS에 연결해 추적 가능한 이력서와 실제 수익을 얻습니다.',
    applyCta: '검증 파트너 신청하기',
    hireCta: 'Dealo로 인재 채용하기',
  },
};

const step1Schema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required (at least 2 characters).').max(120),
  email: z.string().trim().email('Enter a valid email address (e.g. you@channel.ng).'),
  phone: z.string().trim().min(7, 'WhatsApp / phone number is required (at least 7 digits).').max(32),
});

const step2Schema = z.object({
  channelName: z.string().trim().min(2, 'Channel or community name is required.').max(120),
  channelUrl: z.string().trim().min(4, 'Channel link or @handle is required.').max(400),
});

const step3Schema = z
  .object({
    idType: z.enum(['NIN', 'CAC', 'DRIVERS_LICENSE', 'PASSPORT']),
    idNumber: z.string().trim().min(4, 'Verification ID or RC number is required.').max(80),
    agreedToTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the Partner Terms & zero-fee policy to continue.' }),
    }),
  })
  .superRefine((data, ctx) => {
    const cleaned = data.idNumber.replace(/[\s-]+/g, '').toUpperCase();
    if (data.idType === 'NIN' && !/^\d{11}$/.test(cleaned)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['idNumber'],
        message: 'Nigerian NIN must be exactly 11 digits.',
      });
    }
    if (data.idType === 'CAC' && !/^(RC|BN|IT)?\d{5,9}$/.test(cleaned)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['idNumber'],
        message: 'CAC number should look like RC1234567 or BN1234567.',
      });
    }
  });

const FIELD_LABELS: Record<string, string> = {
  fullName: 'Full name',
  email: 'Email address',
  phone: 'WhatsApp / Phone',
  channelName: 'Channel / Community name',
  channelUrl: 'Channel link or handle',
  idNumber: 'ID / RC number',
  agreedToTerms: 'Partner Terms agreement',
};

export function PartnersLanding() {
  const { open } = useModal();
  const { locale } = useLocale();
  const heroCopy = PARTNER_HERO_COPY[locale] ?? PARTNER_HERO_COPY.en;
  const { user } = useAuthSession();
  const reduce = useReducedMotion();
  const canOpenHub = Boolean(user && (isJobPartner(user.roles) || isStaffRole(user.roles)));

  const [applyOpen, setApplyOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mounted, setMounted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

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

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function openWizard() {
    setError(null);
    setFieldErrors({});
    setApplyOpen(true);
  }

  function validateStep(current: 1 | 2 | 3): boolean {
    const result =
      current === 1
        ? step1Schema.safeParse({ fullName, email, phone })
        : current === 2
          ? step2Schema.safeParse({ channelName, channelUrl })
          : step3Schema.safeParse({ idType, idNumber, agreedToTerms });

    if (result.success) {
      setFieldErrors({});
      setError(null);
      return true;
    }

    const nextErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!nextErrors[key]) nextErrors[key] = issue.message;
    }
    setFieldErrors(nextErrors);
    const missingNames = Object.keys(nextErrors)
      .map((k) => FIELD_LABELS[k] ?? k)
      .join(', ');
    setError(`Please complete the required field(s): ${missingNames}.`);
    return false;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep((s) => (s === 1 ? 2 : 3));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validateStep(3)) return;
    setError(null);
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
        bankName: bankName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        accountName: accountName.trim() || undefined,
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
                {heroCopy.eyebrow}
              </span>

              <h1 className="display-title mt-5 text-[clamp(2.3rem,4.8vw,3.9rem)] leading-[1.03] text-foreground">
                {heroCopy.titleA}{' '}
                <span className="text-brand">{heroCopy.titleB}</span> {heroCopy.titleC}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
                {heroCopy.body}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {canOpenHub ? (
                  <Link href="/dashboard/partner" className="btn-primary px-6 py-3.5 text-sm">
                    Open Partner Hub
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button type="button" onClick={openWizard} className="btn-primary px-6 py-3.5 text-sm">
                    {heroCopy.applyCta}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button type="button" onClick={() => open('hire')} className="btn-secondary px-6 py-3.5 text-sm">
                  <BriefcaseBusiness className="h-4 w-4 text-brand" />
                  {heroCopy.hireCta}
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

      {/* Dual Value Section: Animated Money Flow + Ultra-Premium Employer & Partner Cards */}
      <section className="border-t border-border/80 py-18 sm:py-24">
        <div className="container-page space-y-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">Built for both sides</p>
            <h2 className="display-title mt-3 text-3xl text-foreground sm:text-4xl">
              Why employers trust it—and why channel owners move to Dealo
            </h2>
          </div>

          <FairSplitDiagram />

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Premium Employers Card */}
            <motion.div
              whileHover={reduce ? undefined : { y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="group relative overflow-hidden rounded-3xl border border-border bg-surface-elevated p-6 shadow-sm transition-shadow hover:border-brand/40 hover:shadow-xl sm:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand/60 via-accent to-brand/40"
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-brand/20 bg-brand-soft text-brand shadow-xs">
                  <Building2 className="h-5.5 w-5.5" />
                </div>
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-bold text-foreground">
                  1 Fee · 90-Day Guarantee
                </span>
              </div>

              <h3 className="mt-5 font-display text-2xl text-foreground sm:text-[1.7rem]">For Employers</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Reach vetted candidates across Nigeria’s most active Telegram, WhatsApp, and specialist
                hiring communities without paying multiple agencies or drowning in unscreened DMs.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {EMPLOYER_BENEFITS.map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.title}
                      className="rounded-2xl border border-border/80 bg-surface/65 p-3.5 transition hover:border-brand/35 hover:bg-surface"
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft/80 text-brand">
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="mt-2.5 text-xs font-bold text-foreground">{b.title}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{b.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                <span className="text-xs font-medium text-muted">Shortlist often within 48 hours</span>
                <button
                  type="button"
                  onClick={() => open('hire')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                >
                  Request talent <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>

            {/* Premium Partners Card */}
            <motion.div
              whileHover={reduce ? undefined : { y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="group relative overflow-hidden rounded-3xl border border-brand/35 bg-gradient-to-br from-brand-soft/40 via-surface-elevated to-surface-elevated p-6 shadow-md transition-shadow hover:border-brand/60 hover:shadow-xl sm:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-accent to-brand"
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-on-brand shadow-sm">
                  <Users className="h-5.5 w-5.5" />
                </div>
                <span className="rounded-full bg-brand px-3 py-1 text-[11px] font-bold text-on-brand">
                  15%–35% Revenue Share
                </span>
              </div>

              <h3 className="mt-5 font-display text-2xl text-foreground sm:text-[1.7rem]">
                For Job Partners &amp; Channels
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Keep your Telegram or WhatsApp community—just bridge your posts into Dealo. Every
                application lands in your dedicated Partner Hub with CVs attached and clear payout tracking.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PARTNER_BENEFITS.map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.title}
                      className="rounded-2xl border border-brand/20 bg-surface-elevated/90 p-3.5 shadow-2xs transition hover:border-brand/45"
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="mt-2.5 text-xs font-bold text-foreground">{b.title}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{b.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-brand/15 pt-4">
                <span className="text-xs font-medium text-muted">24–48h verification review</span>
                <button
                  type="button"
                  onClick={openWizard}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                >
                  Apply in 2 minutes <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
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
                  className="group rounded-2xl border border-border bg-surface-elevated p-5 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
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
                Complete our quick 3-step verification. Once approved, your dedicated Partner Hub unlocks
                automatically with live webhook URLs.
              </p>
            </div>
            <button type="button" onClick={openWizard} className="btn-primary shrink-0 px-7 py-3.5 text-sm">
              Start 2-Minute Verification
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Multi-Step Partner Trust Gate Verification Modal */}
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
                    className="flex max-h-[min(92dvh,50rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-surface-elevated shadow-2xl"
                  >
                    {/* Modal Header */}
                    <div className="border-b border-border bg-surface/70 px-5 py-4 sm:px-7 sm:py-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[11px] font-bold tracking-[0.14em] text-brand uppercase">
                            Partner Trust Gate · Step {step} of 3
                          </p>
                          <h2 className="display-title mt-1 text-xl text-foreground sm:text-2xl">
                            Apply as a verified Dealo Job Partner
                          </h2>
                        </div>
                        <ModalCloseButton onClose={() => setApplyOpen(false)} />
                      </div>

                      {/* Step Progress Stepper */}
                      {!submittedMsg ? (
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {WIZARD_STEPS.map((s) => {
                            const done = step > s.id;
                            const active = step === s.id;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                  if (s.id < step) {
                                    setError(null);
                                    setStep(s.id);
                                  }
                                }}
                                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                                  active
                                    ? 'border-brand bg-brand-soft/60 text-foreground'
                                    : done
                                      ? 'border-brand/30 bg-surface-elevated text-foreground hover:border-brand/50'
                                      : 'border-border bg-surface-elevated/60 text-muted'
                                }`}
                              >
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                                    active || done
                                      ? 'bg-brand text-on-brand'
                                      : 'border border-border bg-surface text-muted'
                                  }`}
                                >
                                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : s.id}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-bold">{s.title}</span>
                                  <span className="hidden truncate text-[10px] text-muted sm:block">
                                    {s.subtitle}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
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
                        <form onSubmit={handleSubmit} className="space-y-5">
                          <AnimatePresence mode="wait">
                            {step === 1 ? (
                              <motion.div
                                key="step-1"
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -16 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-4"
                              >
                                <p className="text-xs text-muted">
                                  Tell us who runs the channel. Fields marked <span className="font-semibold text-foreground">*</span> are required.
                                </p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                  <div>
                                    <label className="text-xs font-semibold text-foreground">Full name *</label>
                                    <input
                                      value={fullName}
                                      onChange={(e) => {
                                        setFullName(e.target.value);
                                        clearFieldError('fullName');
                                      }}
                                      placeholder="Ibrahim Openiyi"
                                      aria-invalid={Boolean(fieldErrors.fullName)}
                                      className={`mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition ${
                                        fieldErrors.fullName
                                          ? 'border-danger ring-2 ring-danger/20'
                                          : 'border-border focus:border-brand'
                                      }`}
                                    />
                                    {fieldErrors.fullName ? (
                                      <p className="mt-1 text-[11px] font-medium text-danger">{fieldErrors.fullName}</p>
                                    ) : null}
                                  </div>
                                  <div>
                                    <label className="flex items-center justify-between text-xs font-semibold text-foreground">
                                      <span>Business / Brand name</span>
                                      <span className="text-[10px] font-normal text-muted">Optional</span>
                                    </label>
                                    <input
                                      value={businessName}
                                      onChange={(e) => setBusinessName(e.target.value)}
                                      placeholder="e.g. Lagos Career Hub Ltd"
                                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs font-semibold text-foreground">Email address *</label>
                                    <input
                                      type="email"
                                      value={email}
                                      onChange={(e) => {
                                        setEmail(e.target.value);
                                        clearFieldError('email');
                                      }}
                                      placeholder="you@channel.ng"
                                      aria-invalid={Boolean(fieldErrors.email)}
                                      className={`mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition ${
                                        fieldErrors.email
                                          ? 'border-danger ring-2 ring-danger/20'
                                          : 'border-border focus:border-brand'
                                      }`}
                                    />
                                    {fieldErrors.email ? (
                                      <p className="mt-1 text-[11px] font-medium text-danger">{fieldErrors.email}</p>
                                    ) : null}
                                  </div>
                                  <div>
                                    <label className="text-xs font-semibold text-foreground">WhatsApp / Phone *</label>
                                    <input
                                      value={phone}
                                      onChange={(e) => {
                                        setPhone(e.target.value);
                                        clearFieldError('phone');
                                      }}
                                      placeholder="+234 803 000 0000"
                                      aria-invalid={Boolean(fieldErrors.phone)}
                                      className={`mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition ${
                                        fieldErrors.phone
                                          ? 'border-danger ring-2 ring-danger/20'
                                          : 'border-border focus:border-brand'
                                      }`}
                                    />
                                    {fieldErrors.phone ? (
                                      <p className="mt-1 text-[11px] font-medium text-danger">{fieldErrors.phone}</p>
                                    ) : null}
                                  </div>
                                </div>
                              </motion.div>
                            ) : null}

                            {step === 2 ? (
                              <motion.div
                                key="step-2"
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -16 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-4"
                              >
                                <p className="text-xs text-muted">
                                  Share the primary Telegram, WhatsApp, or social channel you want to bridge into Dealo.
                                </p>
                                <div className="grid gap-4 sm:grid-cols-2">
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
                                      value={channelName}
                                      onChange={(e) => {
                                        setChannelName(e.target.value);
                                        clearFieldError('channelName');
                                      }}
                                      placeholder="e.g. Lagos Job Masters"
                                      aria-invalid={Boolean(fieldErrors.channelName)}
                                      className={`mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition ${
                                        fieldErrors.channelName
                                          ? 'border-danger ring-2 ring-danger/20'
                                          : 'border-border focus:border-brand'
                                      }`}
                                    />
                                    {fieldErrors.channelName ? (
                                      <p className="mt-1 text-[11px] font-medium text-danger">{fieldErrors.channelName}</p>
                                    ) : null}
                                  </div>
                                  <div>
                                    <label className="text-xs font-semibold text-foreground">Channel link or handle *</label>
                                    <input
                                      value={channelUrl}
                                      onChange={(e) => {
                                        setChannelUrl(e.target.value);
                                        clearFieldError('channelUrl');
                                      }}
                                      placeholder="https://t.me/yourchannel or WhatsApp link"
                                      aria-invalid={Boolean(fieldErrors.channelUrl)}
                                      className={`mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition ${
                                        fieldErrors.channelUrl
                                          ? 'border-danger ring-2 ring-danger/20'
                                          : 'border-border focus:border-brand'
                                      }`}
                                    />
                                    {fieldErrors.channelUrl ? (
                                      <p className="mt-1 text-[11px] font-medium text-danger">{fieldErrors.channelUrl}</p>
                                    ) : null}
                                  </div>
                                  <div>
                                    <label className="flex items-center justify-between text-xs font-semibold text-foreground">
                                      <span>Estimated audience size</span>
                                      <span className="text-[10px] font-normal text-muted">Optional</span>
                                    </label>
                                    <input
                                      value={audienceSize}
                                      onChange={(e) => setAudienceSize(e.target.value)}
                                      placeholder="e.g. 5,000 members"
                                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="flex items-center justify-between text-xs font-semibold text-foreground">
                                    <span>Links to recent job posts (up to 10, one per line)</span>
                                    <span className="text-[10px] font-normal text-muted">Optional</span>
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={samplePostsRaw}
                                    onChange={(e) => setSamplePostsRaw(e.target.value)}
                                    placeholder="https://t.me/yourchannel/1042&#10;https://t.me/yourchannel/1045"
                                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-brand"
                                  />
                                </div>
                              </motion.div>
                            ) : null}

                            {step === 3 ? (
                              <motion.div
                                key="step-3"
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -16 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-4"
                              >
                                <div className="grid gap-4 sm:grid-cols-2">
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
                                      value={idNumber}
                                      onChange={(e) => {
                                        setIdNumber(e.target.value);
                                        clearFieldError('idNumber');
                                      }}
                                      placeholder={idType === 'NIN' ? '11-digit NIN number' : 'Enter RC or ID number'}
                                      aria-invalid={Boolean(fieldErrors.idNumber)}
                                      className={`mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition ${
                                        fieldErrors.idNumber
                                          ? 'border-danger ring-2 ring-danger/20'
                                          : 'border-border focus:border-brand'
                                      }`}
                                    />
                                    {fieldErrors.idNumber ? (
                                      <p className="mt-1 text-[11px] font-medium text-danger">{fieldErrors.idNumber}</p>
                                    ) : null}
                                  </div>
                                </div>

                                <CacRegistrationCallout context="partner" compact />

                                {/* Optional Bank Details */}
                                <div className="rounded-2xl border border-border bg-surface/50 p-4">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-bold text-foreground">Payout bank details</p>
                                    <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[10px] font-semibold text-muted">
                                      Optional now · Add before first payout
                                    </span>
                                  </div>
                                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                    <input
                                      value={bankName}
                                      onChange={(e) => setBankName(e.target.value)}
                                      placeholder="Bank name (e.g. GTBank, Kuda)"
                                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand"
                                    />
                                    <input
                                      value={accountNumber}
                                      onChange={(e) => setAccountNumber(e.target.value)}
                                      placeholder="Account number (10 digits)"
                                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand"
                                    />
                                    <input
                                      value={accountName}
                                      onChange={(e) => setAccountName(e.target.value)}
                                      placeholder="Exact bank account name"
                                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand sm:col-span-2"
                                    />
                                  </div>
                                </div>

                                {/* Agreement — opens Terms & Privacy in new tab */}
                                <label
                                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-xs leading-5 text-muted transition ${
                                    fieldErrors.agreedToTerms
                                      ? 'border-danger bg-danger/5 ring-2 ring-danger/20'
                                      : 'border-border bg-surface/60'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={agreedToTerms}
                                    onChange={(e) => {
                                      setAgreedToTerms(e.target.checked);
                                      clearFieldError('agreedToTerms');
                                    }}
                                    className="mt-1 h-4 w-4 accent-brand"
                                  />
                                  <span>
                                    I confirm that my channel never charges job seekers fees, and I agree to Dealo’s{' '}
                                    <a
                                      href="/terms#partner-network"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-0.5 font-semibold text-brand underline"
                                    >
                                      Terms of Service (Section 7A)
                                      <ExternalLink className="h-3 w-3" />
                                    </a>{' '}
                                    and{' '}
                                    <a
                                      href="/privacy#partner-bridges"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-0.5 font-semibold text-brand underline"
                                    >
                                      Privacy Policy
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                    , including candidate attribution, 90-day replacement hold, and non-circumvention rules.
                                  </span>
                                </label>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>

                          {error ? (
                            <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
                              {error}
                            </p>
                          ) : null}

                          {/* Wizard Footer Controls */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                            {step > 1 ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setError(null);
                                  setStep((s) => (s === 3 ? 2 : 1));
                                }}
                                className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
                              >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back
                              </button>
                            ) : (
                              <p className="flex items-center gap-1.5 text-xs text-muted">
                                <Wallet className="h-4 w-4 text-brand" />
                                24–48h verification review
                              </p>
                            )}

                            {step < 3 ? (
                              <button
                                type="button"
                                onClick={nextStep}
                                className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-sm"
                              >
                                Continue
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            ) : (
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
                            )}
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
