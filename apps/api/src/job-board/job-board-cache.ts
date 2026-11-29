/**
 * Lightweight bounded in-memory Stale-While-Revalidate (SWR) cache with
 * in-flight request deduplication so concurrent users never trigger duplicate DB scans.
 */
type CacheEntry<T> = {
  value: T;
  freshUntil: number;
  staleUntil: number;
};

export class SwrCache {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(private readonly maxEntries = 400) {}

  async getOrLoad<T>(
    key: string,
    opts: { freshMs: number; staleMs: number },
    loader: () => Promise<T>,
  ): Promise<T> {
    const now = Date.now();
    const hit = this.store.get(key) as CacheEntry<T> | undefined;

    if (hit) {
      // Touch for LRU ordering
      this.store.delete(key);
      this.store.set(key, hit);

      if (now < hit.freshUntil) {
        return hit.value;
      }

      if (now < hit.staleUntil) {
        // Serve stale immediately, revalidate silently in the background
        if (!this.inFlight.has(key)) {
          void this.refresh(key, opts, loader).catch(() => undefined);
        }
        return hit.value;
      }
    }

    return this.refresh(key, opts, loader);
  }

  private refresh<T>(
    key: string,
    opts: { freshMs: number; staleMs: number },
    loader: () => Promise<T>,
  ): Promise<T> {
    const pending = this.inFlight.get(key) as Promise<T> | undefined;
    if (pending) return pending;

    const promise = loader()
      .then((value) => {
        const now = Date.now();
        this.store.delete(key);
        this.store.set(key, {
          value,
          freshUntil: now + opts.freshMs,
          staleUntil: now + opts.staleMs,
        });
        this.evictIfNeeded();
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, promise);
    return promise;
  }

  private evictIfNeeded() {
    while (this.store.size > this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey === undefined) break;
      this.store.delete(oldestKey);
    }
  }

  invalidatePrefix(prefix: string) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  clear() {
    this.store.clear();
  }
}
