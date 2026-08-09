import { randomBytes, createHash } from "crypto";

/**
 * Generates a raw reset token (given to the user, in the link) and its
 * SHA-256 hash (what actually gets stored in the database). The raw token
 * is high-entropy (32 random bytes = 256 bits) specifically so a database
 * compromise alone can never be used to forge a valid reset link -- an
 * attacker would need the raw token itself, which only ever exists in the
 * URL sent to the user, never in storage.
 */
export function generateResetToken(): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(32).toString("hex");
  return { rawToken, tokenHash: hashResetToken(rawToken) };
}

export function hashResetToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export const RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

/**
 * Pure validity check, separated from the database lookup so it's testable
 * without Postgres (same pattern as every other lib/*.ts in this codebase).
 */
export function isResetTokenValid(token: { expiresAt: Date; usedAt: Date | null }, now: Date = new Date()): boolean {
  if (token.usedAt !== null) return false;
  if (token.expiresAt.getTime() < now.getTime()) return false;
  return true;
}
