'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import Link from 'next/link';

import { useLocale } from '@/components/i18n/locale-context';
import { useModal } from '@/components/modals/modal-context';

import { TalentOpsConsole } from './talent-ops-console';

export function HeroSection() {
  const { open } = useModal();
  const { t } = useLocale();
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden bg-[#071f14] pt-[var(--safe-top)] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_42%,rgba(124,255,77,0.17),transparent_34%),radial-gradient(ellipse_at_10%_90%,rgba(20,184,166,0.18),transparent_42%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]"
      />
      <div className="container-page relative grid items-center gap-10 py-24 min-[340px]:py-28 sm:py-32 lg:min-h-[min(900px,100svh)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-24">
        <div className="max-w-2xl min-w-0 lg:py-10">
          <motion.div
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[11px] font-semibold tracking-wide text-white/85 shadow-sm backdrop-blur"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#9dff6b]" />
            {t('hero.badge')}
          </motion.div>

          <motion.h1
            className="display-title mt-5 text-[clamp(2.4rem,4.7vw,4.4rem)] leading-[0.99] text-white"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            {t('hero.titleBefore')}{' '}
            <span className="text-[#9dff6b]">{t('hero.titleAccent')}</span>
            {t('hero.titleAfter')}
          </motion.h1>

          <motion.p
            className="mt-5 max-w-xl text-[15px] leading-7 text-white/70 min-[340px]:text-base sm:mt-6 sm:text-lg sm:leading-8"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: reduce ? 0 : 0.12 }}
          >
            {t('hero.subtitle')}
          </motion.p>

          <motion.div
            className="mt-7 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap sm:mt-8"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: reduce ? 0 : 0.2 }}
          >
            <button
              type="button"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#9dff6b] px-6 py-3 text-sm font-bold text-[#071f14] shadow-[0_12px_36px_-14px_rgba(157,255,107,0.75)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#b5ff91]"
              onClick={() => open('hire')}
            >
              {t('cta.hire')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link
              href="/jobs"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
            >
              {t('nav.browseJobs')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <motion.div
            className="mt-8 grid grid-cols-1 gap-2.5 border-t border-white/15 pt-6 min-[420px]:grid-cols-2 xl:grid-cols-3"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, delay: reduce ? 0 : 0.28 }}
          >
            {[
              { icon: Zap, title: t('home.hero.f1.title'), sub: t('home.hero.f1.sub') },
              { icon: ShieldCheck, title: t('home.hero.f2.title'), sub: t('home.hero.f2.sub') },
              { icon: CheckCircle2, title: t('home.hero.f3.title'), sub: t('home.hero.f3.sub') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex min-w-0 items-start gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#9dff6b]/25 bg-white/10 text-[#9dff6b]">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-white/55">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        <motion.div
          className="relative min-w-0 lg:translate-x-3"
          initial={reduce ? false : { opacity: 0, scale: 0.96, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.7, delay: reduce ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <TalentOpsConsole />
        </motion.div>
      </div>
    </section>
  );
}
