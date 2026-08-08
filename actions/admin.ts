"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { notify } from "@/lib/notify";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Admin access required.");
  }
}

export async function verifyInstructor(userId: string, decision: "VERIFIED" | "REJECTED") {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { verificationStatus: decision } });

  await notify(
    userId,
    decision === "VERIFIED" ? "instructor_verified" : "instructor_rejected",
    decision === "VERIFIED" ? "You're verified!" : "Instructor application update",
    decision === "VERIFIED"
      ? "Your instructor application was approved — you can now create and publish courses."
      : "Your instructor application wasn't approved this time. Reach out to our review team for details.",
    "/instructor/dashboard"
  );

  revalidatePath("/admin");
}

export async function reviewCourse(courseId: string, decision: "APPROVED" | "REJECTED") {
  await requireAdmin();
  const course = await prisma.course.update({ where: { id: courseId }, data: { status: decision } });

  await notify(
    course.instructorId,
    decision === "APPROVED" ? "course_approved" : "course_rejected",
    decision === "APPROVED" ? `"${course.title}" is now live` : `"${course.title}" needs changes`,
    decision === "APPROVED"
      ? "Your course was approved and is now visible in the catalog."
      : "Your course submission wasn't approved this time. Review the requirements and resubmit.",
    decision === "APPROVED" ? `/courses/${course.id}` : "/instructor/dashboard"
  );

  revalidatePath("/admin");
  revalidatePath("/courses");
}
