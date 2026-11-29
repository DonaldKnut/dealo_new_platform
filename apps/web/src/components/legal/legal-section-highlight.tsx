'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export function LegalHighlightSection({
  id,
  title,
  badge,
  summaryPoints,
  children,
}: {
  id: string;
  title: string;
  badge: string;
  summaryPoints: string[];
  children: ReactNode;
}) {
  const [highlighted, setHighlighted] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === `#${id}`) {
        setHighlighted(true);
        window.setTimeout(() => {
          sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [id]);

  return (
    <motion.section
      ref={sectionRef}
      id={id}
      animate={
        highlighted
          ? {
              boxShadow: [
                '0 0 0 0 color-mix(in srgb, var(--brand) 0%, transparent)',
                '0 0 0 4px color-mix(in srgb, var(--brand) 28%, transparent)',
                '0 0 0 2px color-mix(in srgb, var(--brand) 18%, transparent)',
              ],
            }
          : undefined
      }
      transition={{ duration: 0.9, ease: 'easeOut' }}
      className={`mt-10 scroll-mt-24 transition-all duration-500 ${
        highlighted
          ? 'rounded-3xl border-2 border-brand bg-brand-soft/35 p-6 shadow-lg sm:p-8'
          : 'border-t border-border pt-8'
      }`}
    >
      {highlighted ? (
        <div className="mb-5 rounded-2xl border border-brand/30 bg-surface-elevated p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[10.5px] font-bold tracking-wider text-on-brand uppercase">
              <Sparkles className="h-3 w-3" />
              {badge}
            </span>
            <span className="text-[11px] font-medium text-muted">Key rules at a glance</span>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {summaryPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2 text-xs font-medium text-foreground">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <h2 className="font-display text-xl text-foreground sm:text-2xl">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted sm:text-base">{children}</div>
    </motion.section>
  );
}
