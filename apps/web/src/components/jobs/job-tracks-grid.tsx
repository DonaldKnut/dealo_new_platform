'use client';

import { JOB_TRACKS, type JobTrackId } from '@dealo/shared';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { jobsApi } from '@/lib/jobs-api';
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

function trackSpan(index: number) {
  // Two leads on large screens; even 2-col mosaic on tablet
  if (index === 0 || index === 1) return 'md:col-span-2 xl:col-span-2';
  return 'md:col-span-1 xl:col-span-1';
}

function trackAspect(index: number) {
  if (index === 0 || index === 1) {
    return 'aspect-[16/10] min-h-[13.5rem] sm:min-h-[15rem] lg:min-h-[17rem] xl:min-h-[18.5rem]';
  }
  return 'aspect-[16/11] min-h-[12rem] sm:min-h-[13rem] lg:min-h-[14rem]';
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
  const featured = index <= 1;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: reduce ? 0 : index * 0.045, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      className={cn(
        'group relative w-full overflow-hidden rounded-[1.35rem] border text-left outline-none transition-[border-color,box-shadow,transform] duration-300',
        trackSpan(index),
        trackAspect(index),
        active
          ? 'border-brand shadow-[0_24px_60px_-28px_rgba(15,118,110,0.55)] ring-2 ring-brand/35'
          : 'border-border/80 shadow-[0_18px_40px_-30px_rgba(4,47,46,0.45)] hover:border-brand/40 hover:shadow-[0_28px_60px_-28px_rgba(15,118,110,0.35)]',
      )}
    >
      <Image
        src={track.coverImage}
        alt={track.coverAlt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
        className={cn(
          'object-cover transition duration-700 ease-out will-change-transform',
          active ? 'scale-[1.04]' : 'group-hover:scale-[1.06]',
        )}
        priority={index < 2}
      />

      {/* Atmospheric overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,118,110,0.28),transparent_55%)] opacity-80 mix-blend-soft-light" />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-x-1/4 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent opacity-0 transition duration-500 group-hover:opacity-100"
        initial={false}
      />

      <div className={cn('relative z-10 flex h-full flex-col justify-between p-4 min-[400px]:p-5 sm:p-6', featured && 'xl:p-8')}>
        <div className="flex items-start justify-between gap-3">
          <motion.span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md',
              active
                ? 'border-brand/40 bg-brand text-white dark:text-[#071f14]'
                : 'border-white/25 bg-black/35 text-white',
            )}
          >
            {active ? <Check className="h-3 w-3" /> : null}
            {typeof track.count === 'number' ? (
              <motion.span
                key={track.count}
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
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
              'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md transition duration-300',
              'group-hover:border-white/50 group-hover:bg-white group-hover:text-foreground',
              active && 'border-brand/30 bg-brand text-white dark:text-[#071f14]',
            )}
          >
            <ArrowUpRight
              className={cn('h-4 w-4 transition duration-300', !reduce && 'group-hover:rotate-12 group-hover:scale-110')}
            />
          </span>
        </div>

        <div className="mt-auto max-w-md rounded-2xl bg-black/25 p-3.5 backdrop-blur-[2px] sm:p-4">
          <h3
            className={cn(
              'font-display font-semibold tracking-tight text-white drop-shadow-sm',
              featured ? 'text-2xl leading-tight sm:text-[1.75rem] lg:text-[2rem]' : 'text-lg leading-snug sm:text-xl',
            )}
          >
            {track.name}
          </h3>
          <p
            className={cn(
              'mt-2 text-sm leading-relaxed text-white/90 transition duration-300',
              featured ? 'line-clamp-3 max-w-sm sm:text-[15px]' : 'line-clamp-2 text-[13px]',
            )}
          >
            {track.blurb}
          </p>

          <div className="mt-4 h-px w-10 origin-left bg-white/45 transition duration-500 group-hover:w-16 group-hover:bg-brand" />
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
    void jobsApi
      .tracks()
      .then((res) => {
        if (!alive) return;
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

      <div className="relative grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 min-[480px]:gap-6 md:gap-7 xl:grid-cols-4 xl:gap-8">
        {tracks.map((track, index) => (
          <TrackTile
            key={track.id}
            track={track}
            index={index}
            active={activeTrack === track.id}
            reduce={reduce}
            onSelect={() => onSelect(activeTrack === track.id ? undefined : track.id)}
          />
        ))}
      </div>
    </section>
  );
}
