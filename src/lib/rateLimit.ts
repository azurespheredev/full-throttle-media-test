type Bucket = { count: number; resetAt: number };
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX = 20; // requests per window
const buckets = new Map<string, Bucket>();

export function limit(key: string) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return {
      success: true,
      remaining: MAX - 1,
      resetSeconds: WINDOW_MS / 1000,
    };
  }
  if (bucket.count >= MAX) {
    return {
      success: false,
      remaining: 0,
      resetSeconds: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
  bucket.count++;

  return {
    success: true,
    remaining: MAX - bucket.count,
    resetSeconds: Math.ceil((bucket.resetAt - now) / 1000),
  };
}
