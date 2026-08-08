"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireStudent() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "STUDENT") throw new Error("Only student accounts have a cart.");
  return session.user.id;
}

export async function addToCart(courseId: string): Promise<void> {
  const studentId = await requireStudent();

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.status !== "APPROVED") throw new Error("This course isn't available for purchase.");

  const alreadyEnrolled = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (alreadyEnrolled) throw new Error("You're already enrolled in this course.");

  await prisma.cartItem.upsert({
    where: { studentId_courseId: { studentId, courseId } },
    update: {},
    create: { studentId, courseId },
  });

  revalidatePath("/cart");
  revalidatePath(`/courses/${courseId}`);
}

export async function addToCartAndCheckout(courseId: string): Promise<void> {
  await addToCart(courseId);
  redirect("/checkout");
}

export async function removeFromCart(courseId: string): Promise<void> {
  const studentId = await requireStudent();
  await prisma.cartItem.deleteMany({ where: { studentId, courseId } });
  revalidatePath("/cart");
}
