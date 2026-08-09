import { prisma } from "@/lib/prisma";

/**
 * Pure decision function: given how many attempts have happened in the
 * current window, is another one allowed? Separated from the database
 * read/write so it can be unit-tested without Postgres, same reasoning as
 * lib/quizGrading.ts, lib/coupon.ts, etc.
 */
export function isUnderRateLimit(attemptsInWindow: number, maxAttempts: number): boolean {
  return attemptsInWindow < maxAttempts;
}

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Checks whether `key` (e.g. "login:someone@example.com" or "signup:1.2.3.4")
 * is still within its allowed attempt count for the given window, and records
 * this attempt if so. Callers should call this BEFORE doing the sensitive
 * operation (checking a password, creating an account) — always record the
 * attempt regardless of whether the credentials turn out to be valid, since
 * the whole point is limiting the number of *guesses*, not the number of
 * failures.
 */
export async function checkRateLimit(key: string, maxAttempts: number, windowMs: number): Promise<RateLimitResult> {
  const windowStart = new Date(Date.now() - windowMs);

  const attemptsInWindow = await prisma.rateLimitEntry.count({
    where: { key, createdAt: { gte: windowStart } },
  });

  if (!isUnderRateLimit(attemptsInWindow, maxAttempts)) {
    // Find the oldest attempt still inside the window to compute an accurate retry time.
    const oldest = await prisma.rateLimitEntry.findFirst({
      where: { key, createdAt: { gte: windowStart } },
      orderBy: { createdAt: "asc" },
    });
    const retryAfterMs = oldest ? oldest.createdAt.getTime() + windowMs - Date.now() : windowMs;
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
  }

  await prisma.rateLimitEntry.create({ data: { key } });
  return { allowed: true, retryAfterSeconds: 0 };
}
