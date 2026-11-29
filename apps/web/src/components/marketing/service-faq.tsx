'use client';

import { ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

export interface ServiceFaqItem {
  q: string;
  a: string;
}

export function ServiceFaq({
  eyebrow = 'Frequently asked questions',
  title,
  description,
  items,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  items: ServiceFaqItem[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="container-page py-12 min-[340px]:py-16 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-left sm:text-center">
          <p className="eyebrow inline-flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5" />
            {eyebrow}
          </p>
          <h2 className="display-title mt-3 text-2xl font-bold text-foreground sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 text-sm leading-relaxed text-foreground/80 sm:text-base">
              {description}
            </p>
          ) : null}
        </div>

        <div className="mt-8 space-y-3">
          {items.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div
                key={item.q}
                className={cn(
                  'overflow-hidden rounded-2xl border transition-colors',
                  open
                    ? 'border-brand/45 bg-surface-elevated shadow-sm'
                    : 'border-border bg-surface-elevated/70 hover:border-brand/30',
                )}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIdx(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-foreground sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-brand transition-transform duration-200',
                      open && 'rotate-180',
                    )}
                  />
                </button>
                {open ? (
                  <div className="border-t border-border/60 px-5 py-4 text-sm leading-relaxed text-foreground/85">
                    {item.a}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
