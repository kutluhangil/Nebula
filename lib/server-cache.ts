/**
 * Simple in-memory server TTL cache with stale read support.
 * Prevents interactive navigation and health checks from exhausting upstream
 * rate limits (especially NASA's 30 req/hr DEMO_KEY and Launch Library 2's
 * 15 req/hr anonymous quota).
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const STORE = new Map<string, CacheEntry<unknown>>();

export function getCached<T>(key: string): T | null {
  const entry = STORE.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) return null;
  return entry.value;
}

export function getStale<T>(key: string): T | null {
  const entry = STORE.get(key) as CacheEntry<T> | undefined;
  return entry ? entry.value : null;
}

export function setCached<T>(key: string, value: T, ttlMs: number): T {
  STORE.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}
