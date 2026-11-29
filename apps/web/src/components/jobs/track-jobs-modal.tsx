'use client';

import {
  JOB_TRACKS,
  type JobListing,
  type JobListingDetail,
  type JobSearchResult,
  type JobTrackId,
} from '@dealo/shared';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Loader2,
  Search,
  SearchX,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { ModalCloseButton } from '@/components/ui/modal-close-button';
import type { AuthSessionUser } from '@/hooks/use-auth-session';
import type { TrackedApplication } from '@/lib/jobs-api';
import { jobsCache } from '@/lib/jobs-cache';
import { cn } from '@/lib/utils';

import { ApplyModal } from './apply-modal';
import { JobCard, JobCardSkeleton } from './job-card';
import { JobDetail } from './job-detail';

const TRACK_SLIDER_IMAGES: Record<JobTrackId, Array<{ src: string; alt: string }>> = {
  internship: [
    { src: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80', alt: 'Interns collaborating in a bright office' },
    { src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80', alt: 'Young team reviewing project notes together' },
    { src: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1400&q=80', alt: 'Mentorship and early-career training session' },
  ],
  'graduate-trainee': [
    { src: 'https://res.cloudinary.com/dyaetoldv/image/upload/f_auto,q_auto,w_1400/v1794675588/Professionals_standing_together___ea17387a_2K_mhujvl.jpg', alt: 'Graduate trainees standing together' },
    { src: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80', alt: 'Graduate cohort strategy workshop' },
    { src: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80', alt: 'Management trainees collaborating at work' },
  ],
  'software-engineering': [
    { src: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1400&q=80', alt: 'Developer writing code on laptop' },
    { src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80', alt: 'Software engineering workstation' },
    { src: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1400&q=80', alt: 'Product and engineering architecture planning' },
  ],
  law: [
    { src: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1400&q=80', alt: 'Law library and legal volumes' },
    { src: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1400&q=80', alt: 'Gavel and legal chambers desk' },
    { src: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=80', alt: 'Corporate counsel reviewing contracts' },
  ],
  'civil-engineering': [
    { src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1400&q=80', alt: 'Construction site with crane and engineers' },
    { src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80', alt: 'Architectural blueprints and structural engineering' },
    { src: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1400&q=80', alt: 'Civil infrastructure and site engineering' },
  ],
  accounting: [
    { src: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1400&q=80', alt: 'Financial reports and accounting desk' },
    { src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80', alt: 'Financial analytics and audit dashboard' },
    { src: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1400&q=80', alt: 'Corporate finance and treasury review' },
  ],
  nursing: [
    { src: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1400&q=80', alt: 'Clinical healthcare professional' },
    { src: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=80', alt: 'Medical team reviewing patient care records' },
    { src: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1400&q=80', alt: 'Hospital nursing and clinical operations' },
  ],
  admin: [
    { src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80', alt: 'Modern executive office workspace' },
    { src: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80', alt: 'Corporate conference room and office operations' },
    { src: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=80', alt: 'Organised front-desk and administrative hub' },
  ],
  'customer-service': [
    { src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80', alt: 'Customer support specialist at workstation' },
    { src: 'https://images.unsplash.com/photo-1556745757-8d76bdb6984b?auto=format&fit=crop&w=1400&q=80', alt: 'Client success and service interaction' },
    { src: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1400&q=80', alt: 'Client onboarding and relationship team' },
  ],
  'skilled-trades': [
    { src: 'https://res.cloudinary.com/dyaetoldv/image/upload/f_auto,q_auto,w_1400/v1794675588/Trade_and_office_workers_standing_2447b7b9_2K_a5nud0.jpg', alt: 'Skilled trades and technical workers' },
    { src: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1400&q=80', alt: 'Electrical and technical engineering workshop' },
    { src: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1400&q=80', alt: 'Welding and industrial site craftsmanship' },
  ],
};

export function TrackJobsModal({
  trackId,
  onClose,
  onSwitchTrack,
  onOpenOnBoard,
  saved,
  tracked,
  onToggleSave,
  onTracked,
  me,
}: {
  trackId: JobTrackId | null;
  onClose: () => void;
  onSwitchTrack: (id: JobTrackId) => void;
  onOpenOnBoard: (id: JobTrackId) => void;
  saved: Set<string>;
  tracked: Map<string, TrackedApplication>;
  onToggleSave: (job: JobListing) => void;
  onTracked: (app: TrackedApplication) => void;
  me: AuthSessionUser | null;
}) {
  const [mounted, setMounted] = useState(false);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [dealoOnly, setDealoOnly] = useState(false);
  const [result, setResult] = useState<JobSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<JobListingDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const track = trackId ? JOB_TRACKS.find((t) => t.id === trackId) ?? null : null;
  const slides = track ? TRACK_SLIDER_IMAGES[track.id] ?? [{ src: track.coverImage, alt: track.coverAlt }] : [];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset filters & slider when switching tracks
  useEffect(() => {
    if (!trackId) return;
    setQ('');
    setDebouncedQ('');
    setRemoteOnly(false);
    setDealoOnly(false);
    setSelectedId(null);
    setDetail(null);
    setMobileShowDetail(false);
    setSlideIdx(0);
  }, [trackId]);

  // Auto-advance profession hero image slider
  useEffect(() => {
    if (!trackId || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((cur) => (cur + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [trackId, slides.length]);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQ(q.trim()), 260);
    return () => window.clearTimeout(timer);
  }, [q]);

  // Body scroll lock + Escape key
  useEffect(() => {
    if (!trackId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !applyOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [trackId, applyOpen, onClose]);

  // Fetch jobs for the active track (SWR: show cached immediately, refresh silently)
  useEffect(() => {
    if (!trackId) return;
    let alive = true;
    const filters = {
      track: trackId,
      type: trackId === 'internship' ? ('INTERNSHIP' as const) : undefined,
      q: debouncedQ || undefined,
      remote: remoteOnly ? ('true' as const) : undefined,
      scope: dealoOnly ? ('dealo' as const) : undefined,
    };

    const cached = jobsCache.peekSearch(filters, 1);
    if (cached) {
      setResult(cached);
      setSelectedId((cur) => (cur && cached.items.some((j) => j.id === cur) ? cur : cached.items[0]?.id ?? null));
      setLoading(false);
    } else {
      setLoading(true);
    }

    void jobsCache
      .fetchSearch(filters, 1)
      .then((res) => {
        if (!alive) return;
        setResult(res);
        setSelectedId((cur) => (cur && res.items.some((j) => j.id === cur) ? cur : res.items[0]?.id ?? null));
      })
      .catch(() => {
        if (alive && !cached) setResult(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [trackId, debouncedQ, remoteOnly, dealoOnly]);

  // Fetch selected job detail (SWR: instant from cache, revalidate silently)
  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    let alive = true;
    const cached = jobsCache.peekDetail(selectedId);
    if (cached) {
      setDetail(cached);
      setDetailLoading(false);
    } else {
      setDetailLoading(true);
    }
    void jobsCache
      .fetchDetail(selectedId)
      .then((d) => {
        if (alive) setDetail(d);
      })
      .catch(() => {
        if (alive && !cached) setDetail(null);
      })
      .finally(() => {
        if (alive) setDetailLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedId]);

  const loadMore = async () => {
    if (!trackId || !result?.hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = await jobsCache.fetchSearch(
        {
          track: trackId,
          type: trackId === 'internship' ? 'INTERNSHIP' : undefined,
          q: debouncedQ || undefined,
          remote: remoteOnly ? 'true' : undefined,
          scope: dealoOnly ? 'dealo' : undefined,
        },
        result.page + 1,
      );
      setResult((cur) => (cur ? { ...next, items: [...cur.items, ...next.items] } : next));
    } finally {
      setLoadingMore(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <>
      <AnimatePresence>
        {track ? (
          <motion.div
            className="fixed inset-0 z-[190] flex items-end justify-center p-0 sm:items-center sm:p-4 lg:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop */}
            <motion.button
              type="button"
              aria-label="Close track browser"
              onClick={onClose}
              className="absolute inset-0 bg-[#04140d]/80 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Modal Shell */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${track.name} jobs`}
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative z-[191] flex h-[95dvh] w-full max-w-7xl flex-col overflow-hidden rounded-t-[1.5rem] border border-white/15 bg-background shadow-[0_40px_120px_-20px_rgba(0,0,0,0.65)] sm:h-[min(94dvh,64rem)] sm:rounded-[1.75rem]"
            >
              {/* Atmospheric Track Hero Header with Profession Image Slider (hidden on mobile when inspecting a role so details get full screen) */}
              <div
                className={cn(
                  'relative shrink-0 overflow-hidden bg-[#071f14] text-white',
                  mobileShowDetail && 'hidden lg:block',
                )}
              >
                <AnimatePresence mode="sync" initial={false}>
                  {slides[slideIdx % Math.max(slides.length, 1)] ? (
                    <motion.div
                      key={`${track.id}-${slideIdx}`}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 0.42, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={slides[slideIdx % slides.length]!.src}
                        alt={slides[slideIdx % slides.length]!.alt}
                        fill
                        sizes="(max-width: 1280px) 100vw, 1280px"
                        className="object-cover"
                        priority
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-r from-[#061c12]/95 via-[#061c12]/80 to-[#061c12]/45" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(157,255,107,0.16),transparent_55%)]" />

                <div className="relative z-10 px-4 py-3 sm:px-6 sm:py-4">
                  <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/25 sm:hidden" aria-hidden />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="display-title truncate text-lg leading-tight text-white sm:text-2xl">
                        {track.name}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#9dff6b]/30 bg-[#9dff6b]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9dff6b] tabular-nums">
                        <Sparkles className="h-3 w-3" />
                        {loading && !result ? 'Loading…' : `${(result?.total ?? 0).toLocaleString()} open`}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {slides.length > 1 ? (
                        <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-black/30 px-1.5 py-1 backdrop-blur-sm md:inline-flex">
                          <button
                            type="button"
                            aria-label="Previous background photo"
                            onClick={() => setSlideIdx((cur) => (cur - 1 + slides.length) % slides.length)}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex items-center gap-1 px-1">
                            {slides.map((_, i) => (
                              <button
                                key={i}
                                type="button"
                                aria-label={`Slide ${i + 1}`}
                                onClick={() => setSlideIdx(i)}
                                className={cn(
                                  'h-1.5 rounded-full transition-all',
                                  i === slideIdx ? 'w-4 bg-[#9dff6b]' : 'w-1.5 bg-white/40 hover:bg-white/70',
                                )}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            aria-label="Next background photo"
                            onClick={() => setSlideIdx((cur) => (cur + 1) % slides.length)}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          onOpenOnBoard(track.id);
                          onClose();
                        }}
                        className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:border-[#9dff6b]/60 hover:bg-white/15 sm:inline-flex"
                      >
                        Full board
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <ModalCloseButton
                        onClose={onClose}
                        className="border-white/20 bg-black/30 text-white backdrop-blur-sm hover:border-white/50 hover:bg-black/50 hover:text-white"
                      />
                    </div>
                  </div>

                  {/* Quick Track Switcher Strip */}
                  <div className="scrollbar-none mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {JOB_TRACKS.map((t) => {
                      const active = t.id === track.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onSwitchTrack(t.id)}
                          className={cn(
                            'shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition',
                            active
                              ? 'border-[#9dff6b] bg-[#9dff6b] font-semibold text-[#071f14]'
                              : 'border-white/15 bg-white/[0.06] text-white/80 hover:border-white/40 hover:text-white',
                          )}
                        >
                          {t.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Inline Search & Filter Toolbar (or compact Back + Close bar on mobile detail view) */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-surface/80 px-4 py-2.5 sm:px-6">
                <div className={cn('flex w-full items-center justify-between gap-2 lg:hidden', !mobileShowDetail && 'hidden')}>
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-brand/40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to {track.name}
                  </button>
                  <ModalCloseButton onClose={onClose} />
                </div>

                <div className={cn('flex w-full flex-wrap items-center gap-2', mobileShowDetail && 'hidden lg:flex')}>
                  <label className="flex min-w-[12rem] flex-1 items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1.5 focus-within:border-brand">
                    <Search className="h-3.5 w-3.5 shrink-0 text-brand" />
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder={`Search inside ${track.name}…`}
                      className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted sm:text-sm"
                      maxLength={100}
                    />
                    {q ? (
                      <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-muted hover:text-foreground">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </label>

                  <button
                    type="button"
                    aria-pressed={remoteOnly}
                    onClick={() => setRemoteOnly((v) => !v)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                      remoteOnly
                        ? 'border-brand bg-brand text-white dark:text-[#071f14]'
                        : 'border-border bg-surface-elevated text-foreground hover:border-brand/40',
                    )}
                  >
                    <Globe2 className="h-3.5 w-3.5" />
                    Remote
                  </button>

                  <button
                    type="button"
                    aria-pressed={dealoOnly}
                    onClick={() => setDealoOnly((v) => !v)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                      dealoOnly
                        ? 'border-brand bg-brand text-white dark:text-[#071f14]'
                        : 'border-border bg-surface-elevated text-foreground hover:border-brand/40',
                    )}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Easy apply
                  </button>
                </div>
              </div>

              {/* Split-Pane Master–Detail Body */}
              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,22rem)_1fr]">
                {/* Left: Scrollable Job List */}
                <div
                  className={cn(
                    'min-h-0 overflow-y-auto overscroll-contain border-r border-border/70 bg-surface/30 p-3 sm:p-4',
                    mobileShowDetail && 'hidden lg:block',
                  )}
                >
                  <div className="space-y-2.5">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => <JobCardSkeleton key={i} />)
                    ) : result?.items.length ? (
                      <>
                        {result.items.map((job, index) => (
                          <JobCard
                            key={job.id}
                            job={job}
                            index={index}
                            active={job.id === selectedId}
                            saved={saved.has(job.id)}
                            onSelect={() => {
                              setSelectedId(job.id);
                              setMobileShowDetail(true);
                            }}
                            onToggleSave={() => onToggleSave(job)}
                          />
                        ))}
                        {result.hasMore ? (
                          <button
                            type="button"
                            onClick={() => void loadMore()}
                            disabled={loadingMore}
                            className="btn-secondary w-full justify-center"
                          >
                            {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            Load more jobs
                          </button>
                        ) : (
                          <p className="py-3 text-center text-xs text-muted">
                            Showing all {result.items.length.toLocaleString()} loaded roles in {track.name}.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                        <SearchX className="mx-auto h-7 w-7 text-muted" />
                        <p className="mt-3 font-display text-lg text-foreground">No matching roles</p>
                        <p className="mt-1 text-xs text-muted">
                          Try clearing the keyword or toggling Remote / Easy apply.
                        </p>
                        {(q || remoteOnly || dealoOnly) ? (
                          <button
                            type="button"
                            onClick={() => {
                              setQ('');
                              setRemoteOnly(false);
                              setDealoOnly(false);
                            }}
                            className="btn-secondary mt-4 text-xs"
                          >
                            Reset filters
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Job Detail Pane */}
                <div
                  className={cn(
                    'min-h-0 overflow-y-auto overscroll-contain bg-surface-elevated',
                    !mobileShowDetail && 'hidden lg:block',
                  )}
                >
                  <AnimatePresence mode="wait">
                    {detail ? (
                      <motion.div
                        key={detail.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="min-h-full"
                      >
                        <JobDetail
                          job={detail}
                          compact={false}
                          saved={saved.has(detail.id)}
                          applied={tracked.has(detail.id)}
                          onApply={() => setApplyOpen(true)}
                          onToggleSave={() => onToggleSave(detail)}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="empty-detail"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-sm text-muted"
                      >
                        {detailLoading || loading ? (
                          <Loader2 className="h-6 w-6 animate-spin text-brand" />
                        ) : (
                          <Briefcase className="h-8 w-8 text-brand" />
                        )}
                        {detailLoading || loading ? 'Loading role details…' : 'Select a role on the left to inspect and apply.'}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {detail ? (
        <ApplyModal
          job={detail}
          open={applyOpen}
          onClose={() => setApplyOpen(false)}
          me={me}
          tracked={tracked.get(detail.id) ?? null}
          onTracked={onTracked}
        />
      ) : null}
    </>,
    document.body,
  );
}
