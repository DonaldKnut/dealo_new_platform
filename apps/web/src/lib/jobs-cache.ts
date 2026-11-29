'use client';

import type { JobListing, JobListingDetail, JobSearchResult, JobTrackId } from '@dealo/shared';

import { jobsApi, type JobFilters } from '@/lib/jobs-api';

const STORAGE_PREFIX = 'dealo_jobs_swr_v1:';
const SEARCH_TTL_MS = 30 * 60_000; // keep cached job lists usable for 30 min while revalidating
const META_TTL_MS = 30 * 60_000;
const DETAIL_TTL_MS = 60 * 60_000;
const MAX_SEARCH_KEYS = 35;
const MAX_DETAIL_KEYS = 80;

type Stored<T> = {
  ts: number;
  data: T;
};

type FeaturedPayload = Awaited<ReturnType<typeof jobsApi.featured>>;
type TracksPayload = Awaited<ReturnType<typeof jobsApi.tracks>>;

const memSearch = new Map<string, Stored<JobSearchResult>>();
const memDetail = new Map<string, Stored<JobListingDetail>>();
let memFeatured: Stored<FeaturedPayload> | null = null;
let memTracks: Stored<TracksPayload> | null = null;
const inFlight = new Map<string, Promise<unknown>>();

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readStorage<T>(key: string, ttlMs: number): T | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored<T>;
    if (!parsed || typeof parsed.ts !== 'number' || Date.now() - parsed.ts > ttlMs) {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeStorage<T>(key: string, data: T) {
  if (!canUseStorage()) return;
  try {
    const payload: Stored<T> = { ts: Date.now(), data };
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(payload));
  } catch {
    // Quota exceeded or private browsing — prune oldest cached job keys once and ignore
    try {
      const keys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
      }
      for (const k of keys.slice(0, Math.ceil(keys.length / 2))) {
        window.localStorage.removeItem(k);
      }
    } catch {
      // ignore
    }
  }
}

function trimMap<T>(map: Map<string, T>, max: number) {
  while (map.size > max) {
    const first = map.keys().next().value;
    if (first === undefined) break;
    map.delete(first);
  }
}

export function searchCacheKey(filters: JobFilters, page = 1): string {
  return JSON.stringify({
    q: filters.q?.trim().toLowerCase() ?? '',
    location: filters.location?.trim().toLowerCase() ?? '',
    remote: filters.remote ?? '',
    type: filters.type ?? '',
    category: filters.category?.trim().toLowerCase() ?? '',
    track: filters.track ?? '',
    days: filters.days ?? 0,
    scope: filters.scope ?? 'all',
    page,
  });
}

function dedupe<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const p = loader().finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, p);
  return p;
}

export const jobsCache = {
  /** Synchronously read previously fetched search results (memory -> localStorage). */
  peekSearch(filters: JobFilters, page = 1): JobSearchResult | null {
    const key = searchCacheKey(filters, page);
    const hit = memSearch.get(key);
    if (hit && Date.now() - hit.ts <= SEARCH_TTL_MS) return hit.data;
    const persisted = readStorage<JobSearchResult>(`search:${key}`, SEARCH_TTL_MS);
    if (persisted) {
      memSearch.set(key, { ts: Date.now(), data: persisted });
      trimMap(memSearch, MAX_SEARCH_KEYS);
    }
    return persisted;
  },

  /** Fetch fresh search results (deduplicated) and persist to memory + localStorage. */
  async fetchSearch(filters: JobFilters, page = 1): Promise<JobSearchResult> {
    const key = searchCacheKey(filters, page);
    return dedupe(`search:${key}`, async () => {
      const data = await jobsApi.search(filters, page);
      memSearch.set(key, { ts: Date.now(), data });
      trimMap(memSearch, MAX_SEARCH_KEYS);
      if (page === 1) {
        writeStorage(`search:${key}`, data);
      }
      return data;
    });
  },

  /** Silently warm the cache for a career track (e.g. on tile hover). */
  prefetchTrack(trackId: JobTrackId) {
    const filters: JobFilters = {
      track: trackId,
      type: trackId === 'internship' ? 'INTERNSHIP' : undefined,
    };
    const key = searchCacheKey(filters, 1);
    const hit = memSearch.get(key);
    if (hit && Date.now() - hit.ts < 90_000) return;
    void this.fetchSearch(filters, 1).catch(() => undefined);
  },

  peekFeatured(): FeaturedPayload | null {
    if (memFeatured && Date.now() - memFeatured.ts <= META_TTL_MS) return memFeatured.data;
    const persisted = readStorage<FeaturedPayload>('featured', META_TTL_MS);
    if (persisted) memFeatured = { ts: Date.now(), data: persisted };
    return persisted;
  },

  async fetchFeatured(): Promise<FeaturedPayload> {
    return dedupe('featured', async () => {
      const data = await jobsApi.featured();
      memFeatured = { ts: Date.now(), data };
      writeStorage('featured', data);
      return data;
    });
  },

  peekTracks(): TracksPayload | null {
    if (memTracks && Date.now() - memTracks.ts <= META_TTL_MS) return memTracks.data;
    const persisted = readStorage<TracksPayload>('tracks', META_TTL_MS);
    if (persisted) memTracks = { ts: Date.now(), data: persisted };
    return persisted;
  },

  async fetchTracks(): Promise<TracksPayload> {
    return dedupe('tracks', async () => {
      const data = await jobsApi.tracks();
      memTracks = { ts: Date.now(), data };
      writeStorage('tracks', data);
      return data;
    });
  },

  peekDetail(listingId: string): JobListingDetail | null {
    const hit = memDetail.get(listingId);
    if (hit && Date.now() - hit.ts <= DETAIL_TTL_MS) return hit.data;
    const persisted = readStorage<JobListingDetail>(`detail:${listingId}`, DETAIL_TTL_MS);
    if (persisted) {
      memDetail.set(listingId, { ts: Date.now(), data: persisted });
      trimMap(memDetail, MAX_DETAIL_KEYS);
    }
    return persisted;
  },

  async fetchDetail(listingId: string): Promise<JobListingDetail> {
    return dedupe(`detail:${listingId}`, async () => {
      const data = await jobsApi.detail(listingId);
      memDetail.set(listingId, { ts: Date.now(), data });
      trimMap(memDetail, MAX_DETAIL_KEYS);
      writeStorage(`detail:${listingId}`, data);
      return data;
    });
  },

  /** Warm a job detail card in the background (e.g. on hover/focus). */
  prefetchDetail(listingId: string) {
    const hit = memDetail.get(listingId);
    if (hit && Date.now() - hit.ts < 5 * 60_000) return;
    void this.fetchDetail(listingId).catch(() => undefined);
  },

  /** Utility to merge fresh results without losing extra loaded pages unnecessarily. */
  dedupeListings(list: JobListing[]): JobListing[] {
    const seen = new Set<string>();
    const out: JobListing[] = [];
    for (const item of list) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
    return out;
  },
};
