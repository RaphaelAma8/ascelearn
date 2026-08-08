"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SPINE_COLORS, PLATFORM_MAX_COURSE_PRICE, PLATFORM_MIN_COURSE_PRICE } from "@/lib/constants";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createCourse(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "INSTRUCTOR" || session.user.verificationStatus !== "VERIFIED") {
    throw new Error("Only verified instructors can create courses.");
  }

  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "");
  const level = String(formData.get("level") || "BEGINNER").toUpperCase();
  const rawPrice = Number(formData.get("price") || 0);
  const description = String(formData.get("description") || "").trim();
  const outcomesRaw = String(formData.get("outcomes") || "");
  const sectionsJson = String(formData.get("sectionsJson") || "[]");

  if (!title || !category || !description) {
    throw new Error("Title, category, and description are required.");
  }

  // --- HARD SERVER-SIDE PRICE CAP (spec section 48) ---
  // This is intentionally not trusted from the client. Even if a request is crafted
  // directly against this action bypassing the UI's number input, the price submitted
  // is clamped here before it ever reaches the database. Read the live cap from
  // PlatformSettings (falling back to the code-level constant) so admins can tighten
  // it without a deploy, but it can never be *raised* past the hard constant below.
  const settings = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  const configuredMax = settings?.maxCoursePrice ?? PLATFORM_MAX_COURSE_PRICE;
  const effectiveMax = Math.min(configuredMax, PLATFORM_MAX_COURSE_PRICE);
  const effectiveMin = settings?.minCoursePrice ?? PLATFORM_MIN_COURSE_PRICE;

  if (!Number.isFinite(rawPrice)) {
    throw new Error("Price must be a valid number.");
  }
  const price = Math.min(effectiveMax, Math.max(effectiveMin, Math.round(rawPrice)));

  const instructor = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!instructor?.country) throw new Error("Instructor profile is missing a country.");

  const outcomes = outcomesRaw.split("\n").map((s) => s.trim()).filter(Boolean);
  let sections: { title: string; lessons: string[] }[] = [];
  try {
    sections = JSON.parse(sectionsJson);
  } catch {
    sections = [{ title: "Section 1", lessons: ["Introduction"] }];
  }

  const course = await prisma.course.create({
    data: {
      title,
      category,
      level: level as any,
      price,
      description,
      country: instructor.country,
      status: "PENDING",
      instructorId: instructor.id,
      spine: Math.floor(Math.random() * SPINE_COLORS.length),
      outcomes: { create: outcomes.map((text, order) => ({ text, order })) },
      sections: {
        create: sections
          .filter((s) => s.title && s.lessons?.length)
          .map((s, si) => ({
            title: s.title,
            order: si,
            lessons: { create: s.lessons.filter(Boolean).map((title, li) => ({ title, order: li })) },
          })),
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: instructor.id,
      action: "course.submit_for_review",
      targetType: "Course",
      targetId: course.id,
      metadata: { requestedPrice: rawPrice, clampedPrice: price },
    },
  });

  revalidatePath("/instructor/dashboard");
  redirect("/instructor/dashboard");
}

/**
 * Admin-only: override a course's price directly (spec section 49 — every price
 * change must be logged). Still clamped to the platform hard cap.
 */
export async function adminSetCoursePrice(courseId: string, newPrice: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  const settings = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  const effectiveMax = Math.min(settings?.maxCoursePrice ?? PLATFORM_MAX_COURSE_PRICE, PLATFORM_MAX_COURSE_PRICE);
  const effectiveMin = settings?.minCoursePrice ?? PLATFORM_MIN_COURSE_PRICE;
  const clamped = Math.min(effectiveMax, Math.max(effectiveMin, Math.round(newPrice)));

  const before = await prisma.course.findUnique({ where: { id: courseId }, select: { price: true } });
  await prisma.course.update({ where: { id: courseId }, data: { price: clamped } });

  await prisma.auditLog.create({
    data: {
      actorId: session.user.id,
      action: "course.price_override",
      targetType: "Course",
      targetId: courseId,
      metadata: { before: before?.price, requested: newPrice, applied: clamped },
    },
  });

  revalidatePath("/admin");
  revalidatePath(`/courses/${courseId}`);
}

export async function enrollInCourse(courseId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/login?redirect=/checkout/${courseId}`);
  if (session!.user.role !== "STUDENT") throw new Error("Only student accounts can enroll in courses.");

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.status !== "APPROVED") throw new Error("This course isn't available for enrollment.");

  await prisma.enrollment.upsert({
    where: { studentId_courseId: { studentId: session!.user.id, courseId } },
    update: {},
    create: {
      studentId: session!.user.id,
      courseId,
      progress: Math.floor(Math.random() * 20) + 5,
    },
  });

  await prisma.course.update({
    where: { id: courseId },
    data: { studentCount: { increment: 1 } },
  });

  revalidatePath("/student/dashboard");
  redirect(`/courses/${courseId}?enrolled=1`);
}
