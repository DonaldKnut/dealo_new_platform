'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Building2,
  ChevronDown,
  Code2,
  CircleHelp,
  FileText,
  GraduationCap,
  Handshake,
  Kanban,
  KeyRound,
  Newspaper,
  Plug,
  Radar,
  Timer,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { useLocale } from '@/components/i18n/locale-context';
import type { TranslationKey } from '@/components/i18n/dictionaries';
import { isStaffRole, useAuthSession } from '@/hooks/use-auth-session';

type MegaItemDef = {
  href: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: LucideIcon;
  external?: boolean;
  badge?: string;
  /** Staff-only: ATS, hiring agents, API sandbox. */
  staffOnly?: boolean;
};

const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/api\/v1\/?$/,
  '',
);

/** AI products — talent Job Agent is public; hiring agents + ATS stay staff-gated. */
const aiDefs: MegaItemDef[] = [
  { href: '/job-agent', titleKey: 'mega.ai.jobAgent.title', descKey: 'mega.ai.jobAgent.desc', icon: Radar, badge: 'New' },
  { href: '/hiring-agents', titleKey: 'mega.ai.agents.title', descKey: 'mega.ai.agents.desc', icon: Bot, staffOnly: true },
  { href: '/ats', titleKey: 'mega.ai.ats.title', descKey: 'mega.ai.ats.desc', icon: Kanban, badge: 'New', staffOnly: true },
];

/** Partner / developer API — portal + partner sync + live docs (no duplicate Job Agent naming). */
const apiDefs: MegaItemDef[] = [
  { href: '/developers', titleKey: 'mega.api.portal.title', descKey: 'mega.api.portal.desc', icon: Code2 },
  {
    href: '/developers/job-agent',
    titleKey: 'mega.api.jobAgent.title',
    descKey: 'mega.api.jobAgent.desc',
    icon: Plug,
    badge: 'New',
  },
  {
    href: `${API_ORIGIN}/api/docs`,
    titleKey: 'mega.api.docs.title',
    descKey: 'mega.api.docs.desc',
    icon: BookOpen,
    external: true,
  },
  {
    href: '/dashboard/developer',
    titleKey: 'mega.api.sandbox.title',
    descKey: 'mega.api.sandbox.desc',
    icon: KeyRound,
    badge: 'Free',
    staffOnly: true,
  },
];

/** Hiring services only — managed + direct first (core revenue). */
const offerDefs: MegaItemDef[] = [
  {
    href: '/services/managed-staffing',
    titleKey: 'mega.managed.title',
    descKey: 'mega.managed.desc',
    icon: Handshake,
  },
  {
    href: '/services/direct-recruitment',
    titleKey: 'mega.direct.title',
    descKey: 'mega.direct.desc',
    icon: Building2,
  },
  {
    href: '/services/contract-cover',
    titleKey: 'mega.cover.title',
    descKey: 'mega.cover.desc',
    icon: Timer,
  },
  {
    href: '/services/talent-training',
    titleKey: 'mega.train.title',
    descKey: 'mega.train.desc',
    icon: GraduationCap,
  },
  {
    href: '/partners',
    titleKey: 'mega.partners.title',
    descKey: 'mega.partners.desc',
    icon: Plug,
    badge: 'New',
  },
];

/** Job-seeker tools + guides — Jobs is a top-level nav link, not duplicated here. */
const resourceDefs: MegaItemDef[] = [
  {
    href: '/resume-builder',
    titleKey: 'mega.cv.title',
    descKey: 'mega.cv.desc',
    icon: FileText,
  },
  {
    href: '/for-professionals',
    titleKey: 'mega.professionals.title',
    descKey: 'mega.professionals.desc',
    icon: UserRound,
  },
  {
    href: '/blog',
    titleKey: 'mega.blog.title',
    descKey: 'mega.blog.desc',
    icon: Newspaper,
  },
  {
    href: '/faq',
    titleKey: 'mega.faq.title',
    descKey: 'mega.faq.desc',
    icon: CircleHelp,
  },
];

type MegaItem = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  external?: boolean;
  badge?: string;
};

type ActiveMega = {
  id: string;
  label: string;
  items: MegaItem[];
  triggerRect: DOMRect;
  direction: number;
};

type MegaListener = (state: ActiveMega | null) => void;

/**
 * Shared coordinator so all header mega-menus render into ONE morphing dropdown
 * that glides smoothly from trigger to trigger instead of closing & reopening.
 */
const megaStore = (() => {
  let current: ActiveMega | null = null;
  let closeTimer: number | null = null;
  const listeners = new Set<MegaListener>();

  const emit = () => {
    for (const fn of listeners) fn(current);
  };

  const clearTimer = () => {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  return {
    get: () => current,
    subscribe(fn: MegaListener) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    open(id: string, label: string, items: MegaItem[], triggerRect: DOMRect) {
      clearTimer();
      const prevLeft = current?.triggerRect.left;
      const direction =
        prevLeft === undefined || current?.id === id
          ? 0
          : triggerRect.left >= prevLeft
            ? 1
            : -1;
      current = { id, label, items, triggerRect, direction };
      emit();
    },
    keepOpen() {
      clearTimer();
    },
    scheduleClose() {
      clearTimer();
      closeTimer = window.setTimeout(() => {
        current = null;
        emit();
      }, 170);
    },
    closeNow() {
      clearTimer();
      if (current !== null) {
        current = null;
        emit();
      }
    },
    updateRect(id: string, triggerRect: DOMRect) {
      if (current && current.id === id) {
        current = { ...current, triggerRect };
        emit();
      }
    },
  };
})();

let portalOwnerCount = 0;

function SharedMegaPortal() {
  const [active, setActive] = useState<ActiveMega | null>(() => megaStore.get());
  const [hovered, setHovered] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    return megaStore.subscribe((next) => {
      setActive(next);
      setHovered(null);
    });
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') megaStore.closeNow();
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('[data-mega-trigger="true"]')) return;
      megaStore.closeNow();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [active]);

  if (!mounted) return null;

  const computeBox = (state: ActiveMega) => {
    const margin = 16;
    const gap = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const idealWidth = state.items.length <= 3 ? 20 * 16 : 31 * 16;
    const width = Math.min(idealWidth, Math.max(272, vw - margin * 2));
    let top = Math.max(state.triggerRect.bottom + gap, margin);
    const maxHeight = Math.max(180, vh - top - margin);
    if (top + 200 > vh - margin) {
      top = Math.max(margin, Math.min(top, vh - margin - 200));
    }
    let left = state.triggerRect.left + state.triggerRect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, vw - margin - width));
    return { top, left, width, maxHeight };
  };

  const box = active ? computeBox(active) : null;
  const columns = active && active.items.length <= 3 ? 1 : 2;

  return createPortal(
    <AnimatePresence>
      {active && box ? (
        <motion.div
          key="shared-mega-panel"
          ref={panelRef}
          initial={{
            opacity: 0,
            y: 10,
            scale: 0.96,
            left: box.left,
            top: box.top,
            width: box.width,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            left: box.left,
            top: box.top,
            width: box.width,
          }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{
            opacity: { duration: 0.18 },
            scale: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            left: { type: 'spring', stiffness: 420, damping: 34 },
            width: { type: 'spring', stiffness: 420, damping: 34 },
            top: { type: 'spring', stiffness: 420, damping: 34 },
          }}
          style={{
            position: 'fixed',
            maxHeight: box.maxHeight,
            zIndex: 80,
            transformOrigin: 'top center',
          }}
          className="overflow-hidden rounded-2xl border border-border bg-surface-elevated/98 p-2 shadow-[0_24px_60px_rgba(4,47,46,0.2)] backdrop-blur-md sm:p-2.5"
          onMouseEnter={() => megaStore.keepOpen()}
          onMouseLeave={() => megaStore.scheduleClose()}
          role="menu"
          aria-label={active.label}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent"
          />
          <div className="max-h-[inherit] overflow-y-auto overscroll-contain">
            <AnimatePresence mode="popLayout" initial={false} custom={active.direction}>
              <motion.div
                key={active.id}
                custom={active.direction}
                variants={{
                  enter: (dir: number) => ({
                    opacity: 0,
                    x: dir === 0 ? 0 : dir * 28,
                  }),
                  center: { opacity: 1, x: 0 },
                  exit: (dir: number) => ({
                    opacity: 0,
                    x: dir === 0 ? 0 : dir * -24,
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`grid gap-1 ${columns === 2 ? 'min-[540px]:grid-cols-2' : 'grid-cols-1'}`}
                onMouseLeave={() => setHovered(null)}
              >
                {active.items.map((item, index) => {
                  const Icon = item.icon;
                  const isHovered = hovered === index;
                  return (
                    <Link
                      key={item.href + item.title}
                      href={item.href}
                      role="menuitem"
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className="group relative flex gap-2.5 rounded-xl p-2.5"
                      onClick={() => megaStore.closeNow()}
                      onMouseEnter={() => setHovered(index)}
                      onFocus={() => setHovered(index)}
                    >
                      {isHovered ? (
                        <motion.span
                          layoutId="mega-hover-shared"
                          className="absolute inset-0 rounded-xl border border-brand/15 bg-surface"
                          transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                        />
                      ) : null}
                      <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 sm:h-9 sm:w-9">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="relative z-10 min-w-0 flex-1">
                        <span className="flex items-center gap-1 text-[13px] font-semibold text-foreground transition-colors duration-200 group-hover:text-brand">
                          {item.title}
                          {item.badge ? (
                            <span className="rounded-full bg-brand px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white dark:text-[#071f14]">
                              {item.badge}
                            </span>
                          ) : null}
                          <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 translate-y-0.5 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                        </span>
                        <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

function MegaMenu({ label, items }: { label: string; items: MegaItem[] }) {
  const [isActive, setIsActive] = useState(false);
  const [isPortalOwner, setIsPortalOwner] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (portalOwnerCount === 0) {
      portalOwnerCount += 1;
      setIsPortalOwner(true);
      return () => {
        portalOwnerCount = Math.max(0, portalOwnerCount - 1);
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    return megaStore.subscribe((state) => {
      setIsActive(state?.id === label);
    });
  }, [label]);

  const openThis = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    megaStore.open(label, label, items, rect);
  }, [label, items]);

  useLayoutEffect(() => {
    if (!isActive) return;
    const onReposition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) megaStore.updateRect(label, rect);
    };
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
    return () => {
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [isActive, label]);

  return (
    <div
      className="relative"
      onMouseEnter={openThis}
      onMouseLeave={() => megaStore.scheduleClose()}
    >
      <button
        ref={triggerRef}
        data-mega-trigger="true"
        type="button"
        className="link-anim cursor-pointer whitespace-nowrap py-1"
        aria-expanded={isActive}
        aria-haspopup="menu"
        onClick={() => {
          if (isActive) megaStore.closeNow();
          else openThis();
        }}
      >
        {label}
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${isActive ? 'rotate-180' : ''}`}
        />
      </button>
      {isPortalOwner ? <SharedMegaPortal /> : null}
    </div>
  );
}

function useTranslatedItems(defs: MegaItemDef[], staffOnlyVisible = false): MegaItem[] {
  const { t } = useLocale();
  return useMemo(
    () =>
      defs
        .filter((item) => staffOnlyVisible || !item.staffOnly)
        .map((item) => ({
          href: item.href,
          icon: item.icon,
          external: item.external,
          badge: item.badge,
          title: t(item.titleKey),
          description: t(item.descKey),
        })),
    [defs, staffOnlyVisible, t],
  );
}

function useStaffMenu() {
  const { user } = useAuthSession();
  return Boolean(user && isStaffRole(user.roles));
}

export function HeaderMegaMenu({ label }: { label?: string }) {
  const { t } = useLocale();
  const items = useTranslatedItems(offerDefs);
  return <MegaMenu label={label ?? t('nav.offer')} items={items} />;
}

export function ResourcesMegaMenu({ label }: { label?: string }) {
  const { t } = useLocale();
  const items = useTranslatedItems(resourceDefs);
  return <MegaMenu label={label ?? t('nav.resources')} items={items} />;
}

export function AiMegaMenu({ label }: { label?: string }) {
  const { t } = useLocale();
  const staff = useStaffMenu();
  const items = useTranslatedItems(aiDefs, staff);
  return <MegaMenu label={label ?? t('nav.ai')} items={items} />;
}

export function ApiMegaMenu({ label }: { label?: string }) {
  const { t } = useLocale();
  const staff = useStaffMenu();
  const items = useTranslatedItems(apiDefs, staff);
  return <MegaMenu label={label ?? t('nav.api')} items={items} />;
}

export function ProductsMegaMenu({ label }: { label?: string }) {
  const { t } = useLocale();
  const staff = useStaffMenu();
  const aiItems = useTranslatedItems(aiDefs, staff);
  const apiItems = useTranslatedItems(apiDefs, staff);
  const items = useMemo(() => [...aiItems, ...apiItems], [aiItems, apiItems]);
  return <MegaMenu label={label ?? t('nav.products')} items={items} />;
}

export function useAiItems() {
  const staff = useStaffMenu();
  return useTranslatedItems(aiDefs, staff);
}

export function useApiItems() {
  const staff = useStaffMenu();
  return useTranslatedItems(apiDefs, staff);
}

export function useProductItems() {
  const staff = useStaffMenu();
  const aiItems = useTranslatedItems(aiDefs, staff);
  const apiItems = useTranslatedItems(apiDefs, staff);
  return useMemo(() => [...aiItems, ...apiItems], [aiItems, apiItems]);
}

export function useOfferItems() {
  return useTranslatedItems(offerDefs);
}

export function useResourceItems() {
  return useTranslatedItems(resourceDefs);
}

/** @deprecated Prefer useOfferItems / useResourceItems for live translations */
export const offerItems = offerDefs.map((item) => ({
  href: item.href,
  title: item.titleKey,
  description: item.descKey,
  icon: item.icon,
}));

/** @deprecated Prefer useOfferItems / useResourceItems for live translations */
export const resourceItems = resourceDefs.map((item) => ({
  href: item.href,
  title: item.titleKey,
  description: item.descKey,
  icon: item.icon,
}));
