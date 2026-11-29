'use client';

import { useState } from 'react';

import { DEALO_JOB_AVATAR } from '@/lib/brand';
import { companyColor } from '@/lib/jobs-api';
import { cn } from '@/lib/utils';

export function CompanyLogo({ name, src, className }: { name: string; src: string | null; className?: string }) {
  const [srcBroken, setSrcBroken] = useState(false);
  const [fallbackBroken, setFallbackBroken] = useState(false);

  const initials = name
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

  if (src && !srcBroken) {
    return (
      <span className={cn('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white', className)}>
        {/* Logos come from many job sites, so a plain img avoids listing every host for next/image. */}
        <img
          src={src}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setSrcBroken(true)}
          className="h-full w-full object-contain p-1"
        />
      </span>
    );
  }

  if (!fallbackBroken) {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-black shadow-2xs',
          className,
        )}
      >
        <img
          src={DEALO_JOB_AVATAR}
          alt={name || 'Dealo'}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFallbackBroken(true)}
          className="h-full w-full object-contain p-0.5"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white', className)}
      style={{ background: `linear-gradient(140deg, ${companyColor(name)}, color-mix(in srgb, ${companyColor(name)} 55%, #000))` }}
    >
      {initials || '•'}
    </span>
  );
}
