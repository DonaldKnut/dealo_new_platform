import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const pads = {
  default: 'py-12 min-[340px]:py-20 sm:py-24 lg:py-28',
  tight: 'py-10 min-[340px]:py-14 sm:py-16',
  cta: 'py-12 min-[340px]:py-20 sm:py-24',
} as const;

export function MarketingSection({
  children,
  bordered = true,
  pad = 'default',
  tone,
  className,
  containerClassName,
  withContainer = true,
  id,
}: {
  id?: string;
  children: ReactNode;
  bordered?: boolean;
  pad?: keyof typeof pads;
  /** Brand/accent radial atmosphere — matches homepage sections. */
  tone?: 'plain' | 'soft';
  className?: string;
  containerClassName?: string;
  withContainer?: boolean;
}) {
  const content = withContainer ? (
    <div className={cn('container-page relative z-10', containerClassName)}>{children}</div>
  ) : (
    children
  );

  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-20',
        'relative overflow-hidden',
        bordered && 'border-t border-border/80',
        tone === 'soft' && 'section-atmosphere-soft',
        tone === 'plain' && 'section-atmosphere',
        pads[pad],
        className,
      )}
    >
      {content}
    </section>
  );
}
