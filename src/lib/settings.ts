import db from './db';

// In-memory cache with TTL
const cache = new Map<string, { value: string; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function getSetting(key: string): string {
  // Check cache first
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;

  const value = row?.value ?? '';
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

export function setSetting(key: string, value: string): void {
  db.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, value);

  // Invalidate caches
  cache.delete(key);
  allSettingsCache = null;
}

// Cache for getAllSettings bulk reads
let allSettingsCache: { data: Record<string, string>; expiresAt: number } | null = null;

export function getAllSettings(): Record<string, string> {
  // Check bulk cache first
  if (allSettingsCache && allSettingsCache.expiresAt > Date.now()) {
    return { ...allSettingsCache.data };
  }

  const rows = db.prepare('SELECT key, value FROM settings').all() as {
    key: string;
    value: string;
  }[];

  const result: Record<string, string> = {};
  for (const row of rows) {
    result[row.key] = row.value;
    cache.set(row.key, { value: row.value, expiresAt: Date.now() + CACHE_TTL_MS });
  }

  allSettingsCache = { data: { ...result }, expiresAt: Date.now() + CACHE_TTL_MS };
  return result;
}

export function getSettingNumber(key: string, fallback: number): number {
  const val = getSetting(key);
  const num = parseInt(val, 10);
  return isNaN(num) ? fallback : num;
}

export function getSettingBool(key: string): boolean {
  return getSetting(key) === 'true';
}
