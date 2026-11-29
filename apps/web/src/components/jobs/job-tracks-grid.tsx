'use client';

import { JOB_TRACKS, type JobTrackId } from '@dealo/shared';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { jobsCache } from '@/lib/jobs-cache';
import { cn } from '@/lib/utils';

type TrackCard = {
  id: JobTrackId;
  name: string;
  blurb: string;
  coverImage: string;
  coverAlt: string;
  count?: number;
};

function formatOpen(count: number) {
  return `${count.toLocaleString()} open`;
}

function trackSpan() {
  return '';
}

function trackAspect() {
  return 'aspect-[16/10] min-h-[8.75rem] sm:min-h-[9.5rem] lg:min-h-[9.75rem]';
}

function TrackTile({
  track,
  index,
  active,
  onSelect,
  reduce,
}: {
  track: TrackCard;
  index: number;
  active: boolean;
  onSelect: () => void;
  reduce: boolean | null;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => jobsCache.prefetchTrack(track.id)}
      onFocus={() => jobsCache.prefetchTrack(track.id)}
      aria-pressed={active}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: reduce ? 0 : index * 0.03, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      className={cn(
        'group relative w-full overflow-hidden rounded-2xl border text-left outline-none transition-[border-color,box-shadow,transform] duration-300',
        trackSpan(),
        trackAspect(),
        active
          ? 'border-brand shadow-[0_18px_40px_-22px_rgba(15,118,110,0.55)] ring-2 ring-brand/35'
          : 'border-border/80 shadow-[0_12px_28px_-22px_rgba(4,47,46,0.45)] hover:border-brand/40 hover:shadow-[0_20px_40px_-24px_rgba(15,118,110,0.35)]',
      )}
    >
      <Image
        src={track.coverImage}
        alt={track.coverAlt}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
        className={cn(
          'object-cover transition duration-700 ease-out will-change-transform',
          active ? 'scale-[1.04]' : 'group-hover:scale-[1.06]',
        )}
        priority={index < 2}
      />

      {/* Atmospheric overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,118,110,0.28),transparent_55%)] opacity-80 mix-blend-soft-light" />

      <div className="relative z-10 flex h-full flex-col justify-between p-3 sm:p-3.5">
        <div className="flex items-start justify-between gap-2">
          <motion.span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md',
              active
                ? 'border-brand/40 bg-brand text-white dark:text-[#071f14]'
                : 'border-white/25 bg-black/40 text-white',
            )}
          >
            {active ? <Check className="h-3 w-3" /> : null}
            {typeof track.count === 'number' ? (
              <motion.span
                key={track.count}
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="tabular-nums"
              >
                {formatOpen(track.count)}
              </motion.span>
            ) : (
              <span className="text-white/90">Exploring</span>
            )}
          </motion.span>

          <span
            className={cn(
              'inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition duration-300',
              'group-hover:border-white/50 group-hover:bg-white group-hover:text-foreground',
              active && 'border-brand/30 bg-brand text-white dark:text-[#071f14]',
            )}
          >
            <ArrowUpRight
              className={cn('h-3.5 w-3.5 transition duration-300', !reduce && 'group-hover:rotate-12 group-hover:scale-110')}
            />
          </span>
        </div>

        <div className="mt-auto rounded-xl bg-black/30 p-2.5 backdrop-blur-[2px]">
          <h3 className="font-display text-sm font-semibold leading-snug tracking-tight text-white drop-shadow-sm sm:text-[15px]">
            {track.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-white/85">
            {track.blurb}
          </p>
        </div>
      </div>
    </motion.button>
  );
}

export function JobTracksGrid({
  activeTrack,
  onSelect,
  className,
}: {
  activeTrack?: string;
  onSelect: (trackId: JobTrackId | undefined) => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' });
  const [tracks, setTracks] = useState<TrackCard[]>(
    JOB_TRACKS.map((t) => ({
      id: t.id,
      name: t.name,
      blurb: t.blurb,
      coverImage: t.coverImage,
      coverAlt: t.coverAlt,
    })),
  );

  useEffect(() => {
    let alive = true;
    const apply = (res: Awaited<ReturnType<typeof jobsCache.fetchTracks>>) => {
      setTracks(
        res.tracks.map((t) => ({
          id: t.id as JobTrackId,
          name: t.name,
          blurb: t.blurb,
          coverImage: t.coverImage,
          coverAlt: t.coverAlt,
          count: t.count,
        })),
      );
    };

    const cached = jobsCache.peekTracks();
    if (cached) apply(cached);

    void jobsCache
      .fetchTracks()
      .then((res) => {
        if (alive) apply(res);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const totalOpen = tracks.reduce((sum, t) => sum + (t.count ?? 0), 0);

  return (
    <section className={cn('relative space-y-6', className)} aria-label="Browse jobs by career track">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_70%)] blur-2xl"
      />

      <div ref={headerRef} className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <motion.p
            className="eyebrow"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={headerInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.4 }}
          >
            Browse by path
          </motion.p>
          <motion.h2
            className="mt-2 font-display text-[1.65rem] leading-tight tracking-tight text-foreground sm:text-3xl lg:text-[2.15rem]"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={headerInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.5, delay: reduce ? 0 : 0.05 }}
          >
            Find roles that match your lane
          </motion.h2>
          <motion.p
            className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={headerInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, delay: reduce ? 0 : 0.1 }}
          >
            Curated career tracks across Nigeria and remote — pick a lane to focus the board.
            {totalOpen > 0 ? (
              <>
                {' '}
                <span className="font-semibold text-foreground tabular-nums">{totalOpen.toLocaleString()}</span> roles open
                right now.
              </>
            ) : null}
          </motion.p>
        </div>

        {activeTrack ? (
          <motion.button
            type="button"
            onClick={() => onSelect(undefined)}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-surface-elevated px-3.5 py-2 text-sm font-semibold text-foreground transition hover:border-brand/40 hover:text-brand sm:self-auto"
          >
            Clear track
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand">1</span>
          </motion.button>
        ) : null}
      </div>

      <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-5">
        {tracks.map((track, index) => (
          <TrackTile
            key={track.id}
            track={track}
            index={index}
            active={activeTrack === track.id}
            reduce={reduce}
            onSelect={() => onSelect(track.id)}
          />
        ))}
      </div>
    </section>
  );
}
