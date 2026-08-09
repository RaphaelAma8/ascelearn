import { describe, it, expect } from "vitest";
import { clampCoursePrice } from "../priceCapping";
import { PLATFORM_MAX_COURSE_PRICE } from "../constants";

describe("clampCoursePrice", () => {
  it("leaves a normal price under the cap untouched", () => {
    expect(clampCoursePrice(29, 50, 0)).toBe(29);
  });

  it("clamps a price above the configured max down to that max", () => {
    expect(clampCoursePrice(45, 40, 0)).toBe(40);
  });

  it("THE CORE RULE: clamps an attempted $9999 price to the $50 hard cap, even with no configured settings", () => {
    // This is the exact scenario manually verified earlier in development —
    // committed here so it can never silently regress.
    expect(clampCoursePrice(9999, undefined, undefined)).toBe(PLATFORM_MAX_COURSE_PRICE);
  });

  it("THE CORE RULE, ATTACK VARIANT: even if an admin misconfigures maxCoursePrice ABOVE the hard cap, the hard cap still wins", () => {
    // Simulates a malicious or mistaken PlatformSettings row with maxCoursePrice=999 —
    // the code-level constant must win regardless of what's in the database.
    expect(clampCoursePrice(9999, 999, 0)).toBe(PLATFORM_MAX_COURSE_PRICE);
  });

  it("clamps a negative price up to the configured minimum", () => {
    expect(clampCoursePrice(-10, 50, 5)).toBe(5);
  });

  it("clamps a negative price up to zero when no minimum is configured", () => {
    expect(clampCoursePrice(-10, 50, undefined)).toBe(0);
  });

  it("rounds a fractional price to the nearest whole dollar", () => {
    expect(clampCoursePrice(29.6, 50, 0)).toBe(30);
  });

  it("treats NaN/non-finite input as 0 rather than corrupting the price", () => {
    expect(clampCoursePrice(NaN, 50, 0)).toBe(0);
  });
});
