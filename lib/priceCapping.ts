import { PLATFORM_MAX_COURSE_PRICE, PLATFORM_MIN_COURSE_PRICE } from "@/lib/constants";

/**
 * Clamps a proposed course price against both the admin-configured range
 * AND the code-level hard cap (spec section 48) -- the hard cap always wins,
 * even if an admin's configured max is higher than it should be. Every call
 * site that ever sets a course price (creation, admin override) must go
 * through this function; there must never be a second, separately-written
 * clamping calculation to drift out of sync with this one.
 */
export function clampCoursePrice(
  rawPrice: number,
  configuredMax: number | null | undefined,
  configuredMin: number | null | undefined
): number {
  const effectiveMax = Math.min(configuredMax ?? PLATFORM_MAX_COURSE_PRICE, PLATFORM_MAX_COURSE_PRICE);
  const effectiveMin = Math.max(configuredMin ?? PLATFORM_MIN_COURSE_PRICE, PLATFORM_MIN_COURSE_PRICE);
  const safeRaw = Number.isFinite(rawPrice) ? rawPrice : 0;
  return Math.min(effectiveMax, Math.max(effectiveMin, Math.round(safeRaw)));
}
