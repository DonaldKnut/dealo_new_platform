'use client';

import { ServiceType } from '@dealo/shared';
import {
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HeartHandshake,
  Shield,
  ShieldCheck,
  UsersRound,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';

import { CONTRACTS } from '@/components/contracts/contract-data';
import { CtaBanner } from '@/components/marketing/cta-banner';
import { FeatureAdGrid } from '@/components/marketing/feature-ad-grid';
import { IllustrationBand } from '@/components/marketing/illustration-band';
import { PageHero } from '@/components/marketing/page-hero';
import { ProcessRail } from '@/components/marketing/process-rail';
import { ServiceFaq } from '@/components/marketing/service-faq';
import { StatAdvert } from '@/components/marketing/stat-advert';
import { useModal } from '@/components/modals/modal-context';

const MANAGED_FAQ = [
  {
    q: 'Why is there a ₦70,000 annual verification & onboarding fee?',
    a: 'It covers real, upfront compliance work: CAC & business verification, payroll/PAYE/pension ledger provisioning, candidate 6-point vetting infrastructure, and your dedicated HR desk. One payment of ₦70,000 keeps your company verified for a full 12 months — whether you manage 1 worker or 50.',
  },
  {
    q: 'Why is Managed Staffing verification (₦70,000/yr) lower than Direct Recruitment (₦100,000/yr)?',
    a: 'Under Managed Staffing, we partner with your business month-to-month as your Employer of Record, so we subsidize your annual onboarding pass to ₦70,000/year to make ongoing managed teams the best value on Dealo.',
  },
  {
    q: 'Can I read the Managed Staffing contract before paying?',
    a: 'Yes! Click "Read Managed Staffing Contract (PDF)" right on this page to inspect the full agreement and Schedule A line-by-line fee breakdown in our live PDF viewer before spending a kobo.',
  },
  {
    q: 'What goes into the single consolidated monthly invoice?',
    a: 'Your monthly invoice clearly itemises: (1) each worker’s gross salary, (2) statutory contributions (PAYE tax, Pension RSA, NSITF/NHF where applicable), and (3) Dealo’s agreed monthly management fee.',
  },
  {
    q: 'What if a managed staff member leaves or underperforms?',
    a: 'You never pay another recruitment fee. Our HR desk handles the exit or performance process compliantly and deploys a vetted replacement at zero extra placement cost.',
  },
];

export default function ManagedStaffingPage() {
  const { open } = useModal();
  const contract = CONTRACTS['managed-staffing'];

  const openManagedBrief = () =>
    open('hire', {
      hirePrefill: { serviceType: ServiceType.MANAGED_STAFFING },
    });

  return (
    <div>
      <PageHero
        eyebrow="Managed Staffing · Full EOR"
        title="We hire, verify, pay, and manage your team — you focus on growth."
        description="Scale your workforce across Nigeria without payroll headaches, PAYE/pension compliance risk, or endless HR admin. Pay one ₦70,000 annual verification & EOR onboarding pass (valid 12 months across unlimited managed hires) and receive one clean monthly invoice."
        typeTitle
        actions={
          <>
            <button type="button" className="btn-primary" onClick={openManagedBrief}>
              Request managed staffing
            </button>
            <Link href="/contracts/managed-staffing" className="btn-secondary inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand" />
              Read Managed Staffing Contract (PDF)
            </Link>
          </>
        }
      />

      <StatAdvert
        items={[
          {
            value: '₦70,000 / yr',
            label: 'Annual company verification pass',
            sub: 'Valid 12 full months across all managed hires — read exact breakdown in our PDF contract.',
          },
          {
            value: '1 Invoice',
            label: 'Payroll, PAYE & Pension handled',
            sub: 'Consolidated monthly billing with full statutory compliance.',
          },
          {
            value: 'Free Replacements',
            label: 'Continuous HR & backup cover',
            sub: 'Dedicated Dealo HR partner + zero extra recruitment fee for replacements.',
          },
        ]}
      />

      {/* Transparent ₦70k Annual Verification Breakdown Band */}
      <section className="container-page py-12 sm:py-16">
        <div className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand-soft/60 via-surface-elevated to-surface p-6 shadow-sm sm:p-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">100% Transparent Onboarding · Valid 12 Months</p>
              <h2 className="display-title mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                Where your ₦70,000 annual verification fee goes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">
                {contract.feeBreakdownSummary}
              </p>
            </div>
            <Link
              href="/contracts/managed-staffing"
              className="btn-primary inline-flex shrink-0 items-center gap-2 self-start lg:self-center"
            >
              <FileText className="h-4 w-4" />
              Open Full Contract (PDF)
            </Link>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {contract.feeItems.map((row) => (
              <div
                key={row.item}
                className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">{row.item}</span>
                  <span className="shrink-0 rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-bold text-brand">
                    {row.amount}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-foreground/80">{row.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeatureAdGrid
        eyebrow="Full Employer of Record (EOR)"
        title="Everything Dealo handles for your managed team"
        description="You direct their daily work; Dealo takes care of sourcing, vetting, contracts, payroll, and compliance."
        items={[
          {
            icon: ClipboardCheck,
            title: 'Sourcing & 6-point vetting',
            body: 'We source, interview, confirm NIN/ID, verify home addresses, contact guarantors, and run medical or trade checks before Day 1.',
          },
          {
            icon: Wallet,
            title: 'Payroll, PAYE & Pensions',
            body: 'Salaries are paid on time every month with PAYE tax, Pension RSA, and statutory filings managed cleanly on our side.',
          },
          {
            icon: Shield,
            title: 'Zero employer liability stress',
            body: 'Compliant employment contracts, leave tracking, disciplinary documentation, and HR dispute resolution handled by Dealo.',
          },
          {
            icon: UsersRound,
            title: 'Scale from 1 to 100+ staff',
            body: 'Your single ₦70,000 annual verification pass covers your entire company for 12 months — add roles anytime without paying verification again.',
          },
          {
            icon: HeartHandshake,
            title: 'Instant free replacements',
            body: 'If a deployed worker resigns or doesn’t meet expectations, we replace them promptly at zero extra placement cost.',
          },
          {
            icon: BadgeCheck,
            title: 'Easy direct conversion',
            body: 'Want to absorb a top performer onto your direct payroll later? Clean buyout terms are written transparently right inside your contract.',
          },
        ]}
      />

      <IllustrationBand
        eyebrow="Zero HR overload"
        title="Six clear stages from company verification to smooth monthly payroll."
        description="Every step is documented inside your Dealo employer dashboard and backed by our readable Master Service Agreement."
        actions={
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={openManagedBrief}>
              Start managed onboarding
            </button>
            <Link href="/contracts/managed-staffing" className="btn-secondary inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand" />
              Read PDF contract
            </Link>
          </div>
        }
        illustration={
          <ol className="w-full max-w-sm space-y-3">
            {[
              'Annual Verification & EOR Setup (₦70k/yr)',
              'Role Brief & Monthly Quote Approval',
              '6-Point Field Vetting & Shortlist',
              'Compliant EOR Contract & Onboarding',
              'Single Monthly Invoice & Payroll Run',
              'Dedicated HR Support & Free Replacement',
            ].map((label, index) => (
              <li
                key={label}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated/90 px-4 py-2.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white dark:text-[#071f14]">
                  {index + 1}
                </span>
                <span className="text-sm font-semibold text-foreground">{label}</span>
              </li>
            ))}
          </ol>
        }
      />

      <ProcessRail />

      <IllustrationBand
        reverse
        eyebrow="Compare models"
        title="Prefer to hire directly onto your own payroll?"
        description="Direct Recruitment gives you a 12-month verified employer pass (₦100,000/yr), full 6-point candidate verification dossiers, and a 90-day unconditional free replacement warranty."
        actions={
          <div className="flex flex-wrap gap-3">
            <Link href="/services/direct-recruitment" className="btn-secondary">
              Explore Direct Recruitment
            </Link>
            <Link href="/contracts/direct-recruitment" className="btn-secondary inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand" />
              Direct Contract (PDF)
            </Link>
          </div>
        }
        illustration={
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface-elevated p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-brand uppercase">
              <ShieldCheck className="h-4 w-4" />
              Managed vs Direct at a glance
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground/85">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span><strong>Managed Staffing:</strong> ₦70,000/yr pass + 1 monthly payroll invoice</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span><strong>Direct Recruitment:</strong> ₦100,000/yr pass + one-time hire fee on start</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>Both valid for 12 months across unlimited roles</span>
              </li>
            </ul>
          </div>
        }
      />

      <ServiceFaq
        title="Managed Staffing questions, answered transparently"
        items={MANAGED_FAQ}
      />

      <CtaBanner />
    </div>
  );
}
