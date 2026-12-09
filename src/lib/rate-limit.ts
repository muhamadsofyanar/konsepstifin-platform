type RateLimitEntry = { count: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as {
  konsepStifinRateLimits?: Map<string, RateLimitEntry>;
};

const entries = globalForRateLimit.konsepStifinRateLimits ?? new Map<string, RateLimitEntry>();
globalForRateLimit.konsepStifinRateLimits = entries;

const MAX_ENTRIES = 50_000;
let nextSweep = 0;

function clientAddress(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')?.trim()
    || 'unknown';
}

export function checkRateLimit(request: Request, namespace: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (now >= nextSweep) {
    for (const [key, entry] of entries) if (entry.resetAt <= now) entries.delete(key);
    nextSweep = now + 60_000;
  }
  const key = `${namespace}:${clientAddress(request)}`;
  const current = entries.get(key);

  if (!current || current.resetAt <= now) {
    if (!current && entries.size >= MAX_ENTRIES) return { allowed: false, retryAfter: 60 };
    entries.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }

  if (current.count >= limit) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }

  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

