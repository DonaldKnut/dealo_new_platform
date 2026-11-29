'use client';

import { ArrowUpRight, Building2, Sparkles } from 'lucide-react';

import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { whatsappHref } from '@/lib/whatsapp';

export function CacRegistrationCallout({
  context = 'partner',
  compact = false,
}: {
  context?: 'partner' | 'employer';
  compact?: boolean;
}) {
  const message =
    context === 'employer'
      ? "Hi Dealo, I'd like help registering a CAC Business Name or Limited Company so we can complete verified employer onboarding on Dealo."
      : "Hi Dealo, I'd like help registering a CAC Business Name or Limited Company so I can qualify for verified Dealo Job Partner status.";

  const waHref = whatsappHref(message);
  const href = waHref ?? `/contact?topic=cac-registration&context=${context}`;
  const isExternal = Boolean(waHref);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-brand/25 bg-gradient-to-r from-brand-soft/60 via-surface to-surface-elevated ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
            <Building2 className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-xs font-bold text-foreground">
                No CAC registration yet?
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-bold text-brand">
                <Sparkles className="h-2.5 w-2.5" />
                Dealo Add-On
              </span>
            </div>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
              Dealo can handle your CAC Business Name or Ltd registration so you qualify for verified{' '}
              {context === 'employer' ? 'employer' : 'partner'} status and higher trust tiers.
            </p>
          </div>
        </div>

        <a
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/12 px-3.5 py-2 text-xs font-bold text-[#128C7E] transition hover:bg-[#25D366]/20 dark:text-[#6ef3a8]"
        >
          <WhatsAppIcon className="h-3.5 w-3.5" />
          Register CAC with Dealo
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
