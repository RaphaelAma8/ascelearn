/**
 * Pure balance math, separated for the same reason as lib/quizGrading.ts and
 * lib/coupon.ts: testable without a database.
 *
 * "Available balance" excludes anything already requested (PENDING/PROCESSING)
 * or already paid out (PAID) -- an instructor can't withdraw the same money
 * twice. A FAILED payout returns its amount to the available pool, since it
 * never actually left.
 */

export type PayoutForBalance = { amount: number; status: "PENDING" | "PROCESSING" | "PAID" | "FAILED" };

export function calculateAvailableBalance(totalNetEarnings: number, payouts: PayoutForBalance[]): number {
  const reserved = payouts
    .filter((p) => p.status === "PENDING" || p.status === "PROCESSING" || p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  return Math.max(0, totalNetEarnings - reserved);
}
