"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function markAllNotificationsRead(): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return;
  await prisma.notification.updateMany({ where: { userId: session.user.id, isRead: false }, data: { isRead: true } });
  revalidatePath("/notifications");
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return;
  await prisma.notification.updateMany({ where: { id: notificationId, userId: session.user.id }, data: { isRead: true } });
  revalidatePath("/notifications");
}
