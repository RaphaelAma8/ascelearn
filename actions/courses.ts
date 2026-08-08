"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SPINE_COLORS } from "@/lib/constants";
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
  const price = Number(formData.get("price") || 0);
  const description = String(formData.get("description") || "").trim();
  const outcomesRaw = String(formData.get("outcomes") || "");
  const weeksJson = String(formData.get("weeksJson") || "[]");

  if (!title || !category || !description) {
    throw new Error("Title, category, and description are required.");
  }

  const instructor = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!instructor?.country) throw new Error("Instructor profile is missing a country.");

  const outcomes = outcomesRaw.split("\n").map((s) => s.trim()).filter(Boolean);
  let weeks: { title: string; lessons: string[] }[] = [];
  try {
    weeks = JSON.parse(weeksJson);
  } catch {
    weeks = [{ title: "Week 1", lessons: ["Introduction"] }];
  }

  const course = await prisma.course.create({
    data: {
      title,
      category,
      level: level as any,
      price: Math.max(0, Math.round(price)),
      description,
      country: instructor.country,
      status: "PENDING",
      instructorId: instructor.id,
      spine: Math.floor(Math.random() * SPINE_COLORS.length),
      outcomes: { create: outcomes.map((text, order) => ({ text, order })) },
      weeks: {
        create: weeks
          .filter((w) => w.title && w.lessons?.length)
          .map((w, wi) => ({
            title: w.title,
            order: wi,
            lessons: { create: w.lessons.filter(Boolean).map((title, li) => ({ title, order: li })) },
          })),
      },
    },
  });

  revalidatePath("/instructor/dashboard");
  redirect("/instructor/dashboard");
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
