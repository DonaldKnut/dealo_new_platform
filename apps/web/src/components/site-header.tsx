'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { AnimatedHamburger } from '@/components/animated-hamburger';
import { BrandLogo } from '@/components/brand-logo';
import {
  HeaderMegaMenu,
  ProductsMegaMenu,
  ResourcesMegaMenu,
  SharedMegaPortal,
  useProductItems,
  useOfferItems,
  useResourceItems,
} from '@/components/header-mega-menu';
import { LanguageSwitcher } from '@/components/i18n/language-switcher';
import { useLocale } from '@/components/i18n/locale-context';
import { useModal } from '@/components/modals/modal-context';
import {
  getPrimaryCta,
  useAuthSession,
} from '@/hooks/use-auth-session';
import { apiFetch } from '@/lib/api';

import { ThemeToggle } from './theme-toggle';

const DARK_HERO_PATHS = new Set(['/hiring-agents', '/for-professionals']);

export function SiteHeader() {
  const { open } = useModal();
  const router = useRouter();
  const { t } = useLocale();
  const offerItems = useOfferItems();
  const resourceItems = useResourceItems();
  const productItems = useProductItems();
  const { user, loading, refresh } = useAuthSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  // Pages that open on a dark hero need the light logo and text until the header gets its own background.
  const onDark = DARK_HERO_PATHS.has(pathname) && !scrolled && !mobileOpen;
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) setMobileSection(null);
  }, [mobileOpen]);

  const mobileSections = [
    { id: 'offer', label: t('nav.offer'), items: offerItems },
    { id: 'products', label: t('nav.products'), items: productItems },
    { id: 'resources', label: t('nav.resources'), items: resourceItems },
  ];

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [accountOpen]);

  const cta = user ? getPrimaryCta(user.roles) : null;
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.email
    : '';

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // continue
    }
    setAccountOpen(false);
    setMobileOpen(false);
    await refresh();
    router.push('/');
    router.refresh();
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 pt-[var(--safe-top)] transition-[background,border-color,box-shadow,backdrop-filter] duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-border backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
      style={
        scrolled || mobileOpen
          ? { background: 'var(--header-bg)', boxShadow: '0 8px 28px rgba(4, 47, 46, 0.06)' }
          : undefined
      }
    >
      <div className="container-page flex h-14 items-center justify-between gap-1.5 min-[230px]:gap-2 min-[340px]:h-[4.25rem] min-[340px]:gap-3 sm:h-20 sm:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-4 min-[340px]:gap-5 xl:gap-8">
          <div className="min-w-0 max-w-[46%] min-[280px]:max-w-[52%] min-[340px]:max-w-none">
            <BrandLogo priority force={onDark ? 'dark' : 'auto'} />
          </div>

          <nav
            data-on-dark={onDark ? 'true' : undefined}
            className={`hidden items-center gap-5 text-sm xl:gap-7 lg:flex ${onDark ? 'text-white/80' : 'text-muted'}`}
          >
            <HeaderMegaMenu label={t('nav.offer')} />
            <Link href="/jobs" className="link-anim whitespace-nowrap py-1">
              {t('nav.jobs')}
            </Link>
            <ProductsMegaMenu label={t('nav.products')} />
            <ResourcesMegaMenu label={t('nav.resources')} />
          </nav>
          <SharedMegaPortal />
        </div>

        <div className="flex shrink-0 items-center gap-1 min-[230px]:gap-1.5 min-[340px]:gap-2 sm:gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <ThemeToggle />

          {!loading && user ? (
            <>
              <div ref={accountRef} className="relative hidden sm:block">
                <button
                  type="button"
                  className="inline-flex max-w-[10rem] items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-sm font-medium text-foreground transition hover:border-brand/40"
                  onClick={() => setAccountOpen((value) => !value)}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                    {(user.firstName?.[0] || user.email[0] || 'D').toUpperCase()}
                  </span>
                  <span className="truncate">{user.firstName || 'Account'}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </button>
                <AnimatePresence>
                  {accountOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface-elevated p-1.5 shadow-xl"
                    >
                      <p className="truncate px-3 py-2 text-xs text-muted">{displayName}</p>
                      <Link
                        href={cta?.href ?? '/dashboard'}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
                        onClick={() => setAccountOpen(false)}
                      >
                        <LayoutDashboard className="h-4 w-4 text-brand" />
                        {t('nav.dashboard')}
                      </Link>
                      <Link
                        href="/dashboard/settings"
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Settings className="h-4 w-4 text-brand" />
                        {t('nav.settings')}
                      </Link>
                      <button
                        type="button"
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
                        onClick={() => void logout()}
                      >
                        <LogOut className="h-4 w-4 text-brand" />
                        {t('nav.signOut')}
                      </button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
              {cta ? (
                <Link
                  href={cta.href}
                  className={`btn-primary hidden px-4 py-2 text-sm sm:inline-flex ${
                    onDark ? 'bg-[#9dff6b] text-[#071f14] hover:bg-[#b5ff91]' : ''
                  }`}
                >
                  {cta.label}
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                data-on-dark={onDark ? 'true' : undefined}
                className={`link-anim hidden py-1 text-sm font-medium sm:inline-flex ${onDark ? 'text-white/85' : 'text-muted'}`}
              >
                {t('nav.signIn')}
              </Link>
              <button
                type="button"
                onClick={() => open('hire')}
                className={`btn-primary hidden px-4 py-2 text-sm sm:inline-flex ${
                  onDark
                    ? 'border border-[#9dff6b]/35 bg-[#0e3f2a] text-white shadow-sm hover:border-[#9dff6b]/60 hover:bg-[#145338]'
                    : ''
                }`}
              >
                {t('nav.hireTalent')}
              </button>
            </>
          )}

          <span className={onDark ? 'inline-flex rounded-full bg-white lg:hidden' : 'contents'}>
            <AnimatedHamburger open={mobileOpen} onToggle={() => setMobileOpen((value) => !value)} />
          </span>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-surface-elevated/95 backdrop-blur-md lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-h-[calc(100svh-3.5rem)] flex-col gap-1 overflow-y-auto overscroll-contain px-3 py-3 min-[340px]:px-4 min-[340px]:py-4"
            >
              <LanguageSwitcher variant="row" />

              <p className="px-2.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand min-[340px]:px-3">
                {t('nav.startHere')}
              </p>
              <div className="mb-2 grid gap-2 min-[420px]:grid-cols-2">
                <button
                  type="button"
                  className="group flex items-center gap-3 rounded-2xl border border-[#0f766e]/25 bg-[#0c4a3e] px-3 py-3 text-left text-sm font-semibold text-white shadow-sm transition hover:bg-[#0f5c4d] dark:border-[#9dff6b]/30 dark:bg-[#103826] dark:text-white dark:hover:border-[#9dff6b]/55 dark:hover:bg-[#154831]"
                  onClick={() => {
                    setMobileOpen(false);
                    open('hire');
                  }}
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white dark:bg-[#9dff6b]/15 dark:text-[#9dff6b]">
                    <BriefcaseBusiness className="h-4 w-4" />
                  </span>
                  <span className="text-white">{t('nav.hireTalent')}</span>
                </button>
                <Link
                  href="/jobs"
                  className="group flex items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-3 text-sm font-semibold text-foreground transition hover:border-brand/40 hover:bg-brand-soft/40"
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <UserRound className="h-4 w-4" />
                  </span>
                  {t('nav.browseJobs')}
                </Link>
              </div>

              <div className="my-1 h-px bg-border" />

              {mobileSections.map((section) => (
                <MobileSection
                  key={section.id}
                  label={section.label}
                  open={mobileSection === section.id}
                  onToggle={() =>
                    setMobileSection((current) => (current === section.id ? null : section.id))
                  }
                  items={section.items}
                  onNavigate={() => setMobileOpen(false)}
                />
              ))}
              <Link
                href="/contact"
                className="rounded-xl px-2.5 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface min-[340px]:px-3 min-[340px]:py-3"
                onClick={() => setMobileOpen(false)}
              >
                {t('nav.contact')}
              </Link>

              <div className="my-2 h-px bg-border" />

              {user ? (
                <div className="mt-2 grid gap-2">
                  <p className="px-2 text-xs text-muted">{displayName}</p>
                  <Link
                    href={cta?.href ?? '/dashboard'}
                    className="btn-primary"
                    onClick={() => setMobileOpen(false)}
                  >
                    {cta?.label ?? t('nav.dashboard')}
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    className="btn-secondary"
                    onClick={() => setMobileOpen(false)}
                  >
                    {t('nav.settings')}
                  </Link>
                  <button type="button" className="btn-secondary" onClick={() => void logout()}>
                    {t('nav.signOut')}
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="rounded-xl px-2.5 py-2.5 text-center text-sm font-medium text-muted transition hover:bg-surface hover:text-foreground min-[340px]:px-3 min-[340px]:py-3"
                  onClick={() => setMobileOpen(false)}
                >
                  {t('nav.signIn')}
                </Link>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function MobileSection({
  label,
  open,
  onToggle,
  items,
  onNavigate,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  items: Array<{ href: string; title: string; icon: typeof UserRound; external?: boolean; badge?: string }>;
  onNavigate: () => void;
}) {
  return (
    <div className="min-w-0">
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 text-left text-sm font-medium text-foreground min-[340px]:px-3 min-[340px]:py-3"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand min-[340px]:text-[11px]">
          {label}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {/* CSS grid accordion — nested Framer height:0 + overflow-hidden often stays closed on mobile Safari */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-1 pb-2" aria-hidden={!open}>
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href + item.title}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  tabIndex={open ? undefined : -1}
                  className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground min-[340px]:gap-3 min-[340px]:px-3 min-[340px]:py-3"
                  onClick={onNavigate}
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 break-words transition-transform duration-300 ease-out group-hover:translate-x-1">
                    {item.title}
                  </span>
                  {item.badge ? (
                    <span className="ml-auto shrink-0 rounded-full bg-brand px-1.5 py-px text-[9px] font-bold uppercase text-white dark:text-[#071f14]">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
