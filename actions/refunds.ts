"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notify";
import { revalidatePath } from "next/cache";

export type RefundFormState = { error?: string; success?: boolean };

/** Student-initiated request. Doesn't reverse anything yet -- just flags the order for admin review. */
export async function requestRefund(orderId: string, _prevState: RefundFormState | null, formData: FormData): Promise<RefundFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "You must be logged in." };

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.studentId !== session.user.id) return { error: "Order not found." };
  if (order.status !== "PAID") return { error: "Only paid orders can be refunded." };

  const reason = String(formData.get("reason") || "").trim();

  await prisma.order.update({
    where: { id: orderId },
    data: { refundRequestedAt: new Date(), refundReason: reason || null },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.user.id, action: "refund.requested", targetType: "Order", targetId: orderId,
      metadata: { reason: reason || null },
    },
  });

  // Notify admins. There's no "admin inbox" concept, so this notifies every admin account --
  // fine at current scale, would need a dedicated queue at a larger admin headcount.
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
  for (const admin of admins) {
    await notify(
      admin.id,
      "refund_requested",
      "Refund requested",
      `${session.user.name} requested a refund for order ${orderId.slice(0, 8)}… ($${order.total}).${reason ? ` Reason: ${reason}` : ""}`,
      "/admin/refunds"
    );
  }

  revalidatePath("/student/orders");
  return { success: true };
}

/**
 * Admin approval. This is the one that actually undoes the transaction:
 * - Deletes the enrollment(s) tied to this order (revoking course access)
 * - Decrements Course.studentCount back down
 * - Deletes the InstructorEarning row(s) (the instructor doesn't keep money for a refunded sale)
 * - Decrements the coupon's usedCount if one was applied (frees up a use)
 * - Marks the Order and Payment as REFUNDED
 * All in one transaction -- a partial refund (some rows undone, some not) would be worse
 * than the order having stayed PAID.
 */
export async function approveRefund(orderId: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, payment: true },
  });
  if (!order) throw new Error("Order not found.");
  if (order.status !== "PAID") throw new Error("Only paid orders can be refunded.");

  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.enrollment.deleteMany({ where: { studentId: order.studentId, courseId: item.courseId } });
      await tx.course.update({ where: { id: item.courseId }, data: { studentCount: { decrement: 1 } } });
      await tx.instructorEarning.deleteMany({ where: { orderItemId: item.id } });
    }

    if (order.couponId) {
      await tx.coupon.update({ where: { id: order.couponId }, data: { usedCount: { decrement: 1 } } });
    }

    await tx.order.update({ where: { id: orderId }, data: { status: "REFUNDED", refundRequestedAt: null } });
    if (order.payment) {
      await tx.payment.update({ where: { id: order.payment.id }, data: { status: "REFUNDED" } });
    }
  });

  await prisma.auditLog.create({
    data: { actorId: session.user.id, action: "refund.approved", targetType: "Order", targetId: orderId, metadata: { amount: order.total } },
  });

  await notify(
    order.studentId,
    "refund_approved",
    "Refund processed",
    `Your refund of $${order.total} has been processed. Access to the refunded course(s) has been removed.`,
    "/student/orders"
  );

  revalidatePath("/admin/refunds");
  revalidatePath("/student/orders");
  revalidatePath("/student/dashboard");
  revalidatePath("/instructor/dashboard");
}

export async function rejectRefund(orderId: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found.");

  await prisma.order.update({ where: { id: orderId }, data: { refundRequestedAt: null } });

  await prisma.auditLog.create({
    data: { actorId: session.user.id, action: "refund.rejected", targetType: "Order", targetId: orderId },
  });

  await notify(
    order.studentId,
    "refund_rejected",
    "Refund request declined",
    "Your refund request wasn't approved. Contact support if you have questions.",
    "/student/orders"
  );

  revalidatePath("/admin/refunds");
}
