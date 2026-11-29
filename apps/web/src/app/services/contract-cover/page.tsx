'use client';

import { ServiceType } from '@dealo/shared';
import {
  CalendarDays,
  Clock,
  HardHat,
  Repeat2,
  ShieldCheck,
  UsersRound,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';

import { CtaBanner } from '@/components/marketing/cta-banner';
import { FeatureAdGrid } from '@/components/marketing/feature-ad-grid';
import { IllustrationBand } from '@/components/marketing/illustration-band';
import { PageHero } from '@/components/marketing/page-hero';
import { ProcessRail } from '@/components/marketing/process-rail';
import { ServiceFaq } from '@/components/marketing/service-faq';
import { StatAdvert } from '@/components/marketing/stat-advert';
import { useModal } from '@/components/modals/modal-context';

const CONTRACT_COVER_FAQ = [
  {
    q: 'How is daily contract cover priced?',
    a: 'Every booking is quoted as one clear, flat daily rate per worker before anyone is dispatched. There are no hidden agency markups, no surprise overtime add-ons, and no long-term retainers.',
  },
  {
    q: 'How quickly can Dealo dispatch verified workers to our site?',
    a: 'For standard trades, warehouse, event, hospitality, and office cover in Lagos and Abuja, we typically confirm your crew and dispatch within 24 hours of approving the brief and daily quote.',
  },
  {
    q: 'Are temporary and daily workers actually vetted?',
    a: 'Yes. Every worker dispatched on contract cover has completed ID verification, active phone and address confirmation, and role-specific trade or safety screening before stepping onto your premises.',
  },
  {
    q: 'What is the minimum booking period?',
    a: 'You can book for a single day, a weekend event, a two-week project sprint, or a multi-month maternity/sick-leave cover. You only pay for the days worked.',
  },
  {
    q: 'What happens if a worker does not show up or is not a fit?',
    a: 'We keep standby verified workers on call. If anyone cancels, falls ill, or is not a fit on site, let your Dealo coordinator know and we replace them promptly without charging you for unworked hours.',
  },
  {
    q: 'Can we move a great temporary worker onto Managed Staffing or permanent payroll?',
    a: 'Absolutely. Many clients start with 5–10 days of contract cover and then transition top performers into Dealo Managed Staffing (EOR) or a permanent Direct Hire with a simple written agreement.',
  },
];

export default function ContractCoverPage() {
  const { open } = useModal();

  const openCoverBrief = () =>
    open('hire', {
      hirePrefill: {
        serviceType: ServiceType.CONTRACT_COVER,
        roleTitle: 'Short-term contract cover',
        requirements:
          'We need vetted temporary workers on a flat daily rate. Please share a clear quote based on our dates and headcount.',
      },
    });

  return (
    <div>
      <PageHero
        eyebrow="Short-term & Daily Staffing"
        title="Reliable temporary workers, ready when your team is stretched."
        description="Need extra hands for a busy week, a site deadline, an event, or sudden staff leave? Tell us the role, location, and dates. We confirm one flat daily rate and send vetted workers ready to get to work — with no long-term lock-in."
        typeTitle
        actions={
          <>
            <button type="button" className="btn-primary" onClick={openCoverBrief}>
              Request daily cover quote
            </button>
            <Link href="/services/managed-staffing" className="btn-secondary">
              Need ongoing monthly staff?
            </Link>
          </>
        }
      />

      <StatAdvert
        items={[
          {
            value: '< 24 hrs',
            label: 'Fast dispatch turnaround',
            sub: 'Pre-vetted standby crews across Lagos, Abuja & major hubs.',
          },
          {
            value: '100% Vetted',
            label: 'ID & safety checked',
            sub: 'Verified identity, address, and trade readiness before arrival.',
          },
          {
            value: 'Flat Daily Rate',
            label: 'Clear quote before start',
            sub: 'No retainers, no hidden fees — pay only for confirmed days.',
          },
        ]}
      />

      <FeatureAdGrid
        eyebrow="Built for real operational surges"
        title="Where short-term contract cover helps most"
        description="Plain, dependable staffing for days when your permanent team needs immediate backup."
        items={[
          {
            icon: Wrench,
            title: 'Skilled trades & site teams',
            body: 'Electricians, plumbers, welders, facility technicians, drivers, and site assistants dispatched to keep projects on schedule.',
          },
          {
            icon: CalendarDays,
            title: 'Seasonal peaks & events',
            body: 'Scale up warehouse packers, sales promoters, ushers, hospitality staff, and customer support agents for launches and peak weeks.',
          },
          {
            icon: Repeat2,
            title: 'Leave & emergency cover',
            body: 'Cover sick leave, annual leave, or sudden resignations in reception, admin, finance, or operations without dropping the ball.',
          },
          {
            icon: ShieldCheck,
            title: 'Pre-screened before arrival',
            body: 'Every worker arrives with verified ID, confirmed phone & residential records, and clear shift instructions.',
          },
          {
            icon: Clock,
            title: 'Simple attendance & billing',
            body: 'One clean summary of days worked and one transparent invoice — no chasing individual workers for receipts.',
          },
          {
            icon: UsersRound,
            title: 'Easy upgrade to permanent',
            body: 'Loved working with someone on a short sprint? Transition them smoothly into Managed Staffing or Direct Hire.',
          },
        ]}
      />

      <IllustrationBand
        eyebrow="How booking works"
        title="From urgent brief to workers on site in four simple steps."
        description="No confusing jargon or drawn-out contracts. Share what you need, approve the flat daily rate, and we coordinate arrival, attendance, and instant backup if needed."
        actions={
          <button type="button" className="btn-primary" onClick={openCoverBrief}>
            Get a flat daily quote
          </button>
        }
        illustration={
          <ol className="w-full max-w-sm space-y-3">
            {[
              { step: 'Share dates, location & headcount', icon: CalendarDays },
              { step: 'Approve one flat daily rate', icon: ShieldCheck },
              { step: 'Vetted crew arrives on site', icon: HardHat },
              { step: 'Extend, wrap up, or convert', icon: Repeat2 },
            ].map((item, index) => (
              <li
                key={item.step}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated/90 px-4 py-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white dark:text-[#071f14]">
                  {index + 1}
                </span>
                <span className="text-sm font-semibold text-foreground">{item.step}</span>
              </li>
            ))}
          </ol>
        }
      />

      <ProcessRail />

      <ServiceFaq
        title="Contract cover questions, answered clearly"
        description="Everything employers ask before booking daily or short-term workers through Dealo."
        items={CONTRACT_COVER_FAQ}
      />

      <CtaBanner />
    </div>
  );
}
