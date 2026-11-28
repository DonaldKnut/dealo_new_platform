import type { Metadata } from 'next';

import { PartnersLanding } from '@/components/partners/partners-landing';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/partners',
  title: 'Partner Network — Telegram & WhatsApp Job Bridge & Revenue Share',
  description:
    'Employers get wider vetted reach with one Dealo fee and 90-day replacement cover. Verified Telegram, WhatsApp, and recruiter partners bridge listings into Dealo ATS and earn a fair 15%–35% placement share.',
  keywords: [
    'Dealo partner network',
    'Telegram job channel bridge Nigeria',
    'WhatsApp job channel Nigeria',
    'recruitment revenue share Nigeria',
    'verified job partners Lagos',
  ],
});

export default function PartnersPage() {
  return <PartnersLanding />;
}
