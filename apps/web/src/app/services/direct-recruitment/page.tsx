'use client';

import { ServiceType } from '@dealo/shared';
import {
  BadgeCheck,
  Building2,
  ClipboardCheck,
  ClipboardList,
  FileText,
  MessageSquare,
  Search,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from 'lucide-react';
import Link from 'next/link';

import { CONTRACTS } from '@/components/contracts/contract-data';
import { useLocale } from '@/components/i18n/locale-context';
import { CtaBanner } from '@/components/marketing/cta-banner';
import { FeatureAdGrid } from '@/components/marketing/feature-ad-grid';
import { IllustrationBand } from '@/components/marketing/illustration-band';
import { PageHero } from '@/components/marketing/page-hero';
import { ProcessRail } from '@/components/marketing/process-rail';
import { StatAdvert } from '@/components/marketing/stat-advert';
import { useModal } from '@/components/modals/modal-context';

export default function DirectRecruitmentPage() {
  const { open } = useModal();
  const { t } = useLocale();
  const contract = CONTRACTS['direct-recruitment'];

  return (
    <div>
      <PageHero
        eyebrow={t('direct.eyebrow')}
        title={t('direct.title')}
        description={t('direct.body')}
        typeTitle
        actions={
          <>
            <button
              type="button"
              className="btn-primary"
              onClick={() => open('hire', { hirePrefill: { serviceType: ServiceType.DIRECT_RECRUITMENT } })}
            >
              {t('direct.cta')}
            </button>
            <Link href="/contracts/direct-recruitment" className="btn-secondary inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand" />
              Read Direct Contract (PDF)
            </Link>
          </>
        }
      />

      <StatAdvert
        items={[
          {
            value: '₦100,000 / yr',
            label: 'Annual company verification pass',
            sub: 'Valid 12 full months across all permanent hires — see exact breakdown in our PDF contract.',
          },
          { value: t('direct.stat2v'), label: t('direct.stat2l') },
          { value: t('direct.stat3v'), label: t('direct.stat3l') },
        ]}
      />

      {/* Transparent ₦100k Annual Verification Breakdown Band */}
      <section className="container-page py-12 sm:py-16">
        <div className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand-soft/60 via-surface-elevated to-surface p-6 shadow-sm sm:p-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">100% Transparent Onboarding · Valid 12 Months</p>
              <h2 className="display-title mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                Where your ₦100,000 annual verification fee goes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">
                {contract.feeBreakdownSummary}
              </p>
            </div>
            <Link
              href="/contracts/direct-recruitment"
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
        eyebrow="Clear steps"
        title="What direct recruitment covers"
        description="A clear path to hire onto your team, with screened shortlists and clear follow-up."
        items={[
          {
            icon: ClipboardList,
            title: 'Role details',
            body: 'Lock requirements, headcount, location, and pricing expectations first.',
          },
          {
            icon: Search,
            title: 'Source & screen',
            body: 'Dealo sources and screens people against your role details before interviews.',
          },
          {
            icon: UserCheck,
            title: 'Interview & place',
            body: 'Coordinate interviews and place talent onto your team with clear next steps.',
          },
        ]}
      />

      <IllustrationBand
        eyebrow="Built for intentional hires"
        title="Not a job board. Clear steps."
        description="Direct recruitment is for companies that want to hire people onto their payroll — with Dealo running clear steps from role details to placement."
        actions={
          <button type="button" className="btn-primary" onClick={() => open('hire')}>
            Submit role details
          </button>
        }
        illustration={
          <ol className="w-full max-w-sm space-y-3">
            {['Details', 'Source', 'Screen', 'Shortlist', 'Interview', 'Place'].map((label, index) => (
              <li
                key={label}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated/90 px-4 py-2.5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white dark:text-[#071f14]">
                  {index + 1}
                </span>
                <span className="text-sm font-medium text-foreground">{label}</span>
              </li>
            ))}
          </ol>
        }
      />

      <FeatureAdGrid
        eyebrow="Employer advantages"
        title="Why teams choose direct recruitment"
        description="Clarity for your stakeholders, screened shortlists, and clear follow-up through placement."
        items={[
          {
            icon: Building2,
            title: 'Onto your team',
            body: 'People are hired onto your company payroll — not left as open-ended introductions.',
          },
          {
            icon: ShieldCheck,
            title: 'Quality gate',
            body: 'Screening happens before you spend interview time.',
          },
          {
            icon: ClipboardCheck,
            title: 'Documented trail',
            body: 'Role details, shortlist, and interview stages stay organized for approvals.',
          },
          {
            icon: UsersRound,
            title: 'Headcount ready',
            body: 'Request one role or several people against the same role details.',
          },
          {
            icon: MessageSquare,
            title: 'Clear communication',
            body: 'Dealo shares updates so hiring managers know what happens next.',
          },
          {
            icon: BadgeCheck,
            title: 'Clear pricing and terms',
            body: 'Pricing and terms sit with the clear steps — not as an afterthought.',
          },
        ]}
      />

      <ProcessRail />

      <IllustrationBand
        reverse
        eyebrow="Compare"
        title="Need Dealo to run staffing for you instead?"
        description="Managed staffing keeps pricing, terms, and hiring work on Dealo’s side — ideal when you want less load on your team."
        actions={
          <Link href="/services/managed-staffing" className="btn-secondary">
            Explore managed staffing
          </Link>
        }
        illustration={
          <div className="grid w-full max-w-sm gap-3">
            {[
              { title: 'Direct recruitment', body: 'You hire onto your company payroll.' },
              { title: 'Managed staffing', body: 'Dealo handles hiring for you.' },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-border bg-surface-elevated/90 px-4 py-3"
              >
                <p className="text-sm font-semibold text-foreground">{card.title}</p>
                <p className="mt-1 text-xs text-muted">{card.body}</p>
              </div>
            ))}
          </div>
        }
      />

      <CtaBanner />
    </div>
  );
}
