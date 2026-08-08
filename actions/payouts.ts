"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateAvailableBalance } from "@/lib/earnings";
import { notify } from "@/lib/notify";
import { revalidatePath } from "next/cache";

export type PayoutFormState = { error?: string; success?: boolean };

export async function requestPayout(_prevState: PayoutFormState | null, formData: FormData): Promise<PayoutFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "INSTRUCTOR") {
    return { error: "Only instructors can request a payout." };
  }
  if (session.user.verificationStatus !== "VERIFIED") {
    return { error: "Only verified instructors can request a payout." };
  }

  const amount = Math.round(Number(formData.get("amount") || 0));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter a valid withdrawal amount." };
  }

  const settings = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  const minWithdrawal = settings?.minWithdrawalAmount ?? 20;
  if (amount < minWithdrawal) {
    return { error: `The minimum withdrawal amount is $${minWithdrawal}.` };
  }

  const earningsAgg = await prisma.instructorEarning.aggregate({
    where: { instructorId: session.user.id },
    _sum: { netAmount: true },
  });
  const existingPayouts = await prisma.payout.findMany({ where: { instructorId: session.user.id } });
  const availableBalance = calculateAvailableBalance(earningsAgg._sum.netAmount || 0, existingPayouts);

  if (amount > availableBalance) {
    return { error: `You can withdraw at most $${availableBalance} right now.` };
  }

  await prisma.payout.create({
    data: { instructorId: session.user.id, amount, status: "PENDING" },
  });

  revalidatePath("/instructor/dashboard");
  return { success: true };
}

export async function updatePayoutStatus(payoutId: string, status: "PROCESSING" | "PAID" | "FAILED") {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  const payout = await prisma.payout.update({
    where: { id: payoutId },
    data: { status, processedAt: status === "PAID" || status === "FAILED" ? new Date() : undefined },
    include: { instructor: true },
  });

  await prisma.auditLog.create({
    data: { actorId: session.user.id, action: "payout.status_change", targetType: "Payout", targetId: payoutId, metadata: { status, amount: payout.amount } },
  });

  const statusLabel = status === "PAID" ? "paid out" : status === "FAILED" ? "unable to be processed" : "being processed";
  await notify(
    payout.instructorId,
    "payout_update",
    `Payout update: $${payout.amount}`,
    `Your withdrawal request for $${payout.amount} is now ${statusLabel}.`,
    "/instructor/dashboard"
  );

  revalidatePath("/admin/payouts");
  revalidatePath("/instructor/dashboard");
}
