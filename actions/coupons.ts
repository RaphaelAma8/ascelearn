"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type CouponFormState = { error?: string; success?: boolean };

export async function createCoupon(_prevState: CouponFormState | null, formData: FormData): Promise<CouponFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") return { error: "Admin access required." };

  const code = String(formData.get("code") || "").trim().toUpperCase();
  const discountType = String(formData.get("discountType") || "PERCENTAGE") as "PERCENTAGE" | "FIXED";
  const amount = Number(formData.get("amount") || 0);
  const courseId = String(formData.get("courseId") || "").trim() || null;
  const maxUses = formData.get("maxUses") ? Number(formData.get("maxUses")) : null;
  const minPurchase = formData.get("minPurchase") ? Number(formData.get("minPurchase")) : null;
  const expiresAtRaw = String(formData.get("expiresAt") || "").trim();
  const expiresAt = expiresAtRaw ? new Date(expiresAtRaw) : null;

  if (!code) return { error: "A coupon code is required." };
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Enter a valid discount amount." };
  if (discountType === "PERCENTAGE" && amount > 100) return { error: "A percentage discount can't exceed 100." };

  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) return { error: "A coupon with that code already exists." };

  await prisma.coupon.create({
    data: { code, discountType, amount: Math.round(amount), courseId, maxUses, minPurchase, expiresAt },
  });

  await prisma.auditLog.create({
    data: { actorId: session.user.id, action: "coupon.create", targetType: "Coupon", metadata: { code, discountType, amount } },
  });

  revalidatePath("/admin/coupons");
  return { success: true };
}

export async function deleteCoupon(couponId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  await prisma.coupon.delete({ where: { id: couponId } });
  revalidatePath("/admin/coupons");
}
