"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recalcCourseRating } from "@/lib/courseRating";
import { revalidatePath } from "next/cache";

export async function submitReview(courseId: string, _prevState: { error?: string; success?: boolean } | null, formData: FormData): Promise<{ error?: string; success?: boolean }> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "STUDENT") {
    return { error: "Only students can leave a review." };
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: session.user.id, courseId } },
  });
  if (!enrollment) {
    return { error: "You can only review courses you're enrolled in." };
  }

  const rating = Number(formData.get("rating") || 0);
  const comment = String(formData.get("comment") || "").trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Choose a rating between 1 and 5 stars." };
  }

  await prisma.review.upsert({
    where: { courseId_studentId: { courseId, studentId: session.user.id } },
    update: { rating, comment: comment || null },
    create: { courseId, studentId: session.user.id, rating, comment: comment || null },
  });

  await recalcCourseRating(courseId);

  revalidatePath(`/courses/${courseId}`);
  return { success: true };
}

export async function hideReview(reviewId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  const review = await prisma.review.update({ where: { id: reviewId }, data: { isHidden: true } });
  await recalcCourseRating(review.courseId);

  await prisma.auditLog.create({
    data: { actorId: session.user.id, action: "review.hide", targetType: "Review", targetId: reviewId },
  });

  revalidatePath(`/courses/${review.courseId}`);
  revalidatePath("/admin/reviews");
}

export async function unhideReview(reviewId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  const review = await prisma.review.update({ where: { id: reviewId }, data: { isHidden: false } });
  await recalcCourseRating(review.courseId);

  await prisma.auditLog.create({
    data: { actorId: session.user.id, action: "review.unhide", targetType: "Review", targetId: reviewId },
  });

  revalidatePath(`/courses/${review.courseId}`);
  revalidatePath("/admin/reviews");
}
