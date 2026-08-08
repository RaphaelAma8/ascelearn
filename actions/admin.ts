"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Admin access required.");
  }
}

export async function verifyInstructor(userId: string, decision: "VERIFIED" | "REJECTED") {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { verificationStatus: decision } });
  revalidatePath("/admin");
}

export async function reviewCourse(courseId: string, decision: "APPROVED" | "REJECTED") {
  await requireAdmin();
  await prisma.course.update({ where: { id: courseId }, data: { status: decision } });
  revalidatePath("/admin");
  revalidatePath("/courses");
}
