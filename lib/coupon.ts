/**
 * Pure coupon validation, deliberately separated from actions/checkout.ts so
 * it can be unit-tested directly (same reasoning as lib/quizGrading.ts).
 */

export type CouponInput = {
  discountType: "PERCENTAGE" | "FIXED";
  amount: number;
  courseId: string | null;
  maxUses: number | null;
  usedCount: number;
  minPurchase: number | null;
  expiresAt: Date | null;
};

export type CouponValidationResult =
  | { valid: true; discount: number }
  | { valid: false; error: string };

export function validateCoupon(
  coupon: CouponInput,
  subtotal: number,
  cartCourseIds: string[],
  now: Date = new Date()
): CouponValidationResult {
  if (coupon.expiresAt && coupon.expiresAt.getTime() < now.getTime()) {
    return { valid: false, error: "This coupon has expired." };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, error: "This coupon has reached its usage limit." };
  }
  if (coupon.minPurchase !== null && subtotal < coupon.minPurchase) {
    return { valid: false, error: `This coupon requires a minimum purchase of $${coupon.minPurchase}.` };
  }
  if (coupon.courseId !== null && !cartCourseIds.includes(coupon.courseId)) {
    return { valid: false, error: "This coupon doesn't apply to any course in your cart." };
  }

  const rawDiscount = coupon.discountType === "PERCENTAGE" ? (subtotal * coupon.amount) / 100 : coupon.amount;
  const discount = Math.min(subtotal, Math.max(0, Math.round(rawDiscount)));

  return { valid: true, discount };
}
