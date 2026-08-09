"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLATFORM_MAX_COURSE_PRICE } from "@/lib/constants";
import { revalidatePath } from "next/cache";

export type SettingsFormState = { error?: string; success?: boolean };

export async function updatePlatformSettings(_prevState: SettingsFormState | null, formData: FormData): Promise<SettingsFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") return { error: "Admin access required." };

  const platformName = String(formData.get("platformName") || "").trim();
  const maxCoursePrice = Number(formData.get("maxCoursePrice") || 0);
  const minCoursePrice = Number(formData.get("minCoursePrice") || 0);
  const defaultCommissionPercent = Number(formData.get("defaultCommissionPercent") || 0);
  const minWithdrawalAmount = Number(formData.get("minWithdrawalAmount") || 0);

  if (!platformName) return { error: "Platform name can't be empty." };
  if (!Number.isFinite(maxCoursePrice) || maxCoursePrice <= 0) return { error: "Enter a valid maximum course price." };
  if (!Number.isFinite(minCoursePrice) || minCoursePrice < 0) return { error: "Enter a valid minimum course price." };
  if (minCoursePrice > maxCoursePrice) return { error: "Minimum price can't exceed maximum price." };
  if (!Number.isFinite(defaultCommissionPercent) || defaultCommissionPercent < 0 || defaultCommissionPercent > 100) {
    return { error: "Commission percent must be between 0 and 100." };
  }
  if (!Number.isFinite(minWithdrawalAmount) || minWithdrawalAmount < 0) return { error: "Enter a valid minimum withdrawal amount." };

  // Hard platform ceiling (spec section 48): the admin-configured max can never
  // exceed this code-level constant, no matter what's submitted in the form.
  const clampedMax = Math.min(maxCoursePrice, PLATFORM_MAX_COURSE_PRICE);

  const before = await prisma.platformSettings.findUnique({ where: { id: "default" } });

  await prisma.platformSettings.upsert({
    where: { id: "default" },
    update: { platformName, maxCoursePrice: clampedMax, minCoursePrice, defaultCommissionPercent, minWithdrawalAmount },
    create: { id: "default", platformName, maxCoursePrice: clampedMax, minCoursePrice, defaultCommissionPercent, minWithdrawalAmount },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.user.id,
      action: "settings.update",
      targetType: "PlatformSettings",
      metadata: { before, after: { platformName, maxCoursePrice: clampedMax, minCoursePrice, defaultCommissionPercent, minWithdrawalAmount } },
    },
  });

  revalidatePath("/admin/settings");
  return { success: true };
}
