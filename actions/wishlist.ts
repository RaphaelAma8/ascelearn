"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function toggleWishlist(courseId: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "STUDENT") {
    throw new Error("Only student accounts can save courses to a wishlist.");
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { studentId_courseId: { studentId: session.user.id, courseId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlistItem.create({ data: { studentId: session.user.id, courseId } });
  }

  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/student/wishlist");
}
