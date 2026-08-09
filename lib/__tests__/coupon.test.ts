import { describe, it, expect } from "vitest";
import { validateCoupon, type CouponInput } from "../coupon";

const base: CouponInput = {
  discountType: "PERCENTAGE", amount: 20, courseId: null,
  maxUses: null, usedCount: 0, minPurchase: null, expiresAt: null,
};

describe("validateCoupon", () => {
  it("computes a percentage discount correctly", () => {
    const result = validateCoupon(base, 100, ["c1"]);
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.discount).toBe(20);
  });

  it("computes a fixed discount correctly", () => {
    const result = validateCoupon({ ...base, discountType: "FIXED", amount: 15 }, 100, ["c1"]);
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.discount).toBe(15);
  });

  it("caps a fixed discount at the subtotal so the total never goes negative", () => {
    const result = validateCoupon({ ...base, discountType: "FIXED", amount: 500 }, 30, ["c1"]);
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.discount).toBe(30);
  });

  it("rejects an expired coupon", () => {
    const result = validateCoupon({ ...base, expiresAt: new Date("2020-01-01") }, 100, ["c1"], new Date("2026-01-01"));
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toMatch(/expired/i);
  });

  it("accepts a coupon that has not yet expired", () => {
    const result = validateCoupon({ ...base, expiresAt: new Date("2030-01-01") }, 100, ["c1"], new Date("2026-01-01"));
    expect(result.valid).toBe(true);
  });

  it("rejects a coupon that has reached its usage limit", () => {
    const result = validateCoupon({ ...base, maxUses: 5, usedCount: 5 }, 100, ["c1"]);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toMatch(/usage limit/i);
  });

  it("accepts a coupon one use below its limit", () => {
    const result = validateCoupon({ ...base, maxUses: 5, usedCount: 4 }, 100, ["c1"]);
    expect(result.valid).toBe(true);
  });

  it("rejects when the subtotal is below the minimum purchase", () => {
    const result = validateCoupon({ ...base, minPurchase: 50 }, 30, ["c1"]);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toMatch(/minimum/i);
  });

  it("accepts when the subtotal exactly equals the minimum purchase (boundary)", () => {
    const result = validateCoupon({ ...base, minPurchase: 50 }, 50, ["c1"]);
    expect(result.valid).toBe(true);
  });

  it("accepts a course-specific coupon when that course is in the cart", () => {
    const result = validateCoupon({ ...base, courseId: "c1" }, 100, ["c1", "c2"]);
    expect(result.valid).toBe(true);
  });

  it("rejects a course-specific coupon when that course is not in the cart", () => {
    const result = validateCoupon({ ...base, courseId: "c99" }, 100, ["c1", "c2"]);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toMatch(/doesn't apply/i);
  });

  it("accepts a platform-wide coupon regardless of cart contents", () => {
    const result = validateCoupon({ ...base, courseId: null }, 100, ["c1", "c2"]);
    expect(result.valid).toBe(true);
  });
});
