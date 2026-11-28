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

import type { AuthSessionUser } from '@/hooks/use-auth-session';
import { jobsApi, type TrackedApplication } from '@/lib/jobs-api';
import { cn } from '@/lib/utils';

import { ApplyModal } from './apply-modal';
import { JobCard, JobCardSkeleton } from './job-card';
import { JobDetail } from './job-detail';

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

  const track = trackId ? JOB_TRACKS.find((t) => t.id === trackId) ?? null : null;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset filters when switching tracks
  useEffect(() => {
    if (!trackId) return;
    setQ('');
    setDebouncedQ('');
    setRemoteOnly(false);
    setDealoOnly(false);
    setSelectedId(null);
    setDetail(null);
    setMobileShowDetail(false);
  }, [trackId]);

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

  // Fetch jobs for the active track
  useEffect(() => {
    if (!trackId) return;
    let alive = true;
    setLoading(true);
    void jobsApi
      .list({
        track: trackId,
        type: trackId === 'internship' ? 'INTERNSHIP' : undefined,
        q: debouncedQ || undefined,
        remote: remoteOnly || undefined,
        scope: dealoOnly ? 'dealo' : undefined,
        page: 1,
        limit: 20,
      })
      .then((res) => {
        if (!alive) return;
        setResult(res);
        setSelectedId((cur) => (cur && res.items.some((j) => j.id === cur) ? cur : res.items[0]?.id ?? null));
      })
      .catch(() => {
        if (alive) setResult({ items: [], total: 0, page: 1, hasMore: false, sources: [] });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [trackId, debouncedQ, remoteOnly, dealoOnly]);

  // Fetch selected job detail
  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    let alive = true;
    setDetailLoading(true);
    void jobsApi
      .one(selectedId)
      .then((d) => {
        if (alive) setDetail(d);
      })
      .catch(() => {
        if (alive) setDetail(null);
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
      const next = await jobsApi.list({
        track: trackId,
        type: trackId === 'internship' ? 'INTERNSHIP' : undefined,
        q: debouncedQ || undefined,
        remote: remoteOnly || undefined,
        scope: dealoOnly ? 'dealo' : undefined,
        page: result.page + 1,
        limit: 20,
      });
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
              className="relative z-[191] flex h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-[1.75rem] border border-white/15 bg-background shadow-[0_40px_120px_-20px_rgba(0,0,0,0.65)] sm:h-[min(90dvh,56rem)] sm:rounded-[1.75rem]"
            >
              {/* Atmospheric Track Hero Header */}
              <div className="relative shrink-0 overflow-hidden bg-[#071f14] text-white">
                <Image
                  src={track.coverImage}
                  alt={track.coverAlt}
                  fill
                  sizes="(max-width: 1200px) 100vw, 1152px"
                  className="object-cover opacity-35"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#061c12] via-[#061c12]/88 to-[#061c12]/55" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(157,255,107,0.16),transparent_55%)]" />

                <div className="relative z-10 px-4 pt-4 pb-3 sm:px-6 sm:pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9dff6b]/30 bg-[#9dff6b]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9dff6b]">
                          <Sparkles className="h-3 w-3" />
                          Career track
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                          {loading && !result ? 'Loading…' : `${(result?.total ?? 0).toLocaleString()} open`}
                        </span>
                      </div>
                      <h2 className="display-title mt-2 text-2xl leading-tight text-white sm:text-3xl">
                        {track.name}
                      </h2>
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                        {track.blurb}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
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
                      <button
                        type="button"
                        aria-label="Close"
                        onClick={onClose}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-black/50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Track Switcher Strip */}
                  <div className="scrollbar-none mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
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

              {/* Inline Search & Filter Toolbar */}
              <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border bg-surface/80 px-4 py-2.5 sm:px-6">
                {mobileShowDetail ? (
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-foreground lg:hidden"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to {track.name}
                  </button>
                ) : (
                  <>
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
                  </>
                )}
              </div>

              {/* Split-Pane Master–Detail Body */}
              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,24rem)_1fr]">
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
                    'min-h-0 overflow-hidden bg-surface-elevated',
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
                        className="h-full"
                      >
                        <JobDetail
                          job={detail}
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
