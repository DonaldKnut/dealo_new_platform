'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Bot,
  CheckCircle2,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useLocale } from '@/components/i18n/locale-context';
import { cn } from '@/lib/utils';

const FEED = [
  { title: 'Sales Executive', company: 'Leadway Assurance', place: 'Lagos', score: 92 },
  { title: 'Customer Success Lead', company: 'Fintech NG', place: 'Remote', score: 88 },
  { title: 'Accountant', company: 'Dangote Industries', place: 'Ikeja', score: 84 },
  { title: 'HR Officer', company: 'Hoop Telecoms', place: 'Abuja', score: 81 },
] as const;

type Phase = 'scan' | 'match' | 'done';

export function JobAgentPromo({ as = 'section' }: { as?: 'section' | 'hero' }) {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => setTick((value) => value + 1), 2200);
    return () => window.clearInterval(timer);
  }, [reduce]);

  const phaseOf = (index: number): Phase => {
    const step = tick % (FEED.length * 2 + 2);
    if (step >= index * 2 + 2) return 'done';
    if (step >= index * 2 + 1) return 'match';
    return 'scan';
  };
  const showAlert = tick % (FEED.length * 2 + 2) >= FEED.length * 2;
  const Heading = as === 'hero' ? 'h1' : 'h2';

  return (
    <section
      className={cn(
        'relative overflow-hidden',
        as === 'hero' ? 'pb-14 pt-24 min-[340px]:pt-28 sm:pb-20 sm:pt-32' : 'py-14 sm:py-20',
      )}
      id="job-agent"
    >
      <div className="container-page">
        <div className="relative isolate overflow-hidden rounded-[1.5rem] border border-[#d6e8df] bg-[#071b12] text-white shadow-[0_36px_100px_-44px_rgba(4,47,46,0.75)] min-[360px]:rounded-[2rem]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_38%,rgba(124,255,77,0.16),transparent_36%),radial-gradient(ellipse_at_4%_92%,rgba(20,184,166,0.18),transparent_42%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(110deg,black,transparent_78%)]"
          />

          <div className="relative grid items-center gap-8 p-4 min-[360px]:p-6 sm:gap-10 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:p-14">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5 }}
              className="min-w-0"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#9dff6b]/25 bg-[#9dff6b]/[0.08] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c8ffad] min-[340px]:text-[11px]">
                <Sparkles className="h-3.5 w-3.5" />
                {t('ja.promo.eyebrow')}
              </span>

              <Heading className="mt-5 max-w-xl break-words font-display text-[clamp(2rem,4.4vw,3.8rem)] leading-[1.02] tracking-tight">
                {t('ja.promo.title')}
              </Heading>
              <p className="mt-4 max-w-xl text-[13.5px] leading-6 text-white/65 sm:text-base sm:leading-7">
                {t('ja.promo.body')}
              </p>

              <ul className="mt-6 grid gap-2.5">
                {(
                  [
                    [Target, 'ja.promo.b1'],
                    [Zap, 'ja.promo.b2'],
                    [ShieldCheck, 'ja.promo.b3'],
                  ] as const
                ).map(([Icon, key], index) => (
                  <motion.li
                    key={key}
                    initial={reduce ? false : { opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: reduce ? 0 : 0.1 + index * 0.07 }}
                    className="flex items-start gap-3 text-[13px] leading-5 text-white/85 sm:text-sm"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] text-[#a8ff79]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span>{t(key)}</span>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-2.5 min-[420px]:flex-row min-[420px]:flex-wrap">
                <Link
                  href="/dashboard/job-agent"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#9dff6b] px-5 py-3 text-sm font-bold text-[#071b12] shadow-[0_12px_36px_-14px_rgba(157,255,107,0.7)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#b5ff91]"
                >
                  <Radar className="h-4 w-4" />
                  {t('ja.promo.cta')}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                {as === 'section' ? (
                  <Link
                    href="/job-agent"
                    className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.06]"
                  >
                    {t('ja.promo.more')}
                    <ArrowRight className="h-4 w-4 text-white/60 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                  </Link>
                ) : null}
              </div>
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: reduce ? 0 : 0.08 }}
              className="relative min-w-0 lg:pl-3"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-[#7cff4d]/[0.08] blur-2xl sm:-inset-6"
              />
              <div className="relative overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#0b2819]/90 p-3 shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] backdrop-blur-xl min-[360px]:rounded-[1.7rem] min-[360px]:p-4 sm:p-5">
                <div className="flex items-center gap-3 border-b border-white/[0.08] pb-3.5">
                  <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#9dff6b]/20 bg-[#9dff6b]/[0.08] text-[#b8ff9a]">
                    {!reduce ? (
                      <motion.span
                        aria-hidden
                        className="absolute inset-0 rounded-2xl border border-[#9dff6b]/40"
                        animate={{ opacity: [0.2, 0.85, 0.2], scale: [0.94, 1.08, 0.94] }}
                        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    ) : null}
                    <Bot className="relative h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t('ja.eyebrow')}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/55">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute h-full w-full animate-ping rounded-full bg-[#9dff6b] opacity-60" />
                        <span className="relative h-1.5 w-1.5 rounded-full bg-[#9dff6b]" />
                      </span>
                      {t('ja.promo.scanning')}…
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-white/65 min-[420px]:inline-flex">
                    {t('ja.promo.match')}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                    {t('ja.side.hunts')}
                  </span>
                  <span className="h-1 w-20 overflow-hidden rounded-full bg-white/10">
                    <motion.span
                      className="block h-full w-1/2 rounded-full bg-[#9dff6b]"
                      animate={reduce ? undefined : { x: ['-100%', '200%'] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </span>
                </div>

                <ol className="mt-2.5 space-y-2" aria-label="Sample Job Agent matches">
                  {FEED.map((job, index) => {
                    const phase = reduce ? 'done' : phaseOf(index);
                    const applied = index % 2 === 0;
                    return (
                      <motion.li
                        key={job.title}
                        layout
                        className={cn(
                          'flex min-w-0 items-center gap-2.5 rounded-xl border px-2.5 py-2.5 transition-colors min-[360px]:gap-3 min-[360px]:px-3',
                          phase === 'scan'
                            ? 'border-white/[0.07] bg-white/[0.025]'
                            : 'border-[#9dff6b]/15 bg-[#9dff6b]/[0.045]',
                        )}
                      >
                        <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-[10px] font-bold tracking-wide text-white/80">
                          {phase === 'scan' && !reduce ? (
                            <motion.span
                              aria-hidden
                              className="absolute inset-0 rounded-xl border border-[#9dff6b]/35"
                              animate={{ opacity: [0.2, 0.8, 0.2] }}
                              transition={{ duration: 1.6, repeat: Infinity }}
                            />
                          ) : null}
                          {job.company.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold text-white min-[360px]:text-[13px]">
                            {job.title}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-white/45 min-[360px]:text-[11px]">
                            {job.company} <span aria-hidden>·</span> {job.place}
                          </p>
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                          {phase === 'scan' ? (
                            <motion.span
                              key="scan"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="h-1.5 w-8 shrink-0 overflow-hidden rounded-full bg-white/10 min-[360px]:w-10"
                              aria-label={t('ja.promo.scanning')}
                            >
                              <motion.span
                                className="block h-full w-1/2 rounded-full bg-[#9dff6b]/80"
                                animate={reduce ? undefined : { x: ['-100%', '200%'] }}
                                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                              />
                            </motion.span>
                          ) : phase === 'match' ? (
                            <motion.span
                              key="match"
                              initial={{ opacity: 0, scale: 0.88 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              className="shrink-0 rounded-full bg-[#9dff6b]/10 px-2 py-1 text-[10px] font-bold tabular-nums text-[#b8ff9a]"
                            >
                              {job.score}% <span className="hidden min-[420px]:inline">{t('ja.promo.match')}</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="done"
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className={cn(
                                'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold',
                                applied
                                  ? 'bg-emerald-300/10 text-emerald-200'
                                  : 'bg-sky-300/10 text-sky-200',
                              )}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span className="hidden min-[360px]:inline">
                                {t(applied ? 'ja.promo.applied' : 'ja.promo.ready')}
                              </span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    );
                  })}
                </ol>

                <AnimatePresence>
                  {showAlert || reduce ? (
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#9dff6b]/15 bg-[#9dff6b]/[0.07] px-3 py-2.5"
                    >
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#9dff6b]/10 text-[#b8ff9a]">
                        <Bell className="h-4 w-4" />
                      </span>
                      <p className="min-w-0 flex-1 text-[11px] font-medium leading-snug text-white/85">
                        {t('ja.promo.alert')}
                      </p>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#9dff6b]" />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-white/40">
                <ShieldCheck className="h-3.5 w-3.5 text-[#9dff6b]/70" />
                {t('ja.promo.b3')}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
