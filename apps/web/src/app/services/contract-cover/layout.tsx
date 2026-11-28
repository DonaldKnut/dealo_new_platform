import type { Metadata } from 'next';

import { BreadcrumbsJsonLd } from '@/components/seo/breadcrumbs-json-ld';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/services/contract-cover',
  title: 'Day-rate temps — clear daily rates for trades and office',
  description:
    'Need cover for a few days? Trades and office temps at a clear daily rate across Nigeria. Built for absences, peaks, and repeat bookings.',
  keywords: ['day-rate temps Nigeria', 'temp staffing Lagos', 'day rate workers Nigeria', 'short office cover'],
});

export default function ContractCoverLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbsJsonLd
        items={[
          { name: 'Services', path: '/services' },
          { name: 'Day-rate temps', path: '/services/contract-cover' },
        ]}
      />
      {children}
    </>
  );
}
