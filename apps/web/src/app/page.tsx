import type { Metadata } from 'next';

import {
  HomeChecks,
  HomeHero,
  HomeHow,
  HomeJobAgentPromo,
  HomeResumePromo,
  HomeRoles,
  HomeSeekers,
} from '@/components/home/home-sections';
import { HomePartnerNetwork } from '@/components/home/home-partner-network';
import { HomeTestimonials } from '@/components/home/home-testimonials';
import { CtaBanner } from '@/components/marketing/cta-banner';
import { pageMetadata } from '@/lib/seo';

const TITLE = 'Dealo — Hire verified office staff & skilled trades in Nigeria';

export const metadata: Metadata = {
  ...pageMetadata({
    path: '/',
    title: TITLE,
    description:
      'Hire office staff and skilled tradespeople you can trust. Every person is checked by our team (ID, home address, medical, past jobs) and trained before they start. Shortlist in 48 hours, free replacement for 90 days.',
    keywords: [
      'hire staff Nigeria',
      'verified workers Lagos',
      'recruitment agency Lagos',
      'skilled trades staffing',
      'office staff recruitment Nigeria',
      'background checked staff',
      'jobs in Nigeria',
    ],
  }),
  title: { absolute: TITLE },
};

/** Business hiring story first; resume sits after checks, Job Agent near the end. */
export default function HomePage() {
  return (
    <div>
      <HomeHero />
      <HomeChecks />
      <HomeResumePromo />
      <HomeRoles />
      <HomeHow />
      <HomeTestimonials />
      <HomePartnerNetwork />
      <HomeSeekers />
      <HomeJobAgentPromo />
      <CtaBanner />
    </div>
  );
}
