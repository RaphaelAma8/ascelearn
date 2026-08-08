"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateCoupon } from "@/lib/coupon";
import { notify } from "@/lib/notify";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";

export type CheckoutState = { error?: string };

/**
 * This is deliberately structured the way a REAL payment integration would be,
 * even though the actual charge is simulated (see the note in the middle of
 * this function). The reason: everything around the payment — validating the
 * cart hasn't changed, computing the coupon discount server-side, writing the
 * Order/OrderItem/Payment/Enrollment/InstructorEarning records atomically in
 * one transaction — is exactly what still needs to happen when a real
 * provider (Stripe/Paystack/Flutterwave) gets wired in. Swapping the simulated
 * "charge" block below for a real provider call is a small, isolated change;
 * the rest of this function does not need to change.
 */
export async function submitOrder(_prevState: CheckoutState | null, formData: FormData): Promise<CheckoutState> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "STUDENT") {
    return { error: "You must be logged in as a student to check out." };
  }
  const studentId = session.user.id;

  const cartItems = await prisma.cartItem.findMany({
    where: { studentId },
    include: { course: true },
  });
  if (cartItems.length === 0) {
    return { error: "Your cart is empty." };
  }

  // Defensive re-check: a course could have been un-published, or already
  // purchased in another tab, between adding to cart and checking out.
  const existingEnrollments = await prisma.enrollment.findMany({
    where: { studentId, courseId: { in: cartItems.map((i) => i.courseId) } },
    select: { courseId: true },
  });
  const alreadyOwnedIds = new Set(existingEnrollments.map((e) => e.courseId));
  const purchasableItems = cartItems.filter((i) => i.course.status === "APPROVED" && !alreadyOwnedIds.has(i.courseId));

  if (purchasableItems.length === 0) {
    return { error: "Every course in your cart is either already owned or no longer available." };
  }

  const subtotal = purchasableItems.reduce((sum, i) => sum + i.course.price, 0);
  const courseIds = purchasableItems.map((i) => i.courseId);

  // --- Coupon (optional) ---
  const couponCode = String(formData.get("couponCode") || "").trim().toUpperCase();
  let discount = 0;
  let couponId: string | null = null;

  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (!coupon) {
      return { error: "That coupon code doesn't exist." };
    }
    const result = validateCoupon(
      {
        discountType: coupon.discountType, amount: coupon.amount, courseId: coupon.courseId,
        maxUses: coupon.maxUses, usedCount: coupon.usedCount, minPurchase: coupon.minPurchase, expiresAt: coupon.expiresAt,
      },
      subtotal,
      courseIds
    );
    if (!result.valid) return { error: result.error };
    discount = result.discount;
    couponId = coupon.id;
  }

  const total = Math.max(0, subtotal - discount);

  // Card details are intentionally not persisted anywhere — a real integration
  // would never see them either; they'd go straight to the payment provider's
  // hosted fields / SDK, and the app would only ever receive a token or a
  // webhook confirmation, never the raw card number.

  // --- SIMULATED CHARGE ---
  // This is the one block that changes when a real provider is wired in.
  // Everything above (cart validation, coupon math) and below (order/enrollment
  // writes) stays the same regardless of provider.
  const simulatedProviderReference = `SIMULATED-${randomBytes(8).toString("hex")}`;
  const paymentSucceeded = true; // a real integration checks the provider's actual response here

  if (!paymentSucceeded) {
    return { error: "Payment failed. Please check your card details and try again." };
  }

  // --- Persist the order, enroll the student, pay instructors ---
  const settings = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  const commissionPercent = settings?.defaultCommissionPercent ?? 30;

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        studentId, status: "PAID", subtotal, discount, total, currency: "USD",
        couponId: couponId || undefined, provider: "simulated", providerReference: simulatedProviderReference,
        items: { create: purchasableItems.map((i) => ({ courseId: i.courseId, priceAtPurchase: i.course.price })) },
      },
      include: { items: true },
    });

    await tx.payment.create({
      data: {
        orderId: createdOrder.id, provider: "simulated", providerReference: simulatedProviderReference,
        status: "PAID", amount: total, currency: "USD", paidAt: new Date(),
      },
    });

    for (const item of createdOrder.items) {
      await tx.enrollment.upsert({
        where: { studentId_courseId: { studentId, courseId: item.courseId } },
        update: {},
        create: { studentId, courseId: item.courseId, progress: 0 },
      });
      await tx.course.update({ where: { id: item.courseId }, data: { studentCount: { increment: 1 } } });

      const gross = item.priceAtPurchase;
      const commissionAmount = Math.round((gross * commissionPercent) / 100);
      const netAmount = gross - commissionAmount;
      const course = purchasableItems.find((p) => p.courseId === item.courseId)!.course;
      await tx.instructorEarning.create({
        data: { instructorId: course.instructorId, orderItemId: item.id, grossAmount: gross, commissionAmount, netAmount },
      });
    }

    if (couponId) {
      await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
    }

    await tx.cartItem.deleteMany({ where: { studentId, courseId: { in: courseIds } } });

    return createdOrder;
  });

  await notify(
    studentId,
    "payment_confirmed",
    "Payment confirmed",
    `Your payment of $${order.total} went through — you're enrolled in ${purchasableItems.length} course${purchasableItems.length !== 1 ? "s" : ""}.`,
    `/receipt/${order.id}`
  );

  redirect(`/receipt/${order.id}`);
}
