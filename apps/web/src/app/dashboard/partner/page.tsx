import type { Metadata } from 'next';

import { PartnerDashboard } from '@/components/partners/partner-dashboard';

export const metadata: Metadata = {
  title: 'Partner Hub',
  description: 'Bridge Telegram, WhatsApp, and social job channels into Dealo, track scoped applicants, and monitor payouts.',
};

export default function PartnerDashboardPage() {
  return <PartnerDashboard />;
}
